/**
 * Centralized business / brand configuration for Arpit Traders.
 * Update phone numbers, address or copy here - everything propagates.
 */
export const site = {
  name: "Arpit Traders",
  tagline: "Your Trusted Building Material Partner",
  url: "https://arpit-traders-ai-shop.vercel.app",
  ogImage: "/share/arpit-traders.jpg",
  description:
    "Arpit Traders - hardware and building material supplier near Bundki, Najibabad Road, Bijnor 246762. Authorized dealer for ACC Cement and Paras Pipes with TMT steel bars, water tanks, sanitary ware and plumbing material. Serving customers for 20+ years.",
  phone: "8650311815",
  phoneIntl: "+918650311815",
  whatsappNumber: "918650311815",
  whatsappUrl: "https://wa.me/918650311815",
  email: "mukulchauhn1256@gmail.com",
  address: {
    line1: "Near Dwarikesh Sugar Mill, Bundki",
    line2: "Nagina-Najibabad Road",
    city: "Bijnor",
    state: "Uttar Pradesh",
    postalCode: "246762",
    country: "India",
  },
  hours: "Monday - Sunday | 8:00 AM - 8:00 PM",
  geo: {
    latitude: 29.523832,
    longitude: 78.382554,
  },
  serviceAreas: ["Bundki", "Nagina", "Najibabad Road", "Bijnor district"],
  mapsEmbed: "https://www.google.com/maps?q=Arpit+Traders+Bundki+Bijnor&output=embed",
  googleBusinessProfile: "https://share.google/o1snU2nh2OExduDdU",
  mapsLink:
    "https://www.google.com/maps/search/?api=1&query=Arpit+Traders+Bundki+Bijnor&query_place_id=ChIJS8Xr6PjfCzkROvP6l4Wo81k",
  experienceYears: 20,
} as const;

export const waLink = (msg?: string) =>
  `${site.whatsappUrl}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`;

export const telLink = `tel:${site.phoneIntl}`;

export const absoluteUrl = (path = "/") => {
  if (path.startsWith("http")) return path;
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
};
