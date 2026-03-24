import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Clock, Navigation } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix default marker icons for leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const vendorIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-blue.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface VendorLoc {
  lat: number;
  lng: number;
  updated_at: string;
}

// Component to recenter map when vendor location changes
const RecenterMap = ({ lat, lng }: { lat: number; lng: number }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: true });
  }, [lat, lng, map]);
  return null;
};

const TrackVendor = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const bookingId = searchParams.get("booking");
  const customerAddress = searchParams.get("address") || "";
  const [vendorLoc, setVendorLoc] = useState<VendorLoc | null>(null);

  // Subscribe to realtime location
  useEffect(() => {
    if (!bookingId) return;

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

  const lastUpdated = vendorLoc
    ? new Date(vendorLoc.updated_at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    : null;

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-[1000] border-b bg-card">
        <div className="container flex h-14 items-center gap-3">
          <button onClick={() => navigate(-1)} className="rounded-full p-1.5 hover:bg-secondary">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-base font-bold">Track Vendor</h1>
            {customerAddress && (
              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                <Navigation className="h-3 w-3" /> {customerAddress.slice(0, 40)}...
              </p>
            )}
          </div>
        </div>
      </header>

      <div className="relative flex-1">
        {vendorLoc ? (
          <>
            <MapContainer
              center={[vendorLoc.lat, vendorLoc.lng]}
              zoom={16}
              scrollWheelZoom={true}
              style={{ height: "calc(100vh - 56px)", width: "100%" }}
              zoomControl={true}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <Marker position={[vendorLoc.lat, vendorLoc.lng]} icon={vendorIcon}>
                <Popup>📍 Vendor is here</Popup>
              </Marker>
              <RecenterMap lat={vendorLoc.lat} lng={vendorLoc.lng} />
            </MapContainer>
            {lastUpdated && (
              <div className="absolute bottom-4 left-1/2 z-[1000] -translate-x-1/2 rounded-full border bg-card px-4 py-2 shadow-lg">
                <p className="text-xs text-muted-foreground">
                  📍 Live · Last updated {lastUpdated}
                </p>
              </div>
            )}
          </>
        ) : (
          <div className="flex h-[calc(100vh-56px)] flex-col items-center justify-center bg-secondary/80">
            <MapPin className="h-12 w-12 text-muted-foreground/40 animate-bounce" />
            <p className="mt-3 text-sm text-muted-foreground">Waiting for vendor to share location...</p>
            <p className="mt-1 text-xs text-muted-foreground">Vendor ne abhi location share nahi ki hai</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TrackVendor;
