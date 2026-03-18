import { useState } from "react";
import { useParams } from "react-router-dom";
import Header from "@/components/Header";
import BottomNav from "@/components/BottomNav";
import CartBar from "@/components/CartBar";
import Footer from "@/components/Footer";
import SeoHead from "@/components/SeoHead";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Shield, Clock, Star, CheckCircle2, Phone, Check } from "lucide-react";
import { motion } from "framer-motion";
import { resolveAreaPage } from "@/data/gurgaonAreas";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useServices } from "@/hooks/useServices";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";
import SubServiceDetailSheet from "@/components/SubServiceDetailSheet";

interface CityServiceConfig {
  title: string;
  description: string;
  h1: string;
  services: { name: string; price: string; slug: string; subId: string }[];
}

const cityServiceMap: Record<string, CityServiceConfig> = {
  "ac-repair-in-delhi": {
    title: "AC Repair Service in Delhi | FixKaro - Starting ₹299",
    description: "Best AC repair service in Delhi. Split AC, Window AC service, gas refill & installation. Verified technicians with 90-day warranty.",
    h1: "AC Repair Service in Delhi",
    services: [
      { name: "Split AC Service", price: "₹299", slug: "ac-service", subId: "split-ac-service" },
      { name: "Window AC Service", price: "₹349", slug: "ac-service", subId: "window-ac-service" },
      { name: "AC Gas Refill", price: "₹2,200+", slug: "ac-service", subId: "ac-gas-refill" },
      { name: "AC Repair", price: "₹399+", slug: "ac-service", subId: "ac-repair" },
    ],
  },
  "plumber-in-gurgaon": {
    title: "Plumber in Gurgaon | FixKaro - Starting ₹149",
    description: "Expert plumbing services in Gurgaon. Tap repair, toilet repair, pipe leakage & drainage cleaning.",
    h1: "Plumber Service in Gurgaon",
    services: [
      { name: "Tap Repair/Replace", price: "₹149+", slug: "plumber", subId: "tap-repair" },
      { name: "Toilet Repair", price: "₹249+", slug: "plumber", subId: "toilet-repair" },
      { name: "Pipe Leakage", price: "₹199+", slug: "plumber", subId: "pipe-leakage" },
      { name: "Drainage Cleaning", price: "₹349+", slug: "plumber", subId: "drainage" },
    ],
  },
  "electrician-in-noida": {
    title: "Electrician in Noida | FixKaro - Starting ₹149",
    description: "Certified electricians in Noida for wiring, fan installation, switch repair & MCB issues.",
    h1: "Electrician Service in Noida",
    services: [
      { name: "Fan Installation", price: "₹249", slug: "electrician", subId: "fan-install" },
      { name: "Switchboard Repair", price: "₹149+", slug: "electrician", subId: "switchboard" },
      { name: "Wiring Work", price: "₹299+", slug: "electrician", subId: "wiring" },
      { name: "MCB/Fuse Repair", price: "₹199+", slug: "electrician", subId: "mcb-repair" },
    ],
  },
  "geyser-repair-in-ghaziabad": {
    title: "Geyser Repair in Ghaziabad | FixKaro - Starting ₹299",
    description: "Professional geyser repair & installation in Ghaziabad. Quick 30-min arrival with warranty.",
    h1: "Geyser Repair Service in Ghaziabad",
    services: [
      { name: "Geyser Repair", price: "₹299+", slug: "geyser-service", subId: "geyser-repair" },
      { name: "Geyser Installation", price: "₹499+", slug: "geyser-service", subId: "geyser-installation" },
      { name: "Geyser Uninstallation", price: "₹299", slug: "geyser-service", subId: "geyser-uninstallation" },
    ],
  },
};

const getRelatedSearches = (serviceName: string, area: string, city: string) => [
  `${serviceName.toLowerCase()} near me`,
  `${serviceName.toLowerCase()} in ${area}`,
  `best ${serviceName.toLowerCase()} ${city}`,
  `${serviceName.toLowerCase()} ${area} ${city} price`,
  `cheap ${serviceName.toLowerCase()} in ${area}`,
  `${serviceName.toLowerCase()} ${city} contact number`,
  `24/7 ${serviceName.toLowerCase()} ${area}`,
  `emergency ${serviceName.toLowerCase()} near ${area}`,
  `${serviceName.toLowerCase()} cost in ${city}`,
  `affordable ${serviceName.toLowerCase()} ${area} ${city}`,
];

