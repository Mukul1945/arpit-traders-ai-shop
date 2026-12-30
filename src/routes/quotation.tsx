import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ClipboardList, MessageCircle, Trash2, ArrowRight } from "lucide-react";
import { loadCatalog } from "@/features/products/public-catalog";
import { CatalogError, CatalogPending } from "@/features/products/CatalogError";
import { SiteLayout } from "@/components/site/SiteLayout";
import { pageMeta } from "@/lib/seo";
import { waLink, telLink } from "@/lib/site-config";
import { toggleQuotationItem, useQuotationSelection } from "@/features/quotation/selection";
import { makeQuotationMessage } from "@/features/quotation/message";

export const Route = createFileRoute("/quotation")({
  staleTime: 0,
  headers: () => ({ "Cache-Control": "no-store" }),
  errorComponent: CatalogError,
  pendingComponent: CatalogPending,
  loader: loadCatalog,
  head: () =>
    pageMeta({
      title: "Request a quotation | Arpit Traders",
      description:
        "Create a building materials enquiry and request current prices from Arpit Traders.",
      path: "/quotation",
      robots: "noindex, follow",
    }),
  component: QuotationPage,
});

const field =
  "mt-2 w-full rounded-lg border border-border bg-background px-3 py-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

function QuotationPage() {
  const { products } = Route.useLoaderData();
  const slugs = useQuotationSelection();
  const items = slugs.flatMap((slug) => {
    const product = products.find((p) => p.slug === slug);
    return product ? [product] : [];
  });
  const [requirements, setRequirements] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    name: "",
    phone: "",
    location: "",
    fulfilment: "Please advise",
    notes: "",
  });
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const current = makeQuotationMessage({
    items: items.map((item) => ({ title: item.title, requirement: requirements[item.slug] ?? "" })),
    ...form,
  });
  const ready = preview === current;
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (form.name.trim().length < 2) {
      setError("Please enter your name.");
      return;
    }
    if (form.phone.trim() && !/^\+?[0-9\s()-]{7,16}$/.test(form.phone.trim())) {
      setError("Please enter a valid phone number or leave it blank.");
      return;
    }
    if (!items.length && form.notes.trim().length < 5) {
      setError("Add a material or describe what you need in the additional requirements field.");
      return;
    }
    setError("");
    setPreview(current);
  }
  return (
    <SiteLayout>
      <section className="bg-secondary py-12 text-white md:py-16">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <ClipboardList aria-hidden="true" className="mb-4 h-8 w-8 text-primary-glow" />
          <h1 className="text-4xl font-extrabold md:text-5xl">Request a quotation</h1>
          <p className="mt-3 max-w-xl text-white/80">
            Make a material list and send it to our shop on WhatsApp for current prices and
            availability.
          </p>
        </div>
      </section>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 pb-28 lg:grid-cols-[1.05fr_1fr] lg:px-8">
        <section aria-labelledby="quote-materials">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 id="quote-materials" className="text-2xl font-extrabold text-secondary">
              Your materials <span className="text-muted-foreground">({items.length})</span>
            </h2>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 text-sm font-bold text-secondary underline"
            >
              Browse products <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </div>
          {items.length ? (
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item.slug} className="rounded-xl border border-border bg-card p-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt=""
                      width={60}
                      height={60}
                      className="h-15 w-15 shrink-0 rounded-lg object-cover"
                    />
                    <Link
                      to="/products/$slug"
                      params={{ slug: item.slug }}
                      className="min-w-0 flex-1 font-bold text-secondary hover:underline"
                    >
                      {item.title}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleQuotationItem(item.slug)}
                      aria-label={`Remove ${item.title}`}
                      className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-destructive"
                    >
                      <Trash2 aria-hidden="true" className="h-5 w-5" />
                    </button>
                  </div>
                  <label className="mt-4 block text-sm font-semibold text-secondary">
                    Quantity, size or variant
                    <input
                      className={field}
                      value={requirements[item.slug] ?? ""}
                      maxLength={120}
                      onChange={(e) =>
                        setRequirements((prev) => ({ ...prev, [item.slug]: e.target.value }))
                      }
                      placeholder="e.g. 50 bags, 12 mm, 1000 litre"
                    />
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-border p-6 text-muted-foreground">
              <p>
                No materials selected yet. Browse the catalog or describe a custom requirement in
                the form.
              </p>
              <Link
                to="/products"
                className="mt-4 inline-flex rounded-lg bg-secondary px-4 py-3 text-sm font-bold text-white"
              >
                Explore products
              </Link>
            </div>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            Selected materials are saved on this device. Exact rates and stock are confirmed by the
            shop.
          </p>
        </section>
        <section
          className="rounded-2xl border border-border bg-card p-5 sm:p-7"
          aria-labelledby="quote-details"
        >
          <h2 id="quote-details" className="text-2xl font-extrabold text-secondary">
            Your details
          </h2>
          <form onSubmit={submit} className="mt-5 space-y-4">
            <label className="block text-sm font-semibold text-secondary">
              Your name
              <input
                required
                minLength={2}
                maxLength={80}
                autoComplete="name"
                className={field}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label className="block text-sm font-semibold text-secondary">
              Phone (optional)
              <input
                type="tel"
                autoComplete="tel"
                maxLength={16}
                className={field}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>
            <label className="block text-sm font-semibold text-secondary">
              Pickup or delivery
              <select
                className={field}
                value={form.fulfilment}
                onChange={(e) => setForm({ ...form, fulfilment: e.target.value })}
              >
                <option>Please advise</option>
                <option>Shop pickup</option>
                <option>Local delivery enquiry</option>
              </select>
            </label>
            <label className="block text-sm font-semibold text-secondary">
              Village / town (optional)
              <input
                autoComplete="address-level2"
                maxLength={80}
                className={field}
                placeholder="e.g. Nagina"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
              />
            </label>
            <label className="block text-sm font-semibold text-secondary">
              Additional requirements (optional)
              <textarea
                rows={4}
                maxLength={500}
                className={field}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
                placeholder="Other materials, sizes or delivery questions"
              />
            </label>
            {error && (
              <p role="alert" className="text-sm font-semibold text-destructive">
                {error}
              </p>
            )}
            <p className="text-xs leading-5 text-muted-foreground">
              Your contact details stay in this form until you choose to open WhatsApp. This is a
              request, not an order or payment.
            </p>
            <button
              type="submit"
              className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-bold text-primary-foreground"
            >
              Prepare quotation <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </form>
          {ready && (
            <div className="mt-5 rounded-xl border border-border bg-background p-4">
              <h3 className="font-bold text-secondary">Review your message</h3>
              <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-sm text-muted-foreground">
                {preview}
              </pre>
              <a
                href={waLink(preview)}
                target="_blank"
                rel="noreferrer"
                className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-3 font-bold text-white hover:bg-green-800"
              >
                <MessageCircle aria-hidden="true" className="h-5 w-5" /> Open WhatsApp to send
              </a>
              <p className="mt-2 text-xs text-muted-foreground">
                Press Send in WhatsApp to deliver your enquiry.
              </p>
            </div>
          )}
          <a
            href={telLink}
            className="mt-4 block text-center text-sm font-bold text-secondary underline"
          >
            Prefer to call the shop?
          </a>
        </section>
      </div>
    </SiteLayout>
  );
}
