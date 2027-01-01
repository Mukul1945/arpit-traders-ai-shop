import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { loadSiteImages, optimizedImageUrl } from "@/features/site-images/public-images";
import { useSiteImages } from "@/features/site-images/SiteImagesProvider";
import { pageMeta } from "@/lib/seo";
import heroImg from "@/assets/hero-store.webp";
import site1 from "@/assets/gallery-site1.webp";
import delivery from "@/assets/gallery-delivery.webp";
import pipesStack from "@/assets/gallery-pipes-stack.webp";
import steelStack from "@/assets/gallery-steel-stack.webp";
import cementStack from "@/assets/gallery-cement-stack.webp";
import paras from "@/assets/gallery-paras.webp";
import cement from "@/assets/product-cement.webp";
import bathroom from "@/assets/product-bathroom.webp";
import tank from "@/assets/product-tank.webp";

export const Route = createFileRoute("/gallery")({
  staleTime: 0,
  headers: () => ({ "Cache-Control": "no-store" }),
  loader: () => loadSiteImages(),
  head: () =>
    pageMeta({
      title: "Arpit Traders Gallery - Shop, Products and Deliveries in Bijnor",
      description:
        "View photos of Arpit Traders hardware shop, stocked building materials, Paras pipes, ACC cement, TMT steel, water tanks and delivery work near Bundki, Bijnor.",
      path: "/gallery",
    }),
  component: GalleryPage,
});

interface Item {
  src: string;
  alt: string;
  span?: string;
  id?: string;
  full?: string;
  title?: string;
  category?: string;
}

const bundledItems: Item[] = [
  { src: heroImg, alt: "Inside Arpit Traders showroom", span: "md:col-span-2 md:row-span-2" },
  { src: pipesStack, alt: "Stacked PVC pipes in warehouse", span: "md:row-span-2" },
  { src: paras, alt: "paras pipes" },

  { src: site1, alt: "Construction site pouring concrete" },
  { src: delivery, alt: "Cement and steel delivery to site" },
  { src: steelStack, alt: "Bundled TMT steel bars in warehouse" },
  { src: cementStack, alt: "Stacked cement bags on pallets", span: "md:row-span-2" },
  { src: cement, alt: "ACC cement bag" },
  { src: bathroom, alt: "Premium chrome bathroom fittings" },
  { src: tank, alt: "White overhead water tank" },
];

function GalleryPage() {
  const images = Route.useLoaderData();
  return (
    <SiteLayout images={images}>
      <GalleryContent />
    </SiteLayout>
  );
}

const filters = [
  { key: "all", label: "All" },
  { key: "shop", label: "Shop" },
  { key: "products", label: "Products" },
  { key: "deliveries", label: "Deliveries" },
  { key: "construction", label: "Construction" },
  { key: "other", label: "Other" },
];

function GalleryContent() {
  const { available, images } = useSiteImages();
  const [active, setActive] = useState<string | null>(null);
  const [category, setCategory] = useState("all");
  const items: Item[] = available
    ? images
        .filter((row) => row.placement === "gallery")
        .map((row) => ({
          id: row.id,
          src: optimizedImageUrl(row, 640),
          full: optimizedImageUrl(row, 1600),
          alt: row.alt,
          title: row.title,
          category: row.category,
        }))
    : bundledItems;
  const visible = items.filter(
    (item) => !available || category === "all" || item.category === category,
  );
  const selected = visible.find((item) => (item.id ?? item.src) === active);
  useEffect(() => {
    if (!selected) return;
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [selected]);
  return (
    <>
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
        {available && items.length > 0 && (
          <div className="mb-8 flex flex-wrap gap-2" aria-label="Gallery categories">
            {filters
              .filter(
                (filter) =>
                  filter.key === "all" || items.some((item) => item.category === filter.key),
              )
              .map((filter) => (
                <button
                  key={filter.key}
                  type="button"
                  aria-pressed={category === filter.key}
                  onClick={() => {
                    setCategory(filter.key);
                    setActive(null);
                  }}
                  className={`rounded-full border px-4 py-2 text-sm font-semibold ${category === filter.key ? "bg-secondary text-secondary-foreground" : "border-border text-secondary"}`}
                >
                  {filter.label}
                </button>
              ))}
          </div>
        )}
        {!visible.length && (
          <p className="py-10 text-center text-muted-foreground">
            No gallery photos in this selection yet.
          </p>
        )}
        <div className="grid auto-rows-[180px] grid-cols-2 gap-3 md:auto-rows-[220px] md:grid-cols-4 md:gap-4">
          {visible.map((it, i) => (
            <motion.button
              key={it.id ?? it.src}
              initial={{ scale: 0.98 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              aria-label={it.title ?? it.alt}
              onClick={() => setActive(it.id ?? it.src)}
              className={`group relative overflow-hidden rounded-2xl bg-muted ${it.span ?? ""}`}
            >
              <GalleryImage
                src={it.src}
                alt={it.alt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-secondary/70 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              <div className="absolute bottom-3 left-3 right-3 translate-y-2 text-left text-xs font-semibold text-white opacity-0 transition-all group-hover:translate-y-0 group-hover:opacity-100">
                {it.title ?? it.alt}
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label={selected.title ?? selected.alt}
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
            <GalleryImage
              key={selected.id ?? selected.src}
              src={selected.full ?? selected.src}
              alt={selected.alt}
              className="max-h-[88vh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function GalleryImage(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  const [failed, setFailed] = useState<string>();
  if (failed === props.src)
    return (
      <span className="flex h-full items-center justify-center px-3 text-sm text-muted-foreground">
        {props.alt} — image unavailable
      </span>
    );
  return <img {...props} onError={() => setFailed(props.src)} />;
}
