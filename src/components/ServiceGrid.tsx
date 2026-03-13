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
          <h2 className="mb-6 text-xl font-bold">Explore all services</h2>
          <div className="grid grid-cols-3 gap-3">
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
        <h2 className="mb-6 text-xl font-bold md:text-2xl">Explore all services</h2>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {services.map((service, i) => {
            const Icon = iconMap[service.icon] || Wrench;
            return (
              <motion.button
                key={service.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.35 }}
                onClick={() => navigate(`/service/${service.slug}`)}
                className="group flex flex-col items-center gap-2 rounded-2xl bg-secondary p-4 transition-all hover:shadow-md"
              >
                {service.image_url ? (
                  <img src={service.image_url} alt={service.name} className="h-16 w-16 rounded-xl object-cover" />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-muted">
                    <Icon className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
                <p className="text-xs font-semibold leading-tight text-center">{service.name}</p>
              </motion.button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default ServiceGrid;
