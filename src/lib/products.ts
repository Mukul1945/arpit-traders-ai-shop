import cementImg from "@/assets/product-cement.webp";
import steelImg from "@/assets/product-steel.webp";
import pipesImg from "@/assets/product-pipes.webp";
import tankImg from "@/assets/product-tank.webp";
import bathroomImg from "@/assets/product-bathroom.webp";
import sanitaryImg from "@/assets/product-sanitary.webp";
import plumbingImg from "@/assets/product-plumbing.webp";

export interface Product {
  slug: string;
  title: string;
  image: string;
  description: string;
  localIntro: string;
  advantages: string[];
  specifications: string[];
  applications: string[];
}

export const products: Product[] = [
  {
    slug: "acc-cement",
    title: "ACC Cement",
    image: cementImg,
    description:
      "High-grade ACC Cement trusted across India for strong, durable and long-lasting construction. Ideal for residential, commercial and infrastructure projects.",
    localIntro:
      "Buy original ACC Cement from Arpit Traders in Bundki for house construction, RCC work, plastering and masonry projects around Nagina and nearby villages.",
    advantages: [
      "Superior compressive strength",
      "Excellent durability & long life",
      "Weather & moisture resistant",
      "Consistent quality from a trusted brand",
    ],
    specifications: ["Grade: OPC 43 / 53, PPC", "Pack: 50 kg HDPE bag", "BIS Certified"],
    applications: ["RCC slabs & columns", "Plastering & masonry", "Foundations & flooring"],
  },
  {
    slug: "steel-tmt-bars",
    title: "Steel & TMT Bars",
    image: steelImg,
    description:
      "Premium TMT (Thermo-Mechanically Treated) steel reinforcement bars engineered for high tensile strength and earthquake resistance.",
    localIntro:
      "Get TMT steel bars for slabs, beams, columns and foundations with guidance on size selection for local construction sites in Bundki and Nagina.",
    advantages: [
      "High tensile strength",
      "Earthquake resistant ductility",
      "Long life with rust resistance",
      "Superior bonding with concrete",
    ],
    specifications: ["Grades: Fe-500, Fe-550, Fe-600", "Sizes: 8 mm - 32 mm", "IS 1786 conforming"],
    applications: ["RCC structures", "Bridges & flyovers", "Residential & industrial buildings"],
  },
  {
    slug: "paras-pipes",
    title: "Paras Pipes & Fittings",
    image: pipesImg,
    description:
      "Authorized dealer of Paras Pipes - premium PVC, UPVC, CPVC and SWR pipes with a complete range of leak-proof fittings. Strong, Durable, Reliable.",
    localIntro:
      "Buy Paras Pipes and Fittings near Nagina for home plumbing, drainage, borewell lines, agricultural use and complete water supply work.",
    advantages: [
      "100% leak-proof joints",
      "Chemical & corrosion resistant",
      "Long service life (50+ years)",
      "Trusted Paras brand quality",
    ],
    specifications: [
      "PVC / UPVC / CPVC / SWR ranges",
      'Sizes: 1/2" - 6"',
      "Includes elbows, tees, sockets, valves",
    ],
    applications: ["Plumbing & water supply", "Drainage & SWR", "Agricultural & industrial use"],
  },
  {
    slug: "water-tanks",
    title: "Himgiri Water Tanks",
    image: tankImg,
    description:
      "Durable, food-grade plastic water storage tanks built to last. UV stabilised for outdoor use and available in multiple capacities.",
    localIntro:
      "Choose Himgiri Water Tanks for rooftop and site water storage, with capacity options for homes, shops, farms and construction projects.",
    advantages: [
      "Strong triple-layer construction",
      "100% food grade & safe",
      "UV resistant - no algae growth",
      "Long life & easy to clean",
    ],
    specifications: ["Capacities: 500 L - 5000 L", "Triple / 4-layer variants", "ISI Marked"],
    applications: ["Rooftop water storage", "Industrial & agricultural use", "Underground sumps"],
  },
  {
    slug: "bathroom-fittings",
    title: "Bathroom Fittings",
    image: bathroomImg,
    description:
      "Premium chrome-finished bathroom fittings combining modern design with everyday durability.",
    localIntro:
      "Select bathroom fittings for new homes, renovation work, wash areas and kitchens with practical guidance on finish, durability and budget.",
    advantages: [
      "Premium modern design",
      "Rust & tarnish resistant",
      "Mirror-finish chrome plating",
      "Easy installation & low maintenance",
    ],
    specifications: ["Brass body construction", "Chrome / matte finishes", "Standard CP fittings"],
    applications: ["Bathrooms & showers", "Kitchen sinks", "Wash areas"],
  },
  {
    slug: "sanitary-ware",
    title: "Sanitary Ware",
    image: sanitaryImg,
    description:
      "Complete range of premium sanitary ware including wash basins, toilets, urinals and accessories with elegant finishes.",
    localIntro:
      "Find sanitary ware for bathrooms, commercial washrooms and home renovation projects, including basins, toilets and matching accessories.",
    advantages: [
      "Premium ceramic finish",
      "Easy to clean & hygienic",
      "Modern aesthetic designs",
      "Long-lasting glaze",
    ],
    specifications: ["Vitreous china ceramic", "Wall-hung & floor-mounted", "EWC / IWC variants"],
    applications: ["Residential bathrooms", "Hotels & commercial spaces", "Public washrooms"],
  },
  {
    slug: "plumbing-materials",
    title: "Plumbing Materials",
    image: plumbingImg,
    description:
      "End-to-end plumbing solutions - brass fittings, valves, taps, tapes, adhesives and accessories from trusted brands, all under one roof.",
    localIntro:
      "Get complete plumbing material in Bundki, including fittings, valves, tapes, adhesives and tools for new construction and repair work.",
    advantages: [
      "Complete plumbing solution",
      "Trusted brand-name products",
      "Wide variety in stock",
      "Expert guidance available",
    ],
    specifications: [
      "Brass & PVC fittings",
      "Ball valves & gate valves",
      "Adhesives, tapes & tools",
    ],
    applications: ["New construction plumbing", "Repairs & renovations", "Commercial maintenance"],
  },
];

export const brands = [
  "ACC Cement",
  "Paras Pipes & Fittings",
  "Himgiri Water Tanks",
  "Steel & TMT",
  "Bathroom Fittings",
  "Plumbing Materials",
  "Sanitary Ware",
  "Sintex",
];
