import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import BottomNav from "@/components/BottomNav";

const Privacy = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="container flex h-14 items-center gap-3">
          <button onClick={() => navigate(-1)} className="rounded-full p-1.5 hover:bg-secondary">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-base font-bold">Privacy Policy</h1>
        </div>
      </header>
      <main className="container max-w-3xl py-6 prose prose-sm dark:prose-invert">
        <p className="text-xs text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>

        <h2 className="mt-4 text-base font-bold">1. Information We Collect</h2>
        <p className="text-sm text-muted-foreground">We collect your name, mobile number, email, address, and booking details when you sign up or place a booking. We may also collect device info and location (with permission) to deliver services.</p>

        <h2 className="mt-4 text-base font-bold">2. How We Use Your Data</h2>
        <p className="text-sm text-muted-foreground">Your data is used to: process bookings, share contact details with assigned partners, send service updates, improve our services, and comply with legal obligations.</p>

        <h2 className="mt-4 text-base font-bold">3. Sharing</h2>
        <p className="text-sm text-muted-foreground">We share booking details (name, phone, address) with the assigned service partner only. We never sell your data to third parties.</p>

        <h2 className="mt-4 text-base font-bold">4. Location Data</h2>
        <p className="text-sm text-muted-foreground">Service partners may share their live location during a job for tracking purposes. This is stored only while the job is active.</p>

        <h2 className="mt-4 text-base font-bold">5. Security</h2>
        <p className="text-sm text-muted-foreground">We use industry-standard encryption and secure infrastructure to protect your data.</p>

        <h2 className="mt-4 text-base font-bold">6. Your Rights</h2>
        <p className="text-sm text-muted-foreground">You can request to view, update, or delete your personal data anytime by emailing privacy@fixkaro.com.</p>

        <h2 className="mt-4 text-base font-bold">7. Cookies</h2>
        <p className="text-sm text-muted-foreground">We use essential cookies to keep you logged in and improve your experience.</p>

        <h2 className="mt-4 text-base font-bold">8. Contact</h2>
        <p className="text-sm text-muted-foreground">For any privacy questions, contact privacy@fixkaro.com.</p>
      </main>
      <BottomNav />
    </div>
  );
};

export default Privacy;
