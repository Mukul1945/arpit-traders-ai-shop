/**
 * Centralized business / brand configuration for Arpit Traders.
 * Update phone numbers, address or copy here — everything propagates.
 */
export const site = {
  name: "Arpit Traders",
  tagline: "Your Trusted Building Material Partner",
  description:
    "Arpit Traders — Hardware & Building Material Supplier in Bijnor. ACC Cement, Paras Pipes, TMT Steel Bars, Water Tanks, Sanitary Ware & Plumbing. Serving customers for 20+ years.",
  phone: "8650311815",
  phoneIntl: "+918650311815",
  whatsappNumber: "918650311815",
  whatsappUrl: "https://wa.me/918650311815",
  email: "",
  address: {
    line1: "Near Dwarikesh Sugar Mill, Bundki",
    line2: "Nagina–Najibabad Road",
    city: "Bijnor",
    state: "Uttar Pradesh",
    country: "India",
  },
  hours: "Monday – Sunday · 8:00 AM – 8:00 PM",
  mapsEmbed:
    "https://www.google.com/maps?q=Dwarikesh+Sugar+Mill+Bundki+Nagina+Najibabad+Road+Bijnor&output=embed",
  mapsLink:
    "https://www.google.com/maps/search/?api=1&query=Dwarikesh+Sugar+Mill+Bundki+Nagina+Najibabad+Road+Bijnor",
  experienceYears: 20,
} as const;

export const waLink = (msg?: string) =>
  `${site.whatsappUrl}${msg ? `?text=${encodeURIComponent(msg)}` : ""}`;

export const telLink = `tel:${site.phoneIntl}`;