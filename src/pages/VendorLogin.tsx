import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const VendorLogin = () => {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const vendor = localStorage.getItem("fixkaro_vendor");
    if (vendor) {
      navigate("/vendor/dashboard");
    }
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !password) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("vendor_accounts")
        .select("*")
        .eq("phone", phone)
        .eq("password", password)
        .eq("is_active", true)
        .single();

      if (error || !data) {
        toast({ title: "Invalid credentials or account inactive", variant: "destructive" });
        return;
      }

      localStorage.setItem("fixkaro_vendor", JSON.stringify(data));
      navigate("/vendor/dashboard");
      toast({ title: `Welcome, ${data.name}!` });
    } catch {
      toast({ title: "Login failed", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-secondary/30 px-4">
      <div className="w-full max-w-sm rounded-2xl border bg-card p-6 shadow-lg">
        <div className="mb-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
            <Lock className="h-7 w-7 text-primary" />
          </div>
          <h1 className="mt-3 text-xl font-bold">Vendor Login</h1>
          <p className="text-xs text-muted-foreground">FixKaro Partner Panel</p>
        </div>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <Label htmlFor="phone" className="text-xs">Phone Number</Label>
            <div className="relative mt-1">
              <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="phone" className="pl-9" placeholder="9876543210" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={10} />
            </div>
          </div>
          <div>
            <Label htmlFor="pass" className="text-xs">Password</Label>
            <div className="relative mt-1">
              <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input id="pass" type="password" className="pl-9" placeholder="••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
          </div>
          <Button type="submit" className="w-full rounded-full" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default VendorLogin;
