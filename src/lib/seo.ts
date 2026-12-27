import { absoluteUrl, site } from "./site-config";
import { products } from "./products";

export const pageMeta = ({
  title,
  description,
  path,
  image: imagePath = site.ogImage,
  robots = "index, follow",
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  robots?: string;
  type?: "website" | "video.other" | "article";
}) => {
  const url = absoluteUrl(path);
  const image = absoluteUrl(imagePath);

  return {
    meta: [
      { title },
      { name: "description", content: description },
      { name: "robots", content: robots },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:site_name", content: site.name },
      { property: "og:url", content: url },
      { property: "og:image", content: image },
      { property: "og:image:alt", content: title },
      { property: "og:locale", content: "en_IN" },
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

// Safe JSON-LD for content which can later come from a database.
export function jsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function breadcrumbSchema(items: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

// Material ranges do not yet have verified SKU, offer, or stock data.
// Use CollectionPage and ItemList rather than publishing fake Product offers.
export function collectionSchema(
  title: string,
  path: string,
  items: { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: title,
    url: absoluteUrl(path),
    mainEntity: {
      "@type": "ItemList",
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: absoluteUrl(item.path),
      })),
    },
  };
}

export function materialRangeSchema(product: {
  title: string;
  slug: string;
  description: string;
  image: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: product.title,
    url: absoluteUrl(`/products/${product.slug}`),
    description: product.description,
    image: absoluteUrl(product.image),
    about: { "@type": "Thing", name: product.title },
    publisher: { "@id": `${site.url}/#business` },
  };
}

export function videoSchema(video: {
  slug: string;
  title: string;
  description: string;
  poster: string;
  src: string;
  uploadDate: string;
  duration?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: video.title,
    description: video.description,
    thumbnailUrl: absoluteUrl(video.poster),
    uploadDate: video.uploadDate,
    contentUrl: absoluteUrl(video.src),
    url: absoluteUrl(`/shorts/${video.slug}`),
    ...(video.duration ? { duration: video.duration } : {}),
  };
}
