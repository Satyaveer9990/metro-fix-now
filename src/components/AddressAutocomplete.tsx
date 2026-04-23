import { useState, useEffect, useRef } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { MapPin, Loader2, LocateFixed } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Suggestion {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

interface Props {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  id?: string;
  className?: string;
}

const AddressAutocomplete = ({ value, onChange, placeholder, id, className }: Props) => {
  const { toast } = useToast();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [locLoading, setLocLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<number | null>(null);
  const skipFetchRef = useRef(false);

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Debounced search via Nominatim (free, no API key)
  useEffect(() => {
    if (skipFetchRef.current) {
      skipFetchRef.current = false;
      return;
    }
    if (debounceRef.current) window.clearTimeout(debounceRef.current);
    if (!value || value.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    debounceRef.current = window.setTimeout(async () => {
      setLoading(true);
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&countrycodes=in&q=${encodeURIComponent(value)}`;
        const res = await fetch(url, { headers: { "Accept-Language": "en" } });
        const data: Suggestion[] = await res.json();
        setSuggestions(data);
        setOpen(true);
      } catch {
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => {
      if (debounceRef.current) window.clearTimeout(debounceRef.current);
    };
  }, [value]);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      toast({ title: "Location not supported", description: "Aapke device par GPS available nahi hai", variant: "destructive" });
      return;
    }
    setLocLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`;
          const res = await fetch(url, { headers: { "Accept-Language": "en" } });
          const data = await res.json();
          if (data?.display_name) {
            skipFetchRef.current = true;
            onChange(data.display_name);
            setOpen(false);
            toast({ title: "Location detected ✅", description: "Current address auto-fill ho gaya" });
          } else {
            toast({ title: "Could not detect address", variant: "destructive" });
          }
        } catch {
          toast({ title: "Location fetch failed", variant: "destructive" });
        } finally {
          setLocLoading(false);
        }
      },
      (err) => {
        setLocLoading(false);
        toast({
          title: "Location permission denied",
          description: err.message || "Please enable location access",
          variant: "destructive",
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const pickSuggestion = (s: Suggestion) => {
    skipFetchRef.current = true;
    onChange(s.display_name);
    setSuggestions([]);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className={`relative ${className || ""}`}>
      <div className="flex gap-2">
        <Input
          id={id}
          placeholder={placeholder || "Type your address..."}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => suggestions.length > 0 && setOpen(true)}
          autoComplete="off"
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={useCurrentLocation}
          disabled={locLoading}
          title="Use current location"
          className="shrink-0"
        >
          {locLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LocateFixed className="h-4 w-4" />}
        </Button>
      </div>

      {open && (loading || suggestions.length > 0) && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-72 overflow-y-auto rounded-lg border bg-popover shadow-lg">
          {loading && (
            <div className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground">
              <Loader2 className="h-3 w-3 animate-spin" /> Searching...
            </div>
          )}
          {!loading &&
            suggestions.map((s) => (
              <button
                key={s.place_id}
                type="button"
                onClick={() => pickSuggestion(s)}
                className="flex w-full items-start gap-2 border-b px-3 py-2 text-left text-xs hover:bg-secondary last:border-0"
              >
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="flex-1 line-clamp-2">{s.display_name}</span>
              </button>
            ))}
          {!loading && suggestions.length === 0 && value.trim().length >= 3 && (
            <div className="px-3 py-2 text-xs text-muted-foreground">No results found</div>
          )}
        </div>
      )}
    </div>
  );
};

export default AddressAutocomplete;
