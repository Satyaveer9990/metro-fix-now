import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import { User, Phone, Mail, FileText, Shield, LogOut, LogIn, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

interface ProfileData {
  full_name: string;
  phone: string;
  email: string;
}

const Profile = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUserId(session.user.id);
        loadProfile(session.user.id);
      } else {
        setUserId(null);
        setProfile(null);
      }
    });
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUserId(session.user.id);
        loadProfile(session.user.id);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const loadProfile = async (uid: string) => {
    const { data } = await supabase.from("profiles").select("full_name, phone, email").eq("user_id", uid).maybeSingle();
    if (data) setProfile(data);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast({ title: "Logged out" });
    navigate("/");
  };

  const handleDeleteAccount = async () => {
    setDeleting(true);
    try {
      const { data, error } = await supabase.functions.invoke("delete-account");
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      await supabase.auth.signOut();
      toast({ title: "Account deleted successfully" });
      navigate("/");
    } catch (e: any) {
      toast({ title: "Failed to delete account", description: e.message, variant: "destructive" });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Header />
      <div className="container py-6">
        <div className="flex flex-col items-center py-6">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <User className="h-10 w-10 text-primary" />
          </div>
          <h1 className="mt-4 text-lg font-bold">{profile?.full_name || "Guest User"}</h1>
          <p className="text-sm text-muted-foreground">{profile?.email || "Login to manage your profile"}</p>
          {!userId && (
            <Button className="mt-4 rounded-full" onClick={() => navigate("/auth")}>
              <LogIn className="mr-1 h-4 w-4" /> Login / Sign Up
            </Button>
          )}
        </div>

        {userId && (
          <div className="space-y-2">
            <div className="flex items-center gap-3 rounded-xl border bg-card p-4">
              <Phone className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">Phone</p>
                <p className="text-xs text-muted-foreground">{profile?.phone || "Not set"}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border bg-card p-4">
              <Mail className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">Email</p>
                <p className="text-xs text-muted-foreground">{profile?.email}</p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground px-1">LEGAL</p>
          <Link to="/terms" className="flex items-center gap-3 rounded-xl border bg-card p-4 hover:bg-secondary/50">
            <FileText className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-medium flex-1">Terms & Conditions</p>
          </Link>
          <Link to="/privacy" className="flex items-center gap-3 rounded-xl border bg-card p-4 hover:bg-secondary/50">
            <Shield className="h-5 w-5 text-muted-foreground" />
            <p className="text-sm font-medium flex-1">Privacy Policy</p>
          </Link>
          <Link to="/delete-account" className="flex items-center gap-3 rounded-xl border bg-card p-4 hover:bg-secondary/50">
            <Trash2 className="h-5 w-5 text-destructive" />
            <p className="text-sm font-medium flex-1 text-destructive">Delete Account</p>
          </Link>
        </div>

        {userId && (
          <div className="mt-6 space-y-2">
            <Button variant="outline" className="w-full rounded-full text-destructive border-destructive/30" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" /> Logout
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="w-full rounded-full">
                  <Trash2 className="mr-2 h-4 w-4" /> Delete My Account
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete account permanently?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This will permanently delete your account, profile, and personal data. This action cannot be undone.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAccount}
                    disabled={deleting}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {deleting ? "Deleting..." : "Yes, Delete"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  );
};

export default Profile;
