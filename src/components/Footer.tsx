import { Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="border-t bg-card py-6 text-center">
      <p className="flex items-center justify-center gap-1.5 text-sm text-muted-foreground">
        We
        <Heart className="h-4 w-4 fill-primary text-primary" />
        India — Created from Gurgaon
      </p>
    </footer>
  );
};

export default Footer;
