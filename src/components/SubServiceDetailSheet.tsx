import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Star, CheckCircle2, Shield, Clock, Sparkles, Droplets, Plug, FolderOpen, Thermometer, Filter, PipetteIcon, Wrench, LucideIcon, Check } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useCart } from "@/contexts/CartContext";
import { useToast } from "@/hooks/use-toast";

interface SubServiceInfo {
  id: string;
  name: string;
  price: number;
  price_label: string;
  description: string;
  image_url: string | null;
  rating: number | null;
  review_count: string | null;
}

interface Review {
  id: string;
  customer_name: string;
  rating: number;
  review_text: string;
  created_at: string;
}

interface SubServiceDetailSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subService: SubServiceInfo | null;
  serviceSlug: string;
}

const getHighlights = (name: string) => [
  `Complete ${name.toLowerCase()} by trained professionals`,
  "Free inspection & diagnosis before work",
  "Final system check after service",
  "Clean-up of the work area",
];

interface Requirement {
  label: string;
  icon: LucideIcon;
}

const getRequirements = (name: string): Requirement[] => {
  const n = name.toLowerCase();
  if (n.includes("ac")) return [
    { label: "Bucket & water", icon: Droplets },
    { label: "Power point", icon: Plug },
    { label: "Ladder or Stool", icon: Wrench },
  ];
  if (n.includes("plumb") || n.includes("tap") || n.includes("toilet") || n.includes("pipe") || n.includes("drain"))
    return [
      { label: "Water supply access", icon: Droplets },
      { label: "Clear workspace", icon: FolderOpen },
      { label: "Old parts (if any)", icon: Wrench },
    ];
  if (n.includes("geyser")) return [
    { label: "Power point", icon: Plug },
    { label: "Water supply", icon: Droplets },
    { label: "Ladder or Stool", icon: Wrench },
  ];
  if (n.includes("ro") || n.includes("water")) return [
    { label: "Power point", icon: Plug },
    { label: "Water supply", icon: Droplets },
    { label: "Old filters (if any)", icon: Filter },
  ];
  if (n.includes("wash")) return [
    { label: "Power point", icon: Plug },
    { label: "Water supply", icon: Droplets },
    { label: "Drain access", icon: PipetteIcon },
  ];
  if (n.includes("fridge") || n.includes("refriger")) return [
    { label: "Power point", icon: Plug },
    { label: "Clear space around fridge", icon: FolderOpen },
  ];
  return [
    { label: "Power point", icon: Plug },
    { label: "Clear workspace", icon: FolderOpen },
    { label: "Access to service area", icon: Wrench },
  ];
};

const getFaqs = (name: string) => [
  { q: `What is included in ${name}?`, a: `${name} includes a thorough inspection, diagnosis, repair/service work, final system check, and clean-up of the work area. All work is done by verified professionals.` },
  { q: "Is there a warranty on this service?", a: "Yes! FixKaro provides a 90-day service warranty. If the same issue occurs again, we'll fix it free of cost." },
  { q: "What if the same issue occurs again?", a: "Our 90-day warranty covers repeat issues. Just contact us and we'll send a technician at no extra charge." },
  { q: "Will the professional bring tools?", a: "Yes, our technicians come fully equipped with all necessary tools and equipment for the service." },
  { q: "How long does the service take?", a: "Most services take 30-90 minutes depending on the complexity. Our technician will give you an estimate before starting." },
  { q: "What if extra repairs are needed?", a: "If additional work is found, the technician will inform you with a transparent quotation before proceeding. No hidden charges." },
];

