import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useServices } from "@/hooks/useServices";

import acImg from "@/assets/services/ac-service.jpeg";
import fridgeImg from "@/assets/services/refrigerator-repair.jpeg";
import geyserImg from "@/assets/services/geyser-service.jpeg";
import electricianImg from "@/assets/services/electrician.jpeg";
import plumberImg from "@/assets/services/plumber.jpeg";
import wmImg from "@/assets/services/washing-machine.webp";
import roImg from "@/assets/services/ro-water-purifier.jpeg";

const fallbackImages: Record<string, string> = {
  "ac-service": acImg,
  "refrigerator-repair": fridgeImg,
  "geyser-service": geyserImg,
  "electrician": electricianImg,
  "plumber": plumberImg,
  "washing-machine-repair": wmImg,
  "ro-water-purifier": roImg,
};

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
              <div key={i} className="h-36 animate-pulse rounded-2xl bg-muted" />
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
            const img = service.image_url || fallbackImages[service.slug];
            return (
              <motion.button
                key={service.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05, duration: 0.35 }}
                onClick={() => navigate(`/service/${service.slug}`)}
                className="group flex flex-col items-center gap-2 rounded-2xl bg-secondary p-4 transition-all hover:shadow-md"
              >
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-xl">
                  {img ? (
                    <img src={img} alt={service.name} className="h-full w-full object-contain" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-muted rounded-xl">
                      <span className="text-2xl text-muted-foreground">🔧</span>
                    </div>
                  )}
                </div>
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
