import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDownRight,
  ArrowRight,
  BadgeCheck,
  ClipboardList,
  Phone,
  MapPin,
  Truck,
} from "lucide-react";
import { useSiteImage } from "@/features/site-images/SiteImagesProvider";
import heroImg from "@/assets/hero-store.webp";
import heroMobile from "@/assets/hero-store-mobile.webp";
import { site, telLink } from "@/lib/site-config";

export function HeroSection() {
  const reduceMotion = useReducedMotion();
  const desktop = useSiteImage(
    "hero",
    heroImg,
    "Showcase of cement, pipes, steel and water tanks available at Arpit Traders",
    1440,
  );
  const mobile = useSiteImage(
    "hero_mobile",
    desktop.custom ? desktop.src.replace("w_1440,c_limit", "w_768,c_limit") : heroMobile,
    desktop.alt,
    768,
  );

  return (
    <section className="relative isolate overflow-hidden bg-secondary text-secondary-foreground">
      <div className="mx-auto grid max-w-[1440px] lg:min-h-[620px] lg:grid-cols-[1fr_0.95fr]">
        <div className="relative z-10 flex flex-col justify-center px-5 py-14 sm:px-8 md:py-20 lg:py-24 lg:pl-12 lg:pr-8 xl:pl-16">
          <div className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-[0.15em] text-primary-glow">
            <BadgeCheck aria-hidden="true" className="h-4 w-4" />
            Authorized ACC Cement &amp; Paras Pipes dealer
          </div>
          <h1 className="max-w-[650px] text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.5rem] xl:text-[4rem]">
            Hardware &amp; building materials <span className="text-primary-glow">in Bundki.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/80 md:text-lg">
            From the first foundation to the finishing touches. Explore cement, pipes, steel, water
            tanks and plumbing supplies for your next project in Bundki and Nagina.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link
              to="/products"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-primary-glow px-6 py-3 font-bold text-slate-950 transition-colors hover:bg-orange-300"
            >
              Explore products <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
            <Link
              to="/quotation"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/30 px-6 py-3 font-semibold text-white transition-colors hover:bg-white/10"
            >
              <ClipboardList aria-hidden="true" className="h-5 w-5" /> Request quotation
            </Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/15 pt-6 text-sm text-white/75">
            <a href={telLink} className="inline-flex items-center gap-2 hover:text-white">
              <Phone aria-hidden="true" className="h-4 w-4 text-primary-glow" /> {site.phone}
            </a>
            <a
              href={site.mapsLink}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 hover:text-white"
            >
              <MapPin aria-hidden="true" className="h-4 w-4 text-primary-glow" /> Nagina–Najibabad
              Road
            </a>
          </div>
        </div>
        <div className="relative min-h-[260px] overflow-hidden sm:min-h-[340px] lg:min-h-full">
          <picture>
            <source media="(max-width: 767px)" srcSet={mobile.src} />
            <motion.img
              src={desktop.src}
              onError={(event) => {
                if (mobile.custom && event.currentTarget.currentSrc === mobile.src) {
                  mobile.onError();
                } else {
                  desktop.onError();
                }
              }}
              alt={desktop.custom ? desktop.alt : mobile.custom ? mobile.alt : desktop.alt}
              width={1440}
              height={960}
              fetchPriority="high"
              decoding="async"
              initial={reduceMotion ? false : { scale: 1.045 }}
              animate={{ scale: 1 }}
              transition={{ duration: reduceMotion ? 0 : 1.4, ease: "easeOut" }}
              className="absolute inset-0 h-full w-full object-cover object-center"
            />
          </picture>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent"
          />
          <div className="absolute inset-x-4 bottom-4 flex max-w-sm items-center gap-4 rounded-xl border border-white/20 bg-slate-950/75 p-4 backdrop-blur-sm sm:bottom-7 sm:left-7 sm:right-auto sm:p-5">
            <div className="shrink-0 rounded-full bg-primary-glow p-3 text-slate-950">
              <Truck aria-hidden="true" className="h-5 w-5" />
            </div>
            <div>
              <p className="font-bold text-white">Material supply for your next build</p>
              <p className="mt-1 text-sm text-white/75">
                Enquire about local delivery and bulk rates.
              </p>
            </div>
            <ArrowDownRight
              aria-hidden="true"
              className="ml-auto hidden h-5 w-5 shrink-0 text-primary-glow sm:block"
            />
          </div>
        </div>
      </div>
    </section>
  );
}

export function TrustIndicators() {
  const indicators = [
    { title: `${site.experienceYears}+ years`, description: "Serving local customers" },
    { title: "ACC & Paras", description: "Authorized dealership" },
    { title: "Local delivery", description: "Bundki, Nagina & nearby" },
    { title: "8 AM – 8 PM", description: "Open every day" },
  ];

  return (
    <section aria-label="Business information" className="border-b border-border bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-2 divide-x divide-border px-4 md:grid-cols-4 lg:px-8">
        {indicators.map((item) => (
          <div key={item.title} className="px-3 py-5 text-center md:px-5 md:py-7">
            <p className="text-base font-extrabold text-secondary sm:text-lg">{item.title}</p>
            <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{item.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
