import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import AddressAutocomplete from "@/components/AddressAutocomplete";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, CalendarIcon, MapPin, CheckCircle2, Clock, Minus, Plus, Trash2, ShoppingCart, Tag, Building, Navigation } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { cities } from "@/data/services";
import { motion, AnimatePresence } from "framer-motion";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useCart } from "@/contexts/CartContext";

const timeSlots = [
  "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM",
  "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM",
  "05:00 PM", "06:00 PM", "07:00 PM",
];

const BookingPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { items, totalPrice, totalItems, updateQuantity, removeItem, clearCart } = useCart();

  const directName = searchParams.get("name");
  const directPrice = searchParams.get("price");
  const directSlug = searchParams.get("service");

  const hasCartItems = items.length > 0;
  const displayItems = hasCartItems
    ? items
    : directName
      ? [{ id: "direct", name: directName, price: Number(directPrice) || 0, price_label: `₹${directPrice}+`, image_url: null, serviceSlug: directSlug || "", quantity: 1 }]
      : [];

  const [step, setStep] = useState(1);
  const [flatNo, setFlatNo] = useState("");
  const [address, setAddress] = useState("");
  const [landmark, setLandmark] = useState("");
  const [city, setCity] = useState("");
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [loading, setLoading] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  // Force login before booking
  useEffect(() => {
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (!session) {
        navigate(`/auth?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`, { replace: true });
        return;
      }
      // Auto-fill from profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, phone")
        .eq("user_id", session.user.id)
        .maybeSingle();
      if (profile) {
        if (profile.full_name) setName(profile.full_name);
        if (profile.phone) setPhone(profile.phone);
      }
      setAuthChecked(true);
    });
  }, [navigate]);

  // Promo code state
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState<{ code: string; discount_percent: number; max_discount: number | null } | null>(null);
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoError, setPromoError] = useState("");

  const rawTotal = hasCartItems ? totalPrice : Number(directPrice) || 0;
  
  // Calculate discount
  let discountAmount = 0;
  if (promoApplied) {
    discountAmount = Math.round((rawTotal * promoApplied.discount_percent) / 100);
    if (promoApplied.max_discount && discountAmount > promoApplied.max_discount) {
      discountAmount = promoApplied.max_discount;
    }
  }
  const finalTotal = rawTotal - discountAmount;

  const serviceNames = displayItems.map((i) => i.name).join(", ");
  const totalSteps = 4;

  const fullAddress = [flatNo, address, landmark].filter(Boolean).join(", ");

  const canProceed = () => {
    switch (step) {
      case 1: return displayItems.length > 0;
      case 2: return address.trim().length > 3 && city.length > 0;
      case 3: return !!date && !!time;
      case 4: return name.trim().length > 1 && /^[6-9]\d{9}$/.test(phone);
      default: return true;
    }
  };

  const applyPromoCode = async () => {
    if (!promoCode.trim()) return;
    setPromoLoading(true);
    setPromoError("");
    try {
      const { data, error } = await supabase
        .from("coupons")
        .select("*")
        .eq("code", promoCode.trim().toUpperCase())
        .eq("is_active", true)
        .single();

      if (error || !data) {
        setPromoError("Invalid or expired coupon code");
        setPromoApplied(null);
        return;
      }

      if (data.expires_at && new Date(data.expires_at) < new Date()) {
        setPromoError("This coupon has expired");
        setPromoApplied(null);
        return;
      }

      if (data.min_order && rawTotal < Number(data.min_order)) {
        setPromoError(`Minimum order ₹${data.min_order} required`);
        setPromoApplied(null);
        return;
      }

      setPromoApplied({
        code: data.code,
        discount_percent: data.discount_percent,
        max_discount: data.max_discount ? Number(data.max_discount) : null,
      });
      toast({ title: "Coupon Applied! 🎉", description: `${data.discount_percent}% discount applied` });
    } catch {
      setPromoError("Something went wrong");
    } finally {
      setPromoLoading(false);
    }
  };

  const removePromo = () => {
    setPromoApplied(null);
    setPromoCode("");
    setPromoError("");
  };

  const handleConfirm = async () => {
    setLoading(true);
    try {
      const bookings = displayItems.map((item) => ({
        customer_name: name,
        phone,
        service_type: item.serviceSlug,
        service_name: item.name,
        address: fullAddress,
        city,
        booking_date: date ? format(date, "yyyy-MM-dd") : "",
        booking_time: time,
        payment_method: paymentMethod,
        price: item.price * (item.quantity || 1),
      }));

      const { error } = await supabase.from("bookings").insert(bookings);
      if (error) throw error;

      const savedPhones: string[] = JSON.parse(localStorage.getItem("fixkaro_phones") || "[]");
      if (!savedPhones.includes(phone)) {
        savedPhones.push(phone);
        localStorage.setItem("fixkaro_phones", JSON.stringify(savedPhones));
      }

      clearCart();
      setStep(6);
      toast({ title: "Booking Confirmed! 🎉", description: `${displayItems.length} service(s) booked for ${date ? format(date, "PPP") : ""} at ${time}` });
    } catch (err) {
      console.error(err);
      toast({ title: "Booking failed", description: "Please try again", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  if (displayItems.length === 0 && step === 1) {
    return (
      <div className="min-h-screen pb-20 md:pb-0">
        <Header />
        <div className="container flex flex-col items-center justify-center py-20 text-center">
          <ShoppingCart className="h-16 w-16 text-muted-foreground/30" />
          <h2 className="mt-4 text-lg font-bold">Your cart is empty</h2>
          <p className="mt-1 text-sm text-muted-foreground">Add services to get started</p>
          <Button className="mt-6 rounded-full" onClick={() => navigate("/")}>Browse Services</Button>
        </div>
        <BottomNav />
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Header />

      {/* Top bar */}
      <div className="border-b bg-card">
        <div className="container flex items-center gap-3 py-4">
          <button onClick={() => (step > 1 && step < 6 ? setStep(step - 1) : navigate(-1))} className="rounded-full p-1.5 hover:bg-secondary">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-base font-bold">{step === 6 ? "Booking Confirmed" : "Book Services"}</h1>
            {step < 6 && <p className="text-xs text-muted-foreground">Step {step} of {totalSteps + 1}</p>}
          </div>
        </div>
        {step < 6 && (
          <div className="container pb-3">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(step / (totalSteps + 1)) * 100}%` }} />
            </div>
          </div>
        )}
      </div>

      <div className="container py-6">
        <AnimatePresence mode="wait">
          {/* Step 1: Cart Review + Promo Code */}
          {step === 1 && (
            <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <ShoppingCart className="h-4 w-4 text-primary" /> Review Your Cart
              </div>
              <div className="flex flex-col divide-y rounded-xl border bg-card">
                {displayItems.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-4">
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} className="h-14 w-14 rounded-lg object-cover" />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-muted text-lg">🔧</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{item.name}</p>
                      <p className="text-sm font-bold text-primary">₹{item.price * item.quantity}</p>
                    </div>
                    {hasCartItems && (
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full border text-muted-foreground hover:bg-secondary"
                        >
                          {item.quantity === 1 ? <Trash2 className="h-3.5 w-3.5" /> : <Minus className="h-3.5 w-3.5" />}
                        </button>
                        <span className="w-5 text-center text-sm font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center rounded-full border text-muted-foreground hover:bg-secondary"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Promo Code Section */}
              <div className="rounded-xl border bg-card p-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold">
                  <Tag className="h-4 w-4 text-primary" /> Promo Code
                </div>
                {promoApplied ? (
                  <div className="flex items-center justify-between rounded-lg border border-green-500/30 bg-green-50 dark:bg-green-950/20 p-3">
                    <div>
                      <p className="text-sm font-bold text-green-700 dark:text-green-400">{promoApplied.code}</p>
                      <p className="text-xs text-green-600 dark:text-green-500">{promoApplied.discount_percent}% off · You save ₹{discountAmount}</p>
                    </div>
                    <button onClick={removePromo} className="text-xs font-medium text-destructive hover:underline">Remove</button>
                  </div>
                ) : (
                  <div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Enter coupon code"
                        value={promoCode}
                        onChange={(e) => { setPromoCode(e.target.value.toUpperCase()); setPromoError(""); }}
                        className="flex-1 uppercase"
                        maxLength={20}
                      />
                      <Button variant="outline" size="sm" onClick={applyPromoCode} disabled={promoLoading || !promoCode.trim()}>
                        {promoLoading ? "..." : "Apply"}
                      </Button>
                    </div>
                    {promoError && <p className="mt-1.5 text-xs text-destructive">{promoError}</p>}
                  </div>
                )}
              </div>

              {/* Total */}
              <div className="rounded-xl bg-secondary p-4 space-y-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">₹{rawTotal}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-green-600">
                    <span>Discount ({promoApplied?.code})</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-border pt-1">
                  <span className="text-sm font-bold">Total</span>
                  <span className="text-lg font-bold">₹{finalTotal}</span>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 2: Address */}
          {step === 2 && (
            <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <MapPin className="h-4 w-4 text-primary" /> Enter Your Location
              </div>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="flatNo" className="text-xs flex items-center gap-1.5">
                    <Building className="h-3.5 w-3.5 text-muted-foreground" /> Flat No / House No
                  </Label>
                  <Input id="flatNo" placeholder="e.g. B-204, Flat 12" value={flatNo} onChange={(e) => setFlatNo(e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="address" className="text-xs flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-muted-foreground" /> Street / Colony / Area
                  </Label>
                  <div className="mt-1">
                    <AddressAutocomplete
                      id="address"
                      value={address}
                      onChange={setAddress}
                      placeholder="Type 3+ letters or use 📍 current location"
                    />
                  </div>
                  <p className="mt-1 text-[10px] text-muted-foreground">
                    Tip: 📍 button dabao current location ke liye, ya 3+ akshar likho suggestions ke liye
                  </p>
                </div>
                <div>
                  <Label htmlFor="landmark" className="text-xs flex items-center gap-1.5">
                    <Navigation className="h-3.5 w-3.5 text-muted-foreground" /> Near Landmark
                  </Label>
                  <Input id="landmark" placeholder="Near school, hospital, metro station" value={landmark} onChange={(e) => setLandmark(e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label className="text-xs">City</Label>
                  <Select value={city} onValueChange={setCity}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Select city" /></SelectTrigger>
                    <SelectContent>
                      {cities.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 3: Date & Time */}
          {step === 3 && (
            <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CalendarIcon className="h-4 w-4 text-primary" /> Select Date & Time
              </div>
              <div>
                <Label className="text-xs">Date</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className={cn("mt-1 w-full justify-start text-left font-normal", !date && "text-muted-foreground")}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {date ? format(date, "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar mode="single" selected={date} onSelect={setDate} disabled={(d) => d < new Date()} initialFocus className="p-3 pointer-events-auto" />
                  </PopoverContent>
                </Popover>
              </div>
              <div>
                <Label className="text-xs">Time Slot</Label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {timeSlots.map((slot) => (
                    <button
                      key={slot}
                      onClick={() => setTime(slot)}
                      className={cn(
                        "rounded-lg border px-3 py-2 text-xs font-medium transition-colors",
                        time === slot ? "border-primary bg-primary/10 text-primary" : "hover:bg-secondary"
                      )}
                    >
                      {slot}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 4: Details */}
          {step === 4 && (
            <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2 className="h-4 w-4 text-primary" /> Your Details
              </div>
              <div className="space-y-3">
                <div>
                  <Label htmlFor="name" className="text-xs">Full Name</Label>
                  <Input id="name" placeholder="Enter your name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
                </div>
                <div>
                  <Label htmlFor="phone" className="text-xs">Mobile Number</Label>
                  <Input id="phone" placeholder="10-digit mobile number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))} className="mt-1" type="tel" />
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 5: Confirm */}
          {step === 5 && (
            <motion.div key="step5" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
              <div className="flex items-center gap-2 text-sm font-semibold">
                <CheckCircle2 className="h-4 w-4 text-primary" /> Confirm Booking
              </div>
              <div className="rounded-xl border bg-card p-4 space-y-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground mb-2">Services</p>
                  {displayItems.map((item) => (
                    <div key={item.id} className="flex justify-between py-1">
                      <span className="font-medium">{item.name} {item.quantity > 1 ? `×${item.quantity}` : ""}</span>
                      <span className="font-semibold">₹{item.price * item.quantity}</span>
                    </div>
                  ))}
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({promoApplied?.code})</span>
                    <span>-₹{discountAmount}</span>
                  </div>
                )}
                <div className="border-t pt-2 flex justify-between">
                  <span className="font-bold">Total</span>
                  <span className="font-bold text-primary">₹{finalTotal}</span>
                </div>
                <div className="border-t pt-2 flex justify-between"><span className="text-muted-foreground">Address</span><span className="text-right max-w-[60%] font-medium">{fullAddress}, {city}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Date</span><span className="font-medium">{date ? format(date, "PPP") : ""}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Time</span><span className="font-medium">{time}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Name</span><span className="font-medium">{name}</span></div>
                <div className="flex justify-between"><span className="text-muted-foreground">Phone</span><span className="font-medium">{phone}</span></div>
              </div>
              <div>
                <Label className="text-xs">Payment Method</Label>
                <div className="mt-2 flex gap-2">
                  {[
                    { id: "cash", label: "Cash after service" },
                    { id: "upi", label: "UPI" },
                  ].map((pm) => (
                    <button
                      key={pm.id}
                      onClick={() => setPaymentMethod(pm.id)}
                      className={cn(
                        "flex-1 rounded-lg border px-3 py-2.5 text-xs font-medium transition-colors",
                        paymentMethod === pm.id ? "border-primary bg-primary/10 text-primary" : "hover:bg-secondary"
                      )}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Step 6: Success */}
          {step === 6 && (
            <motion.div key="step6" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center py-10 text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-500/10">
                <CheckCircle2 className="h-10 w-10 text-green-500" />
              </div>
              <h2 className="mt-4 text-xl font-bold">Booking Confirmed!</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                {displayItems.length > 0 ? `${displayItems.length} service(s)` : "Your service"} booked for{" "}
                <span className="font-semibold text-foreground">{date ? format(date, "PPP") : ""}</span> at{" "}
                <span className="font-semibold text-foreground">{time}</span>
              </p>
              <div className="mt-2 flex items-center gap-1.5 text-sm text-primary">
                <Clock className="h-4 w-4" />
                Estimated arrival: 30-60 minutes
              </div>
              <div className="mt-6 flex gap-3">
                <Button variant="outline" onClick={() => navigate("/bookings")}>View Bookings</Button>
                <Button onClick={() => navigate("/")}>Back to Home</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {step < 6 && (
          <div className="mt-8">
            {step < 5 ? (
              <Button className="w-full rounded-full" size="lg" disabled={!canProceed()} onClick={() => setStep(step + 1)}>
                Continue
              </Button>
            ) : (
              <Button className="w-full rounded-full" size="lg" onClick={handleConfirm} disabled={loading}>
                {loading ? "Booking..." : `Confirm & Book — ₹${finalTotal}`}
              </Button>
            )}
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default BookingPage;
