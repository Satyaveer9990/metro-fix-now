import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Trash2, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

const DeleteAccount = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [deleting, setDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState("");

  const handleDelete = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      toast({ title: "Please login first", variant: "destructive" });
      navigate("/auth?redirect=/delete-account");
      return;
    }
    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke("delete-account");
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      await supabase.auth.signOut();
      toast({ title: "Account deleted successfully" });
      navigate("/");
    } catch (e: any) {
      toast({ title: "Failed to delete", description: e.message, variant: "destructive" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Header />
      <div className="container max-w-2xl py-6">
        <div className="rounded-2xl border bg-card p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <Trash2 className="h-6 w-6 text-destructive" />
            </div>
            <div>
              <h1 className="text-xl font-bold">Delete Your Account</h1>
              <p className="text-xs text-muted-foreground">FixKaro — Permanent account removal</p>
            </div>
          </div>

          <div className="rounded-xl bg-destructive/5 border border-destructive/20 p-4 mb-4">
            <div className="flex gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold text-destructive">This action is permanent</p>
                <p className="text-muted-foreground mt-1">Once deleted, your account and all related data cannot be recovered.</p>
              </div>
            </div>
          </div>

          <h2 className="font-semibold mb-2">What will be deleted:</h2>
          <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 mb-4">
            <li>Your profile (name, phone, email)</li>
            <li>Your login credentials</li>
            <li>Your saved addresses & preferences</li>
          </ul>

          <h2 className="font-semibold mb-2">What is retained:</h2>
          <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1 mb-4">
            <li>Booking history (anonymized) — kept for legal & tax records as required by Indian law</li>
          </ul>

          <p className="text-sm mb-2">Type <span className="font-bold">DELETE</span> to confirm:</p>
          <input
            type="text"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
            className="w-full rounded-lg border px-3 py-2 mb-4 text-sm"
            placeholder="DELETE"
          />

          <div className="flex gap-2">
            <Button variant="outline" className="flex-1 rounded-full" onClick={() => navigate(-1)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              className="flex-1 rounded-full"
              disabled={confirmText !== "DELETE" || deleting}
              onClick={handleDelete}
            >
              {deleting ? "Deleting..." : "Delete Account"}
            </Button>
          </div>

          <p className="text-[10px] text-muted-foreground text-center mt-4">
            Need help? Contact us at support@fixkaro.online
          </p>
        </div>
      </div>
      <BottomNav />
    </div>
  );
};

export default DeleteAccount;
