import { createFileRoute } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { MessageCircle, CheckCircle2, Settings2, Layers } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionHeading } from "@/components/site/SectionHeading";
import { products } from "@/lib/products";
import { waLink } from "@/lib/site-config";

export const Route = createFileRoute("/products")({
  head: () => ({
    meta: [
      { title: "Our Products — Cement, Pipes, Steel & More | Arpit Traders" },
      {
        name: "description",
        content:
          "Full range of building materials at Arpit Traders: ACC Cement, Paras PVC/CPVC Pipes, TMT Steel Bars, Himgiri Water Tanks, Bathroom Fittings, Sanitary Ware and Plumbing.",
      },
      {
        property: "og:title",
        content: "Building Material Products — Arpit Traders",
      },
      {
        property: "og:description",
        content:
          "Browse cement, pipes, steel, water tanks, sanitary ware and plumbing materials from trusted brands.",
      },
      { property: "og:url", content: "/products" },
    ],
    links: [{ rel: "canonical", href: "/products" }],
  }),
  component: ProductsPage,
});

function ProductsPage() {
  return (
    <SiteLayout>
      <section className="relative overflow-hidden bg-secondary py-20 text-secondary-foreground md:py-28">
        <div className="absolute inset-0 opacity-20" aria-hidden>
          <div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-primary blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 text-center lg:px-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-glow">
            Our Products
          </div>
          <h1 className="text-4xl font-extrabold sm:text-5xl md:text-6xl">
            Everything for your <span className="text-primary">construction</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl opacity-80">
            Original products from India's most trusted brands — ready to deliver to your site.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:py-24 lg:px-8">
        <div className="space-y-16">
          {products.map((p, i) => (
            <motion.article
              key={p.slug}
              id={p.slug}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5 }}
              className={`grid scroll-mt-24 gap-10 rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)] md:grid-cols-2 md:p-10 ${
                i % 2 === 1 ? "md:[&>div:first-child]:order-2" : ""
              }`}
            >
              <div className="overflow-hidden rounded-2xl bg-muted">
                <img
                  src={p.image}
                  loading="lazy"
                  width={1024}
                  height={1024}
                  alt={p.title}
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
              <div>
                <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
                  Premium Quality
                </div>
                <h2 className="text-2xl font-extrabold text-secondary md:text-3xl">{p.title}</h2>
                <p className="mt-3 text-muted-foreground">{p.description}</p>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  <FeatureBlock icon={CheckCircle2} title="Advantages" items={p.advantages} />
                  <FeatureBlock icon={Settings2} title="Specifications" items={p.specifications} />
                </div>
                <div className="mt-5">
                  <FeatureBlock icon={Layers} title="Applications" items={p.applications} />
                </div>

                <a
                  href={waLink(`Hi Arpit Traders, I'd like to enquire about ${p.title}.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-7 inline-flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-105"
                >
                  <MessageCircle className="h-4 w-4" /> Enquire on WhatsApp
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </section>
    </SiteLayout>
  );
}

function FeatureBlock({
  icon: Icon,
  title,
  items,
}: {
  icon: typeof CheckCircle2;
  title: string;
  items: string[];
}) {
  return (
    <div>
      <div className="mb-2 flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-secondary">
        <Icon className="h-4 w-4 text-primary" /> {title}
      </div>
      <ul className="space-y-1.5 text-sm text-muted-foreground">
        {items.map((it) => (
          <li key={it} className="flex gap-2">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}