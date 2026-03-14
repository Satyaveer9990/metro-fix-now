import { Heart, Phone } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t bg-card py-6 text-center">
      <p className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
        We
        <Heart className="h-4 w-4 fill-primary text-primary" />
        India — Created from Gurgaon
      </p>
      <a
        href="tel:7054827722"
        className="mt-2 inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors"
      >
        <Phone className="h-3.5 w-3.5" />
        Customer Support: 7054827722
      </a>
    </footer>
  );
};

export default Footer;
