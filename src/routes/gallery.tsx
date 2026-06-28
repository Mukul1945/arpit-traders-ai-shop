import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { X } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import heroImg from "@/assets/hero-store.jpg";
import shop from "@/assets/gallery-shop.jpg";
import site1 from "@/assets/gallery-site1.jpg";
import delivery from "@/assets/gallery-delivery.jpg";
import pipesStack from "@/assets/gallery-pipes-stack.jpg";
import steelStack from "@/assets/gallery-steel-stack.jpg";
import cementStack from "@/assets/gallery-cement-stack.jpg";
import paras from "@/assets/gallery-shop.png"
import cement from "@/assets/product-cement.jpg";
import bathroom from "@/assets/product-bathroom.jpg";
import tank from "@/assets/product-tank.jpg";

export const Route = createFileRoute("/gallery")({
  head: () => ({
    meta: [
      { title: "Gallery — Shop, Projects & Deliveries | Arpit Traders" },
      {
        name: "description",
        content:
          "A peek inside Arpit Traders — our hardware shop in Bijnor, customer construction projects, deliveries and the products we stock.",
      },
      { property: "og:title", content: "Gallery — Arpit Traders" },
      {
        property: "og:description",
        content:
          "Shop photos, project photos, deliveries and product range at Arpit Traders, Bijnor.",
      },
      { property: "og:url", content: "/gallery" },
    ],
    links: [{ rel: "canonical", href: "/gallery" }],
  }),
  component: GalleryPage,
});

interface Item {
  src: string;
  alt: string;
  span?: string;
}

const items: Item[] = [
  { src: heroImg, alt: "Inside Arpit Traders showroom", span: "md:col-span-2 md:row-span-2" },
  { src: pipesStack, alt: "Stacked PVC pipes in warehouse", span: "md:row-span-2" },
  {src:paras,alt:"paras pipes"},
  
  { src: site1, alt: "Construction site pouring concrete" },
  { src: delivery, alt: "Cement and steel delivery to site" },
  { src: steelStack, alt: "Bundled TMT steel bars in warehouse" },
  { src: cementStack, alt: "Stacked cement bags on pallets", span: "md:row-span-2" },
  { src: cement, alt: "ACC cement bag" },
  { src: bathroom, alt: "Premium chrome bathroom fittings" },
  { src: tank, alt: "White overhead water tank" },
  
];

function GalleryPage() {
  const [active, setActive] = useState<number | null>(null);

  return (
    <SiteLayout>
      <section className="bg-secondary py-16 text-secondary-foreground md:py-24">
        <div className="mx-auto max-w-7xl px-4 text-center lg:px-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-glow">
            Gallery
          </div>
          <h1 className="text-4xl font-extrabold sm:text-5xl md:text-6xl">
            Inside <span className="text-primary">Arpit Traders</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl opacity-80">
            Our shop, the brands we stock, customer deliveries and projects in progress.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:py-20 lg:px-8">
        <div className="grid auto-rows-[180px] grid-cols-2 gap-3 md:auto-rows-[220px] md:grid-cols-4 md:gap-4">
          {items.map((it, i) => (
            <motion.button
              key={it.src}
              initial={{ opacity: 0, scale: 0.96 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              onClick={() => setActive(i)}
              className={`group relative overflow-hidden rounded-2xl bg-muted ${it.span ?? ""}`}
            >
              <img
                src={it.src}
                alt={it.alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-secondary/70 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="absolute bottom-3 left-3 right-3 translate-y-2 text-left text-xs font-semibold text-white opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                {it.alt}
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {active !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 p-4"
            onClick={() => setActive(null)}
          >
            <button
              aria-label="Close"
              className="absolute right-4 top-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white backdrop-blur transition-colors hover:bg-white/20"
              onClick={() => setActive(null)}
            >
              <X className="h-5 w-5" />
            </button>
            <motion.img
              key={items[active].src}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              src={items[active].src}
              alt={items[active].alt}
              className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </SiteLayout>
  );
}