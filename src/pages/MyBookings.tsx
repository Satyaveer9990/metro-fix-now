import { useState, useEffect } from "react";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import { Badge } from "@/components/ui/badge";
import { CalendarCheck, Clock, User } from "lucide-react";
import { motion } from "framer-motion";

interface BookingItem {
  id: string;
  serviceName: string;
  bookingDate: string;
  bookingTime: string;
  status: string;
  technicianName?: string;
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

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("fixkaro_bookings") || "[]");
    setBookings(stored.reverse());
  }, []);

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Header />
      <div className="container py-6">
        <h1 className="mb-5 text-xl font-bold">My Bookings</h1>

        {bookings.length === 0 ? (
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
                  <h3 className="text-sm font-bold">{b.serviceName}</h3>
                  <Badge variant="outline" className={statusColor[b.status] || ""}>
                    {b.status}
                  </Badge>
                </div>
                <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                  <div className="flex items-center gap-1.5">
                    <CalendarCheck className="h-3.5 w-3.5" />
                    {b.bookingDate} at {b.bookingTime}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    {b.city} · {b.address}
                  </div>
                  {b.technicianName && (
                    <div className="flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" />
                      Technician: <span className="font-medium text-foreground">{b.technicianName}</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
};

export default MyBookings;
