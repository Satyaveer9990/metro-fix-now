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

interface BookingItem {
  id: string;
  customerName: string;
  phone: string;
  serviceType: string;
  serviceName: string;
  address: string;
  city: string;
  bookingDate: string;
  bookingTime: string;
  status: string;
  technicianName?: string;
  price?: number;
}

interface Technician {
  id: string;
  name: string;
  phone: string;
  skill: string;
  city: string;
  experience: string;
}

const defaultTechnicians: Technician[] = [
  { id: "T1", name: "Manoj Kumar", phone: "9876543210", skill: "AC", city: "Delhi", experience: "5 years" },
  { id: "T2", name: "Suresh Yadav", phone: "9876543211", skill: "Plumber", city: "Noida", experience: "3 years" },
  { id: "T3", name: "Ravi Singh", phone: "9876543212", skill: "Electrician", city: "Gurgaon", experience: "7 years" },
];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [activeTab, setActiveTab] = useState<"bookings" | "technicians" | "services">("bookings");
  const [editPrices, setEditPrices] = useState<Record<string, Record<string, number>>>({});

  // New technician form
  const [newTech, setNewTech] = useState({ name: "", phone: "", skill: "", city: "", experience: "" });

  useEffect(() => {
    if (sessionStorage.getItem("fixkaro_admin") !== "true") {
      navigate("/admin");
      return;
    }
    setBookings(JSON.parse(localStorage.getItem("fixkaro_bookings") || "[]"));
    setTechnicians(JSON.parse(localStorage.getItem("fixkaro_technicians") || JSON.stringify(defaultTechnicians)));
  }, [navigate]);

  const updateBookingStatus = (id: string, status: string) => {
    const updated = bookings.map((b) => (b.id === id ? { ...b, status } : b));
    setBookings(updated);
    localStorage.setItem("fixkaro_bookings", JSON.stringify(updated));
    toast({ title: `Booking ${id} updated to ${status}` });
  };

  const assignTechnician = (bookingId: string, techName: string) => {
    const updated = bookings.map((b) => (b.id === bookingId ? { ...b, technicianName: techName, status: "Assigned" } : b));
    setBookings(updated);
    localStorage.setItem("fixkaro_bookings", JSON.stringify(updated));
    toast({ title: `Technician ${techName} assigned` });
  };

  const deleteBooking = (id: string) => {
    const updated = bookings.filter((b) => b.id !== id);
    setBookings(updated);
    localStorage.setItem("fixkaro_bookings", JSON.stringify(updated));
    toast({ title: "Booking deleted" });
  };

  const addTechnician = () => {
    if (!newTech.name || !newTech.phone || !newTech.skill || !newTech.city) return;
    const tech: Technician = { ...newTech, id: `T${Date.now()}` };
    const updated = [...technicians, tech];
    setTechnicians(updated);
    localStorage.setItem("fixkaro_technicians", JSON.stringify(updated));
    setNewTech({ name: "", phone: "", skill: "", city: "", experience: "" });
    toast({ title: "Technician added" });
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

  const handlePriceChange = (serviceId: string, subId: string, value: string) => {
    const num = Number(value);
    if (isNaN(num)) return;
    setEditPrices((prev) => ({
      ...prev,
      [serviceId]: { ...(prev[serviceId] || {}), [subId]: num },
    }));
  };

  const savePrices = () => {
    localStorage.setItem("fixkaro_price_overrides", JSON.stringify(editPrices));
    toast({ title: "Prices saved successfully" });
  };

  return (
    <div className="min-h-screen bg-secondary/30">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="container flex h-14 items-center justify-between">
          <h1 className="text-lg font-bold text-gradient">FixKaro Admin</h1>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="mr-1 h-4 w-4" /> Logout
          </Button>
        </div>
      </header>

      {/* Tabs */}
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
        {/* BOOKINGS TAB */}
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
                        <p className="text-xs text-muted-foreground">{b.id}</p>
                        <h3 className="text-sm font-bold">{b.serviceName}</h3>
                        <p className="text-xs text-muted-foreground">{b.customerName} · {b.phone}</p>
                        <p className="text-xs text-muted-foreground">{b.address}, {b.city}</p>
                        <p className="text-xs text-muted-foreground">{b.bookingDate} at {b.bookingTime}</p>
                        {b.technicianName && <p className="text-xs font-medium text-primary">Tech: {b.technicianName}</p>}
                      </div>
                      <Badge variant="outline" className={statusColor[b.status] || ""}>{b.status}</Badge>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Select onValueChange={(v) => updateBookingStatus(b.id, v)}>
                        <SelectTrigger className="h-8 w-32 text-xs">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Pending">Pending</SelectItem>
                          <SelectItem value="Assigned">Assigned</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select onValueChange={(v) => assignTechnician(b.id, v)}>
                        <SelectTrigger className="h-8 w-40 text-xs">
                          <SelectValue placeholder="Assign Tech" />
                        </SelectTrigger>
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

        {/* TECHNICIANS TAB */}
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

        {/* SERVICES TAB - Price editing */}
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
