import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LogOut, MapPin, Briefcase, IndianRupee, Navigation, StopCircle, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface VendorData {
  id: string;
  name: string;
  phone: string;
  city: string;
  skill: string;
}

interface JobItem {
  id: string;
  customer_name: string;
  phone: string;
  service_name: string;
  address: string;
  city: string;
  booking_date: string;
  booking_time: string;
  status: string;
  price: number | null;
  technician_name: string | null;
}

const VendorDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [vendor, setVendor] = useState<VendorData | null>(null);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"jobs" | "earnings">("jobs");
  const [sharingLocation, setSharingLocation] = useState<string | null>(null);
  const watchIdRef = useRef<number | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("fixkaro_vendor");
    if (!stored) {
      navigate("/vendor/login");
      return;
    }
    const v = JSON.parse(stored) as VendorData;
    setVendor(v);
    fetchJobs(v.name);

    // Realtime: refresh when bookings change for this vendor
    const channel = supabase
      .channel(`vendor-bookings-${v.id}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings" },
        (payload) => {
          const row: any = payload.new || payload.old;
          if (row?.technician_name === v.name) {
            fetchJobs(v.name);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [navigate]);

  const fetchJobs = async (vendorName: string) => {
    setLoading(true);
    const { data } = await supabase
      .from("bookings")
      .select("*")
      .eq("technician_name", vendorName)
      .order("created_at", { ascending: false });
    if (data) setJobs(data as any);
    setLoading(false);
  };

  const handleLogout = () => {
    stopSharing();
    localStorage.removeItem("fixkaro_vendor");
    navigate("/vendor/login");
  };

  const markCompleted = async (jobId: string) => {
    const { error } = await supabase.from("bookings").update({ status: "Completed" }).eq("id", jobId);
    if (!error) {
      setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, status: "Completed" } : j)));
      stopSharing();
      toast({ title: "✅ Job marked as completed" });
    }
  };

  const startSharing = useCallback((bookingId: string) => {
    if (!vendor) return;
    if (!navigator.geolocation) {
      toast({ title: "Geolocation not supported", variant: "destructive" });
      return;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    const id = navigator.geolocation.watchPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const { data: existing } = await supabase
          .from("vendor_locations")
          .select("id")
          .eq("vendor_id", vendor.id)
          .eq("booking_id", bookingId)
          .maybeSingle();

        if (existing) {
          await supabase
            .from("vendor_locations")
            .update({ lat: latitude, lng: longitude, updated_at: new Date().toISOString() })
            .eq("id", existing.id);
        } else {
          await supabase
            .from("vendor_locations")
            .insert({ vendor_id: vendor.id, booking_id: bookingId, lat: latitude, lng: longitude });
        }
      },
      (err) => {
        console.error("Geolocation error:", err);
        toast({ title: "Location access denied", variant: "destructive" });
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );

    watchIdRef.current = id;
    setSharingLocation(bookingId);
    toast({ title: "📍 Live location sharing started" });
  }, [vendor, toast]);

  const stopSharing = useCallback(() => {
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setSharingLocation(null);
  }, []);

  useEffect(() => {
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const completedJobs = jobs.filter((j) => j.status === "Completed");
  const activeJobs = jobs.filter((j) => j.status !== "Completed");
  const totalEarnings = completedJobs.reduce((sum, j) => sum + (j.price || 0), 0);

  const statusColor: Record<string, string> = {
    Pending: "bg-warning/15 text-warning border-warning/30",
    Assigned: "bg-primary/15 text-primary border-primary/30",
    Completed: "bg-green-100 text-green-700 border-green-300",
  };

  if (!vendor) return null;

  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="container flex h-14 items-center justify-between">
          <div>
            <h1 className="text-base font-bold">{vendor.name}</h1>
            <p className="text-[10px] text-muted-foreground">{vendor.skill} · {vendor.city}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="mr-1 h-4 w-4" /> Logout
          </Button>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="container grid grid-cols-3 gap-2 py-3">
        <div className="rounded-lg border bg-card p-3 text-center">
          <p className="text-[10px] text-muted-foreground">Total Jobs</p>
          <p className="text-lg font-bold">{jobs.length}</p>
        </div>
        <div className="rounded-lg border bg-card p-3 text-center">
          <p className="text-[10px] text-muted-foreground">Active</p>
          <p className="text-lg font-bold text-primary">{activeJobs.length}</p>
        </div>
        <div className="rounded-lg border bg-card p-3 text-center">
          <p className="text-[10px] text-muted-foreground">Earnings</p>
          <p className="text-lg font-bold text-green-600">₹{totalEarnings.toLocaleString()}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b bg-card">
        <div className="container flex gap-1 py-1">
          {(["jobs", "earnings"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors ${
                activeTab === tab ? "bg-foreground text-background" : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              {tab === "jobs" ? <><Briefcase className="mr-1 inline h-3.5 w-3.5" />Jobs ({activeJobs.length})</> : <><IndianRupee className="mr-1 inline h-3.5 w-3.5" />Earnings</>}
            </button>
          ))}
        </div>
      </div>

      <div className="container py-4">
        {loading ? (
          <p className="py-16 text-center text-sm text-muted-foreground">Loading...</p>
        ) : activeTab === "jobs" ? (
          <div>
            {activeJobs.length === 0 ? (
              <p className="py-16 text-center text-sm text-muted-foreground">No active jobs</p>
            ) : (
              <div className="space-y-3">
                {activeJobs.map((j) => (
                  <div key={j.id} className="rounded-xl border bg-card p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-bold">{j.service_name}</h3>
                        <p className="text-xs text-muted-foreground">{j.customer_name} · {j.phone}</p>
                        <p className="text-xs text-muted-foreground">{j.address}, {j.city}</p>
                        <p className="text-xs text-muted-foreground">{j.booking_date} at {j.booking_time}</p>
                        {j.price != null && <p className="text-xs font-semibold text-primary">₹{j.price}</p>}
                      </div>
                      <Badge variant="outline" className={statusColor[j.status] || ""}>{j.status}</Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {sharingLocation === j.id ? (
                        <Button variant="destructive" size="sm" className="gap-1" onClick={stopSharing}>
                          <StopCircle className="h-3.5 w-3.5" /> Stop Sharing
                        </Button>
                      ) : (
                        <Button variant="outline" size="sm" className="gap-1" onClick={() => startSharing(j.id)}>
                          <Navigation className="h-3.5 w-3.5" /> Share Location
                        </Button>
                      )}
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1"
                        onClick={() => {
                          const url = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(j.address + ", " + j.city)}`;
                          window.open(url, "_blank");
                        }}
                      >
                        <MapPin className="h-3.5 w-3.5" /> Navigate
                      </Button>
                      <Button
                        variant="default"
                        size="sm"
                        className="gap-1 bg-green-600 hover:bg-green-700"
                        onClick={() => markCompleted(j.id)}
                      >
                        <CheckCircle className="h-3.5 w-3.5" /> Complete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="mb-6 rounded-xl border bg-card p-6 text-center shadow-sm">
              <p className="text-xs text-muted-foreground">Total Earnings</p>
              <p className="text-3xl font-bold text-green-600">₹{totalEarnings.toLocaleString()}</p>
              <p className="mt-1 text-xs text-muted-foreground">{completedJobs.length} completed jobs</p>
            </div>
            {completedJobs.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">No completed jobs yet</p>
            ) : (
              <div className="space-y-3">
                {completedJobs.map((j) => (
                  <div key={j.id} className="flex items-center justify-between rounded-xl border bg-card p-4 shadow-sm">
                    <div>
                      <p className="text-sm font-bold">{j.service_name}</p>
                      <p className="text-xs text-muted-foreground">{j.customer_name} · {j.booking_date}</p>
                    </div>
                    <p className="text-sm font-bold text-green-600">₹{j.price || 0}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default VendorDashboard;
