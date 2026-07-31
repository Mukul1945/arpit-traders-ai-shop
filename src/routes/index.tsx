import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import {
  Phone,
  MessageCircle,
  ShieldCheck,
  BadgeIndianRupee,
  Truck,
  Award,
  Wrench,
  Sparkles,
  ArrowRight,
  Star,
  ChevronDown,
  MapPin,
  PackageCheck,
} from "lucide-react";
import { useState } from "react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { SectionHeading } from "@/components/site/SectionHeading";
import { site, telLink, waLink } from "@/lib/site-config";
import { products, brands } from "@/lib/products";
import { faqSchema, pageMeta } from "@/lib/seo";
import heroImg from "@/assets/hero-store.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    ...pageMeta({
      title: "Arpit Traders - Hardware & Building Material Shop in Bijnor",
      description:
        "Arpit Traders is a trusted hardware and building material shop in Bundki, Bijnor 246762. Authorized ACC Cement and Paras Pipes dealer serving Bundki, Nagina and nearby areas.",
      path: "/",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(faqSchema(faqs)),
      },
    ],
  }),
  component: HomePage,
});

const faqs = [
  {
    q: "Which building material brands are available at Arpit Traders?",
    a: "We are an authorized dealer for ACC Cement and Paras Pipes and Fittings, and stock Himgiri Water Tanks, premium TMT steel bars, sanitary ware and complete plumbing materials.",
  },
  {
    q: "Do you deliver building materials in Bundki and Nagina?",
    a: "Yes, we offer fast delivery across Bundki, Nagina, Najibabad Road and nearby areas. Call or WhatsApp us with your location and material list for a quote.",
  },
  {
    q: "Can I get cement, steel and pipe rates for a full house construction?",
    a: "Absolutely. We offer contractor and bulk rates for full project supply. Visit the shop or send your BOQ on WhatsApp.",
  },
  {
    q: "Are you an ACC Cement and Paras Pipes authorized dealer?",
    a: "Yes, Arpit Traders is an authorized dealer for ACC Cement and Paras Pipes, helping customers buy original material with proper brand packaging and markings.",
  },
  {
    q: "What are your working hours?",
    a: "We are open Monday to Sunday, 8 AM to 8 PM. You can also reach us on WhatsApp at 8650311815.",
  },
  {
    q: "How can I verify the products are original?",
    a: "Every bag, pipe and fitting we sell comes with the brand's original packaging and markings. You are welcome to inspect before purchase.",
  },
];

function HomePage() {
  return (
    <SiteLayout>
      <Hero />
      <TrustStrip />
      <AboutSection />
      <WhyChooseUs />
      <LocalSupplySection />
      <FeaturedProducts />
      <BrandsSection />
      <Testimonials />
      <FAQSection />
      <CTASection />
    </SiteLayout>
  );
}

