import Header from "@/components/Header";
import HeroBanner from "@/components/HeroBanner";
import ServiceGrid from "@/components/ServiceGrid";
import WhyChooseUs from "@/components/WhyChooseUs";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen pb-16 md:pb-0">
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
