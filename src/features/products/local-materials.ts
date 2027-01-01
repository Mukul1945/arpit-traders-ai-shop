import type { CatalogProduct } from "./catalog";

type Guidance = { aliases: string; buyingTip: string; question: string; answer: string };
const guidance: Record<string, Guidance> = {
  cement: {
    aliases: "cement सीमेंट सिमेंट cement bag सीमेंट की बोरी",
    buyingTip:
      "Share the cement grade, number of bags and the type of work (plaster, masonry or RCC). Confirm the grade with your engineer or contractor.",
    question: "What should I tell the shop when asking for cement rates?",
    answer:
      "Mention the brand, grade, bag quantity and site location. Ask for the latest rate and whether transport is included.",
  },
  steel: {
    aliases: "steel tmt sariya saria saraiya rebar सरिया सरिये स्टील लोहे की छड़",
    buyingTip:
      "Share the bar diameter, grade and weight specified by your engineer. Ask whether the quotation is per kilogram, bundle or tonne.",
    question: "How do I enquire about TMT steel for my building?",
    answer:
      "Send your contractor's bar schedule or the required grade, diameter and quantity. Confirm stock, billing unit and delivery charges before placing an order.",
  },
  pipes: {
    aliases: "pipe pipes pvc upvc cpvc swr fitting plumbing पाइप पाईप पाइप फिटिंग नल पाइपलाइन",
    buyingTip:
      "Tell us whether the pipe is for hot or cold water, drainage or agriculture, along with the diameter and matching fittings.",
    question: "Can I request both pipes and matching fittings?",
    answer:
      "Yes, share the pipe type, sizes and fitting list. We can check the requested items and confirm which compatible options are available.",
  },
  "water-tanks": {
    aliases:
      "tank tanks pani ki tanki water storage litre liter पानी की टंकी पानी टंकी जल टैंक वाटर टैंक",
    buyingTip:
      "Mention the required tank capacity, available installation space and preferred brand or layer. Ask about transport before ordering.",
    question: "How can I get a quote for a water tank?",
    answer:
      "Share the capacity in litres, preferred model and delivery location. Confirm the dimensions, actual availability and vehicle access for delivery.",
  },
  bathroom: {
    aliases: "bathroom tap taps faucet shower basin नल टोंटी शावर बाथरूम फिटिंग",
    buyingTip:
      "Share the type of fitting, finish, installation measurements and a photo of the existing fitting if replacing it.",
    question: "What information helps when choosing bathroom fittings?",
    answer:
      "Tell us the fitting type, preferred finish and connection size. A photo or model number helps the shop check compatible options.",
  },
  sanitary: {
    aliases:
      "sanitary sanitaryware toilet basin washbasin commode seat सेनेटरी सैनिटरी कमोड टॉयलेट वॉश बेसिन",
    buyingTip:
      "Check the available space, installation type and outlet position with your plumber before selecting a basin or toilet.",
    question: "Can I ask about sanitary ware for a full bathroom?",
    answer:
      "Yes, send the fixtures you need, preferred designs and approximate budget. Confirm measurements and current stock before purchasing.",
  },
  plumbing: {
    aliases:
      "plumbing plumbing material valve valves adhesive tape elbow tee socket नल फिटिंग प्लंबिंग पाइप फिटिंग वाल्व",
    buyingTip:
      "Send a list of fittings, joint types, sizes and the intended application. For repair work, bring the old part or a clear photo.",
    question: "How do I check the correct plumbing fitting for a repair?",
    answer:
      "Share the old part's size, material and connection type with the shop. Confirm compatibility with your plumber before installation.",
  },
};

const names: Record<string, string> = {
  cement: "cement",
  steel: "steel",
  pipes: "pipes",
  "pipes & fittings": "pipes",
  "water tanks": "water-tanks",
  "bathroom fittings": "bathroom",
  "sanitary ware": "sanitary",
  plumbing: "plumbing",
  "plumbing materials": "plumbing",
};

export function materialGuidance(product: Pick<CatalogProduct, "categoryName" | "category">) {
  const key = names[product.categoryName.trim().toLowerCase()] ?? product.category;
  return Object.hasOwn(guidance, key) ? guidance[key] : undefined;
}

export function productPageMeta(product: Pick<CatalogProduct, "title">) {
  return {
    title: `${product.title} in Bundki & Nagina | Arpit Traders`,
    description: `Ask Arpit Traders for current ${product.title} rates, available variants and delivery near Bundki, Nagina and surrounding villages. Call or send your list on WhatsApp.`,
  };
}

export function matchesMaterialQuery(product: CatalogProduct, query: string) {
  const tokens = query.normalize("NFKC").toLowerCase().trim().split(/\s+/).filter(Boolean);
  const text = [
    product.title,
    product.categoryName,
    product.description,
    product.localIntro,
    materialGuidance(product)?.aliases ?? "",
    ...product.specifications,
    ...product.applications,
  ]
    .join(" ")
    .normalize("NFKC")
    .toLowerCase();
  return tokens.every((token) => text.includes(token));
}
