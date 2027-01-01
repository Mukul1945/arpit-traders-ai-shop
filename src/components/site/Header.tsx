import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ClipboardList, Menu, Phone, X } from "lucide-react";
import { useQuotationSelection } from "@/features/quotation/selection";
import { useSiteImage } from "@/features/site-images/SiteImagesProvider";
import logo from "@/assets/logo.webp";
import { site, telLink } from "@/lib/site-config";

const nav = [
  { to: "/", label: "Home" },
  { to: "/products", label: "Products" },
  { to: "/shorts", label: "Shorts" },
  { to: "/gallery", label: "Gallery" },
  { to: "/blogs", label: "Guides" },
  { to: "/contact", label: "Contact" },
] as const;

export function Header() {
  const brand = useSiteImage("logo", logo, "Arpit Traders logo", 160);
  const count = useQuotationSelection().length;
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-background/95 backdrop-blur shadow-[0_4px_20px_-12px_rgba(15,23,42,0.25)]"
          : "bg-background/80 backdrop-blur-sm"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 md:h-20 lg:px-8">
        <Link
          to="/"
          className="flex min-w-0 items-center gap-2 sm:gap-3"
          onClick={() => setOpen(false)}
        >
          <img
            src={brand.src}
            onError={brand.onError}
            alt={brand.alt}
            width={56}
            height={56}
            className="h-11 w-11 object-contain md:h-14 md:w-14"
          />
          <div className="min-w-0 leading-tight">
            <div className="text-sm font-extrabold sm:text-lg text-secondary md:text-xl">
              <span className="text-primary">ARPIT</span> TRADERS
            </div>
            <div className="hidden text-[10px] uppercase sm:block tracking-wider text-muted-foreground md:text-xs">
              Hardware & Building Material
            </div>
          </div>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-0 lg:flex">
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              activeOptions={{ exact: n.to === "/" }}
              activeProps={{ className: "text-primary" }}
              inactiveProps={{ className: "text-secondary hover:text-primary" }}
              className="rounded-md px-2 py-2 text-sm font-semibold transition-colors xl:px-3"
            >
              {n.label}
            </Link>
          ))}
          <a
            href={telLink}
            className="ml-3 hidden xl:inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-[var(--shadow-elegant)] transition-transform hover:scale-105"
          >
            <Phone className="h-4 w-4" /> {site.phone}
          </a>
        </nav>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            to="/quotation"
            aria-label={`View quotation, ${count} materials`}
            onClick={() => setOpen(false)}
            className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-border px-2 text-sm font-bold text-secondary hover:bg-muted sm:px-3"
          >
            <ClipboardList aria-hidden="true" className="h-5 w-5" />{" "}
            <span className="hidden sm:inline">Quote</span>
            <span className="rounded-full bg-secondary px-1.5 py-0.5 text-xs text-white">
              {count}
            </span>
          </Link>
          <button
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={open}
            aria-controls="mobile-site-nav"
            className="lg:hidden inline-flex h-10 w-10 items-center justify-center rounded-md text-secondary"
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div id="mobile-site-nav" className="border-t border-border bg-background lg:hidden">
          <nav
            aria-label="Mobile navigation"
            className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-3"
          >
            {nav.map((n) => (
              <Link
                key={n.to}
                to={n.to}
                onClick={() => setOpen(false)}
                activeOptions={{ exact: n.to === "/" }}
                activeProps={{ className: "bg-primary/10 text-primary" }}
                inactiveProps={{ className: "text-secondary" }}
                className="rounded-md px-4 py-3 text-base font-semibold"
              >
                {n.label}
              </Link>
            ))}
            <a
              href={telLink}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-4 py-3 text-base font-semibold text-primary-foreground"
            >
              <Phone className="h-4 w-4" /> Call {site.phone}
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
