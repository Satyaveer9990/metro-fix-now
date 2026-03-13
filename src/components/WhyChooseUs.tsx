import { ShieldCheck, IndianRupee, Clock, Award } from "lucide-react";
import { motion } from "framer-motion";

const features = [
  { icon: ShieldCheck, title: "Verified Professionals", desc: "Background-checked & trained experts" },
  { icon: IndianRupee, title: "Transparent Pricing", desc: "No hidden charges, upfront rates" },
  { icon: Clock, title: "30-60 Min Arrival", desc: "Quick response across Delhi NCR" },
  { icon: Award, title: "90-Day Warranty", desc: "Guaranteed service quality" },
];

const WhyChooseUs = () => {
  return (
    <section className="px-4 py-10 bg-secondary">
      <div className="container">
        <h2 className="mb-6 text-xl font-bold md:text-2xl">Why Choose FixKaro?</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {features.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="flex flex-col items-center gap-2 rounded-xl bg-card p-5 text-center shadow-sm border"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-foreground/5">
                <f.icon className="h-5 w-5 text-foreground" />
              </div>
              <h3 className="text-sm font-bold">{f.title}</h3>
              <p className="text-xs text-muted-foreground">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
