import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useServices } from "@/hooks/useServices";
import { Snowflake, Droplets, Flame, Zap, Wrench, WashingMachine, GlassWater } from "lucide-react";

const iconMap: Record<string, any> = { Snowflake, Droplets, Flame, Zap, Wrench, WashingMachine, GlassWater };

const ServiceGrid = () => {
  const navigate = useNavigate();
  const { services, loading } = useServices();

  if (loading) {
    return (
      <section className="px-4 py-8">
        <div className="container">
          <h2 className="mb-6 text-xl font-bold">Our Services</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 animate-pulse rounded-2xl bg-muted" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="px-4 py-8">
      <div className="container">
        <h2 className="mb-6 text-xl font-bold md:text-2xl">Our Services</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
          {services.map((service, i) => {
            const Icon = iconMap[service.icon] || Wrench;
            return (
              <motion.button
                key={service.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.35 }}
                onClick={() => navigate(`/service/${service.slug}`)}
                className="group flex flex-col items-center gap-3 rounded-2xl border bg-card p-5 shadow-sm transition-all hover:border-foreground/20 hover:shadow-md"
              >
                {service.image_url ? (
                  <img src={service.image_url} alt={service.name} className="h-14 w-14 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-secondary transition-colors group-hover:bg-muted">
                    <Icon className="h-7 w-7 text-foreground" />
                  </div>
                )}
                <div className="text-center">
                  <p className="text-sm font-semibold leading-tight">{service.name}</p>
                  <p className="mt-1 text-xs font-medium text-muted-foreground">{service.starting_price}+</p>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServiceGrid;
