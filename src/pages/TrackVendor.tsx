import { useState, useEffect, useRef } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Clock } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const MAPS_KEY = "AlzaSyBdAUy57Ymmr7131HraF9";

interface VendorLoc {
  lat: number;
  lng: number;
  updated_at: string;
}

const TrackVendor = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const bookingId = searchParams.get("booking");
  const customerAddress = searchParams.get("address") || "";
  const [vendorLoc, setVendorLoc] = useState<VendorLoc | null>(null);
  const [eta, setEta] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const vendorMarkerRef = useRef<any>(null);
  const directionsRendererRef = useRef<any>(null);

  // Load Google Maps script
  useEffect(() => {
    if (document.getElementById("gmaps-script")) return;
    const script = document.createElement("script");
    script.id = "gmaps-script";
    script.src = `https://maps.googleapis.com/maps/api/js?key=${MAPS_KEY}&libraries=geometry`;
    script.async = true;
    script.defer = true;
    document.head.appendChild(script);
  }, []);

  // Subscribe to realtime location
  useEffect(() => {
    if (!bookingId) return;

    // Initial fetch
    const fetchLoc = async () => {
      const { data } = await supabase
        .from("vendor_locations")
        .select("lat, lng, updated_at")
        .eq("booking_id", bookingId)
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data) setVendorLoc(data);
    };
    fetchLoc();

    // Realtime subscription
    const channel = supabase
      .channel(`vendor-track-${bookingId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "vendor_locations",
          filter: `booking_id=eq.${bookingId}`,
        },
        (payload: any) => {
          const newData = payload.new;
          if (newData?.lat && newData?.lng) {
            setVendorLoc({ lat: newData.lat, lng: newData.lng, updated_at: newData.updated_at });
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [bookingId]);

  // Initialize & update map
  useEffect(() => {
    if (!vendorLoc || !mapRef.current || !(window as any).google) return;

    const google = (window as any).google;

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = new google.maps.Map(mapRef.current, {
        center: { lat: vendorLoc.lat, lng: vendorLoc.lng },
        zoom: 15,
        disableDefaultUI: true,
        zoomControl: true,
        gestureHandling: "greedy",
      });
      directionsRendererRef.current = new google.maps.DirectionsRenderer({
        suppressMarkers: false,
        map: mapInstanceRef.current,
      });
    }

    // Update vendor marker
    if (vendorMarkerRef.current) {
      vendorMarkerRef.current.setPosition({ lat: vendorLoc.lat, lng: vendorLoc.lng });
    } else {
      vendorMarkerRef.current = new google.maps.Marker({
        position: { lat: vendorLoc.lat, lng: vendorLoc.lng },
        map: mapInstanceRef.current,
        title: "Vendor Location",
        icon: {
          url: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
        },
      });
    }

    // Get directions & ETA if address available
    if (customerAddress) {
      const directionsService = new google.maps.DirectionsService();
      directionsService.route(
        {
          origin: { lat: vendorLoc.lat, lng: vendorLoc.lng },
          destination: customerAddress,
          travelMode: google.maps.TravelMode.DRIVING,
        },
        (result: any, status: string) => {
          if (status === "OK" && result) {
            directionsRendererRef.current?.setDirections(result);
            const leg = result.routes?.[0]?.legs?.[0];
            if (leg) {
              setEta(`${leg.duration?.text} (${leg.distance?.text})`);
            }
          }
        }
      );
    } else {
      mapInstanceRef.current.panTo({ lat: vendorLoc.lat, lng: vendorLoc.lng });
    }
  }, [vendorLoc, customerAddress]);

  const lastUpdated = vendorLoc
    ? new Date(vendorLoc.updated_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="container flex h-14 items-center gap-3">
          <button onClick={() => navigate(-1)} className="rounded-full p-1.5 hover:bg-secondary">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-base font-bold">Track Vendor</h1>
            {eta && (
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" /> ETA: {eta}
              </p>
            )}
          </div>
        </div>
      </header>

      {/* Map */}
      <div className="relative flex-1">
        <div ref={mapRef} className="h-full min-h-[calc(100vh-56px)] w-full" />
        {!vendorLoc && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-secondary/80">
            <MapPin className="h-12 w-12 text-muted-foreground/40 animate-bounce" />
            <p className="mt-3 text-sm text-muted-foreground">Waiting for vendor to share location...</p>
          </div>
        )}
        {lastUpdated && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full border bg-card px-4 py-2 shadow-lg">
            <p className="text-xs text-muted-foreground">
              📍 Live · Last updated {lastUpdated}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackVendor;
