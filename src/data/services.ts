import { Snowflake, Droplets, Flame, Zap, Wrench, WashingMachine, GlassWater } from "lucide-react";

export interface SubService {
  id: string;
  name: string;
  price: number;
  priceLabel: string;
  description: string;
}

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  icon: typeof Snowflake;
  startingPrice: string;
  description: string;
  image?: string;
  subServices: SubService[];
}

export const services: ServiceCategory[] = [
  {
    id: "ac-service",
    slug: "ac-service",
    name: "AC Service",
    icon: Snowflake,
    startingPrice: "₹299",
    description: "AC repair, installation & gas refill by certified experts",
    subServices: [
      { id: "split-ac-service", name: "Split AC Service", price: 299, priceLabel: "₹299", description: "Complete split AC cleaning & gas check" },
      { id: "window-ac-service", name: "Window AC Service", price: 349, priceLabel: "₹349", description: "Full window AC servicing with foam clean" },
      { id: "ac-gas-refill", name: "AC Gas Refill", price: 2200, priceLabel: "₹2,200+", description: "R22/R32/R410A gas top-up with leak check" },
      { id: "ac-installation", name: "AC Installation", price: 1499, priceLabel: "₹1,499+", description: "Professional AC installation with piping" },
      { id: "ac-uninstallation", name: "AC Uninstallation", price: 799, priceLabel: "₹799", description: "Safe AC removal and disconnection" },
      { id: "ac-repair", name: "AC Repair", price: 399, priceLabel: "₹399+", description: "Diagnosis and repair of all AC issues" },
    ],
  },
  {
    id: "refrigerator-repair",
    slug: "refrigerator-repair",
    name: "Refrigerator Repair",
    icon: Snowflake,
    startingPrice: "₹349",
    description: "Expert fridge repair for all brands",
    subServices: [
      { id: "fridge-gas-refill", name: "Gas Refill", price: 2500, priceLabel: "₹2,500+", description: "Refrigerant gas top-up" },
      { id: "fridge-compressor", name: "Compressor Repair", price: 3500, priceLabel: "₹3,500+", description: "Compressor diagnosis & repair" },
      { id: "fridge-general", name: "General Repair", price: 349, priceLabel: "₹349+", description: "Troubleshooting & general repair" },
    ],
  },
  {
    id: "geyser-service",
    slug: "geyser-service",
    name: "Geyser Service",
    icon: Flame,
    startingPrice: "₹299",
    description: "Geyser repair, installation & maintenance",
    subServices: [
      { id: "geyser-repair", name: "Geyser Repair", price: 299, priceLabel: "₹299+", description: "Fix leakage, heating issues" },
      { id: "geyser-installation", name: "Geyser Installation", price: 499, priceLabel: "₹499+", description: "New geyser installation" },
      { id: "geyser-uninstallation", name: "Geyser Uninstallation", price: 299, priceLabel: "₹299", description: "Safe removal" },
    ],
  },
  {
    id: "electrician",
    slug: "electrician",
    name: "Electrician",
    icon: Zap,
    startingPrice: "₹149",
    description: "Wiring, switches, fan & light installation",
    subServices: [
      { id: "fan-install", name: "Fan Installation", price: 249, priceLabel: "₹249", description: "Ceiling/exhaust fan installation" },
      { id: "switchboard", name: "Switchboard Repair", price: 149, priceLabel: "₹149+", description: "Switch & socket repair" },
      { id: "wiring", name: "Wiring Work", price: 299, priceLabel: "₹299+", description: "New wiring & rewiring" },
      { id: "mcb-repair", name: "MCB/Fuse Repair", price: 199, priceLabel: "₹199+", description: "MCB tripping & fuse issues" },
    ],
  },
  {
    id: "plumber",
    slug: "plumber",
    name: "Plumber",
    icon: Droplets,
    startingPrice: "₹149",
    description: "Tap, pipe, toilet & drainage solutions",
    subServices: [
      { id: "tap-repair", name: "Tap Repair/Replace", price: 149, priceLabel: "₹149+", description: "Fix leaking or broken taps" },
      { id: "toilet-repair", name: "Toilet Repair", price: 249, priceLabel: "₹249+", description: "Flush, seat & leakage repair" },
      { id: "pipe-leakage", name: "Pipe Leakage", price: 199, priceLabel: "₹199+", description: "Pipe repair & replacement" },
      { id: "drainage", name: "Drainage Cleaning", price: 349, priceLabel: "₹349+", description: "Blocked drain cleaning" },
    ],
  },
  {
    id: "washing-machine",
    slug: "washing-machine-repair",
    name: "Washing Machine Repair",
    icon: WashingMachine,
    startingPrice: "₹349",
    description: "All brand washing machine repairs",
    subServices: [
      { id: "wm-drum", name: "Drum Repair", price: 799, priceLabel: "₹799+", description: "Drum noise & spin issues" },
      { id: "wm-general", name: "General Repair", price: 349, priceLabel: "₹349+", description: "Troubleshoot & fix common issues" },
      { id: "wm-installation", name: "Installation", price: 399, priceLabel: "₹399", description: "New machine setup" },
    ],
  },
  {
    id: "ro-service",
    slug: "ro-water-purifier",
    name: "RO Water Purifier",
    icon: GlassWater,
    startingPrice: "₹399",
    description: "RO service, filter change & repair",
    subServices: [
      { id: "ro-service-general", name: "RO Service", price: 399, priceLabel: "₹399", description: "Complete RO servicing" },
      { id: "ro-filter", name: "Filter Replacement", price: 599, priceLabel: "₹599+", description: "Replace RO filters & membrane" },
      { id: "ro-installation", name: "RO Installation", price: 499, priceLabel: "₹499+", description: "New RO installation" },
    ],
  },
];

export const cities = [
  "Delhi",
  "Gurgaon",
  "Noida",
  "Greater Noida",
  "Ghaziabad",
  "Faridabad",
];
