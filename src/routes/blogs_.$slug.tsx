import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowRight, MessageCircle } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { pageMeta, breadcrumbSchema, jsonLd } from "@/lib/seo";
import { getGuide } from "@/features/blog/data";
import { getProduct, type CatalogProduct } from "@/features/products/catalog";
import { waLink } from "@/lib/site-config";

export const Route = createFileRoute("/blogs_/$slug")({
  loader: ({ params }) => {
    const guide = getGuide(params.slug);
    if (!guide) throw notFound();
    return guide;
  },
  head: ({ loaderData }) =>
    loaderData
      ? {
          ...pageMeta({
            title: `${loaderData.title} | Arpit Traders`,
            description: loaderData.description,
            path: `/blogs/${loaderData.slug}`,
            type: "article",
          }),
          scripts: [
            {
              type: "application/ld+json",
              children: jsonLd(
                breadcrumbSchema([
                  { name: "Home", path: "/" },
                  { name: "Guides", path: "/blogs" },
                  { name: loaderData.title, path: `/blogs/${loaderData.slug}` },
                ]),
              ),
            },
          ],
        }
      : {
          meta: [
            { title: "Guide not found | Arpit Traders" },
            { name: "robots", content: "noindex, follow" },
          ],
        },
  component: GuidePage,
});
function GuidePage() {
  const guide = Route.useLoaderData();
  const products = guide.productSlugs
    .map(getProduct)
    .filter((p): p is CatalogProduct => Boolean(p));
  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl px-4 py-10 md:py-16">
        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex flex-wrap gap-2 text-sm text-muted-foreground"
        >
          <Link to="/" className="hover:underline">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <Link to="/blogs" className="hover:underline">
            Guides
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page">{guide.title}</span>
        </nav>
        <article>
          <h1 className="text-4xl font-extrabold leading-tight text-secondary md:text-5xl">
            {guide.title}
          </h1>
          <p className="mt-5 text-lg leading-8 text-muted-foreground">{guide.description}</p>
          {guide.sections.map((section) => (
            <section key={section.heading} className="mt-8">
              <h2 className="text-2xl font-bold text-secondary">{section.heading}</h2>
              <p className="mt-3 leading-8 text-muted-foreground">{section.text}</p>
            </section>
          ))}
          <section lang="hi" className="mt-8 rounded-xl border border-border bg-muted/50 p-5">
            <h2 className="text-xl font-bold text-secondary">खरीदारी के लिए उपयोगी जानकारी</h2>
            <p className="mt-3 leading-8 text-muted-foreground">{guide.hindiSummary}</p>
          </section>
        </article>
        <section className="mt-10 border-t border-border pt-8">
          <h2 className="text-2xl font-bold text-secondary">Explore related materials</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {products.map((product) => (
              <Link
                key={product.slug}
                to="/products/$slug"
                params={{ slug: product.slug }}
                className="flex items-center justify-between gap-2 rounded-lg border border-border p-4 font-bold text-secondary hover:bg-muted"
              >
                {product.title}
                <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0" />
              </Link>
            ))}
          </div>
          <a
            href={waLink(
              "Hi Arpit Traders, I would like to enquire about building materials for my project.",
            )}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-3 font-bold text-white"
          >
            <MessageCircle aria-hidden="true" className="h-5 w-5" /> Ask for a quote
          </a>
        </section>
      </div>
    </SiteLayout>
  );
}
