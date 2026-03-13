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

const delhiAreas = [
  "Connaught Place","Karol Bagh","Chandni Chowk","Paharganj","Daryaganj","Civil Lines","Kashmere Gate","Mori Gate","Sadar Bazaar","Kamla Nagar",
  "Model Town","Ashok Vihar","Shalimar Bagh","Pitampura",
  "Rohini Sector 1","Rohini Sector 2","Rohini Sector 3","Rohini Sector 4","Rohini Sector 5","Rohini Sector 6",
  "Rohini Sector 7","Rohini Sector 8","Rohini Sector 9","Rohini Sector 10","Rohini Sector 11","Rohini Sector 13","Rohini Sector 14","Rohini Sector 15","Rohini Sector 16","Rohini Sector 17",
  "Rohini Sector 18","Rohini Sector 19","Rohini Sector 20","Rohini Sector 21","Rohini Sector 22","Rohini Sector 23","Rohini Sector 24","Rohini Sector 25","Rohini Sector 26","Rohini Sector 27",
  "Rohini Sector 28","Rohini Sector 29","Rohini Sector 30","Rohini Sector 31","Rohini Sector 32","Rohini Sector 33","Rohini Sector 34","Rohini Sector 35","Rohini Sector 36","Rohini Sector 37",
  "Rohini Sector 38","Rohini Sector 39","Rohini Sector 40",
  "Dwarka Sector 1","Dwarka Sector 2","Dwarka Sector 3","Dwarka Sector 4","Dwarka Sector 5","Dwarka Sector 6","Dwarka Sector 7",
  "Dwarka Sector 8","Dwarka Sector 9","Dwarka Sector 10","Dwarka Sector 11","Dwarka Sector 12","Dwarka Sector 13","Dwarka Sector 14","Dwarka Sector 15","Dwarka Sector 16","Dwarka Sector 17",
  "Dwarka Sector 18","Dwarka Sector 19","Dwarka Sector 20","Dwarka Sector 21","Dwarka Sector 22","Dwarka Sector 23","Dwarka Sector 24","Dwarka Sector 25","Dwarka Sector 26","Dwarka Sector 27",
  "Dwarka Sector 28","Dwarka Sector 29","Dwarka Sector 30",
  "Janakpuri","Vikaspuri","Uttam Nagar","Tilak Nagar","Rajouri Garden","Subhash Nagar","Tagore Garden","Punjabi Bagh","Paschim Vihar","Nangloi",
  "Kirti Nagar","Patel Nagar","Shadipur","Naraina","Mayapuri","Moti Nagar","Karampura","Raja Garden","Ramesh Nagar","Bali Nagar",
  "Lajpat Nagar","Defence Colony","Greater Kailash 1","Greater Kailash 2","Nehru Place","Kalkaji","CR Park","Alaknanda","Govindpuri","Okhla",
  "Okhla Phase 1","Okhla Phase 2","Okhla Phase 3","Jamia Nagar","Batla House","Zakir Nagar","Shaheen Bagh","Jasola","Sarita Vihar","New Friends Colony",
  "Maharani Bagh","Jangpura","Nizamuddin East","Nizamuddin West","Bhogal","Kotla Mubarakpur","Green Park","Hauz Khas","Safdarjung Enclave","Malviya Nagar",
  "Saket","Mehrauli","Vasant Kunj","Vasant Vihar","Munirka","RK Puram","Chanakyapuri","Lodhi Colony","Jor Bagh","INA",
  "Mayur Vihar Phase 1","Mayur Vihar Phase 2","Mayur Vihar Phase 3","Patparganj","Laxmi Nagar","Preet Vihar","Shakarpur","Pandav Nagar","Mandawali","Trilokpuri",
  "Kalyanpuri","Khichripur","Kondli","New Ashok Nagar","Vasundhara Enclave","Dilshad Garden","Shahdara","Seemapuri","Nand Nagri","Bhajanpura",
  "Yamuna Vihar","Maujpur","Babarpur","Gokalpuri","Karawal Nagar","Mustafabad","Welcome Colony","Seelampur","Jafrabad","Gandhi Nagar",
  "Geeta Colony","Shastri Park","Usmanpur","Kashmere Gate Extension","Tis Hazari","Azad Market","Pusa Road","Rajendra Place","East Patel Nagar","West Patel Nagar",
];

