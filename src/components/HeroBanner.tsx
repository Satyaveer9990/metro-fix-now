import { useState } from "react";
import { motion } from "framer-motion";
import { Clock, Shield, Star, Search, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { services } from "@/data/services";
import { useNavigate } from "react-router-dom";

const HeroBanner = () => {
  const [query, setQuery] = useState("");
  const [showResults, setShowResults] = useState(false);
  const navigate = useNavigate();

  const filtered = query.trim()
    ? services.filter((s) =>
        s.name.toLowerCase().includes(query.toLowerCase()) ||
        s.subServices.some((sub) => sub.name.toLowerCase().includes(query.toLowerCase()))
      )
    : [];

  return (
    <section className="relative overflow-hidden bg-hero px-4 py-8 md:py-14">
      <div className="container">
        {/* Search bar */}
        <div className="relative mb-6 mx-auto w-full max-w-lg md:max-w-xl">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground md:h-5 md:w-5" />
          <Input
            placeholder="Search for 'AC Repair', 'Plumber'..."
            className="h-11 rounded-xl border-0 bg-white pl-10 pr-10 text-xs text-foreground shadow-sm sm:h-12 sm:text-sm md:h-14 md:pl-12 md:text-base"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setShowResults(true); }}
            onFocus={() => setShowResults(true)}
          />
          {query && (
            <button onClick={() => { setQuery(""); setShowResults(false); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <X className="h-4 w-4" />
            </button>
          )}
          {showResults && query.trim() && (
            <div className="absolute left-0 right-0 top-full mt-1 z-50 rounded-xl bg-card border shadow-lg max-h-60 overflow-y-auto">
              {filtered.length > 0 ? (
                filtered.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => { navigate(`/service/${s.slug}`); setShowResults(false); setQuery(""); }}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-foreground hover:bg-secondary transition-colors"
                  >
                    <s.icon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <div className="font-medium">{s.name}</div>
                      <div className="text-xs text-muted-foreground">{s.startingPrice} onwards</div>
                    </div>
                  </button>
                ))
              ) : (
                <div className="px-4 py-3 text-sm text-muted-foreground">No services found</div>
              )}
            </div>
          )}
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
