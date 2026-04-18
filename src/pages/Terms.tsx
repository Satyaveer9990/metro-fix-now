import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import BottomNav from "@/components/BottomNav";

const Terms = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-background pb-20 md:pb-0">
      <header className="sticky top-0 z-40 border-b bg-card">
        <div className="container flex h-14 items-center gap-3">
          <button onClick={() => navigate(-1)} className="rounded-full p-1.5 hover:bg-secondary">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-base font-bold">Terms & Conditions</h1>
        </div>
      </header>
      <main className="container max-w-3xl py-6 prose prose-sm dark:prose-invert">
        <p className="text-xs text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>
        <h2 className="mt-4 text-base font-bold">1. Acceptance of Terms</h2>
        <p className="text-sm text-muted-foreground">By using FixKaro, you agree to these Terms & Conditions. If you do not agree, please do not use our services.</p>

        <h2 className="mt-4 text-base font-bold">2. Services</h2>
        <p className="text-sm text-muted-foreground">FixKaro connects customers with verified service partners (vendors) for home services like AC repair, plumbing, electrical work, cleaning, etc. We act as a facilitator between the customer and partner.</p>

        <h2 className="mt-4 text-base font-bold">3. Bookings & Payments</h2>
        <p className="text-sm text-muted-foreground">All bookings made via the app are subject to partner availability. Payment can be made in cash after service or via UPI. Prices shown are starting prices; actual cost may vary based on inspection.</p>

        <h2 className="mt-4 text-base font-bold">4. Cancellation</h2>
        <p className="text-sm text-muted-foreground">Bookings can be cancelled before the partner is dispatched. Cancellation after dispatch may incur a visit charge.</p>

        <h2 className="mt-4 text-base font-bold">5. User Conduct</h2>
        <p className="text-sm text-muted-foreground">You agree to provide accurate information, treat partners respectfully, and not misuse the platform.</p>

        <h2 className="mt-4 text-base font-bold">6. Liability</h2>
        <p className="text-sm text-muted-foreground">FixKaro is not liable for any indirect damages. For service-related issues, contact our support team within 48 hours.</p>

        <h2 className="mt-4 text-base font-bold">7. Changes</h2>
        <p className="text-sm text-muted-foreground">We may update these terms from time to time. Continued use of the app constitutes acceptance.</p>

        <h2 className="mt-4 text-base font-bold">8. Contact</h2>
        <p className="text-sm text-muted-foreground">For questions, email us at support@fixkaro.com.</p>
      </main>
      <BottomNav />
    </div>
  );
};

export default Terms;
