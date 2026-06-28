import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, MessageCircle, MapPin, Clock, Send, CheckCircle2 } from "lucide-react";
import { z } from "zod";
import { SiteLayout } from "@/components/site/SiteLayout";
import { site, telLink, waLink } from "@/lib/site-config";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Arpit Traders — najibabadHardware Shop | 8650311815" },
      {
        name: "description",
        content:
          "Visit Arpit Traders near Dwarikesh Sugar Mill, Bundki, Bijnor. Call 8650311815 or WhatsApp for quotes on cement, pipes, steel, water tanks and sanitary ware.",
      },
      { property: "og:title", content: "Contact Arpit Traders" },
      {
        property: "og:description",
        content: "Call, WhatsApp or visit our hardware shop in Bijnor.",
      },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Please enter your name")
    .max(80, "Name is too long"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,15}$/, "Enter a valid phone number"),
  message: z
    .string()
    .trim()
    .min(5, "Please add a short message")
    .max(800, "Message is too long"),
});

function ContactPage() {
  const [form, setForm] = useState({ name: "", phone: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({});
  const [sent, setSent] = useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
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
    setSent(true);
  }

  return (
    <SiteLayout>
      <section className="bg-secondary py-16 text-secondary-foreground md:py-24">
        <div className="mx-auto max-w-7xl px-4 text-center lg:px-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-primary/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary-glow">
            Contact
          </div>
          <h1 className="text-4xl font-extrabold sm:text-5xl md:text-6xl">
            Let's <span className="text-primary">talk materials</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl opacity-80">
            Call, WhatsApp or drop in — we'll get back to you fast with the right material at the
            right price.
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
              value={`${site.address.line1}, ${site.address.line2}, ${site.address.city}, ${site.address.state}`}
              href={site.mapsLink}
              cta="Open in Maps"
            />
            <InfoCard
              icon={Clock}
              title="Business hours"
              value={site.hours}
            />
          </div>

          {/* Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-3xl border border-border bg-card p-6 shadow-[var(--shadow-card)] md:col-span-3 md:p-8"
          >
            <h2 className="text-2xl font-extrabold text-secondary">Send an enquiry</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Fill the form and we'll receive your message on WhatsApp instantly.
            </p>

            {sent && (
              <div className="mt-5 flex items-start gap-3 rounded-xl border border-whatsapp/30 bg-whatsapp/10 p-4 text-sm text-secondary">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-whatsapp" />
                <div>
                  <div className="font-semibold">WhatsApp opened!</div>
                  <div className="text-muted-foreground">
                    Hit send in WhatsApp to deliver your message.
                  </div>
                </div>
              </div>
            )}

            <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
              <Field
                label="Your name"
                error={errors.name}
                input={
                  <input
                    type="text"
                    value={form.name}
                    maxLength={80}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                    value={form.phone}
                    maxLength={15}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    placeholder="What materials do you need? Approx quantity & delivery location."
                    className="w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                }
              />
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:scale-105"
                >
                  <Send className="h-4 w-4" /> Send on WhatsApp
                </button>
                <a
                  href={telLink}
                  className="inline-flex items-center gap-2 rounded-full border border-border px-6 py-3 text-sm font-semibold text-secondary transition-colors hover:bg-muted"
                >
                  <Phone className="h-4 w-4" /> Call instead
                </a>
              </div>
            </form>
          </motion.div>
        </div>

        {/* Map */}
        <div className="mt-12 overflow-hidden rounded-3xl border border-border shadow-[var(--shadow-card)]">
          <iframe
            title="Arpit Traders location on Google Maps"
            src={site.mapsEmbed}
            loading="lazy"
            className="h-[420px] w-full"
            referrerPolicy="no-referrer-when-downgrade"
          />
        </div>
      </section>
    </SiteLayout>
  );
}

function Field({
  label,
  input,
  error,
}: {
  label: string;
  input: React.ReactNode;
  error?: string;
}) {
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
        {cta && (
          <div className="mt-1 text-xs font-bold text-primary">{cta} →</div>
        )}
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