import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, CheckCircle2, Layers, MessageCircle, Phone, Settings2 } from "lucide-react";
import { loadCatalog, loadPublishedShorts } from "@/features/products/public-catalog";
import { CatalogError, CatalogPending } from "@/features/products/CatalogError";
import { SiteLayout } from "@/components/site/SiteLayout";
import { pageMeta, materialRangeSchema, breadcrumbSchema, jsonLd } from "@/lib/seo";
import { waLink, telLink } from "@/lib/site-config";
import { QuoteButton } from "@/features/quotation/QuoteButton";
import { ProductCard } from "@/features/products/ProductCard";
import { materialGuidance, productPageMeta } from "@/features/products/local-materials";
import { ProductEnquiry } from "@/features/products/ProductEnquiry";
import { ShortCard } from "@/features/shorts/ShortCard";

export const Route = createFileRoute("/products_/$slug")({
  staleTime: 0,
  headers: () => ({ "Cache-Control": "no-store" }),
  errorComponent: CatalogError,
  pendingComponent: CatalogPending,

  loader: async ({ params }) => {
    const [{ products }, videos] = await Promise.all([
      loadCatalog(),
      loadPublishedShorts().catch(() => []),
    ]);
    const product = products.find((p) => p.slug === params.slug);
    if (!product) throw notFound();
    return {
      ...product,
      related: products
        .filter((p) => p.slug !== product.slug)
        .sort(
          (a, b) =>
            Number(b.category === product.category) - Number(a.category === product.category),
        )
        .slice(0, 3),
      videos: videos.filter((v) => v.productSlugs.includes(product.slug)),
    };
  },
  head: ({ loaderData }) =>
    loaderData
      ? {
          ...pageMeta({
            ...productPageMeta(loaderData),
            path: `/products/${loaderData.slug}`,
            image: loaderData.image,
          }),
          scripts: [
            {
              type: "application/ld+json",
              children: jsonLd(
                breadcrumbSchema([
                  { name: "Home", path: "/" },
                  { name: "Products", path: "/products" },
                  { name: loaderData.title, path: `/products/${loaderData.slug}` },
                ]),
              ),
            },
            { type: "application/ld+json", children: jsonLd(materialRangeSchema(loaderData)) },
          ],
        }
      : {
          meta: [
            { title: "Product not found | Arpit Traders" },
            { name: "robots", content: "noindex, follow" },
          ],
        },
  component: ProductPage,
});

function ProductPage() {
  const product = Route.useLoaderData();
  const { related, videos } = product;
  const guidance = materialGuidance(product);
  const blocks = [
    { title: "Advantages", icon: CheckCircle2, items: product.advantages },
    { title: "Specifications & variants", icon: Settings2, items: product.specifications },
    { title: "Common applications", icon: Layers, items: product.applications },
  ].filter((block) => block.items.length > 0);
  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 md:py-12 lg:px-8">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground"
        >
          <Link to="/" className="hover:underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/products" className="hover:underline">
            Products
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="font-semibold text-secondary">
            {product.title}
          </span>
        </nav>
        <div className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="overflow-hidden rounded-2xl border border-border bg-muted">
            <img
              src={product.image}
              width={1024}
              height={1024}
              alt={`${product.title} – Arpit Traders, Bundki`}
              fetchPriority="high"
              decoding="async"
              className="aspect-[4/3] w-full object-cover lg:h-full"
            />
          </div>
          <div className="flex flex-col justify-center">
            <p className="text-sm font-bold text-muted-foreground">{product.categoryName}</p>
            <h1 className="mt-2 text-4xl font-extrabold leading-tight text-secondary md:text-5xl">
              {product.title}
            </h1>
            <p className="mt-5 text-lg leading-7 text-muted-foreground">{product.description}</p>
            <p className="mt-3 leading-7 text-muted-foreground">{product.localIntro}</p>
            <div className="mt-6 rounded-xl border border-border bg-muted/50 p-4">
              <p className="font-bold text-secondary">Price & availability on enquiry</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Confirm the exact brand, size, variant and current stock with our shop before
                purchase.
              </p>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <QuoteButton slug={product.slug} title={product.title} />
              <Link
                to="/quotation"
                className="inline-flex items-center rounded-lg border border-border px-4 py-3 text-sm font-bold text-secondary hover:bg-muted"
              >
                View quotation
              </Link>
              <a
                href={waLink(
                  `Hi Arpit Traders, please share today's rate and available variants for ${product.title}.`,
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-3 font-bold text-white hover:bg-green-800"
              >
                <MessageCircle aria-hidden="true" className="h-5 w-5" /> Ask today's price
              </a>
              <a
                href={telLink}
                className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-3 font-bold text-secondary hover:bg-muted"
              >
                <Phone aria-hidden="true" className="h-4 w-4" /> Call shop
              </a>
            </div>
          </div>
        </div>
        <ProductEnquiry product={product} />
        {blocks.length > 0 && (
          <section className="mt-12 grid gap-4 md:grid-cols-3" aria-label="Product information">
            {blocks.map(({ title, icon: Icon, items }) => (
              <article key={title} className="rounded-2xl border border-border bg-card p-6">
                <Icon aria-hidden="true" className="mb-3 h-6 w-6 text-secondary" />
                <h2 className="text-lg font-bold text-secondary">{title}</h2>
                <ul className="mt-4 space-y-3 text-sm leading-6 text-muted-foreground">
                  {items.map((item) => (
                    <li key={item} className="flex gap-2">
                      <span
                        aria-hidden="true"
                        className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </section>
        )}
        {guidance && (
          <section className="mt-10 rounded-2xl border border-border p-5 md:p-8">
            <h2 className="text-xl font-bold text-secondary">{guidance.question}</h2>
            <p className="mt-3 leading-7 text-muted-foreground">{guidance.answer}</p>
          </section>
        )}
        {videos.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 text-2xl font-extrabold text-secondary">Related videos</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {videos.map((video) => (
                <ShortCard key={video.slug} video={video} />
              ))}
            </div>
          </section>
        )}
        <section className="mt-12">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-extrabold text-secondary">Explore other materials</h2>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-sm font-bold text-secondary hover:underline"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" /> All products
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      </div>
    </SiteLayout>
  );
}
