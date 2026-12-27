import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, MessageCircle, PackageCheck } from "lucide-react";
import { catalog, type CatalogProduct } from "@/features/products/catalog";
import { waLink } from "@/lib/site-config";

export function ProductCategories({ products }: { products: CatalogProduct[] }) {
  const reduceMotion = useReducedMotion();

  return (
    <section id="categories" className="scroll-mt-24 bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 md:py-20 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-secondary/70">
              Our material range
            </p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-secondary md:text-4xl">
              Shop by category
            </h2>
            <p className="mt-3 text-muted-foreground">
              Find the materials you need for construction, plumbing and finishing.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-bold text-secondary transition-colors hover:bg-muted"
          >
            All products <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-5 lg:grid-cols-4">
          {products.map((product, index) => (
            <motion.div
              key={product.slug}
              initial={reduceMotion ? false : { y: 12 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 0.35,
                delay: reduceMotion ? 0 : Math.min(index * 0.045, 0.18),
              }}
            >
              <Link
                to="/products/$slug"
                params={{ slug: product.slug }}
                className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card transition-shadow hover:shadow-[var(--shadow-card)] focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <div className="aspect-[4/3] overflow-hidden bg-muted">
                  <img
                    src={product.image}
                    width={1024}
                    height={1024}
                    alt={product.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105 motion-reduce:transition-none"
                  />
                </div>
                <div className="flex flex-1 items-center justify-between gap-2 px-3 py-4 sm:p-4">
                  <h3 className="text-sm font-bold text-secondary sm:text-base">{product.title}</h3>
                  <ArrowRight
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-secondary transition-transform motion-safe:group-hover:translate-x-1"
                  />
                </div>
              </Link>
            </motion.div>
          ))}
          <div className="flex min-h-[150px] flex-col justify-between rounded-xl bg-secondary p-4 text-secondary-foreground sm:p-5">
            <PackageCheck aria-hidden="true" className="h-7 w-7 text-primary-glow" />
            <div className="my-3">
              <h3 className="text-base font-bold sm:text-lg">Planning a full project?</h3>
              <p className="mt-2 text-xs leading-relaxed text-white/75 sm:text-sm">
                Send your material list for a bulk quotation.
              </p>
            </div>
            <a
              href={waLink(
                "Hi Arpit Traders, I would like a quotation for my construction project.",
              )}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 text-sm font-bold text-primary-glow"
            >
              Request quote <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function FeaturedProducts({ products }: { products: CatalogProduct[] }) {
  const featured = [
    ...products.filter((product) => !catalog.some((item) => item.slug === product.slug)),
    ...products.filter((product) =>
      ["acc-cement", "paras-pipes", "water-tanks"].includes(product.slug),
    ),
    ...products.filter(
      (product) =>
        catalog.some((item) => item.slug === product.slug) &&
        !["acc-cement", "paras-pipes", "water-tanks"].includes(product.slug),
    ),
  ].slice(0, 3);

  return (
    <section className="bg-muted/50">
      <div className="mx-auto max-w-7xl px-4 py-12 md:py-16 lg:px-8">
        <div className="mb-7 max-w-2xl">
          <h2 className="text-3xl font-extrabold tracking-tight text-secondary md:text-4xl">
            Featured materials
          </h2>
          <p className="mt-3 text-muted-foreground">
            Explore some of our building materials. Contact us for current stock and rates.
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3 md:gap-5">
          {featured.map((product) => (
            <article
              key={product.slug}
              className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card"
            >
              <div className="aspect-[16/10] overflow-hidden bg-muted">
                <img
                  src={product.image}
                  width={1024}
                  height={1024}
                  alt={product.title}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-xl font-bold text-secondary">{product.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                  {product.description}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                  <Link
                    to="/products/$slug"
                    params={{ slug: product.slug }}
                    className="inline-flex items-center gap-1 text-sm font-bold text-secondary hover:underline"
                  >
                    View details <ArrowRight aria-hidden="true" className="h-4 w-4" />
                  </Link>
                  <a
                    href={waLink(`Hi Arpit Traders, I'd like today's price for ${product.title}.`)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-3 py-2.5 text-sm font-bold text-white transition-colors hover:bg-green-800"
                  >
                    <MessageCircle aria-hidden="true" className="h-4 w-4" /> Ask price
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
