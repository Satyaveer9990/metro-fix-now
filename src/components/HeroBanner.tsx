import { motion } from "framer-motion";
import { Clock, Shield, Star, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const HeroBanner = () => {
  return (
    <section className="relative overflow-hidden bg-hero px-4 py-8 md:py-14">
      <div className="container">
        {/* Search bar */}
        <div className="relative mb-6 mx-auto w-full max-w-lg md:max-w-xl">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground md:h-5 md:w-5" />
          <Input
            placeholder="Search for 'AC Repair', 'Plumber'..."
            className="h-11 rounded-xl border-0 bg-white pl-10 pr-4 text-xs text-foreground shadow-sm sm:h-12 sm:text-sm md:h-14 md:pl-12 md:text-base"
            readOnly
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-hero-foreground md:text-4xl">
            Just pick a service you need
            <br />
            and we'll do the rest
          </h1>
          <div className="mt-5 flex flex-wrap gap-3">
            {[
              { icon: Clock, text: "30-60 min arrival" },
              { icon: Shield, text: "90-day warranty" },
              { icon: Star, text: "4.8★ rated pros" },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-hero-foreground backdrop-blur-sm">
                <item.icon className="h-3.5 w-3.5" />
                {item.text}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroBanner;
