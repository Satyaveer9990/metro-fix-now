import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { LogOut, Trash2, UserCheck, Edit, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { services as defaultServices, cities } from "@/data/services";
import { supabase } from "@/integrations/supabase/client";

interface BookingItem {
  id: string;
  customer_name: string;
  phone: string;
  service_type: string;
  service_name: string;
  address: string;
  city: string;
  booking_date: string;
  booking_time: string;
  status: string;
  technician_name: string | null;
  price: number | null;
}

interface Technician {
  id: string;
  name: string;
  phone: string;
  skill: string;
  city: string;
  experience: string | null;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [activeTab, setActiveTab] = useState<"bookings" | "technicians" | "services">("bookings");
  const [editPrices, setEditPrices] = useState<Record<string, Record<string, number>>>({});
  const [newTech, setNewTech] = useState({ name: "", phone: "", skill: "", city: "", experience: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionStorage.getItem("fixkaro_admin") !== "true") {
      navigate("/admin");
      return;
    }
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    setLoading(true);
    const [bookingsRes, techRes, pricesRes] = await Promise.all([
      supabase.from("bookings").select("*").order("created_at", { ascending: false }),
      supabase.from("technicians").select("*").order("created_at", { ascending: false }),
      supabase.from("service_prices").select("*"),
    ]);
    if (bookingsRes.data) setBookings(bookingsRes.data);
    if (techRes.data) setTechnicians(techRes.data);
    if (pricesRes.data) {
      const priceMap: Record<string, Record<string, number>> = {};
      pricesRes.data.forEach((p) => {
        if (!priceMap[p.service_id]) priceMap[p.service_id] = {};
        priceMap[p.service_id][p.sub_service_id] = p.price;
      });
      setEditPrices(priceMap);
    }
    setLoading(false);
  };

  const updateBookingStatus = async (id: string, status: string) => {
    const { error } = await supabase.from("bookings").update({ status }).eq("id", id);
    if (!error) {
      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      toast({ title: `Booking updated to ${status}` });
    }
  };

  const assignTechnician = async (bookingId: string, techName: string) => {
    const { error } = await supabase.from("bookings").update({ technician_name: techName, status: "Assigned" }).eq("id", bookingId);
    if (!error) {
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? { ...b, technician_name: techName, status: "Assigned" } : b)));
      toast({ title: `Technician ${techName} assigned` });
    }
  };

  const deleteBooking = async (id: string) => {
    const { error } = await supabase.from("bookings").delete().eq("id", id);
    if (!error) {
      setBookings((prev) => prev.filter((b) => b.id !== id));
      toast({ title: "Booking deleted" });
    }
  };

  const addTechnician = async () => {
    if (!newTech.name || !newTech.phone || !newTech.skill || !newTech.city) return;
    const { data, error } = await supabase.from("technicians").insert({
      name: newTech.name,
      phone: newTech.phone,
      skill: newTech.skill,
      city: newTech.city,
      experience: newTech.experience || null,
    }).select().single();
    if (!error && data) {
      setTechnicians((prev) => [data, ...prev]);
      setNewTech({ name: "", phone: "", skill: "", city: "", experience: "" });
      toast({ title: "Technician added" });
    }
  };

  const handlePriceChange = (serviceId: string, subId: string, value: string) => {
    const num = Number(value);
    if (isNaN(num)) return;
    setEditPrices((prev) => ({
      ...prev,
      [serviceId]: { ...(prev[serviceId] || {}), [subId]: num },
    }));
  };

  const savePrices = async () => {
    const upserts: { service_id: string; sub_service_id: string; price: number }[] = [];
    Object.entries(editPrices).forEach(([serviceId, subs]) => {
      Object.entries(subs).forEach(([subId, price]) => {
        upserts.push({ service_id: serviceId, sub_service_id: subId, price });
      });
    });
    if (upserts.length > 0) {
      const { error } = await supabase.from("service_prices").upsert(upserts, { onConflict: "service_id,sub_service_id" });
      if (!error) toast({ title: "Prices saved successfully" });
      else toast({ title: "Error saving prices", variant: "destructive" });
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("fixkaro_admin");
    navigate("/admin");
  };

  const statusColor: Record<string, string> = {
    Pending: "bg-warning/15 text-warning border-warning/30",
    Assigned: "bg-primary/15 text-primary border-primary/30",
    Completed: "bg-success/15 text-success border-success/30",
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="container flex h-14 items-center justify-between">
          <h1 className="text-lg font-bold text-gradient">FixKaro Admin</h1>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="mr-1 h-4 w-4" /> Logout
          </Button>
        </div>
      </header>

      <div className="border-b bg-card">
        <div className="container flex gap-1 py-1">
          {(["bookings", "technicians", "services"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors ${
                activeTab === tab ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="container py-6">
        {activeTab === "bookings" && (
          <div>
            <h2 className="mb-4 text-base font-bold">All Bookings ({bookings.length})</h2>
            {bookings.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">No bookings yet</p>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <div key={b.id} className="rounded-xl border bg-card p-4 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">{b.id.slice(0, 8)}</p>
                        <h3 className="text-sm font-bold">{b.service_name}</h3>
                        <p className="text-xs text-muted-foreground">{b.customer_name} · {b.phone}</p>
                        <p className="text-xs text-muted-foreground">{b.address}, {b.city}</p>
                        <p className="text-xs text-muted-foreground">{b.booking_date} at {b.booking_time}</p>
                        {b.technician_name && <p className="text-xs font-medium text-primary">Tech: {b.technician_name}</p>}
                      </div>
                      <Badge variant="outline" className={statusColor[b.status] || ""}>{b.status}</Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Select onValueChange={(v) => updateBookingStatus(b.id, v)}>
                        <SelectTrigger className="h-8 w-32 text-xs"><SelectValue placeholder="Status" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="Assigned">Assigned</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select onValueChange={(v) => assignTechnician(b.id, v)}>
                        <SelectTrigger className="h-8 w-40 text-xs"><SelectValue placeholder="Assign Tech" /></SelectTrigger>
                        <SelectContent>
                          {technicians.map((t) => (
                            <SelectItem key={t.id} value={t.name}>{t.name} ({t.skill})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button variant="ghost" size="sm" className="h-8 text-destructive" onClick={() => deleteBooking(b.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "technicians" && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Technicians ({technicians.length})</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm" className="rounded-full"><Plus className="mr-1 h-3.5 w-3.5" /> Add</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Add Technician</DialogTitle></DialogHeader>
                  <div className="space-y-3">
                    <div><Label className="text-xs">Name</Label><Input className="mt-1" value={newTech.name} onChange={(e) => setNewTech({ ...newTech, name: e.target.value })} /></div>
                    <div><Label className="text-xs">Phone</Label><Input className="mt-1" value={newTech.phone} onChange={(e) => setNewTech({ ...newTech, phone: e.target.value })} /></div>
                    <div>
                      <Label className="text-xs">Skill</Label>
                      <Select value={newTech.skill} onValueChange={(v) => setNewTech({ ...newTech, skill: v })}>
                        <SelectTrigger className="mt-1"><SelectValue placeholder="Select skill" /></SelectTrigger>
                        <SelectContent>
                          {["AC", "Plumber", "Electrician", "Geyser", "Refrigerator", "Washing Machine", "RO"].map((s) => (
                            <SelectItem key={s} value={s}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-xs">City</Label>
                      <Select value={newTech.city} onValueChange={(v) => setNewTech({ ...newTech, city: v })}>
                        <SelectTrigger className="mt-1"><SelectValue placeholder="Select city" /></SelectTrigger>
                        <SelectContent>
                          {cities.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div><Label className="text-xs">Experience</Label><Input className="mt-1" placeholder="e.g. 5 years" value={newTech.experience} onChange={(e) => setNewTech({ ...newTech, experience: e.target.value })} /></div>
                    <Button className="w-full rounded-full" onClick={addTechnician}>Add Technician</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <div className="space-y-3">
              {technicians.map((t) => (
                <div key={t.id} className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <UserCheck className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-bold">{t.name}</p>
                    <p className="text-xs text-muted-foreground">{t.skill} · {t.city} · {t.experience}</p>
                    <p className="text-xs text-muted-foreground">{t.phone}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "services" && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Services & Pricing</h2>
              <Button size="sm" className="rounded-full" onClick={savePrices}><Edit className="mr-1 h-3.5 w-3.5" /> Save Prices</Button>
            </div>
            <div className="space-y-4">
              {defaultServices.map((service) => (
                <div key={service.id} className="rounded-xl border bg-card p-4 shadow-sm">
                  <h3 className="mb-3 text-sm font-bold">{service.name}</h3>
                  <div className="space-y-2">
                    {service.subServices.map((sub) => (
                      <div key={sub.id} className="flex items-center justify-between gap-2">
                        <span className="flex-1 text-xs">{sub.name}</span>
                        <div className="flex items-center gap-1">
                          <span className="text-xs text-muted-foreground">₹</span>
                          <Input
                            className="h-7 w-20 text-xs"
                            type="number"
                            defaultValue={editPrices[service.id]?.[sub.id] ?? sub.price}
                            onChange={(e) => handlePriceChange(service.id, sub.id, e.target.value)}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
