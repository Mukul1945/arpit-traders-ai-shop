import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Search, X, PackageSearch, ArrowRight } from "lucide-react";
import { loadCatalog } from "@/features/products/public-catalog";
import { CatalogError, CatalogPending } from "@/features/products/CatalogError";
import { SiteLayout } from "@/components/site/SiteLayout";
import { pageMeta, breadcrumbSchema, collectionSchema, jsonLd } from "@/lib/seo";
import { filterCatalog } from "@/features/products/catalog";
import { ProductCard } from "@/features/products/ProductCard";

export const Route = createFileRoute("/products")({
  staleTime: 0,
  headers: () => ({ "Cache-Control": "no-store" }),
  errorComponent: CatalogError,
  pendingComponent: CatalogPending,
  loader: loadCatalog,
  head: ({ loaderData }) => ({
    ...pageMeta({
      title: "Building Materials in Bijnor - Cement, Pipes, Steel | Arpit Traders",
      description:
        "Browse ACC Cement, Paras Pipes, TMT steel, Himgiri water tanks, bathroom fittings, sanitary ware and plumbing materials at Arpit Traders in Bundki, Bijnor.",
      path: "/products",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: jsonLd(
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Products", path: "/products" },
          ]),
        ),
      },
      {
        type: "application/ld+json",
        children: jsonLd(
          collectionSchema(
            "Building materials",
            "/products",
            (loaderData?.products ?? []).map((product) => ({
              name: product.title,
              path: `/products/${product.slug}`,
            })),
          ),
        ),
      },
    ],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("featured");
  const { products, categories } = Route.useLoaderData();
  const visible = filterCatalog(query, category, sort, products);

  function reset() {
    setQuery("");
    setCategory("all");
    setSort("featured");
  }

  return (
    <SiteLayout>
      <section className="bg-secondary text-secondary-foreground">
        <div className="mx-auto max-w-7xl px-4 py-12 md:py-16 lg:px-8">
          <nav
            aria-label="Breadcrumb"
            className="mb-5 flex items-center gap-2 text-sm text-white/75"
          >
            <Link to="/" className="hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Products</span>
          </nav>
          <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight md:text-5xl">
            Building materials <span className="text-primary-glow">in Bundki &amp; Nagina</span>
          </h1>
          <p className="mt-4 max-w-2xl leading-7 text-white/80">
            Browse cement, pipes, steel, water storage and finishing materials. Ask our team to
            confirm current rates, variants and availability.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-10 md:py-14 lg:px-8">
        <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <label className="flex-1">
              <span className="mb-2 block text-sm font-bold text-secondary">
                Search materials / सामान खोजें
              </span>
              <span className="flex items-center gap-2 rounded-xl border border-border px-3 focus-within:ring-2 focus-within:ring-primary">
                <Search aria-hidden="true" className="h-5 w-5 text-muted-foreground" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Try cement, सरिया, पानी की टंकी…"
                  className="min-w-0 flex-1 bg-transparent py-3 outline-none"
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setQuery("")}
                    className="p-2"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </span>
            </label>
            <label>
              <span className="mb-2 block text-sm font-bold text-secondary">Sort by</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm sm:w-44"
              >
                <option value="featured">Shop order</option>
                <option value="az">Name A–Z</option>
                <option value="za">Name Z–A</option>
              </select>
            </label>
          </div>
          <div role="group" aria-label="Filter by category" className="mt-5 flex flex-wrap gap-2">
            {[{ id: "all", name: "All materials" }, ...categories].map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={category === item.id}
                onClick={() => setCategory(item.id)}
                className={`rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${category === item.id ? "border-secondary bg-secondary text-white" : "border-border text-secondary hover:bg-muted"}`}
              >
                {item.name}
              </button>
            ))}
          </div>
        </div>
        <div className="my-6 flex flex-wrap items-center justify-between gap-2">
          <p role="status" className="text-sm font-medium text-muted-foreground">
            {visible.length} material {visible.length === 1 ? "range" : "ranges"}
          </p>
          {(query || category !== "all" || sort !== "featured") && (
            <button
              type="button"
              onClick={reset}
              className="text-sm font-bold text-secondary underline"
            >
              Reset filters
            </button>
          )}
        </div>
        {visible.length ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border py-16 text-center">
            <PackageSearch aria-hidden="true" className="mx-auto h-10 w-10 text-muted-foreground" />
            <h2 className="mt-4 text-xl font-bold text-secondary">No matching materials</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Try a different search or clear your filters.
            </p>
            <button
              type="button"
              onClick={reset}
              className="mt-5 rounded-lg bg-secondary px-5 py-3 font-bold text-white"
            >
              View all materials
            </button>
          </div>
        )}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-secondary p-6 text-white sm:flex-row sm:items-center md:p-8">
          <div>
            <h2 className="text-xl font-bold">Need a complete material quotation?</h2>
            <p className="mt-2 text-sm text-white/75">
              Share your requirements with the shop for a personalized quote.
            </p>
          </div>
          <Link
            to="/quotation"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary-glow px-5 py-3 font-bold text-slate-950"
          >
            Request quote <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </SiteLayout>
  );
}
