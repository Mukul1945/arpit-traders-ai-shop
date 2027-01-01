// Public, published images only. An unavailable API must never break the page.
export type Placement = "about" | "hero" | "hero_mobile" | "logo" | "gallery";
export type SiteImage = {
  id: string;
  placement: Placement;
  title: string;
  alt: string;
  category: string;
  sort_order: number;
  image_url: string;
};
export type SiteImagesResult = { available: boolean; images: SiteImage[] };
export const unavailableImages: SiteImagesResult = { available: false, images: [] };
const placements = ["about", "hero", "hero_mobile", "logo", "gallery"];
const categories = ["shop", "products", "deliveries", "construction", "other"];

function deliveryUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    const url = new URL(value);
    return (
      url.origin === "https://res.cloudinary.com" &&
      !url.username &&
      !url.password &&
      !url.search &&
      !url.hash &&
      /^\/[a-zA-Z0-9_-]+\/image\/upload\/v\d+\/arpit-traders\/site_image\/[a-f0-9]{32}\/[a-f0-9]{32}\.(jpg|jpeg|png|webp)$/.test(
        url.pathname,
      )
    );
  } catch {
    return false;
  }
}

function parseImage(value: unknown): SiteImage | undefined {
  if (!value || typeof value !== "object") return;
  const row = value as Record<string, unknown>;
  if (
    row.status !== "published" ||
    typeof row.id !== "string" ||
    !/^[a-f0-9-]{36}$/i.test(row.id) ||
    typeof row.placement !== "string" ||
    !placements.includes(row.placement) ||
    typeof row.title !== "string" ||
    !row.title.trim() ||
    row.title.length > 150 ||
    typeof row.alt !== "string" ||
    !row.alt.trim() ||
    row.alt.length > 200 ||
    typeof row.category !== "string" ||
    !categories.includes(row.category) ||
    typeof row.sort_order !== "number" ||
    !Number.isInteger(row.sort_order) ||
    row.sort_order < 0 ||
    row.sort_order > 10000 ||
    !deliveryUrl(row.image_url)
  )
    return;
  return {
    id: row.id,
    placement: row.placement as Placement,
    title: row.title,
    alt: row.alt,
    category: row.category,
    sort_order: row.sort_order,
    image_url: row.image_url,
  };
}

export async function loadSiteImages(): Promise<SiteImagesResult> {
  const configured = import.meta.env.VITE_API_BASE_URL?.trim();
  if (!configured) return unavailableImages;
  try {
    const url = new URL(configured);
    if (
      url.username ||
      url.password ||
      url.search ||
      url.hash ||
      url.pathname !== "/" ||
      !(
        url.protocol === "https:" ||
        (import.meta.env.DEV &&
          url.protocol === "http:" &&
          ["localhost", "127.0.0.1"].includes(url.hostname))
      )
    )
      return unavailableImages;
    const response = await fetch(url.origin + "/api/v1/site-images", {
      cache: "no-store",
      credentials: "omit",
      redirect: "error",
      signal: AbortSignal.timeout(2500),
    });
    if (!response.ok) return unavailableImages;
    const data: unknown = await response.json();
    if (!Array.isArray(data)) return unavailableImages;
    const images = data.map(parseImage).filter((row): row is SiteImage => Boolean(row));
    return { available: true, images: images.sort((a, b) => a.sort_order - b.sort_order) };
  } catch {
    return unavailableImages;
  }
}

export function optimizedImageUrl(image: SiteImage, width: number) {
  return image.image_url.replace(
    "/image/upload/",
    `/image/upload/f_auto,q_auto,w_${width},c_limit/`,
  );
}
