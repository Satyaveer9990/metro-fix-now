import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { LogOut, Trash2, UserCheck, Plus, Image, Upload, Star, MessageSquare, Send, Tag, Users, Mail, Phone, Calendar as CalendarIcon, IndianRupee } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cities } from "@/data/services";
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

interface AdminService {
  id: string;
  slug: string;
  name: string;
  icon: string;
  starting_price: string;
  description: string;
  image_url: string | null;
}

interface AdminSubService {
  id: string;
  service_id: string;
  name: string;
  price: number;
  price_label: string;
  description: string;
  image_url: string | null;
}

interface AdminReview {
  id: string;
  sub_service_id: string;
  customer_name: string;
  rating: number;
  review_text: string;
  created_at: string;
}

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [technicians, setTechnicians] = useState<Technician[]>([]);
  const [services, setServices] = useState<AdminService[]>([]);
  const [subServices, setSubServices] = useState<AdminSubService[]>([]);
  const [activeTab, setActiveTab] = useState<"bookings" | "users" | "technicians" | "services" | "reviews" | "coupons" | "vendors">("bookings");
  const [reviews, setReviews] = useState<AdminReview[]>([]);
  const [coupons, setCoupons] = useState<any[]>([]);
  const [vendors, setVendors] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [userSearch, setUserSearch] = useState("");
  const [newVendor, setNewVendor] = useState({ name: "", phone: "", password: "", city: "", skill: "" });
  const [newCoupon, setNewCoupon] = useState({ code: "", discount_percent: 10, max_discount: "", min_order: "0", expires_at: "" });
  const [newTech, setNewTech] = useState({ name: "", phone: "", skill: "", city: "", experience: "" });
  const [newService, setNewService] = useState({ name: "", slug: "", starting_price: "₹299", description: "", icon: "Wrench" });
  const [newSubService, setNewSubService] = useState({ service_id: "", name: "", price: 0, price_label: "₹0", description: "" });
  const [newReview, setNewReview] = useState({ sub_service_id: "", customer_name: "", rating: 5, review_text: "" });
  const [loading, setLoading] = useState(true);
  const [uploadingImage, setUploadingImage] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("fixkaro_admin") !== "true") {
      navigate("/admin");
      return;
    }
    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    setLoading(true);
    const [bookingsRes, techRes, svcRes, subRes, revRes, couponRes, vendorRes] = await Promise.all([
      supabase.from("bookings").select("*").order("created_at", { ascending: false }),
      supabase.from("technicians").select("*").order("created_at", { ascending: false }),
      supabase.from("admin_services").select("*").order("created_at"),
      supabase.from("admin_sub_services").select("*").order("created_at"),
      supabase.from("reviews").select("*").order("created_at", { ascending: false }),
      supabase.from("coupons").select("*").order("created_at", { ascending: false }),
      supabase.from("vendor_accounts").select("*").order("created_at", { ascending: false }),
    ]);
    if (bookingsRes.data) setBookings(bookingsRes.data as any);
    if (techRes.data) setTechnicians(techRes.data as any);
    if (svcRes.data) setServices(svcRes.data as any);
    if (subRes.data) setSubServices(subRes.data as any);
    if (revRes.data) setReviews(revRes.data as any);
    if (couponRes.data) setCoupons(couponRes.data as any);
    if (vendorRes.data) setVendors(vendorRes.data as any);
    setLoading(false);
  };

  const fetchUsers = async () => {
    setUsersLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke("admin-list-users", {
        headers: { "x-admin-pass": "admin123" },
      });
      if (error) throw error;
      setUsers(data?.users || []);
    } catch (err: any) {
      toast({ title: "Failed to load users", description: err.message, variant: "destructive" });
    } finally {
      setUsersLoading(false);
    }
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
      setTechnicians((prev) => [data as any, ...prev]);
      setNewTech({ name: "", phone: "", skill: "", city: "", experience: "" });
      toast({ title: "Technician added" });
    }
  };

  // --- Service CRUD ---
  const uploadImage = async (file: File, folder: string): Promise<string | null> => {
    setUploadingImage(true);
    const ext = file.name.split(".").pop();
    const path = `${folder}/${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("service-images").upload(path, file);
    setUploadingImage(false);
    if (error) {
      toast({ title: "Image upload failed", variant: "destructive" });
      return null;
    }
    const { data } = supabase.storage.from("service-images").getPublicUrl(path);
    return data.publicUrl;
  };

  const addService = async () => {
    if (!newService.name || !newService.slug) return;
    const { data, error } = await supabase.from("admin_services").insert({
      name: newService.name,
      slug: newService.slug,
      starting_price: newService.starting_price,
      description: newService.description,
      icon: newService.icon,
    }).select().single();
    if (!error && data) {
      setServices((prev) => [...prev, data as any]);
      setNewService({ name: "", slug: "", starting_price: "₹299", description: "", icon: "Wrench" });
      toast({ title: "Service added" });
    }
  };

  const deleteService = async (id: string) => {
    const { error } = await supabase.from("admin_services").delete().eq("id", id);
    if (!error) {
      setServices((prev) => prev.filter((s) => s.id !== id));
      setSubServices((prev) => prev.filter((s) => s.service_id !== id));
      toast({ title: "Service deleted" });
    }
  };

  const updateServiceImage = async (id: string, file: File) => {
    const url = await uploadImage(file, "services");
    if (!url) return;
    const { error } = await supabase.from("admin_services").update({ image_url: url }).eq("id", id);
    if (!error) {
      setServices((prev) => prev.map((s) => (s.id === id ? { ...s, image_url: url } : s)));
      toast({ title: "Service image updated" });
    }
  };

  const addSubService = async () => {
    if (!newSubService.service_id || !newSubService.name) return;
    const { data, error } = await supabase.from("admin_sub_services").insert({
      service_id: newSubService.service_id,
      name: newSubService.name,
      price: newSubService.price,
      price_label: newSubService.price_label,
      description: newSubService.description,
    }).select().single();
    if (!error && data) {
      setSubServices((prev) => [...prev, data as any]);
      setNewSubService({ service_id: "", name: "", price: 0, price_label: "₹0", description: "" });
      toast({ title: "Sub-service added" });
    }
  };

  const deleteSubService = async (id: string) => {
    const { error } = await supabase.from("admin_sub_services").delete().eq("id", id);
    if (!error) {
      setSubServices((prev) => prev.filter((s) => s.id !== id));
      toast({ title: "Sub-service deleted" });
    }
  };

  const updateSubServiceImage = async (id: string, file: File) => {
    const url = await uploadImage(file, "sub-services");
    if (!url) return;
    const { error } = await supabase.from("admin_sub_services").update({ image_url: url }).eq("id", id);
    if (!error) {
      setSubServices((prev) => prev.map((s) => (s.id === id ? { ...s, image_url: url } : s)));
      toast({ title: "Sub-service image updated" });
    }
  };

  const updateSubServicePrice = async (id: string, price: number, priceLabel: string) => {
    const { error } = await supabase.from("admin_sub_services").update({ price, price_label: priceLabel }).eq("id", id);
    if (!error) {
      setSubServices((prev) => prev.map((s) => (s.id === id ? { ...s, price, price_label: priceLabel } : s)));
    }
  };

  const addReview = async () => {
    if (!newReview.sub_service_id || !newReview.customer_name) return;
    const { data, error } = await supabase.from("reviews").insert({
      sub_service_id: newReview.sub_service_id,
      customer_name: newReview.customer_name,
      rating: newReview.rating,
      review_text: newReview.review_text,
    }).select().single();
    if (!error && data) {
      setReviews((prev) => [data as any, ...prev]);
      setNewReview({ sub_service_id: "", customer_name: "", rating: 5, review_text: "" });
      toast({ title: "Review added" });
    }
  };

  const deleteReview = async (id: string) => {
    const { error } = await supabase.from("reviews").delete().eq("id", id);
    if (!error) {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      toast({ title: "Review deleted" });
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("fixkaro_admin");
    navigate("/admin");
  };

  const sendWhatsAppLead = (booking: BookingItem, techPhone?: string) => {
    const lead = `*Lead*\n\n*Customer Name :* ${booking.customer_name}\n*Phone :* ${booking.phone}\n*Service :* ${booking.service_name}\n*Work Date :* ${booking.booking_date}\n*Work Time :* ${booking.booking_time}\n*Address :* ${booking.address}, ${booking.city}${booking.price ? `\n*Price :* ₹${booking.price}` : ""}`;
    const phone = techPhone ? techPhone.replace(/\D/g, "") : "";
    const url = `https://wa.me/${phone.startsWith("91") ? phone : "91" + phone}?text=${encodeURIComponent(lead)}`;
    window.open(url, "_blank");
  };

  const statusColor: Record<string, string> = {
    Pending: "bg-warning/15 text-warning border-warning/30",
    Assigned: "bg-foreground/10 text-foreground border-foreground/20",
    Completed: "bg-success/15 text-success border-success/30",
  };

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-secondary/30">
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="container flex h-14 items-center justify-between">
          <h1 className="text-lg font-bold">FixKaro Admin</h1>
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            <LogOut className="mr-1 h-4 w-4" /> Logout
          </Button>
        </div>
      </header>

      <div className="border-b bg-card">
        <div className="container flex gap-1 overflow-x-auto py-1">
          {(["bookings", "users", "technicians", "services", "reviews", "coupons", "vendors"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                if (tab === "users" && users.length === 0) fetchUsers();
              }}
              className={`shrink-0 rounded-lg px-4 py-2 text-sm font-medium capitalize transition-colors ${
                activeTab === tab ? "bg-foreground text-background" : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className="container py-6">
        {/* ===== USERS ===== */}
        {activeTab === "users" && (
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-base font-bold flex items-center gap-2">
                <Users className="h-4 w-4" /> Registered Users ({users.length})
              </h2>
              <Button size="sm" variant="outline" onClick={fetchUsers} disabled={usersLoading}>
                {usersLoading ? "Loading..." : "Refresh"}
              </Button>
            </div>
            <Input
              placeholder="Search by name, phone or email..."
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              className="mb-4"
            />
            {usersLoading ? (
              <p className="py-10 text-center text-sm text-muted-foreground">Loading users...</p>
            ) : users.length === 0 ? (
              <p className="py-10 text-center text-sm text-muted-foreground">No registered users yet</p>
            ) : (
              <div className="space-y-3">
                {users
                  .filter((u: any) => {
                    const q = userSearch.toLowerCase().trim();
                    if (!q) return true;
                    return (
                      (u.full_name || "").toLowerCase().includes(q) ||
                      (u.email || "").toLowerCase().includes(q) ||
                      (u.phone || "").toLowerCase().includes(q)
                    );
                  })
                  .map((u: any) => (
                    <div key={u.id} className="rounded-xl border bg-card p-4 shadow-sm">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0 flex-1">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                            <span className="text-sm font-bold text-primary">
                              {(u.full_name || u.email || "?").charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-bold truncate">{u.full_name || "(No name)"}</p>
                              {u.email_confirmed && (
                                <Badge variant="outline" className="bg-success/15 text-success border-success/30 text-[10px]">
                                  Verified
                                </Badge>
                              )}
                            </div>
                            {u.email && (
                              <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground truncate">
                                <Mail className="h-3 w-3 shrink-0" /> {u.email}
                              </p>
                            )}
                            {u.phone && (
                              <p className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Phone className="h-3 w-3 shrink-0" /> {u.phone}
                              </p>
                            )}
                            <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted-foreground/80">
                              <CalendarIcon className="h-3 w-3 shrink-0" />
                              Joined {new Date(u.created_at).toLocaleDateString()}
                              {u.last_sign_in_at && (
                                <span className="ml-1">· Last login {new Date(u.last_sign_in_at).toLocaleDateString()}</span>
                              )}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2 border-t pt-3">
                        <div className="text-center">
                          <p className="text-base font-bold">{u.bookings_count}</p>
                          <p className="text-[10px] text-muted-foreground">Total Bookings</p>
                        </div>
                        <div className="text-center">
                          <p className="text-base font-bold text-success">{u.completed_count}</p>
                          <p className="text-[10px] text-muted-foreground">Completed</p>
                        </div>
                        <div className="text-center">
                          <p className="flex items-center justify-center text-base font-bold">
                            <IndianRupee className="h-3 w-3" />
                            {u.total_spent}
                          </p>
                          <p className="text-[10px] text-muted-foreground">Total Spent</p>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* ===== BOOKINGS ===== */}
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
                        {b.technician_name && <p className="text-xs font-medium">Tech: {b.technician_name}</p>}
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
                        <SelectTrigger className="h-8 w-40 text-xs"><SelectValue placeholder="Assign Vendor" /></SelectTrigger>
                        <SelectContent>
                          {vendors.filter((v: any) => v.is_active).map((v: any) => (
                            <SelectItem key={v.id} value={v.name}>{v.name} ({v.skill})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button variant="ghost" size="sm" className="h-8 text-destructive" onClick={() => deleteBooking(b.id)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                      {b.technician_name ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1 border-green-600 text-green-600 hover:bg-green-50"
                          onClick={() => {
                            const v = vendors.find((vd: any) => vd.name === b.technician_name);
                            sendWhatsAppLead(b, v?.phone);
                          }}
                        >
                          <Send className="h-3.5 w-3.5" /> WhatsApp
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-8 gap-1 border-green-600 text-green-600 hover:bg-green-50"
                          onClick={() => sendWhatsAppLead(b)}
                        >
                          <Send className="h-3.5 w-3.5" /> WhatsApp
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ===== TECHNICIANS ===== */}
        {activeTab === "technicians" && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Technicians ({technicians.length})</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm"><Plus className="mr-1 h-3.5 w-3.5" /> Add</Button>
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
                    <Button className="w-full" onClick={addTechnician}>Add Technician</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <div className="space-y-3">
              {technicians.map((t) => (
                <div key={t.id} className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary">
                    <UserCheck className="h-5 w-5" />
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

        {/* ===== SERVICES ===== */}
        {activeTab === "services" && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Services ({services.length})</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm"><Plus className="mr-1 h-3.5 w-3.5" /> Add Service</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Add New Service</DialogTitle></DialogHeader>
                  <div className="space-y-3">
                    <div><Label className="text-xs">Name</Label><Input className="mt-1" placeholder="AC Service" value={newService.name} onChange={(e) => setNewService({ ...newService, name: e.target.value })} /></div>
                    <div><Label className="text-xs">Slug (URL)</Label><Input className="mt-1" placeholder="ac-service" value={newService.slug} onChange={(e) => setNewService({ ...newService, slug: e.target.value.toLowerCase().replace(/\s+/g, "-") })} /></div>
                    <div><Label className="text-xs">Starting Price</Label><Input className="mt-1" placeholder="₹299" value={newService.starting_price} onChange={(e) => setNewService({ ...newService, starting_price: e.target.value })} /></div>
                    <div><Label className="text-xs">Description</Label><Input className="mt-1" placeholder="Short description" value={newService.description} onChange={(e) => setNewService({ ...newService, description: e.target.value })} /></div>
                    <div>
                      <Label className="text-xs">Icon</Label>
                      <Select value={newService.icon} onValueChange={(v) => setNewService({ ...newService, icon: v })}>
                        <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {["Snowflake", "Droplets", "Flame", "Zap", "Wrench", "WashingMachine", "GlassWater"].map((i) => (
                            <SelectItem key={i} value={i}>{i}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button className="w-full" onClick={addService}>Add Service</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            <div className="space-y-4">
              {services.map((svc) => (
                <div key={svc.id} className="rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    {svc.image_url ? (
                      <img src={svc.image_url} alt={svc.name} className="h-14 w-14 rounded-lg object-cover" />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-secondary">
                        <Image className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold">{svc.name}</h3>
                        <div className="flex gap-1">
                          <label className="cursor-pointer">
                            <input type="file" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files?.[0]) updateServiceImage(svc.id, e.target.files[0]); }} />
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-secondary"><Upload className="h-3.5 w-3.5" /></span>
                          </label>
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive" onClick={() => deleteService(svc.id)}>
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">{svc.starting_price} · {svc.description}</p>
                    </div>
                  </div>

                  {/* Sub-services */}
                  <div className="mt-3 space-y-2">
                    {subServices.filter((s) => s.service_id === svc.id).map((sub) => (
                      <div key={sub.id} className="flex items-center gap-2 rounded-lg border p-2">
                        {sub.image_url ? (
                          <img src={sub.image_url} alt={sub.name} className="h-10 w-10 rounded object-cover" />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded bg-muted text-xs">🔧</div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-semibold truncate">{sub.name}</p>
                          <div className="flex gap-2 mt-1">
                            <Input
                              className="h-6 w-16 text-xs"
                              type="number"
                              defaultValue={sub.price}
                              onBlur={(e) => {
                                const p = Number(e.target.value);
                                if (p > 0) updateSubServicePrice(sub.id, p, `₹${p.toLocaleString()}`);
                              }}
                            />
                          </div>
                        </div>
                        <label className="cursor-pointer">
                          <input type="file" accept="image/*" className="hidden" onChange={(e) => { if (e.target.files?.[0]) updateSubServiceImage(sub.id, e.target.files[0]); }} />
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md hover:bg-secondary"><Upload className="h-3 w-3" /></span>
                        </label>
                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-destructive" onClick={() => deleteSubService(sub.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>

                  {/* Add sub-service inline */}
                  <div className="mt-3 flex gap-2">
                    <Input
                      className="h-8 flex-1 text-xs"
                      placeholder="Sub-service name"
                      value={newSubService.service_id === svc.id ? newSubService.name : ""}
                      onChange={(e) => setNewSubService({ ...newSubService, service_id: svc.id, name: e.target.value })}
                    />
                    <Input
                      className="h-8 w-20 text-xs"
                      type="number"
                      placeholder="Price"
                      value={newSubService.service_id === svc.id ? newSubService.price || "" : ""}
                      onChange={(e) => setNewSubService({ ...newSubService, service_id: svc.id, price: Number(e.target.value), price_label: `₹${e.target.value}` })}
                    />
                    <Button size="sm" className="h-8" onClick={addSubService} disabled={newSubService.service_id !== svc.id || !newSubService.name}>
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {uploadingImage && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80">
                <p className="text-sm font-medium">Uploading image...</p>
              </div>
            )}
          </div>
        )}

        {/* ===== REVIEWS ===== */}
        {activeTab === "reviews" && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Reviews ({reviews.length})</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm"><Plus className="mr-1 h-3.5 w-3.5" /> Add Review</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Add Review</DialogTitle></DialogHeader>
                  <div className="space-y-3">
                    <div>
                      <Label className="text-xs">Service → Sub-Service</Label>
                      <Select value={newReview.sub_service_id} onValueChange={(v) => setNewReview({ ...newReview, sub_service_id: v })}>
                        <SelectTrigger className="mt-1"><SelectValue placeholder="Select sub-service" /></SelectTrigger>
                        <SelectContent>
                          {services.map((svc) => (
                            subServices.filter((sub) => sub.service_id === svc.id).map((sub) => (
                              <SelectItem key={sub.id} value={sub.id}>{svc.name} → {sub.name}</SelectItem>
                            ))
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div><Label className="text-xs">Customer Name</Label><Input className="mt-1" placeholder="Rahul Sharma" value={newReview.customer_name} onChange={(e) => setNewReview({ ...newReview, customer_name: e.target.value })} /></div>
                    <div>
                      <Label className="text-xs">Rating</Label>
                      <div className="mt-1 flex gap-1">
                        {[1, 2, 3, 4, 5].map((r) => (
                          <button key={r} onClick={() => setNewReview({ ...newReview, rating: r })} className="p-0.5">
                            <Star className={`h-6 w-6 ${r <= newReview.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                          </button>
                        ))}
                      </div>
                    </div>
                    <div><Label className="text-xs">Review Text</Label><Input className="mt-1" placeholder="Great service..." value={newReview.review_text} onChange={(e) => setNewReview({ ...newReview, review_text: e.target.value })} /></div>
                    <Button className="w-full" onClick={addReview}>Add Review</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <div className="space-y-3">
              {reviews.map((r) => {
                const sub = subServices.find((s) => s.id === r.sub_service_id);
                const svc = sub ? services.find((s) => s.id === sub.service_id) : null;
                return (
                  <div key={r.id} className="flex items-start gap-3 rounded-xl border bg-card p-4 shadow-sm">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary">
                      <MessageSquare className="h-5 w-5" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold">{r.customer_name}</p>
                      <p className="text-xs text-muted-foreground">{svc?.name} → {sub?.name}</p>
                      <div className="mt-0.5 flex gap-0.5">
                        {[1, 2, 3, 4, 5].map((s) => (
                          <Star key={s} className={`h-3 w-3 ${s <= r.rating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                        ))}
                      </div>
                      {r.review_text && <p className="mt-1 text-xs text-muted-foreground">{r.review_text}</p>}
                    </div>
                    <Button variant="ghost" size="sm" className="h-7 w-7 shrink-0 p-0 text-destructive" onClick={() => deleteReview(r.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                );
              })}
              {reviews.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No reviews yet</p>}
            </div>
          </div>
        )}
        {/* ===== COUPONS ===== */}
        {activeTab === "coupons" && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Coupons ({coupons.length})</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm"><Plus className="mr-1 h-3.5 w-3.5" /> Add Coupon</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Create Coupon</DialogTitle></DialogHeader>
                  <div className="space-y-3">
                    <div><Label className="text-xs">Coupon Code</Label><Input className="mt-1 uppercase" placeholder="e.g. SAVE20" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })} maxLength={20} /></div>
                    <div><Label className="text-xs">Discount %</Label><Input className="mt-1" type="number" min={1} max={100} value={newCoupon.discount_percent} onChange={(e) => setNewCoupon({ ...newCoupon, discount_percent: Number(e.target.value) })} /></div>
                    <div><Label className="text-xs">Max Discount (₹) — leave empty for no limit</Label><Input className="mt-1" type="number" placeholder="e.g. 200" value={newCoupon.max_discount} onChange={(e) => setNewCoupon({ ...newCoupon, max_discount: e.target.value })} /></div>
                    <div><Label className="text-xs">Min Order (₹)</Label><Input className="mt-1" type="number" placeholder="0" value={newCoupon.min_order} onChange={(e) => setNewCoupon({ ...newCoupon, min_order: e.target.value })} /></div>
                    <div><Label className="text-xs">Expires At (optional)</Label><Input className="mt-1" type="date" value={newCoupon.expires_at} onChange={(e) => setNewCoupon({ ...newCoupon, expires_at: e.target.value })} /></div>
                    <Button className="w-full" onClick={async () => {
                      if (!newCoupon.code) return;
                      const insertData: any = {
                        code: newCoupon.code,
                        discount_percent: newCoupon.discount_percent,
                        min_order: Number(newCoupon.min_order) || 0,
                        is_active: true,
                      };
                      if (newCoupon.max_discount) insertData.max_discount = Number(newCoupon.max_discount);
                      if (newCoupon.expires_at) insertData.expires_at = new Date(newCoupon.expires_at).toISOString();
                      const { data, error } = await supabase.from("coupons").insert(insertData).select().single();
                      if (!error && data) {
                        setCoupons((prev) => [data as any, ...prev]);
                        setNewCoupon({ code: "", discount_percent: 10, max_discount: "", min_order: "0", expires_at: "" });
                        toast({ title: "Coupon created" });
                      } else {
                        toast({ title: "Failed to create coupon", description: error?.message, variant: "destructive" });
                      }
                    }}>Create Coupon</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <div className="space-y-3">
              {coupons.map((c) => (
                <div key={c.id} className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10">
                    <Tag className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold">{c.code}</p>
                      <Badge variant={c.is_active ? "default" : "secondary"}>{c.is_active ? "Active" : "Inactive"}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {c.discount_percent}% off
                      {c.max_discount ? ` · Max ₹${c.max_discount}` : ""}
                      {c.min_order > 0 ? ` · Min ₹${c.min_order}` : ""}
                      {c.expires_at ? ` · Expires ${new Date(c.expires_at).toLocaleDateString()}` : ""}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={async () => {
                        const newStatus = !c.is_active;
                        const { error } = await supabase.from("coupons").update({ is_active: newStatus }).eq("id", c.id);
                        if (!error) {
                          setCoupons((prev) => prev.map((x: any) => x.id === c.id ? { ...x, is_active: newStatus } : x));
                          toast({ title: newStatus ? "Coupon activated" : "Coupon deactivated" });
                        }
                      }}
                    >
                      {c.is_active ? "Disable" : "Enable"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-destructive"
                      onClick={async () => {
                        const { error } = await supabase.from("coupons").delete().eq("id", c.id);
                        if (!error) {
                          setCoupons((prev) => prev.filter((x: any) => x.id !== c.id));
                          toast({ title: "Coupon deleted" });
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
              {coupons.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No coupons yet</p>}
            </div>
          </div>
        )}

        {/* ===== VENDORS ===== */}
        {activeTab === "vendors" && (
          <div>
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold">Vendors ({vendors.length})</h2>
              <Dialog>
                <DialogTrigger asChild>
                  <Button size="sm"><Plus className="mr-1 h-3.5 w-3.5" /> Add Vendor</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader><DialogTitle>Create Vendor Account</DialogTitle></DialogHeader>
                  <div className="space-y-3">
                    <div><Label className="text-xs">Name</Label><Input className="mt-1" placeholder="Vendor Name" value={newVendor.name} onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })} /></div>
                    <div><Label className="text-xs">Phone</Label><Input className="mt-1" placeholder="9876543210" value={newVendor.phone} onChange={(e) => setNewVendor({ ...newVendor, phone: e.target.value })} maxLength={10} /></div>
                    <div><Label className="text-xs">Password</Label><Input className="mt-1" placeholder="Set password" value={newVendor.password} onChange={(e) => setNewVendor({ ...newVendor, password: e.target.value })} /></div>
                    <div>
                      <Label className="text-xs">Skill</Label>
                      <Select value={newVendor.skill} onValueChange={(v) => setNewVendor({ ...newVendor, skill: v })}>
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
                      <Select value={newVendor.city} onValueChange={(v) => setNewVendor({ ...newVendor, city: v })}>
                        <SelectTrigger className="mt-1"><SelectValue placeholder="Select city" /></SelectTrigger>
                        <SelectContent>
                          {cities.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button className="w-full" onClick={async () => {
                      if (!newVendor.name || !newVendor.phone || !newVendor.password || !newVendor.skill || !newVendor.city) return;
                      const { data, error } = await supabase.from("vendor_accounts").insert({
                        name: newVendor.name,
                        phone: newVendor.phone,
                        password: newVendor.password,
                        skill: newVendor.skill,
                        city: newVendor.city,
                      }).select().single();
                      if (!error && data) {
                        setVendors((prev) => [data as any, ...prev]);
                        setNewVendor({ name: "", phone: "", password: "", city: "", skill: "" });
                        toast({ title: "Vendor created" });
                      } else {
                        toast({ title: "Failed", description: error?.message, variant: "destructive" });
                      }
                    }}>Create Vendor</Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
            <div className="space-y-3">
              {vendors.map((v: any) => (
                <div key={v.id} className="flex items-center gap-3 rounded-xl border bg-card p-4 shadow-sm">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                    <UserCheck className="h-5 w-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold">{v.name}</p>
                      <Badge variant={v.is_active ? "default" : "secondary"}>{v.is_active ? "Active" : "Inactive"}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{v.skill} · {v.city} · {v.phone}</p>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={async () => {
                        const newStatus = !v.is_active;
                        const { error } = await supabase.from("vendor_accounts").update({ is_active: newStatus }).eq("id", v.id);
                        if (!error) {
                          setVendors((prev) => prev.map((x: any) => x.id === v.id ? { ...x, is_active: newStatus } : x));
                          toast({ title: newStatus ? "Vendor activated" : "Vendor deactivated" });
                        }
                      }}
                    >
                      {v.is_active ? "Disable" : "Enable"}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 w-7 p-0 text-destructive"
                      onClick={async () => {
                        const { error } = await supabase.from("vendor_accounts").delete().eq("id", v.id);
                        if (!error) {
                          setVendors((prev) => prev.filter((x: any) => x.id !== v.id));
                          toast({ title: "Vendor deleted" });
                        }
                      }}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              ))}
              {vendors.length === 0 && <p className="py-10 text-center text-sm text-muted-foreground">No vendors yet</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;
