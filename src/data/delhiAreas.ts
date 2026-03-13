// Delhi area names for SEO area-level pages

export const delhiAreas = [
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

export function areaToSlug(area: string): string {
  return area.toLowerCase().replace(/\s+/g, "-");
}
