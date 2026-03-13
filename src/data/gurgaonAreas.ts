// Gurgaon & Delhi area names and slug mappings for SEO area-level pages
import { delhiAreas } from "./delhiAreas";
export const gurgaonAreas = [
  "Sector 1","Sector 2","Sector 3","Sector 4","Sector 5","Sector 6","Sector 7","Sector 8","Sector 9","Sector 10",
  "Sector 10A","Sector 11","Sector 12","Sector 13","Sector 14","Sector 15","Sector 15 Part 2","Sector 16","Sector 17","Sector 18",
  "Sector 19","Sector 20","Sector 21","Sector 22","Sector 23","Sector 23A","Sector 24","Sector 25","Sector 26","Sector 27",
  "Sector 28","Sector 29","Sector 30","Sector 31","Sector 32","Sector 33","Sector 34","Sector 35","Sector 36","Sector 37",
  "Sector 37C","Sector 38","Sector 39","Sector 40","Sector 41","Sector 42","Sector 43","Sector 44","Sector 45","Sector 46",
  "Sector 47","Sector 48","Sector 49","Sector 50","Sector 51","Sector 52","Sector 53","Sector 54","Sector 55","Sector 56",
  "Sector 57","Sector 58","Sector 59","Sector 60","Sector 61","Sector 62","Sector 63","Sector 63A","Sector 64","Sector 65",
  "Sector 66","Sector 67","Sector 67A","Sector 68","Sector 69","Sector 70","Sector 71","Sector 72","Sector 73","Sector 74",
  "Sector 75","Sector 76","Sector 77","Sector 78","Sector 79","Sector 80","Sector 81","Sector 82","Sector 83","Sector 84",
  "Sector 85","Sector 86","Sector 87","Sector 88","Sector 89","Sector 90","Sector 91","Sector 92","Sector 93","Sector 94",
  "Sector 95","Sector 95A","Sector 99","Sector 100","Sector 101","Sector 102","Sector 102A","Sector 103","Sector 104","Sector 105",
  "Sector 106","Sector 107","Sector 108","Sector 109","Sector 110","Sector 111","Sector 112","Sector 113","Sector 114","Sector 115",
  "DLF Phase 1","DLF Phase 2","DLF Phase 3","DLF Phase 4","DLF Phase 5",
  "DLF Cyber City","MG Road","Sikanderpur","Udyog Vihar Phase 1","Udyog Vihar Phase 2",
  "Udyog Vihar Phase 3","Udyog Vihar Phase 4","Udyog Vihar Phase 5",
  "Sohna Road","Golf Course Road","Golf Course Extension Road","Southern Peripheral Road",
  "Palam Vihar","Palam Vihar Extension","Ashok Vihar Phase 1","Ashok Vihar Phase 2","Ashok Vihar Phase 3",
  "Rajendra Park","Jyoti Park","Laxman Vihar","Laxman Vihar Phase 2",
  "New Colony","Patel Nagar","Prem Nagar","Civil Lines",
  "Sushant Lok Phase 1","Sushant Lok Phase 2","Sushant Lok Phase 3",
  "South City 1","South City 2",
  "Greenwood City","Nirvana Country","Malibu Town",
  "Ardee City","Mayfield Garden","Rosewood City",
  "Vatika City","Vatika India Next",
  "Ansal Palam Vihar","Carterpuri","Dundahera",
  "Nathupur","Chakkarpur","Wazirabad",
  "Badshahpur","Kadarpur","Ghata",
  "Islampur","Jharsa","Fazilpur",
  "Tigra","Behrampur","Silokhera",
  "Sikohpur","Kherki Daula",
  "Manesar","IMT Manesar","Naharpur Kasan",
  "Bhangrola","Nakhrola","Basai",
  "Basai Enclave","Sector 4 Chowk","Sector 5 Chowk",
  "Sohna Chowk","Rajiv Chowk","Hero Honda Chowk",
  "IFFCO Chowk","Huda City Centre",
  "Shankar Chowk","Subhash Chowk",
];

export interface AreaServiceDef {
  serviceSlug: string;
  serviceName: string;
  urlPrefix: string; // e.g. "ac-service"
  subServices: { name: string; price: string; slug: string; subId: string }[];
}

