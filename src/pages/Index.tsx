import Header from "@/components/Header";
import HeroBanner from "@/components/HeroBanner";
import ServiceGrid from "@/components/ServiceGrid";
import WhyChooseUs from "@/components/WhyChooseUs";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import SeoHead from "@/components/SeoHead";

const Index = () => {
  return (
    <div className="min-h-screen pb-16 md:pb-0">
      <SeoHead
        title="FixKaro - Home Services in Delhi NCR | AC Repair, Plumber, Electrician"
        description="Book trusted home services in Delhi NCR. AC repair, plumber, electrician, geyser repair & more. Verified professionals, 30-min arrival, 90-day warranty. Starting ₹149."
        canonical="https://metro-fix-now.lovable.app/"
      />
      <Header />
      <HeroBanner />
      <ServiceGrid />
      <WhyChooseUs />
      <Footer />
      <BottomNav />
    </div>
  );
};

export default Index;
