import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Star, ChevronDown, Phone, MessageCircle } from "lucide-react";
import { SectionHeading } from "@/components/site/SectionHeading";
import {
  googleReviewUrl,
  loadGoogleReviews,
  reviewsEnabled,
  type GoogleReviews,
} from "@/features/reviews/google-reviews";
import { site, telLink, waLink } from "@/lib/site-config";
import { faqs } from "./home-content";

/* ---------------- Genuine Google reviews ---------------- */
export function Testimonials() {
  const area = useRef<HTMLElement>(null);
  const [reviews, setReviews] = useState<GoogleReviews | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "loaded" | "unavailable">("idle");
  const started = useRef(false);
  const load = useCallback(() => {
    if (started.current) return;
    started.current = true;
    setState("loading");
    void loadGoogleReviews()
      .then((result) => {
        setReviews(result);
        setState("loaded");
      })
      .catch(() => {
        setState("unavailable");
        started.current = false;
      });
  }, []);
  useEffect(() => {
    if (!reviewsEnabled || !area.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        observer.disconnect();
        load();
      }
    });
    observer.observe(area.current);
    return () => observer.disconnect();
  }, [load]);
  return (
    <section ref={area} className="mx-auto max-w-7xl px-4 py-14 md:py-20 lg:px-8">
      <SectionHeading
        eyebrow="Customer Reviews"
        title={
          <>
            What our <span className="text-primary">customers</span> say
          </>
        }
      />
      <div className="mt-8 rounded-3xl border border-border bg-card p-5 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <span translate="no" className="whitespace-nowrap text-sm font-normal text-[#5e5e5e]">
              Google Maps
            </span>
            {reviews?.rating != null && (
              <div className="mt-2 flex items-center gap-2">
                <Star aria-hidden="true" className="h-6 w-6 fill-primary text-primary" />
                <span className="text-3xl font-bold text-secondary">
                  {reviews.rating.toFixed(1)}
                </span>
                {reviews.count !== null && (
                  <span className="text-sm text-muted-foreground">({reviews.count} ratings)</span>
                )}
              </div>
            )}
            <p className="mt-2 text-sm text-muted-foreground">
              Read genuine customer feedback on our Google Business Profile.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <a
              href={reviews?.reviews_url ?? reviews?.maps_url ?? site.googleBusinessProfile}
              target="_blank"
              rel="noreferrer"
              className="rounded-full border border-border px-5 py-3 text-sm font-bold text-secondary"
            >
              Read Google reviews
            </a>
            <a
              href={reviews?.write_url ?? googleReviewUrl()}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-secondary px-5 py-3 text-sm font-bold text-white"
            >
              Write a Google review
            </a>
          </div>
        </div>
        {reviewsEnabled && state === "loading" && (
          <p role="status" className="mt-5 text-sm text-muted-foreground">
            Loading Google reviews…
          </p>
        )}
        {reviewsEnabled && (state === "idle" || state === "unavailable") && (
          <div className="mt-5">
            {state === "unavailable" && (
              <p className="text-sm text-muted-foreground">
                Live reviews are unavailable right now. You can still read them on Google.
              </p>
            )}
            <button
              type="button"
              onClick={load}
              className="mt-2 rounded-lg border border-border px-4 py-2 text-sm font-semibold"
            >
              {state === "idle" ? "Load live reviews" : "Try again"}
            </button>
          </div>
        )}
        {reviews && reviews.reviews.length > 0 && (
          <>
            <p className="mt-6 text-xs text-muted-foreground">
              Up to five reviews, ordered by relevance by Google Maps.
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {reviews.reviews.map((review, i) => (
                <figure key={i} className="rounded-2xl border border-border p-5">
                  <figcaption className="flex items-center gap-3">
                    {review.author_photo && (
                      <img
                        src={review.author_photo}
                        alt=""
                        width={40}
                        height={40}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        className="h-10 w-10 rounded-full object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      {review.author_url ? (
                        <a
                          href={review.author_url}
                          target="_blank"
                          rel="noreferrer"
                          className="break-words font-bold text-secondary hover:underline"
                        >
                          {review.author}
                        </a>
                      ) : (
                        <p className="break-words font-bold text-secondary">{review.author}</p>
                      )}
                      <p className="text-xs text-muted-foreground">{review.relative_time}</p>
                    </div>
                  </figcaption>
                  <div
                    aria-label={`${review.rating} out of 5 stars`}
                    className="mt-4 flex gap-0.5 text-primary"
                  >
                    {Array.from({ length: 5 }, (_, j) => (
                      <Star
                        key={j}
                        aria-hidden="true"
                        className={`h-4 w-4 ${j < review.rating ? "fill-current" : "fill-none"}`}
                      />
                    ))}
                  </div>
                  {review.text && (
                    <blockquote className="mt-3 whitespace-pre-wrap break-words text-sm text-secondary">
                      {review.text}
                    </blockquote>
                  )}
                  {review.review_url && (
                    <a
                      href={review.review_url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-block text-xs font-semibold underline"
                    >
                      View on Google Maps
                    </a>
                  )}
                </figure>
              ))}
            </div>
          </>
        )}
        {reviews?.attributions.map((item, index) => (
          <p key={index} className="mt-2 text-xs text-muted-foreground">
            {item.url ? (
              <a href={item.url} target="_blank" rel="noreferrer">
                {item.provider}
              </a>
            ) : (
              item.provider
            )}
          </p>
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
