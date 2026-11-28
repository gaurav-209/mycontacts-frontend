// Sample contacts for trying out search, filters and sorting. Every one is tagged "demo" so they can be removed in one go.
// Dates are relative to today, so there are always birthdays coming up and people due a catch-up.
const DAY = 86400000;
const ago = (days) => new Date(Date.now() - days * DAY).toISOString();
const birthday = (inDays, year) => {
  const d = new Date(Date.now() + inDays * DAY);
  return new Date(Date.UTC(year, d.getMonth(), d.getDate())).toISOString();
};

export const DEMO_TAG = "demo";

const people = [
  { name: "Aarav Shah", email: "aarav.shah@acmetech.in", phone: "+91 98250 11223", company: "Acme Tech", jobTitle: "CTO", city: "Ahmedabad", state: "Gujarat", country: "India", relationship: "work", tags: ["mentor", "tech"], isFavorite: true, birthday: birthday(2, 1986), lastContacted: ago(4), website: "acmetech.in", linkedin: "linkedin.com/in/aaravshah", notes: "Reviews my side projects. Prefers WhatsApp." },
  { name: "Priya Mehta", email: "priya.mehta@example.com", phone: "+91 99090 22334", altPhone: "079 2656 7788", city: "Mumbai", state: "Maharashtra", country: "India", relationship: "family", tags: ["cousin"], isFavorite: true, birthday: birthday(12, 1994), lastContacted: ago(130) },
  { name: "Rohan Patel", email: "rohan@globexdesign.co", phone: "+91 90000 33445", company: "Globex Design", jobTitle: "Product Designer", city: "Ahmedabad", state: "Gujarat", country: "India", relationship: "client", tags: ["design", "freelance"], lastContacted: ago(20), website: "globexdesign.co", notes: "Met at the React meetup. Wants a portfolio site in March." },
  { name: "Zoya Khan", email: "zoya.khan@acmetech.in", phone: "+91 93333 44556", company: "Acme Tech", jobTitle: "Product Manager", city: "Pune", state: "Maharashtra", country: "India", relationship: "work", tags: ["tech"], isFavorite: true, birthday: birthday(200, 1992), lastContacted: ago(0) },
  { name: "Kabir Joshi", email: "kabir.joshi@example.com", phone: "+91 95555 55667", city: "Surat", state: "Gujarat", country: "India", relationship: "friend", tags: ["gym", "school"], lastContacted: ago(400), birthday: birthday(25, 1997) },
  { name: "Ananya Iyer", email: "ananya@brightpath.edu", phone: "+91 98450 66778", company: "BrightPath Academy", jobTitle: "Teacher", city: "Bengaluru", state: "Karnataka", country: "India", relationship: "friend", tags: ["college"], birthday: birthday(5, 1996), lastContacted: ago(45) },
  { name: "Vikram Singh", email: "vikram.singh@northwind.com", phone: "+91 98110 77889", company: "Northwind Traders", jobTitle: "Sales Head", city: "Delhi", state: "Delhi", country: "India", relationship: "client", tags: ["retail"], isFavorite: true, lastContacted: ago(95), linkedin: "linkedin.com/in/vikramsingh-sales", notes: "Invoice for phase 2 due next month." },
  { name: "Meera Desai", email: "meera.desai@example.com", phone: "+91 97240 88990", city: "Ahmedabad", state: "Gujarat", country: "India", relationship: "family", tags: ["aunt"], birthday: birthday(0, 1968), lastContacted: ago(15), notes: "Call on her birthday!" },
  { name: "Arjun Nair", email: "arjun.nair@initech.io", phone: "+91 94470 99001", company: "Initech", jobTitle: "Backend Engineer", city: "Kochi", state: "Kerala", country: "India", relationship: "work", tags: ["tech", "node"], lastContacted: ago(60), website: "arjunnair.dev" },
  { name: "Sara Thomas", email: "sara.thomas@example.com", phone: "+44 7700 900123", city: "London", country: "United Kingdom", relationship: "friend", tags: ["college", "travel"], birthday: birthday(18, 1995), lastContacted: ago(210) },
  { name: "Dev Malhotra", email: "dev@pixelforge.studio", phone: "+91 98710 12121", company: "PixelForge Studio", jobTitle: "Founder", city: "Gurugram", state: "Haryana", country: "India", relationship: "client", tags: ["design", "startup"], isFavorite: true, lastContacted: ago(8), website: "pixelforge.studio", linkedin: "linkedin.com/in/devmalhotra" },
  { name: "Nisha Agarwal", email: "nisha.agarwal@northwind.com", phone: "+91 98300 23232", company: "Northwind Traders", jobTitle: "Accounts Manager", city: "Kolkata", state: "West Bengal", country: "India", relationship: "client", tags: ["retail", "billing"], lastContacted: ago(33) },
  { name: "Ishaan Kapoor", email: "ishaan.kapoor@example.com", phone: "+91 99870 34343", city: "Mumbai", state: "Maharashtra", country: "India", relationship: "friend", tags: ["school", "cricket"], birthday: birthday(27, 1998) },
  { name: "Fatima Sheikh", email: "fatima@medicare-hospital.in", phone: "+91 98980 45454", company: "MediCare Hospital", jobTitle: "Doctor", city: "Ahmedabad", state: "Gujarat", country: "India", relationship: "other", tags: ["health"], lastContacted: ago(180), notes: "Family doctor. Clinic open 10–6." },
  { name: "Rahul Verma", email: "rahul.verma@initech.io", phone: "+91 98100 56565", company: "Initech", jobTitle: "Engineering Manager", city: "Bengaluru", state: "Karnataka", country: "India", relationship: "work", tags: ["tech", "mentor"], birthday: birthday(9, 1985), lastContacted: ago(27) },
  { name: "Kavya Reddy", email: "kavya.reddy@example.com", phone: "+91 99490 67676", city: "Hyderabad", state: "Telangana", country: "India", relationship: "family", tags: ["sister"], isFavorite: true, birthday: birthday(150, 2000), lastContacted: ago(2) },
  { name: "Daniel Fernandes", email: "daniel@coastalcafe.in", phone: "+91 98220 78787", company: "Coastal Cafe", jobTitle: "Owner", city: "Panaji", state: "Goa", country: "India", relationship: "client", tags: ["food", "freelance"], lastContacted: ago(110), website: "coastalcafe.in", notes: "Menu website. Asked about online ordering." },
  { name: "Pooja Bhatt", email: "pooja.bhatt@brightpath.edu", phone: "+91 97140 89898", company: "BrightPath Academy", jobTitle: "Principal", city: "Vadodara", state: "Gujarat", country: "India", relationship: "other", tags: ["education"], lastContacted: ago(70) },
  { name: "Siddharth Rao", email: "sid.rao@example.com", phone: "+1 415 555 0142", city: "San Francisco", state: "California", country: "United States", relationship: "friend", tags: ["college", "tech"], birthday: birthday(3, 1993), lastContacted: ago(300), linkedin: "linkedin.com/in/siddharthrao" },
  { name: "Tanvi Chauhan", email: "tanvi.chauhan@pixelforge.studio", phone: "+91 98250 90909", company: "PixelForge Studio", jobTitle: "UI Designer", city: "Ahmedabad", state: "Gujarat", country: "India", relationship: "work", tags: ["design"], lastContacted: ago(12) },
  { name: "Manoj Kumar", email: "manoj.plumber@example.com", phone: "+91 94260 10101", city: "Ahmedabad", state: "Gujarat", country: "India", relationship: "other", tags: ["services"], notes: "Plumber. Comes on weekends." },
  { name: "Riya Sen", email: "riya.sen@globexdesign.co", phone: "+91 98310 12312", company: "Globex Design", jobTitle: "Illustrator", city: "Kolkata", state: "West Bengal", country: "India", relationship: "work", tags: ["design", "freelance"], birthday: birthday(22, 1999), lastContacted: ago(88) },
  { name: "Omar Siddiqui", email: "omar@desertroutes.ae", phone: "+971 50 123 4567", company: "Desert Routes", jobTitle: "Operations Lead", city: "Dubai", country: "United Arab Emirates", relationship: "client", tags: ["travel", "startup"], isFavorite: true, lastContacted: ago(140), website: "desertroutes.ae" },
  { name: "Lakshmi Pillai", email: "lakshmi.pillai@example.com", phone: "+91 94950 23423", city: "Kochi", state: "Kerala", country: "India", relationship: "family", tags: ["grandmother"], birthday: birthday(1, 1950), lastContacted: ago(35), notes: "Likes a call every Sunday morning." },
];

export const demoContacts = people.map((p) => ({ ...p, tags: [...(p.tags || []), DEMO_TAG] }));