const faridabadAreas = [
  "Sector 1","Sector 2","Sector 3","Sector 4","Sector 5","Sector 6","Sector 7","Sector 8","Sector 9","Sector 10",
  "Sector 11","Sector 12","Sector 14","Sector 15","Sector 15A","Sector 16","Sector 16A","Sector 17","Sector 18","Sector 19",
  "Sector 20A","Sector 21A","Sector 21B","Sector 21C","Sector 21D","Sector 22","Sector 23","Sector 24","Sector 25","Sector 27A",
  "Sector 27B","Sector 28","Sector 29","Sector 30","Sector 31","Sector 32","Sector 33","Sector 34","Sector 35","Sector 37",
  "Sector 39","Sector 40","Sector 41","Sector 42","Sector 43","Sector 44","Sector 45","Sector 46","Sector 47","Sector 48",
  "Sector 49","Sector 50","Sector 51","Sector 52","Sector 53","Sector 54","Sector 55","Sector 56","Sector 57","Sector 58",
  "Sector 59","Sector 60","Sector 61","Sector 62","Sector 63","Sector 64","Sector 65","Sector 66","Sector 67","Sector 68",
  "Sector 69","Sector 70","Sector 71","Sector 72","Sector 73","Sector 74","Sector 75","Sector 76","Sector 77","Sector 78",
  "Sector 79","Sector 80","Sector 81","Sector 82","Sector 83","Sector 84","Sector 85","Sector 86","Sector 87","Sector 88",
  "Sector 89","Sector 90","Sector 91","Sector 92","Sector 93","Sector 94","Sector 95","Sector 96","Sector 97","Sector 98",
  "NIT 1","NIT 2","NIT 3","NIT 4","NIT 5",
  "Ballabgarh","Chawla Colony","Jawahar Colony","Nehru Colony","Dabua Colony",
  "Dabua Extension","Parvatiya Colony","Saran","SGM Nagar","AC Nagar",
  "Mujesar","Ajronda","Ajronda Extension","Green Field Colony","Greenfield Extension",
  "Surajkund","Surajkund Road","Anangpur","Ankhir","Badhkal",
  "Badhkal Extension","Palla","Sarai","Sehatpur","Lakarpur",
  "Dayal Bagh","Shiv Durga Vihar","Ashoka Enclave","Ashoka Enclave Part 1","Ashoka Enclave Part 2","Ashoka Enclave Part 3",
  "Charmwood Village","Eros Garden","Rosewood City","Omaxe Heights","Omaxe World Street",
  "SPR Imperial Estate","RPS Savana","RPS City",
  "BPTP Parklands","BPTP Princess Park","BPTP Elite Floors",
  "Puri Aman Vilas","Puri Pranayam","Greater Faridabad","Neharpar",
  "Tigaon","Tilpat","Fatehpur Billoch","Bhanakpur","Nangla Gujran","Nangla Enclave",
  "Gharora","Mohna","Manjhawali","Dheeraj Nagar",
  "Bharat Colony","Indra Colony","Sanjay Colony","Gandhi Colony","Krishna Colony","Rajiv Colony","Prem Nagar",
  "Lakkarpur Extension","Kheri Kalan","Kheri Khurd","Gopi Colony","Tikawali",
  "Sector 2C","Sector 2D","Sector 21E",
  "Sector 75A","Sector 76A","Sector 77A","Sector 78A","Sector 79B","Sector 81A","Sector 82A","Sector 83A",
  "Sector 84A","Sector 85A","Sector 86A","Sector 87A","Sector 88A","Sector 88B","Sector 89A","Sector 89B",
  "Sector 90A","Sector 91A","Sector 92A","Sector 93A","Sector 94A","Sector 95A","Sector 96A",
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

  // Gurgaon area pages
  for (const prefix of servicePrefixes) {
    for (const area of gurgaonAreas) {
      urls.push({
        loc: `/services/${prefix}-in-${areaToSlug(area)}-gurgaon`,
        changefreq: "weekly",
        priority: "0.7",
      });
    }
  }

  // Delhi area pages
  for (const prefix of servicePrefixes) {
    for (const area of delhiAreas) {
      urls.push({
        loc: `/services/${prefix}-in-${areaToSlug(area)}-delhi`,
        changefreq: "weekly",
        priority: "0.7",
      });
    }
  }

  // Faridabad area pages
  for (const prefix of servicePrefixes) {
    for (const area of faridabadAreas) {
      urls.push({
        loc: `/services/${prefix}-in-${areaToSlug(area)}-faridabad`,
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
