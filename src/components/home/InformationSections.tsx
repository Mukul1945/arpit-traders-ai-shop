import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  ShieldCheck,
  BadgeIndianRupee,
  Truck,
  Award,
  Wrench,
  Star,
  ArrowRight,
  PackageCheck,
  MapPin,
} from "lucide-react";
import { SectionHeading } from "@/components/site/SectionHeading";
import { site } from "@/lib/site-config";
import { brands } from "@/lib/products";
import { useSiteImage } from "@/features/site-images/SiteImagesProvider";
import shopImg from "@/assets/gallery-shop.webp";

/* ---------------- About ---------------- */
export function AboutSection() {
  const photo = useSiteImage("about", shopImg, "Arpit Traders hardware shop", 1120);
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 md:py-20 lg:px-8">
      <div className="grid gap-12 md:grid-cols-2 md:items-center">
        <motion.div
          initial={{ x: -24 }}
          whileInView={{ x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            About Us
          </div>
          <h2 className="text-3xl font-extrabold text-secondary sm:text-4xl md:text-5xl">
            Building material supplier for Bundki and Nagina, trusted for{" "}
            <span className="text-primary">{site.experienceYears} years</span>.
          </h2>
          <div className="mt-6 space-y-4 text-base text-muted-foreground md:text-lg">
            <p>
              Arpit Traders helps homeowners, masons and contractors buy original building material
              in Bundki and Nagina without confusion. From ACC Cement and Paras Pipes to TMT steel,
              water tanks and sanitary ware, we focus on material that performs well on real sites.
            </p>
            <p>
              From everyday homeowners to large contractors, our customers come back because of the
              three things we never compromise on:{" "}
              <strong className="text-secondary">original products</strong>,{" "}
              <strong className="text-secondary">fair prices</strong> and{" "}
              <strong className="text-secondary">fast, friendly service</strong>.
            </p>
            <p>
              Whether you need today's cement price, pipe fittings for plumbing, steel for RCC work
              or complete material supply for a house project, walk in or call - we will help you
              choose the right product at the right price.
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-secondary/90"
            >
              Check Product Range <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-secondary transition-colors hover:bg-muted"
            >
              Visit Shop in Bundki
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={{ x: 24 }}
          whileInView={{ x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-tr from-primary/20 to-secondary/10 blur-2xl" />
          <div className="overflow-hidden rounded-3xl shadow-[var(--shadow-card)]">
            <img
              src={photo.src}
              onError={photo.onError}
              loading="lazy"
              decoding="async"
              width={1120}
              height={840}
              alt={photo.alt}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="absolute -bottom-6 -left-6 hidden rounded-2xl bg-white p-5 shadow-xl sm:block">
            <div className="text-3xl font-extrabold text-primary">{site.experienceYears}+</div>
            <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Years of Trust
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- Local Supply ---------------- */
export function LocalSupplySection() {
  const localServices = [
    {
      icon: PackageCheck,
      title: "ACC Cement Dealer in Bundki",
      desc: "Original ACC Cement for slabs, columns, plastering, masonry, flooring and full house construction.",
    },
    {
      icon: PackageCheck,
      title: "Paras Pipes Dealer Near Nagina",
      desc: "PVC, UPVC, CPVC and SWR pipes with fittings for home plumbing, drainage and water supply.",
    },
    {
      icon: MapPin,
      title: "Building Material Supply on Nagina-Najibabad Road",
      desc: "Cement, steel, pipes, tanks and sanitary material available for Bundki, Nagina and nearby villages.",
    },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 md:py-20 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            Local Material Supply
          </div>
          <h2 className="text-3xl font-extrabold text-secondary sm:text-4xl md:text-5xl">
            Cement, pipes and construction material for{" "}
            <span className="text-primary">Bundki and Nagina</span>
          </h2>
          <p className="mt-5 text-base text-muted-foreground md:text-lg">
            Visit Arpit Traders on Nagina–Najibabad Road for cement, pipes, steel and other building
            materials. Ask our team about product variants, current rates and local delivery.
          </p>
          <p lang="hi" className="mt-4 text-sm leading-7 text-muted-foreground">
            बुंदकी और नगीना में सीमेंट, सरिया, पाइप, पानी की टंकी और प्लंबिंग का सामान चाहिए? कीमत, उपलब्धता और
            डिलीवरी की जानकारी के लिए अर्पित ट्रेडर्स से संपर्क करें।
          </p>
        </div>

        <div className="grid gap-4">
          {localServices.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ y: 18 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.35 }}
              className="rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)]"
            >
              <div className="flex gap-4">
                <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <item.icon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-secondary">{item.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{item.desc}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Why Choose Us ---------------- */
export function WhyChooseUs() {
  const cards = [
    {
      icon: ShieldCheck,
      title: "Original Products",
      desc: "100% genuine items, sourced direct from authorized brand channels.",
    },
    {
      icon: BadgeIndianRupee,
      title: "Best Local Prices",
      desc: "Fair, transparent pricing - same rates for everyone, no haggling needed.",
    },
    {
      icon: Award,
      title: "Trusted Brands",
      desc: "ACC, Paras, Himgiri and other names contractors actually recognize.",
    },
    {
      icon: Truck,
      title: "Fast Delivery",
      desc: "Quick dispatch across Bundki, Nagina and nearby villages, right to your site.",
    },
    {
      icon: Wrench,
      title: "Expert Guidance",
      desc: "Two decades of know-how - ask anything, from grades to quantities.",
    },
    {
      icon: Star,
      title: `${site.experienceYears} Years Experience`,
      desc: "A name local builders, masons and homeowners have trusted since day one.",
    },
  ];
  return (
    <section className="bg-muted/40 py-14 md:py-20">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <SectionHeading
          eyebrow="Why Choose Us"
          title={
            <>
              Why Bundki and Nagina build with <span className="text-primary">Arpit Traders</span>
            </>
          }
          description="Six reasons customers keep coming back, project after project."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ y: 20 }}
              whileInView={{ y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05, duration: 0.4 }}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)] transition-all hover:-translate-y-1 hover:shadow-[var(--shadow-elegant)]"
            >
              <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-primary/10 transition-transform group-hover:scale-150" />
              <div className="relative">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-[var(--shadow-elegant)]">
                  <c.icon className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-secondary">{c.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{c.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Brands ---------------- */
export function BrandsSection() {
  return (
    <section className="bg-secondary py-20 text-secondary-foreground md:py-24">
      <div className="mx-auto max-w-7xl px-4 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-glow">
            Trusted Brands
          </div>
          <h2 className="text-3xl font-extrabold sm:text-4xl md:text-5xl">
            Authorized dealer for <span className="text-primary">ACC and Paras</span>
          </h2>
          <p className="mt-4 opacity-80">
            We stock original, trusted building material brands used by contractors, masons and
            homeowners across Bundki and Nagina.
          </p>
        </div>
        <div className="mt-12 grid gap-3 sm:grid-cols-2 md:grid-cols-4">
          {brands.map((b, i) => (
            <motion.div
              key={b}
              initial={{ scale: 0.95 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
              className="rounded-xl border border-white/10 bg-white/5 p-5 text-center text-sm font-semibold backdrop-blur transition-colors hover:border-primary/40 hover:bg-white/10"
            >
              {b}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