export const areaServices: AreaServiceDef[] = [
  {
    serviceSlug: "ac-service",
    serviceName: "AC Service",
    urlPrefix: "ac-service",
    subServices: [
      { name: "Split AC Service", price: "₹299", slug: "ac-service", subId: "split-ac-service" },
      { name: "Window AC Service", price: "₹349", slug: "ac-service", subId: "window-ac-service" },
      { name: "AC Gas Refill", price: "₹2,200+", slug: "ac-service", subId: "ac-gas-refill" },
      { name: "AC Repair", price: "₹399+", slug: "ac-service", subId: "ac-repair" },
      { name: "AC Installation", price: "₹1,499+", slug: "ac-service", subId: "ac-installation" },
    ],
  },
  {
    serviceSlug: "refrigerator-repair",
    serviceName: "Refrigerator Repair",
    urlPrefix: "refrigerator-repair",
    subServices: [
      { name: "Gas Refill", price: "₹2,500+", slug: "refrigerator-repair", subId: "fridge-gas-refill" },
      { name: "Compressor Repair", price: "₹3,500+", slug: "refrigerator-repair", subId: "fridge-compressor" },
      { name: "General Repair", price: "₹349+", slug: "refrigerator-repair", subId: "fridge-general" },
    ],
  },
  {
    serviceSlug: "geyser-service",
    serviceName: "Geyser Service",
    urlPrefix: "geyser-service",
    subServices: [
      { name: "Geyser Repair", price: "₹299+", slug: "geyser-service", subId: "geyser-repair" },
      { name: "Geyser Installation", price: "₹499+", slug: "geyser-service", subId: "geyser-installation" },
      { name: "Geyser Uninstallation", price: "₹299", slug: "geyser-service", subId: "geyser-uninstallation" },
    ],
  },
  {
    serviceSlug: "electrician",
    serviceName: "Electrician",
    urlPrefix: "electrician",
    subServices: [
      { name: "Fan Installation", price: "₹249", slug: "electrician", subId: "fan-install" },
      { name: "Switchboard Repair", price: "₹149+", slug: "electrician", subId: "switchboard" },
      { name: "Wiring Work", price: "₹299+", slug: "electrician", subId: "wiring" },
      { name: "MCB/Fuse Repair", price: "₹199+", slug: "electrician", subId: "mcb-repair" },
    ],
  },
  {
    serviceSlug: "plumber",
    serviceName: "Plumber",
    urlPrefix: "plumber",
    subServices: [
      { name: "Tap Repair/Replace", price: "₹149+", slug: "plumber", subId: "tap-repair" },
      { name: "Toilet Repair", price: "₹249+", slug: "plumber", subId: "toilet-repair" },
      { name: "Pipe Leakage", price: "₹199+", slug: "plumber", subId: "pipe-leakage" },
      { name: "Drainage Cleaning", price: "₹349+", slug: "plumber", subId: "drainage" },
    ],
  },
  {
    serviceSlug: "washing-machine-repair",
    serviceName: "Washing Machine Repair",
    urlPrefix: "washing-machine-repair",
    subServices: [
      { name: "Drum Repair", price: "₹799+", slug: "washing-machine-repair", subId: "wm-drum" },
      { name: "General Repair", price: "₹349+", slug: "washing-machine-repair", subId: "wm-general" },
      { name: "Installation", price: "₹399", slug: "washing-machine-repair", subId: "wm-installation" },
    ],
  },
  {
    serviceSlug: "ro-water-purifier",
    serviceName: "RO Water Purifier",
    urlPrefix: "ro-water-purifier",
    subServices: [
      { name: "RO Service", price: "₹399", slug: "ro-water-purifier", subId: "ro-service-general" },
      { name: "Filter Replacement", price: "₹599+", slug: "ro-water-purifier", subId: "ro-filter" },
      { name: "RO Installation", price: "₹499+", slug: "ro-water-purifier", subId: "ro-installation" },
    ],
  },
];

/** Convert area name to URL slug: "Sector 46" → "sector-46", "DLF Phase 1" → "dlf-phase-1" */
export function areaToSlug(area: string): string {
  return area.toLowerCase().replace(/\s+/g, "-");
}

/** Build full page slug: "ac-service-in-sector-46-gurgaon" */
export function buildAreaPageSlug(servicePrefix: string, area: string): string {
  return `${servicePrefix}-in-${areaToSlug(area)}-gurgaon`;
}

/** Lookup config from a slug like "ac-service-in-sector-46-gurgaon" or "ac-service-in-rohini-sector-1-delhi" */
export function resolveAreaPage(slug: string) {
  const cities: { suffix: string; city: string; areas: string[] }[] = [
    { suffix: "-gurgaon", city: "Gurgaon", areas: gurgaonAreas },
  ];

  // Lazy-load Delhi areas to keep this file light
  try {
    const { delhiAreas } = require("@/data/delhiAreas");
    cities.push({ suffix: "-delhi", city: "Delhi", areas: delhiAreas });
  } catch {
    // Delhi module not available
  }

  for (const svc of areaServices) {
    const prefix = `${svc.urlPrefix}-in-`;
    if (!slug.startsWith(prefix)) continue;
    for (const { suffix, city, areas } of cities) {
      if (slug.endsWith(suffix)) {
        const areaSlug = slug.slice(prefix.length, slug.length - suffix.length);
        const area = areas.find((a) => areaToSlug(a) === areaSlug);
        if (area) {
          return { service: svc, area, areaSlug, city };
        }
      }
    }
  }
  return null;
}
