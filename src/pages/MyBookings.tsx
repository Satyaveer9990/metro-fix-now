import { useState, useEffect } from "react";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarCheck, Clock, User, MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";

interface BookingItem {
  id: string;
  service_name: string;
  booking_date: string;
  booking_time: string;
  status: string;
  technician_name: string | null;
  city: string;
  address: string;
}

const statusColor: Record<string, string> = {
  Pending: "bg-warning/15 text-warning border-warning/30",
  Assigned: "bg-primary/15 text-primary border-primary/30",
  Completed: "bg-success/15 text-success border-success/30",
};

const MyBookings = () => {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchBookings = async () => {
      const savedPhones: string[] = JSON.parse(localStorage.getItem("fixkaro_phones") || "[]");
      if (savedPhones.length === 0) {
        setBookings([]);
        setLoading(false);
        return;
      }
      const { data, error } = await supabase
        .from("bookings")
        .select("id, service_name, booking_date, booking_time, status, technician_name, city, address")
        .in("phone", savedPhones)
        .order("created_at", { ascending: false });
      if (!error && data) setBookings(data);
      setLoading(false);
    };
    fetchBookings();
  }, []);

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Header />
      <div className="container py-6">
        <h1 className="mb-5 text-xl font-bold">My Bookings</h1>

        {loading ? (
          <div className="py-16 text-center text-sm text-muted-foreground">Loading...</div>
        ) : bookings.length === 0 ? (
          <div className="flex flex-col items-center py-16 text-center">
            <CalendarCheck className="h-16 w-16 text-muted-foreground/30" />
            <p className="mt-4 text-sm text-muted-foreground">No bookings yet. Book a service to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {bookings.map((b, i) => (
              <motion.div
                key={b.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-xl border bg-card p-4 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <h3 className="text-sm font-bold">{b.service_name}</h3>
                  <Badge variant="outline" className={statusColor[b.status] || ""}>
                    {b.status}
                  </Badge>
                </div>
                <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <CalendarCheck className="h-3.5 w-3.5" />
                    {b.booking_date} at {b.booking_time}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {b.city} · {b.address}
                  </div>
                  {b.technician_name && (
                    <div className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" />
                      Technician: <span className="font-medium text-foreground">{b.technician_name}</span>
                    </div>
                  )}
                </div>
                {b.status === "Assigned" && (
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3 gap-1"
                    onClick={() => navigate(`/track?booking=${b.id}&address=${encodeURIComponent(b.address + ", " + b.city)}`)}
                  >
                    <MapPin className="h-3.5 w-3.5" /> Track Vendor
                  </Button>
                )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <Footer />
      <BottomNav />
    </div>
  );
};

export default MyBookings;
