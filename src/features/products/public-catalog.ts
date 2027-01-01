import { catalog, categories, type CatalogProduct } from "./catalog";
import { getPublishedShorts, shorts, type PublishedShort } from "@/features/shorts/data";
import logo from "@/assets/logo.webp";

const configured = import.meta.env.VITE_API_BASE_URL?.trim();
export const dynamicCatalog = Boolean(configured);
type Category = { id: string; name: string; slug: string };
type ApiProduct = {
  slug: string;
  title: string;
  category_id: string;
  description: string;
  local_intro: string;
  advantages: string[];
  specifications: string[];
  applications: string[];
  status: string;
  image_urls: string[];
};
type ApiVideo = {
  slug: string;
  title: string;
  description: string;
  video_url: string;
  poster_url: string;
  published_at: string;
};

export function apiBase() {
  const url = new URL(configured!);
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
  ) {
    throw new Error("Invalid public catalog API configuration");
  }
  return url.origin;
}

async function get<T>(path: string): Promise<T> {
  const response = await fetch(apiBase() + "/api/v1/" + path, {
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("The shop catalog could not be loaded");
  return response.json() as Promise<T>;
}

async function list<T>(path: string): Promise<T[]> {
  const rows: T[] = [];
  for (let offset = 0; offset < 10000; offset += 100) {
    const page = await get<T[]>(path + "?limit=100&offset=" + offset);
    rows.push(...page);
    if (page.length < 100) return rows;
  }
  throw new Error("Catalog exceeds the current listing limit");
}

// Only transform validated Cloudinary delivery URLs; no user credentials are involved.
function imageUrl(value: string | undefined, width = 1000) {
  if (!value) return undefined;
  try {
    const url = new URL(value);
    if (
      url.protocol !== "https:" ||
      url.hostname !== "res.cloudinary.com" ||
      url.username ||
      url.password ||
      !url.pathname.includes("/image/upload/")
    )
      return undefined;
    return url.href.replace("/image/upload/", `/image/upload/f_auto,q_auto,w_${width},c_limit/`);
  } catch {
    return undefined;
  }
}

export async function loadCatalog(): Promise<{
  products: CatalogProduct[];
  categories: Category[];
}> {
  if (!dynamicCatalog) return { products: catalog, categories: [...categories] };
  const [groups, rows] = await Promise.all([
    get<Category[]>("categories"),
    list<ApiProduct>("products"),
  ]);
  const products = rows
    .filter((p) => p.status === "published")
    .map((p) => {
      const group = groups.find((c) => c.id === p.category_id);
      return {
        slug: p.slug,
        title: p.title,
        category: p.category_id,
        categoryName: group?.name ?? "Materials",
        description: p.description,
        localIntro: p.local_intro || p.description,
        advantages: p.advantages,
        specifications: p.specifications,
        applications: p.applications,
        image:
          imageUrl(p.image_urls?.[0]) ??
          catalog.find((item) => item.slug === p.slug)?.image ??
          logo,
      };
    });
  return { products, categories: groups };
}

export async function loadPublishedShorts(): Promise<PublishedShort[]> {
  if (!dynamicCatalog) return getPublishedShorts();
  const rows = await list<ApiVideo>("videos");
  return rows.map((v) => ({
    slug: v.slug,
    title: v.title,
    description: v.description,
    status: "published",
    src: v.video_url,
    poster: imageUrl(v.poster_url, 640) ?? v.poster_url,
    uploadDate: v.published_at,
    productSlugs: [],
  }));
}

export async function loadShortsPage() {
  const published = await loadPublishedShorts();
  return { published, videos: dynamicCatalog || published.length ? published : shorts };
}
