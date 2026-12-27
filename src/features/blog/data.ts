export interface BuyingGuide {
  slug: string;
  title: string;
  description: string;
  sections: { heading: string; text: string }[];
  productSlugs: string[];
  hindiSummary: string;
}

export const guides: BuyingGuide[] = [
  {
    slug: "building-material-quotation-bundki",
    title: "How to prepare a building material quotation in Bundki",
    description:
      "A practical checklist for homeowners and contractors preparing a cement, steel, pipes and building materials enquiry near Bundki and Nagina.",
    sections: [
      {
        heading: "Start with the material list",
        text: "Ask your contractor or engineer for a list of materials, quantities and required specifications. Keep the required delivery date and project location with the list. Confirm changes to the list with your project professional rather than guessing quantities.",
      },
      {
        heading: "Include brand, size and grade",
        text: "For cement, mention your requested brand and grade; for steel, include the required diameter and grade; for pipes, specify the material, size and fittings. If you are not sure, share the approved specification with the shop instead of choosing an alternative yourself.",
      },
      {
        heading: "Ask for a comparable quotation",
        text: "Request a quotation with product description, quantity, unit, current rate, applicable taxes and delivery details. Confirm whether a rate is per bag, kilogram, piece or another unit. Ask what is in stock and how long the quote is valid.",
      },
      {
        heading: "Plan delivery and payment",
        text: "Share the village or site location and delivery access. Confirm unloading arrangements, payment terms and the order contents before dispatch. Keep the invoice and verify the quantity and packaging when the material arrives.",
      },
    ],
    productSlugs: ["acc-cement", "steel-tmt-bars", "paras-pipes"],
    hindiSummary:
      "घर बनाने के लिए अपने मिस्त्री या इंजीनियर से सामान की सूची, मात्रा और सही ग्रेड लिखवा लें। बुंदकी और नगीना में सामग्री की उपलब्धता, आज का भाव और डिलीवरी की जानकारी के लिए सूची अर्पित ट्रेडर्स को भेजें।",
  },
  {
    slug: "pipes-water-tanks-buying-checklist",
    title: "Buying checklist for plumbing pipes and water tanks",
    description:
      "What to bring when buying water tanks, plumbing pipes and fittings from a local building material shop in Bundki and Nagina.",
    sections: [
      {
        heading: "Bring the plumber's requirements",
        text: "Note the pipe type, size, pressure or application requirements supplied by your plumber. Take a photo of any existing pipe markings and fittings when replacing parts. Different systems can require different connections, so confirm compatibility before buying.",
      },
      {
        heading: "Confirm the water tank model",
        text: "Ask your installer to confirm the appropriate capacity, installation location and support requirements. Then ask the shop about available models, dimensions, layers, accessories and the manufacturer's stated warranty. Do not assume every model has the same specifications.",
      },
      {
        heading: "Check the complete fittings list",
        text: "Include the fittings, valves and other accessories specified by your plumber. Ask whether each item matches the selected piping system and whether additional parts are needed for installation.",
      },
      {
        heading: "Compare the final quote",
        text: "Compare like-for-like brands and models rather than only the lowest price. Ask about stock, delivery, invoices and any warranty or return conditions before confirming your purchase.",
      },
    ],
    productSlugs: ["paras-pipes", "water-tanks", "plumbing-materials"],
    hindiSummary:
      "पाइप और पानी की टंकी खरीदते समय प्लंबर से सही साइज़, प्रकार और फिटिंग की सूची लें। मॉडल, क्षमता, उपलब्धता, वारंटी और डिलीवरी की जानकारी दुकान से पूछें।",
  },
];

export function getGuide(slug: string) {
  return guides.find((guide) => guide.slug === slug);
}
