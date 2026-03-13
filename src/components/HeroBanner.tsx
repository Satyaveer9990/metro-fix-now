import { motion } from "framer-motion";
import { Clock, Shield, Star } from "lucide-react";

const HeroBanner = () => {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-background to-primary/5 px-4 py-10 md:py-16">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="max-w-lg"
        >
          <h1 className="text-3xl font-extrabold leading-tight tracking-tight md:text-5xl">
            Home Services,{" "}
            <span className="text-gradient">Done Right.</span>
          </h1>
          <p className="mt-3 text-base text-muted-foreground md:text-lg">
            Trusted professionals at your doorstep across Delhi NCR. AC repair, plumber, electrician & more.
          </p>
          <div className="mt-6 flex flex-wrap gap-4">
            {[
              { icon: Clock, text: "30-60 min arrival" },
              { icon: Shield, text: "90-day warranty" },
              { icon: Star, text: "4.8★ rated pros" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-medium shadow-sm">
                <item.icon className="h-3.5 w-3.5 text-primary" />
                {item.text}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
      {/* Decorative blob */}
      <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/10 blur-3xl" />
      <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-primary/5 blur-2xl" />
    </section>
  );
};

export default HeroBanner;
