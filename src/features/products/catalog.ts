import { products, type Product } from "@/lib/products";

export const categories = [
  { id: "cement", name: "Cement", slug: "acc-cement" },
  { id: "steel", name: "Steel", slug: "steel-tmt-bars" },
  { id: "pipes", name: "Pipes & fittings", slug: "paras-pipes" },
  { id: "water-tanks", name: "Water tanks", slug: "water-tanks" },
  { id: "bathroom", name: "Bathroom fittings", slug: "bathroom-fittings" },
  { id: "sanitary", name: "Sanitary ware", slug: "sanitary-ware" },
  { id: "plumbing", name: "Plumbing", slug: "plumbing-materials" },
] as const;

export type CategoryId = (typeof categories)[number]["id"];
export type CatalogProduct = Product & { category: CategoryId; categoryName: string };

// Existing entries are material ranges, not individual SKU or inventory records.
export const catalog: CatalogProduct[] = products.flatMap((product) => {
  const category = categories.find((item) => item.slug === product.slug);
  return category ? [{ ...product, category: category.id, categoryName: category.name }] : [];
});

export function getProduct(slug: string) {
  return catalog.find((product) => product.slug === slug);
}

export function filterCatalog(query: string, category: string, sort: string) {
  const tokens = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  const result = catalog.filter((product) => {
    if (category !== "all" && product.category !== category) return false;
    const searchable = [
      product.title,
      product.categoryName,
      product.description,
      product.localIntro,
      ...product.specifications,
      ...product.applications,
    ]
      .join(" ")
      .toLowerCase();
    return tokens.every((token) => searchable.includes(token));
  });
  if (sort === "az") result.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "za") result.sort((a, b) => b.title.localeCompare(a.title));
  return result;
}
