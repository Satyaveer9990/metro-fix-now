import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useServices, DbSubService } from "@/hooks/useServices";
import { useCart } from "@/contexts/CartContext";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import CartBar from "@/components/CartBar";
import Footer from "@/components/Footer";
import SeoHead from "@/components/SeoHead";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Shield, Clock, Star, Check } from "lucide-react";
import { motion } from "framer-motion";
import SubServiceDetailSheet from "@/components/SubServiceDetailSheet";
import { useToast } from "@/hooks/use-toast";

const ServiceDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { services, loading } = useServices();
  const { addItem, items } = useCart();
  const { toast } = useToast();
  const [selectedSub, setSelectedSub] = useState<DbSubService | null>(null);
  const service = services.find((s) => s.slug === slug);

  if (loading) {
    return <div className="flex min-h-screen items-center justify-center text-muted-foreground">Loading...</div>;
  }

  if (!service) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Service not found</p>
      </div>
    );
  }

  const isInCart = (id: string) => items.some((i) => i.id === id);

  const handleAdd = (sub: DbSubService) => {
    addItem({
      id: sub.id,
      name: sub.name,
      price: sub.price,
      price_label: sub.price_label,
      image_url: sub.image_url,
      serviceSlug: service.slug,
    });
    toast({ title: `${sub.name} added to cart`, description: sub.price_label });
  };

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <SeoHead
        title={`${service.name} in Delhi NCR | FixKaro - Starting ${service.starting_price}`}
        description={`Best ${service.name.toLowerCase()} in Delhi NCR. ${service.description}. Verified technicians, 90-day warranty & 30-min arrival.`}
        canonical={`https://fixkaro.online/service/${slug}`}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "Service",
          "name": service.name,
          "description": service.description,
          "provider": { "@type": "LocalBusiness", "name": "FixKaro", "telephone": "+917054827722" },
          "areaServed": { "@type": "Place", "name": "Delhi NCR" },
          "offers": { "@type": "Offer", "priceCurrency": "INR", "price": service.starting_price.replace(/[₹,+]/g, "") },
        }}
      />
      <Header />

      {/* Back + Title */}
      <div className="border-b bg-card">
        <div className="container flex items-center gap-3 py-4">
          <button onClick={() => navigate(-1)} className="rounded-full p-1.5 hover:bg-secondary">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold">{service.name}</h1>
            <p className="text-xs text-muted-foreground">{service.description}</p>
          </div>
        </div>
      </div>

      {/* Trust badges */}
      <div className="border-b bg-secondary/50">
        <div className="container flex gap-4 overflow-x-auto py-3 text-xs">
          {[
            { icon: Shield, text: "Verified Pros" },
            { icon: Clock, text: "30-min arrival" },
            { icon: Star, text: "4.8★ rated" },
          ].map((b) => (
            <div key={b.text} className="flex shrink-0 items-center gap-1.5 text-muted-foreground">
              <b.icon className="h-3.5 w-3.5 text-foreground" />
              <span>{b.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-services list */}
      <div className="container py-6">
        <h2 className="mb-4 text-base font-bold">Services</h2>
        <div className="flex flex-col divide-y">
          {service.subServices.map((sub, i) => {
            const inCart = isInCart(sub.id);
            return (
              <motion.div
                key={sub.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-4 py-4 cursor-pointer"
                onClick={() => setSelectedSub(sub)}
              >
                {sub.image_url ? (
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <img src={sub.image_url} alt={sub.name} className="h-full w-full object-cover" />
                  </div>
                ) : (
                  <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <span className="text-2xl text-muted-foreground">🔧</span>
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold leading-tight">{sub.name}</h3>
                  <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="h-3 w-3 fill-foreground text-foreground" />
                    <span>{sub.rating || "4.77"}</span>
                    <span>({sub.review_count || "2M"})</span>
                  </div>
                  <p className="mt-1 text-sm font-bold">{sub.price_label}</p>
                </div>

                <Button
                  variant={inCart ? "secondary" : "outline"}
                  size="sm"
                  className={`shrink-0 rounded-lg font-medium ${inCart ? "text-primary" : "border-foreground/20"}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (!inCart) handleAdd(sub);
                  }}
                >
                  {inCart ? (
                    <span className="flex items-center gap-1"><Check className="h-3.5 w-3.5" /> Added</span>
                  ) : (
                    "Add"
                  )}
                </Button>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Warranty */}
      <div className="container pb-6">
        <div className="flex items-center gap-3 rounded-xl bg-secondary p-4">
          <Shield className="h-8 w-8 text-foreground" />
          <div>
            <p className="text-sm font-bold">90-Day Service Warranty</p>
            <p className="text-xs text-muted-foreground">
              All services come with a 90-day warranty. If any issue persists, we'll fix it free.
            </p>
          </div>
        </div>
      </div>

      <SubServiceDetailSheet
        open={!!selectedSub}
        onOpenChange={(open) => !open && setSelectedSub(null)}
        subService={selectedSub}
        serviceSlug={service.slug}
      />
      <CartBar />
      <BottomNav />
    </div>
  );
};

export default ServiceDetail;
