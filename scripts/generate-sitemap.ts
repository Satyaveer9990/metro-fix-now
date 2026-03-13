import { gurgaonAreas, areaServices, buildAreaPageSlug } from "../src/data/gurgaonAreas";

// Script to generate sitemap — output used in public/sitemap.xml
const BASE = "https://metro-fix-now.lovable.app";

const staticUrls = [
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
  // Existing city pages
  { loc: "/services/ac-repair-in-delhi", changefreq: "weekly", priority: "0.8" },
  { loc: "/services/plumber-in-gurgaon", changefreq: "weekly", priority: "0.8" },
  { loc: "/services/electrician-in-noida", changefreq: "weekly", priority: "0.8" },
  { loc: "/services/geyser-repair-in-ghaziabad", changefreq: "weekly", priority: "0.8" },
  { loc: "/services/refrigerator-repair-in-faridabad", changefreq: "weekly", priority: "0.8" },
  { loc: "/services/washing-machine-repair-in-greater-noida", changefreq: "weekly", priority: "0.8" },
];

// Generate area pages
const areaUrls: typeof staticUrls = [];
for (const svc of areaServices) {
  for (const area of gurgaonAreas) {
    areaUrls.push({
      loc: `/services/${buildAreaPageSlug(svc.urlPrefix, area)}`,
      changefreq: "weekly",
      priority: "0.7",
    });
  }
}

const allUrls = [...staticUrls, ...areaUrls];

let xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`;
for (const u of allUrls) {
  xml += `  <url>\n    <loc>${BASE}${u.loc}</loc>\n    <changefreq>${u.changefreq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>\n`;
}
xml += `</urlset>\n`;

console.log(xml);
