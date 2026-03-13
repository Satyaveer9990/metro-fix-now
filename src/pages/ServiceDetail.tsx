import { useParams, useNavigate } from "react-router-dom";
import { services } from "@/data/services";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Shield, Clock, Star } from "lucide-react";
import { motion } from "framer-motion";

const ServiceDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const service = services.find((s) => s.slug === slug);

  if (!service) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Service not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <Header />

      {/* Back + Title */}
      <div className="border-b bg-card">
        <div className="container flex items-center gap-3 py-4">
          <button onClick={() => navigate(-1)} className="rounded-full p-1.5 hover:bg-secondary">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <service.icon className="h-5 w-5 text-primary" />
            </div>
            <div>
              <h1 className="text-lg font-bold">{service.name}</h1>
              <p className="text-xs text-muted-foreground">{service.description}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Trust badges */}
      <div className="border-b bg-secondary/30">
        <div className="container flex gap-4 overflow-x-auto py-3 text-xs">
          {[
            { icon: Shield, text: "Verified Pros" },
            { icon: Clock, text: "30-min arrival" },
            { icon: Star, text: "4.8★ rated" },
          ].map((b) => (
            <div key={b.text} className="flex shrink-0 items-center gap-1.5 text-muted-foreground">
              <b.icon className="h-3.5 w-3.5 text-primary" />
              <span>{b.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sub-services list */}
      <div className="container py-6">
        <h2 className="mb-4 text-base font-bold">Choose a Service</h2>
        <div className="flex flex-col gap-3">
          {service.subServices.map((sub, i) => (
            <motion.div
              key={sub.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between rounded-xl border bg-card p-4 shadow-sm"
            >
              <div className="flex-1">
                <h3 className="text-sm font-semibold">{sub.name}</h3>
                <p className="mt-0.5 text-xs text-muted-foreground">{sub.description}</p>
                <p className="mt-1.5 text-sm font-bold text-primary">{sub.priceLabel}</p>
              </div>
              <Button
                size="sm"
                className="ml-4 shrink-0 rounded-full"
                onClick={() =>
                  navigate(`/book?service=${service.slug}&sub=${sub.id}&name=${encodeURIComponent(sub.name)}&price=${sub.price}`)
                }
              >
                Book Now
              </Button>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Warranty notice */}
      <div className="container pb-6">
        <div className="flex items-center gap-3 rounded-xl bg-primary/5 p-4">
          <Shield className="h-8 w-8 text-primary" />
          <div>
            <p className="text-sm font-bold">90-Day Service Warranty</p>
            <p className="text-xs text-muted-foreground">
              All services come with a 90-day warranty. If any issue persists, we'll fix it free.
            </p>
          </div>
        </div>
      </div>

      <BottomNav />
    </div>
  );
};

export default ServiceDetail;
