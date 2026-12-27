import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, MessageCircle, MapPin, Clock, Send, CheckCircle2, Mail } from "lucide-react";
import { z } from "zod";
import { SiteLayout } from "@/components/site/SiteLayout";
import { site, telLink, waLink } from "@/lib/site-config";
import { pageMeta } from "@/lib/seo";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageMeta({
      title: "Contact Arpit Traders - Hardware Shop Near Bundki, Bijnor",
      description:
        "Contact Arpit Traders, a hardware and building material shop near Dwarikesh Sugar Mill, Bundki, Bijnor 246762. Call for ACC Cement, Paras Pipes, steel and plumbing material rates.",
      path: "/contact",
    }),
  component: ContactPage,
});

const schema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,15}$/, "Enter a valid phone number"),
  message: z.string().trim().min(5, "Please add a short message").max(800, "Message is too long"),
});

function ContactPage() {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const [prepared, setPrepared] = useState("");

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setPrepared("");
    const result = schema.safeParse(form);
    if (!result.success) {
      const errs: typeof errors = {};
      for (const issue of result.error.issues) {
        errs[issue.path[0] as keyof typeof form] = issue.message;
      }
      setErrors(errs);
      return;
    }
    setErrors({});
    const text = `Hi Arpit Traders!%0A%0AName: ${encodeURIComponent(
      result.data.name,
    )}%0APhone: ${encodeURIComponent(result.data.phone)}%0A%0A${encodeURIComponent(
      result.data.message,
    )}`;
    window.open(`${site.whatsappUrl}?text=${text}`, "_blank", "noopener,noreferrer");
    setPrepared(`${site.whatsappUrl}?text=${text}`);
  }

  return (
    <SiteLayout>
      <section className="bg-secondary py-16 text-secondary-foreground md:py-24">
        <div className="mx-auto max-w-7xl px-4 text-center lg:px-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-glow">
            Contact Arpit Traders
          </div>
          <h1 className="text-4xl font-extrabold sm:text-5xl md:text-6xl">
            Hardware shop near <span className="text-primary">Bundki and Nagina</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl opacity-80">
            Call, WhatsApp or visit for ACC Cement, Paras Pipes, TMT steel, water tanks, sanitary
            ware and plumbing materials on Nagina-Najibabad Road.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 md:py-20 lg:px-8">
        <div className="grid gap-8 md:grid-cols-5">
          {/* Info column */}
          <div className="space-y-4 md:col-span-2">
            <InfoCard
              icon={Phone}
              title="Call us"
              value={site.phone}
              href={telLink}
              cta="Tap to call"
            />
            <InfoCard
              icon={MessageCircle}
              title="WhatsApp"
              value={site.phone}
              href={waLink()}
              cta="Open chat"
              tone="whatsapp"
            />
            <InfoCard
              icon={MapPin}
              title="Visit the shop"
              value={`${site.address.line1}, ${site.address.line2}, ${site.address.city}, ${site.address.state} ${site.address.postalCode}`}
              href={site.mapsLink}
              cta="Open in Maps"
            />
            <InfoCard
              icon={Mail}
              title="Email"
              value={site.email}
              href={`mailto:${site.email}`}
              cta="Send email"
            />
            <InfoCard icon={Clock} title="Business hours" value={site.hours} />
          </div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)] md:col-span-3 md:p-8"
          >
            <h2 className="text-2xl font-extrabold text-secondary">
              Send your building material list
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Share your cement, pipe, steel or plumbing requirement via WhatsApp. You will need to
              press Send in WhatsApp.
            </p>

            {prepared && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-whatsapp/30 bg-whatsapp/10 p-4 text-sm text-secondary">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-whatsapp" />
                <div>
                  <div className="font-semibold">Your WhatsApp message is prepared.</div>
                  <div className="text-muted-foreground">
                    If WhatsApp opened, press Send to deliver your message. If it did not, use the
                    prepared link below.
                  </div>
                  <a
                    href={prepared}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-block font-bold underline"
                  >
                    Open prepared message
                  </a>
                </div>
              </div>
            )}

            <Link
              to="/quotation"
              className="mt-4 inline-flex text-sm font-bold text-secondary underline"
            >
              Build a multi-product quotation instead
            </Link>
            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              <Field
                label="Your name"
                error={errors.name}
                input={
                  <input
                    type="text"
                    autoComplete="name"
                    value={form.name}
                    maxLength={80}
                    onChange={(e) => {
                      setPrepared("");
                      setForm({ ...form, name: e.target.value });
                    }}
                    placeholder="e.g. Rajesh Kumar"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                }
              />
              <Field
                label="Phone number"
                error={errors.phone}
                input={
                  <input
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    maxLength={15}
                    onChange={(e) => {
                      setPrepared("");
                      setForm({ ...form, phone: e.target.value });
                    }}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                }
              />
              <Field
                label="Message"
                error={errors.message}
                input={
                  <textarea
                    value={form.message}
                    rows={5}
                    maxLength={800}
                    onChange={(e) => {
                      setPrepared("");
                      setForm({ ...form, message: e.target.value });
                    }}
                    placeholder="Example: 50 bags ACC Cement, Paras CPVC pipe, steel bars, delivery in Nagina."
                    className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                }
              />
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:scale-105"
                >
                  <Send className="h-4 w-4" /> Prepare WhatsApp Message
                </button>
                <a
                  href={telLink}
                  className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-secondary transition-colors hover:bg-muted"
                >
                  <Phone className="h-4 w-4" /> Call for Rates
                </a>
              </div>
            </form>
          </motion.div>
        </div>

        {/* Map */}
        <div className="mt-12 overflow-hidden rounded-3xl border border-border shadow-[var(--shadow-card)]">
          <iframe
            title="Arpit Traders location on Google Maps"
            src="https://www.google.com/maps?q=29.523832,78.382554&z=17&output=embed"
            loading="lazy"
            className="h-[420px] w-full"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </SiteLayout>
  );
}

function Field({ label, input, error }: { label: string; input: React.ReactNode; error?: string }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-secondary">{label}</span>
      {input}
      {error && <span className="mt-1 block text-xs text-destructive">{error}</span>}
    </label>
  );
}

function InfoCard({
  icon: Icon,
  title,
  value,
  href,
  cta,
  tone = "primary",
}: {
  icon: typeof Phone;
  title: string;
  value: string;
  href?: string;
  cta?: string;
  tone?: "primary" | "whatsapp";
}) {
  const inner = (
    <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 shadow-[var(--shadow-card)] transition-all hover:-translate-y-0.5">
      <div
        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white ${
          tone === "whatsapp" ? "bg-whatsapp" : "bg-primary"
        }`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {title}
        </div>
        <div className="font-semibold text-secondary">{value}</div>
        {cta && <div className="mt-1 text-xs font-bold text-primary">{cta} -&gt;</div>}
      </div>
    </div>
  );
  return href ? (
    <a href={href} target={href.startsWith("http") ? "_blank" : undefined} rel="noreferrer">
      {inner}
    </a>
  ) : (
    inner
  );
}
