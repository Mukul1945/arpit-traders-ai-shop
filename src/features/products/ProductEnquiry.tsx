import { useState } from "react";
import { MapPin, MessageCircle } from "lucide-react";
import { site, waLink } from "@/lib/site-config";
import { materialGuidance } from "./local-materials";
import type { CatalogProduct } from "./catalog";

export function ProductEnquiry({ product }: { product: CatalogProduct }) {
  const [quantity, setQuantity] = useState("");
  const [location, setLocation] = useState("");
  const guidance = materialGuidance(product);
  const message = [
    "Hello Arpit Traders, please confirm current price and availability.",
    `Product: ${product.title}`,
    quantity.trim() && `Quantity / variant: ${quantity.trim()}`,
    location.trim() && `Delivery village / area: ${location.trim()}`,
  ]
    .filter(Boolean)
    .join("\n");
  return (
    <section className="mt-10 grid gap-5 rounded-2xl border border-border bg-card p-5 md:grid-cols-[1fr_1fr] md:p-8">
      <div>
        <h2 className="text-2xl font-extrabold text-secondary">
          Get a local price and delivery quote
        </h2>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">
          {guidance?.buyingTip ??
            "Tell us the variant, quantity and intended use so we can check the current rate and availability."}
        </p>
        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          Visit our shop near Dwarikesh Sugar Mill, Bundki, on Nagina–Najibabad Road. Ask about
          delivery to your village or construction site; charges and availability are confirmed by
          the shop.
        </p>
        <a
          href={site.mapsLink}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-secondary underline"
        >
          <MapPin aria-hidden="true" className="h-4 w-4" /> Find Arpit Traders on Google Maps
        </a>
      </div>
      <div className="space-y-4 rounded-xl bg-muted/50 p-4">
        <label className="block text-sm font-semibold text-secondary">
          Quantity or variant (optional)
          <input
            value={quantity}
            onChange={(event) => setQuantity(event.target.value)}
            maxLength={120}
            placeholder="e.g. 20 bags, 500 litres, 2 inch"
            className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-3 font-normal"
          />
        </label>
        <label className="block text-sm font-semibold text-secondary">
          Village or delivery area (optional)
          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            maxLength={120}
            placeholder="e.g. Bundki, Nagina"
            className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-3 font-normal"
          />
        </label>
        <a
          href={waLink(message)}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-4 py-3 text-sm font-bold text-white hover:bg-green-800"
        >
          <MessageCircle aria-hidden="true" className="h-5 w-5" /> Send price enquiry on WhatsApp
        </a>
        <p className="text-xs text-muted-foreground">
          This opens WhatsApp with your details. Nothing is sent until you send the message.
        </p>
      </div>
    </section>
  );
}
