import { useState } from "react";
import { motion } from "framer-motion";
import { Star, ChevronDown, Phone, MessageCircle } from "lucide-react";
import { SectionHeading } from "@/components/site/SectionHeading";
import { telLink, waLink } from "@/lib/site-config";
import { faqs } from "./home-content";

/* ---------------- Testimonials ---------------- */
export function Testimonials() {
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
    <section className="mx-auto max-w-7xl px-4 py-14 md:py-20 lg:px-8">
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
            initial={{ y: 20 }}
            whileInView={{ y: 0 }}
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
export function FAQSection() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="bg-muted/40 py-14 md:py-20">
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
                  aria-expanded={isOpen}
                  aria-controls={`home-faq-${i}`}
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
                  id={`home-faq-${i}`}
                  aria-hidden={!isOpen}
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
export function CTASection() {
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