const renderStars = (rating: number) => {
  return Array.from({ length: 5 }, (_, i) => (
    <Star key={i} className={`h-3.5 w-3.5 ${i < Math.round(rating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
  ));
};

const SubServiceDetailSheet = ({ open, onOpenChange, subService, serviceSlug }: SubServiceDetailSheetProps) => {
  const navigate = useNavigate();
  const { addItem, items } = useCart();
  const { toast } = useToast();
  const [reviews, setReviews] = useState<Review[]>([]);

  useEffect(() => {
    if (open && subService?.id) {
      supabase
        .from("reviews")
        .select("*")
        .eq("sub_service_id", subService.id)
        .order("created_at", { ascending: false })
        .limit(10)
        .then(({ data }) => setReviews((data as Review[]) || []));
    } else {
      setReviews([]);
    }
  }, [open, subService?.id]);

  if (!subService) return null;

  const highlights = getHighlights(subService.name);
  const requirements = getRequirements(subService.name);
  const faqs = getFaqs(subService.name);
  const inCart = items.some((i) => i.id === subService.id);

  const handleAddToCart = () => {
    if (!inCart) {
      addItem({
        id: subService.id,
        name: subService.name,
        price: subService.price,
        price_label: subService.price_label,
        image_url: subService.image_url,
        serviceSlug,
      });
      toast({ title: `${subService.name} added to cart`, description: subService.price_label });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="h-[90vh] overflow-y-auto rounded-t-2xl p-0">
        <SheetHeader className="sr-only">
          <SheetTitle>{subService.name}</SheetTitle>
        </SheetHeader>

        {/* Hero Image */}
        {subService.image_url ? (
          <div className="relative h-52 w-full bg-muted">
            <img src={subService.image_url} alt={subService.name} className="h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent" />
            <div className="absolute bottom-4 left-4">
              <h2 className="text-xl font-bold text-foreground">{subService.name}</h2>
              <p className="text-sm text-muted-foreground">{subService.description}</p>
            </div>
          </div>
        ) : (
          <div className="px-5 pt-6">
            <h2 className="text-xl font-bold">{subService.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">{subService.description}</p>
          </div>
        )}

        {/* Price & Rating row */}
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div>
            <h3 className="text-lg font-bold">{subService.name}</h3>
            <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
              <Star className="h-3.5 w-3.5 fill-foreground text-foreground" />
              <span className="font-medium text-foreground">{subService.rating || "4.77"}</span>
              <span>({subService.review_count || "2M"} reviews)</span>
            </div>
            <p className="mt-1 text-lg font-bold">{subService.price_label}</p>
          </div>
          <Button
            size="sm"
            variant={inCart ? "secondary" : "default"}
            className={`rounded-full px-6 ${inCart ? "text-primary" : ""}`}
            onClick={handleAddToCart}
          >
            {inCart ? <span className="flex items-center gap-1"><Check className="h-3.5 w-3.5" /> Added</span> : "Add to Cart"}
          </Button>
        </div>

        {/* Highlights */}
        <div className="border-b px-5 py-5">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h3 className="text-base font-bold">What's Included</h3>
          </div>
          <div className="space-y-3">
            {highlights.map((h) => (
              <div key={h} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-green-600" />
                <p className="text-sm">{h}</p>
              </div>
            ))}
          </div>
        </div>

        {/* What we need */}
        <div className="border-b px-5 py-5">
          <h3 className="mb-3 text-base font-bold">What we will need from you</h3>
          <div className="grid grid-cols-3 gap-3">
            {requirements.map((r) => (
              <div key={r.label} className="flex flex-col items-center gap-2 rounded-xl bg-secondary p-3 text-center">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted">
                  <r.icon className="h-5 w-5 text-muted-foreground" />
                </div>
                <p className="text-xs font-medium leading-tight">{r.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Reviews */}
        {reviews.length > 0 && (
          <div className="border-b px-5 py-5">
            <div className="mb-3 flex items-center gap-2">
              <Star className="h-4 w-4 fill-foreground text-foreground" />
              <h3 className="text-base font-bold">Customer Reviews</h3>
            </div>
            <div className="space-y-4">
              {reviews.map((r) => (
                <div key={r.id} className="flex gap-3">
                  <Avatar className="h-9 w-9 shrink-0">
                    <AvatarFallback className="bg-primary/10 text-xs font-bold text-primary">
                      {r.customer_name.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold">{r.customer_name}</p>
                      <span className="text-[10px] text-muted-foreground">
                        {new Date(r.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                    </div>
                    <div className="mt-0.5 flex gap-0.5">{renderStars(r.rating)}</div>
                    {r.review_text && <p className="mt-1 text-sm text-muted-foreground">{r.review_text}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Please note */}
        <div className="border-b px-5 py-5">
          <h3 className="mb-3 text-base font-bold">Please Note</h3>
          <div className="space-y-3">
            {[
              "Warranty does not cover spare parts provided by the customer",
              "Additional charges may apply for spare parts if required",
              "Service time may vary based on issue complexity",
            ].map((n) => (
              <div key={n} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-muted">
                  <span className="text-[10px] text-muted-foreground">ℹ</span>
                </div>
                <p className="text-sm text-muted-foreground">{n}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Trust */}
        <div className="border-b px-5 py-5">
          <h3 className="mb-3 text-base font-bold">Top Professionals</h3>
          <div className="space-y-2.5">
            {[
              { icon: CheckCircle2, text: "Background verified" },
              { icon: Clock, text: "300+ hours of training" },
              { icon: Shield, text: "90-day service warranty" },
            ].map((t) => (
              <div key={t.text} className="flex items-center gap-3">
                <t.icon className="h-5 w-5 text-foreground" />
                <p className="text-sm">{t.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQs */}
        <div className="px-5 py-5">
          <h3 className="mb-3 text-base font-bold">Frequently Asked Questions</h3>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, i) => (
              <AccordionItem key={i} value={`faq-${i}`}>
                <AccordionTrigger className="text-left text-sm font-medium">{faq.q}</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">{faq.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        {/* Bottom CTA */}
        <div className="sticky bottom-0 border-t bg-background px-5 py-4">
          <Button
            className="w-full rounded-full"
            variant={inCart ? "secondary" : "default"}
            onClick={() => {
              if (!inCart) handleAddToCart();
              onOpenChange(false);
            }}
          >
            {inCart ? `✓ Added — ${subService.price_label}` : `Add ${subService.name} — ${subService.price_label}`}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default SubServiceDetailSheet;