/* ---------------- Hero ---------------- */
function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0">
        <img
          src={heroImg}
          alt="Arpit Traders hardware store with cement, pipes, steel and water tanks"
          width={1920}
          height={1280}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
      </div>

      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 pb-20 pt-16 md:pb-28 md:pt-24 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl text-white"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-primary-glow" />
            Authorized Dealer | ACC Cement & Paras Pipes
          </div>
          <h1 className="mt-5 text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
            Hardware and Building Material Shop in{" "}
            <span className="bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
              Bundki
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-base text-white/85 md:text-lg">
            Arpit Traders is an authorized ACC Cement and Paras Pipes dealer on Nagina-Najibabad
            Road, serving Bundki, Nagina and nearby construction sites with cement, steel, pipes,
            water tanks, sanitary ware and plumbing material.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href={telLink}
              className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:scale-105 md:text-base"
            >
              <Phone className="h-4 w-4" /> Call for Material Rates
            </a>
            <a
              href={waLink("Hi Arpit Traders, I'd like to place an enquiry.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-whatsapp px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-105 md:text-base"
            >
              <MessageCircle className="h-4 w-4" /> WhatsApp Material List
            </a>
            <Link
              to="/products"
              className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-6 py-3 text-sm font-bold text-white backdrop-blur transition-colors hover:bg-white/20 md:text-base"
            >
              View Cement, Pipes & Steel <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { k: `${site.experienceYears}+`, v: "Years Experience" },
              { k: "5.0", v: "Google Rating" },
              { k: "Best", v: "Local Prices" },
              { k: "Trusted", v: "Premium Brands" },
            ].map((s) => (
              <div
                key={s.v}
                className="rounded-xl border border-white/15 bg-white/10 px-3 py-3 backdrop-blur"
              >
                <div className="text-xl font-extrabold text-primary-glow md:text-2xl">{s.k}</div>
                <div className="text-[11px] uppercase tracking-wider text-white/80 md:text-xs">
                  {s.v}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/* ---------------- Trust strip ---------------- */
function TrustStrip() {
  const items = [
    { icon: ShieldCheck, label: "Quality Products" },
    { icon: BadgeIndianRupee, label: "Best Prices" },
    { icon: Truck, label: "Fast Delivery" },
    { icon: Award, label: "Trusted Brands" },
  ];
  return (
    <div className="border-y border-border bg-muted/50">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-2 px-4 py-6 sm:grid-cols-4 lg:px-8">
        {items.map((i) => (
          <div key={i.label} className="flex items-center justify-center gap-2 text-secondary">
            <i.icon className="h-5 w-5 text-primary" />
            <span className="text-sm font-semibold">{i.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- About ---------------- */
function AboutSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 md:py-28 lg:px-8">
      <div className="grid gap-12 md:grid-cols-2 md:items-center">
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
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
          initial={{ opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative"
        >
          <div className="absolute -inset-4 -z-10 rounded-3xl bg-gradient-to-tr from-primary/20 to-secondary/10 blur-2xl" />
          <div className="overflow-hidden rounded-3xl shadow-[var(--shadow-card)]">
            <img
              src={heroImg}
              loading="lazy"
              width={1280}
              height={960}
              alt="Inside Arpit Traders hardware shop"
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
function LocalSupplySection() {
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
    <section className="mx-auto max-w-7xl px-4 py-20 md:py-24 lg:px-8">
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
            Customers searching for a hardware shop near Bundki, an ACC Cement dealer near Nagina,
            or a Paras Pipes supplier on Nagina-Najibabad Road can visit Arpit Traders for original
            stock, clear guidance and quick delivery support.
          </p>
        </div>

        <div className="grid gap-4">
          {localServices.map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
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
function WhyChooseUs() {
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
    <section className="bg-muted/40 py-20 md:py-28">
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
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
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

/* ---------------- Featured Products ---------------- */
function FeaturedProducts() {
  const featured = products.slice(0, 6);
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 md:py-28 lg:px-8">
      <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-end">
        <SectionHeading
          center={false}
          eyebrow="Our Products"
          title={
            <>
              Everything for your build, <span className="text-primary">in stock</span>.
            </>
          }
          description="ACC Cement, Paras Pipes, TMT steel, tanks, sanitary ware and plumbing material for local projects."
        />
        <Link
          to="/products"
          className="inline-flex items-center gap-2 rounded-full bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-foreground transition-colors hover:bg-secondary/90"
        >
          See all products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((p, i) => (
          <motion.div
            key={p.slug}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05, duration: 0.4 }}
            className="group overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)] transition-all hover:-translate-y-1"
          >
            <div className="aspect-[4/3] overflow-hidden bg-muted">
              <img
                src={p.image}
                loading="lazy"
                width={1024}
                height={768}
                alt={p.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
              />
            </div>
            <div className="p-5">
              <h3 className="text-lg font-bold text-secondary">{p.title}</h3>
              <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">{p.description}</p>
              <div className="mt-4 flex items-center justify-between">
                <Link
                  to="/products"
                  hash={p.slug}
                  className="text-sm font-semibold text-primary hover:underline"
                >
                  View details
                </Link>
                <a
                  href={waLink(`Hi Arpit Traders, I'd like to enquire about ${p.title}.`)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-whatsapp px-3 py-1.5 text-xs font-bold text-white"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Ask price
                </a>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Brands ---------------- */
function BrandsSection() {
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
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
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

/* ---------------- Testimonials ---------------- */
function Testimonials() {
  const reviews = [
    {
      name: "Rajesh Kumar",
      role: "Contractor, Bijnor",
      text: "I've sourced cement and steel from Arpit Traders for 8 years. Always genuine, always fair price. They never let me down on delivery.",
    },
    {
      name: "Anita Sharma",
      role: "Homeowner, Nagina",
      text: "When we built our house, they guided us on the right cement grade and pipe sizes. Felt like family, not a shop.",
    },
    {
      name: "Mohammed Aslam",
      role: "Mason",
      text: "Paras Pipes ka original maal yahi se milta hai. Rates bhi sabse acche. Pura Bundki area inhe jaanta hai.",
    },
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 md:py-28 lg:px-8">
      <SectionHeading
        eyebrow="Customer Reviews"
        title={
          <>
            What our <span className="text-primary">customers</span> say
          </>
        }
      />
      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {reviews.map((r, i) => (
          <motion.figure
            key={r.name}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.4 }}
            className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
          >
            <div className="flex gap-0.5 text-primary">
              {Array.from({ length: 5 }).map((_, idx) => (
                <Star key={idx} className="h-4 w-4 fill-current" />
              ))}
            </div>
            <blockquote className="mt-4 text-sm text-secondary md:text-base">"{r.text}"</blockquote>
            <figcaption className="mt-5 border-t border-border pt-4">
              <div className="font-bold text-secondary">{r.name}</div>
              <div className="text-xs text-muted-foreground">{r.role}</div>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}

/* ---------------- FAQ ---------------- */
function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="bg-muted/40 py-20 md:py-28">
      <div className="mx-auto max-w-3xl px-4 lg:px-8">
        <SectionHeading
          eyebrow="FAQ"
          title={
            <>
              Frequently asked <span className="text-primary">questions</span>
            </>
          }
        />
        <div className="mt-10 space-y-3">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div
                key={f.q}
                className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <span className="font-semibold text-secondary">{f.q}</span>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-primary transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                <motion.div
                  initial={false}
                  animate={{ height: isOpen ? "auto" : 0, opacity: isOpen ? 1 : 0 }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-sm text-muted-foreground">{f.a}</p>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------------- CTA ---------------- */
function CTASection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 lg:px-8">
      <div
        className="relative overflow-hidden rounded-3xl px-6 py-14 text-center text-white shadow-[var(--shadow-elegant)] md:px-12 md:py-20"
        style={{ background: "var(--gradient-primary)" }}
      >
        <div className="absolute inset-0 -z-0 opacity-20" aria-hidden>
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/30 blur-3xl" />
          <div className="absolute -bottom-20 -left-20 h-72 w-72 rounded-full bg-secondary/40 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-3xl font-extrabold sm:text-4xl md:text-5xl">
            Need building material rates today?
          </h2>
          <p className="mt-4 text-white/90 md:text-lg">
            Send your material list for ACC Cement, Paras Pipes, steel, tanks or sanitary products.
            We will help with rates, availability and delivery support.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a
              href={telLink}
              className="inline-flex items-center gap-2 rounded-full bg-secondary px-6 py-3 text-sm font-bold text-white transition-transform hover:scale-105 md:text-base"
            >
              <Phone className="h-4 w-4" /> Call for Rates
            </a>
            <a
              href={waLink("Hi Arpit Traders, I'd like a quote.")}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-secondary transition-transform hover:scale-105 md:text-base"
            >
              <MessageCircle className="h-4 w-4" /> Send Material List
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
