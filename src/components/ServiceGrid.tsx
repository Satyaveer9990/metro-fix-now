import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { services } from "@/data/services";

const ServiceGrid = () => {
  const navigate = useNavigate();

  return (
    <section className="px-4 py-8">
      <div className="container">
        <h2 className="mb-6 text-xl font-bold md:text-2xl">Our Services</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4">
          {services.map((service, i) => (
            <motion.button
              key={service.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.35 }}
              onClick={() => navigate(`/service/${service.slug}`)}
              className="group flex flex-col items-center gap-3 rounded-2xl border bg-card p-5 shadow-sm transition-all hover:border-primary/30 hover:shadow-md"
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 transition-colors group-hover:bg-primary/20">
                <service.icon className="h-7 w-7 text-primary" />
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold leading-tight">{service.name}</p>
                <p className="mt-1 text-xs font-medium text-primary">{service.startingPrice}+</p>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServiceGrid;
