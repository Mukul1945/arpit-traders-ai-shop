import { Link } from "@tanstack/react-router";
import { MapPin, Phone, MessageCircle, Clock, ExternalLink, Mail } from "lucide-react";
import { useSiteImage } from "@/features/site-images/SiteImagesProvider";
import logo from "@/assets/logo.webp";
import { site, telLink, waLink } from "@/lib/site-config";

export function Footer() {
  const brand = useSiteImage("logo", logo, "Arpit Traders", 160);
  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 md:grid-cols-4 lg:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3">
            <img
              src={brand.src}
              onError={brand.onError}
              alt={brand.alt}
              width={56}
              height={56}
              loading="lazy"
              decoding="async"
              className="h-14 w-14 rounded-full bg-white p-1 object-contain"
            />
            <div>
              <div className="text-xl font-extrabold">
                <span className="text-primary">ARPIT</span> TRADERS
              </div>
              <div className="text-xs uppercase tracking-wider opacity-80">
                Hardware & Building Material Supplier
              </div>
            </div>
          </div>
          <a
            href={site.googleBusinessProfile}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-2 text-sm underline"
          >
            Google Business Profile <ExternalLink className="h-3 w-3" />
          </a>
          <p className="mt-4 max-w-md text-sm opacity-80">
            Serving Bundki, Nagina and nearby areas for over {site.experienceYears} years with
            original products, fair prices and reliable service. Everything you need for home
            construction under one roof.
          </p>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-primary">
            Quick Links
          </h4>
          <ul className="space-y-2 text-sm">
            {[
              { to: "/", label: "Home" },
              { to: "/products", label: "Products" },
              { to: "/shorts", label: "Shorts" },
              { to: "/gallery", label: "Gallery" },
              { to: "/blogs", label: "Guides" },
              { to: "/contact", label: "Contact" },
              { to: "/quotation", label: "Request quotation" },
              { to: "/privacy", label: "Privacy & terms" },
            ].map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="opacity-85 transition-opacity hover:opacity-100 hover:text-primary"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-bold uppercase tracking-wider text-primary">Reach Us</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="opacity-85">
                {site.address.line1}, {site.address.line2}, {site.address.city},{" "}
                {site.address.state} {site.address.postalCode}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0 text-primary" />
              <a href={telLink} className="opacity-85 hover:opacity-100">
                {site.phone}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0 text-primary" />
              <a href={`mailto:${site.email}`} className="opacity-85 hover:opacity-100">
                {site.email}
              </a>
            </li>
            <li className="flex items-center gap-2">
              <MessageCircle className="h-4 w-4 shrink-0 text-primary" />
              <a
                href={waLink()}
                target="_blank"
                rel="noreferrer"
                className="opacity-85 hover:opacity-100"
              >
                WhatsApp Chat
              </a>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="h-4 w-4 shrink-0 text-primary" />
              <span className="opacity-85">{site.hours}</span>
            </li>
            <li className="flex items-center gap-2">
              <ExternalLink className="h-4 w-4 shrink-0 text-primary" />
              <a
                href={site.mapsLink}
                target="_blank"
                rel="noreferrer"
                className="opacity-85 hover:opacity-100"
              >
                Open in Google Maps
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs opacity-75 md:flex-row lg:px-8">
          <p>Copyright {new Date().getFullYear()} Arpit Traders. All rights reserved.</p>
          <p>Hardware & Building Material Supplier | Bijnor, U.P.</p>
        </div>
      </div>
    </footer>
  );
}
