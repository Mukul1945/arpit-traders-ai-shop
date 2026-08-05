import { absoluteUrl, site } from "./site-config";
import { products } from "./products";

export const pageMeta = ({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}) => {
  const url = absoluteUrl(path);
  const image = absoluteUrl(site.ogImage);

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: site.name },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: image },
    ],
    links: [{ rel: "canonical", href: url }],
  };
};

export const localBusinessSchema = {
  "@context": "https://schema.org",
  "@type": ["HardwareStore", "LocalBusiness"],
  "@id": `${site.url}/#business`,
  name: site.name,
  slogan: site.tagline,
  url: site.url,
  hasMap: site.googleBusinessProfile,
  sameAs: [site.googleBusinessProfile],
  image: absoluteUrl(site.ogImage),
  description: site.description,
  telephone: site.phoneIntl,
  email: site.email,
  priceRange: "$$",
  aggregateRating: {
    "@type": "AggregateRating",
    ratingValue: site.rating.value,
    reviewCount: site.rating.count,
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: `${site.address.line1}, ${site.address.line2}`,
    addressLocality: site.address.city,
    addressRegion: site.address.state,
    postalCode: site.address.postalCode || undefined,
    addressCountry: "IN",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: site.geo.latitude,
    longitude: site.geo.longitude,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
      opens: "08:00",
      closes: "20:00",
    },
  ],
  areaServed: site.serviceAreas.map((name) => ({ "@type": "Place", name })),
  knowsAbout: [
    "ACC Cement dealer in Bundki",
    "Paras Pipes dealer near Nagina",
    "Building material supplier in Bijnor",
    "TMT steel bars",
    "Water tanks",
    "Sanitary ware",
    "Plumbing materials",
  ],
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Building material supply services",
    itemListElement: products.map((product) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        serviceType: `${product.title} supply`,
        name: `${product.title} supply`,
        description: `${product.description} ${product.localIntro}`,
        areaServed: site.serviceAreas.map((name) => ({ "@type": "Place", name })),
        provider: {
          "@id": `${site.url}/#business`,
        },
      },
    })),
  },
};

export const faqSchema = (faqs: Array<{ q: string; a: string }>) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((faq) => ({
    "@type": "Question",
    name: faq.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: faq.a,
    },
  })),
});
