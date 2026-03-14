import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { User, Phone, MapPin, Settings } from "lucide-react";

const Profile = () => {
  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Header />
      <div className="container py-6">
        <div className="flex flex-col items-center py-8">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/10">
            <User className="h-10 w-10 text-primary" />
          </div>
          <h1 className="mt-4 text-lg font-bold">Guest User</h1>
          <p className="text-sm text-muted-foreground">Login to manage your profile</p>
        </div>

        <div className="space-y-2">
          {[
            { icon: Phone, label: "Phone", value: "Not set" },
            { icon: MapPin, label: "Default City", value: "Delhi NCR" },
            { icon: Settings, label: "Settings", value: "" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3 rounded-xl border bg-card p-4">
              <item.icon className="h-5 w-5 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">{item.label}</p>
                {item.value && <p className="text-xs text-muted-foreground">{item.value}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>
      <Footer />
      <BottomNav />
    </div>
  );
};

export default Profile;
