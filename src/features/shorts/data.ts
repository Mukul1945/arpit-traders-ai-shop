import hero from "@/assets/hero-store.webp";
import cement from "@/assets/product-cement.webp";
import siteImage from "@/assets/gallery-site1.webp";

interface ShortBase {
  slug: string;
  title: string;
  description: string;
  productSlugs: string[];
  poster: string;
}
export interface DraftShort extends ShortBase {
  status: "draft";
}
export interface PublishedShort extends ShortBase {
  status: "published";
  src: string;
  uploadDate: string;
  duration?: string;
  captionsUrl?: string;
  captionsLanguage?: string;
}
export type Short = DraftShort | PublishedShort;

// Existing promotional videos are intentionally not uploaded in this phase.
// The posters below are illustrative existing site images, not extracted video frames.
export const shorts: Short[] = [
  {
    slug: "acc-cement-showcase",
    title: "ACC Cement Showcase",
    description: "A promotional look at cement and construction materials.",
    poster: cement,
    productSlugs: ["acc-cement"],
    status: "draft",
  },
  {
    slug: "house-construction",
    title: "Building Your Dream Home",
    description: "A house construction time-lapse, from the Arpit Traders promotional collection.",
    poster: siteImage,
    productSlugs: ["acc-cement", "steel-tmt-bars"],
    status: "draft",
  },
  {
    slug: "arpit-traders-showcase",
    title: "Arpit Traders Showcase",
    description: "An introduction to the Arpit Traders building material range.",
    poster: hero,
    productSlugs: [],
    status: "draft",
  },
];

export function getPublishedShorts(): PublishedShort[] {
  return shorts.filter(
    (video): video is PublishedShort => video.status === "published" && Boolean(video.src),
  );
}
export function getPublishedShort(slug: string) {
  return getPublishedShorts().find((video) => video.slug === slug);
}