const getFaqs = (serviceName: string, area: string, city: string) => [
  {
    q: `What is the cost of ${serviceName.toLowerCase()} in ${area}, ${city}?`,
    a: `${serviceName} in ${area}, ${city} starts at affordable prices. The exact cost depends on the type of service required. Book with FixKaro to get transparent pricing with no hidden charges.`,
  },
  {
    q: `How quickly can I get a ${serviceName.toLowerCase()} in ${area}?`,
    a: `FixKaro provides ${serviceName.toLowerCase()} in ${area}, ${city} with a quick response time of 30-60 minutes. Our verified technicians are available across ${area} for fast service.`,
  },
  {
    q: `Is there any warranty on ${serviceName.toLowerCase()} in ${area}, ${city}?`,
    a: `Yes! FixKaro offers a 90-day service warranty on all ${serviceName.toLowerCase()} work done in ${area}, ${city}. If you face any issue after the service, we'll fix it free of cost.`,
  },
  {
    q: `Are the technicians verified for ${serviceName.toLowerCase()} in ${area}?`,
    a: `Absolutely. All FixKaro technicians providing ${serviceName.toLowerCase()} in ${area}, ${city} are background-verified, trained, and experienced professionals.`,
  },
  {
    q: `Do you provide ${serviceName.toLowerCase()} on weekends and holidays in ${area}?`,
    a: `Yes, FixKaro provides ${serviceName.toLowerCase()} in ${area}, ${city} 7 days a week, including weekends and public holidays. You can book anytime!`,
  },
  {
    q: `How do I book ${serviceName.toLowerCase()} in ${area}, ${city}?`,
    a: `Simply select the service you need, choose a convenient time slot, and confirm your booking. A verified technician will arrive at your ${area} location within 30-60 minutes.`,
  },
  {
    q: `What payment methods are accepted for ${serviceName.toLowerCase()} in ${area}?`,
    a: `FixKaro accepts cash, UPI, Google Pay, PhonePe, and other digital payment methods for ${serviceName.toLowerCase()} in ${area}, ${city}.`,
  },
  {
    q: `Can I cancel or reschedule my ${serviceName.toLowerCase()} booking in ${area}?`,
    a: `Yes, you can cancel or reschedule your ${serviceName.toLowerCase()} booking in ${area}, ${city} anytime before the technician is dispatched, free of charge.`,
  },
];

const CityServicePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { services: dbServices, loading: dbLoading } = useServices();
  const { addItem, items } = useCart();
  const { toast } = useToast();
  const [selectedSub, setSelectedSub] = useState<any>(null);
  const [selectedSlug, setSelectedSlug] = useState("");

  // Try static city map first, then dynamic area pages
  let config: CityServiceConfig | null = slug ? cityServiceMap[slug] ?? null : null;
  let relatedSearches: string[] = [];
  let faqs: { q: string; a: string }[] = [];
  let matchedServiceSlug: string | null = null;

  if (!config && slug) {
    const areaResult = resolveAreaPage(slug);
    if (areaResult) {
      const { service, area, city } = areaResult;
      const cityName = city || "Gurgaon";
      matchedServiceSlug = service.serviceSlug;
      config = {
        title: `${service.serviceName} in ${area}, ${cityName} | FixKaro`,
        description: `Best ${service.serviceName.toLowerCase()} in ${area}, ${cityName}. Verified technicians, 90-day warranty & 30-min arrival. Book now!`,
        h1: `${service.serviceName} in ${area}, ${cityName}`,
        services: service.subServices,
      };
      relatedSearches = getRelatedSearches(service.serviceName, area, cityName);
      faqs = getFaqs(service.serviceName, area, cityName);
    }
  } else if (config && slug) {
    // Extract service slug from city service map
    matchedServiceSlug = config.services[0]?.slug || null;
  }

  // Get DB service data for photos & real prices
  const dbService = matchedServiceSlug
    ? dbServices.find((s) => s.slug === matchedServiceSlug)
    : null;

  if (!config) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Page not found</p>
      </div>
    );
  }

  // Build JSON-LD structured data
  const jsonLdData: object[] = [
    {
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "FixKaro",
      "description": config.description,
      "url": `https://fixkaro.online/services/${slug}`,
      "telephone": "+917054827722",
      "address": { "@type": "PostalAddress", "addressRegion": "Delhi NCR", "addressCountry": "IN" },
      "priceRange": `${config.services[0]?.price || "₹149"} onwards`,
      "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.8", "reviewCount": "2500" },
    },
  ];

  if (faqs.length > 0) {
    jsonLdData.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faqs.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    });
  }

  // BreadcrumbList
  jsonLdData.push({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://fixkaro.online/" },
      { "@type": "ListItem", "position": 2, "name": config.h1, "item": `https://fixkaro.online/services/${slug}` },
    ],
  });

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <SeoHead
        title={config.title}
        description={config.description}
        canonical={`https://fixkaro.online/services/${slug}`}
        jsonLd={jsonLdData}
      />
      <Header />

      {/* Hero */}
      <section className="bg-gradient-to-br from-primary/10 via-background to-primary/5 px-4 py-10">
        <div className="container">
          <h1 className="text-2xl font-extrabold md:text-4xl">{config.h1}</h1>
          <p className="mt-2 text-sm text-muted-foreground md:text-base">{config.description}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            {[
              { icon: Shield, text: "Verified Professionals" },
              { icon: Clock, text: "30-60 min Arrival" },
              { icon: Star, text: "90-Day Warranty" },
            ].map((b) => (
              <div key={b.text} className="flex items-center gap-1.5 rounded-full bg-card px-3 py-1.5 text-xs font-medium shadow-sm">
                <b.icon className="h-3.5 w-3.5 text-primary" />
                {b.text}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="container py-8">
        <h2 className="mb-4 text-lg font-bold">Available Services</h2>
        <div className="flex flex-col divide-y">
          {(dbService ? dbService.subServices : config.services).map((s, i) => {
            const isDb = 'image_url' in s;
            const name = (s as any).name;
            const price = isDb ? (s as any).price_label : (s as any).price;
            const imageUrl = isDb ? (s as any).image_url : null;
            const subId = isDb ? (s as any).id : (s as any).subId;
            const svcSlug = isDb ? (dbService?.slug || "") : (s as any).slug;
            const numericPrice = isDb ? (s as any).price : price?.replace(/[₹,+]/g, "");
            const rating = isDb ? (s as any).rating : null;
            const reviewCount = isDb ? (s as any).review_count : null;

            return (
              <motion.div
                key={subId}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-4 py-4 cursor-pointer"
                onClick={() => {
                  if (isDb) {
                    setSelectedSub(s);
                    setSelectedSlug(svcSlug);
                  }
                }}
              >
                {/* Image thumbnail */}
                {imageUrl ? (
                  <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-lg bg-muted">
                    <img src={imageUrl} alt={name} className="h-full w-full object-cover" />
                  </div>
                ) : (
                  <div className="flex h-20 w-24 shrink-0 items-center justify-center rounded-lg bg-muted">
                    <span className="text-2xl text-muted-foreground">🔧</span>
                  </div>
                )}

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold leading-tight">{name}</h3>
                  <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="h-3 w-3 fill-foreground text-foreground" />
                    <span>{rating || "4.77"}</span>
                    <span>({reviewCount || "2M"})</span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-primary">{price}</p>
                </div>

                {/* Add to cart button */}
                {(() => {
                  const inCart = items.some((ci) => ci.id === subId);
                  return (
                    <Button
                      variant={inCart ? "secondary" : "default"}
                      size="sm"
                      className={`shrink-0 rounded-full ${inCart ? "text-primary" : ""}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (!inCart) {
                          addItem({
                            id: subId,
                            name,
                            price: Number(numericPrice) || 0,
                            price_label: price,
                            image_url: imageUrl,
                            serviceSlug: svcSlug,
                          });
                          toast({ title: `${name} added to cart`, description: price });
                        }
                      }}
                    >
                      {inCart ? <span className="flex items-center gap-1"><Check className="h-3.5 w-3.5" /> Added</span> : "Add"}
                    </Button>
                  );
                })()}
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Trust section */}
      <section className="bg-secondary/50 px-4 py-8">
        <div className="container">
          <h2 className="mb-4 text-lg font-bold">Why Choose FixKaro?</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { icon: CheckCircle2, title: "Verified Experts", desc: "Background checked & trained" },
              { icon: Clock, title: "Quick Response", desc: "30-60 minute arrival time" },
              { icon: Shield, title: "Service Warranty", desc: "90-day warranty on all work" },
              { icon: Phone, title: "24/7 Support", desc: "Call us anytime for help" },
            ].map((f) => (
              <div key={f.title} className="rounded-xl bg-card p-4 text-center shadow-sm">
                <f.icon className="mx-auto h-6 w-6 text-primary" />
                <h3 className="mt-2 text-xs font-bold">{f.title}</h3>
                <p className="mt-0.5 text-[10px] text-muted-foreground">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQs */}
      {faqs.length > 0 && (
        <section className="container py-8">
          <h2 className="mb-4 text-lg font-bold">Frequently Asked Questions</h2>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left text-sm font-medium">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}

      {/* Related Searches */}
      {relatedSearches.length > 0 && (
        <section className="container py-8">
          <h2 className="mb-4 text-lg font-bold">Related Searches</h2>
          <div className="flex flex-wrap gap-2">
            {relatedSearches.map((term) => (
              <span
                key={term}
                className="rounded-full border bg-muted px-3 py-1.5 text-xs text-muted-foreground"
              >
                {term}
              </span>
            ))}
          </div>
        </section>
      )}

      <SubServiceDetailSheet
        open={!!selectedSub}
        onOpenChange={(open) => !open && setSelectedSub(null)}
        subService={selectedSub}
        serviceSlug={selectedSlug}
      />
      <CartBar />
      <Footer />
      <BottomNav />
    </div>
  );
};

export default CityServicePage;
