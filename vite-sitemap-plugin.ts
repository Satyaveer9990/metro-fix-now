// Vite plugin to auto-generate sitemap.xml from area data at build time
import { Plugin } from "vite";

const BASE = "https://metro-fix-now.lovable.app";

function areaToSlug(area: string): string {
  return area.toLowerCase().replace(/\s+/g, "-");
}

const gurgaonAreas = [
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

const servicePrefixes = [
  "ac-service", "refrigerator-repair", "geyser-service",
  "electrician", "plumber", "washing-machine-repair", "ro-water-purifier",
];

function generateSitemap(): string {
  const urls: { loc: string; changefreq: string; priority: string }[] = [
    { loc: "/", changefreq: "daily", priority: "1.0" },
    { loc: "/service/ac-service", changefreq: "weekly", priority: "0.9" },
    { loc: "/service/refrigerator-repair", changefreq: "weekly", priority: "0.9" },
    { loc: "/service/geyser-service", changefreq: "weekly", priority: "0.9" },
    { loc: "/service/electrician", changefreq: "weekly", priority: "0.9" },
    { loc: "/service/plumber", changefreq: "weekly", priority: "0.9" },
    { loc: "/service/washing-machine-repair", changefreq: "weekly", priority: "0.9" },
    { loc: "/service/ro-water-purifier", changefreq: "weekly", priority: "0.9" },
    { loc: "/bookings", changefreq: "daily", priority: "0.7" },
    { loc: "/profile", changefreq: "monthly", priority: "0.5" },
    // City-level pages
    { loc: "/services/ac-repair-in-delhi", changefreq: "weekly", priority: "0.8" },
    { loc: "/services/plumber-in-gurgaon", changefreq: "weekly", priority: "0.8" },
    { loc: "/services/electrician-in-noida", changefreq: "weekly", priority: "0.8" },
    { loc: "/services/geyser-repair-in-ghaziabad", changefreq: "weekly", priority: "0.8" },
    { loc: "/services/refrigerator-repair-in-faridabad", changefreq: "weekly", priority: "0.8" },
    { loc: "/services/washing-machine-repair-in-greater-noida", changefreq: "weekly", priority: "0.8" },
  ];

  // Generate all area pages
  for (const prefix of servicePrefixes) {
    for (const area of gurgaonAreas) {
      urls.push({
        loc: `/services/${prefix}-in-${areaToSlug(area)}-gurgaon`,
        changefreq: "weekly",
        priority: "0.7",
      });
    }
  }

  let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
  for (const u of urls) {
    xml += `  <url>\n    <loc>${BASE}${u.loc}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>\n`;
  }
  xml += `</urlset>\n`;
  return xml;
}

export function sitemapPlugin(): Plugin {
  return {
    name: "generate-sitemap",
    generateBundle() {
      this.emitFile({
        type: "asset",
        fileName: "sitemap.xml",
        source: generateSitemap(),
      });
    },
    // Also serve in dev
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.url === "/sitemap.xml") {
          res.setHeader("Content-Type", "application/xml");
          res.end(generateSitemap());
          return;
        }
        next();
      });
    },
  };
}
