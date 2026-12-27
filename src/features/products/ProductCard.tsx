import { Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle } from "lucide-react";
import { waLink } from "@/lib/site-config";
import { QuoteButton } from "@/features/quotation/QuoteButton";
import type { CatalogProduct } from "./catalog";

export function ProductCard({ product }: { product: CatalogProduct }) {
  return (
    <article
      id={product.slug}
      className="group flex h-full scroll-mt-28 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-[var(--shadow-card)]"
    >
      <Link
        to="/products/$slug"
        params={{ slug: product.slug }}
        className="block overflow-hidden bg-muted"
      >
        <img
          src={product.image}
          width={1024}
          height={1024}
          alt={product.title}
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
        />
      </Link>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <p className="text-xs font-semibold text-muted-foreground">{product.categoryName}</p>
        <h2 className="mt-1 text-xl font-extrabold text-secondary">
          <Link to="/products/$slug" params={{ slug: product.slug }}>
            {product.title}
          </Link>
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{product.description}</p>
        <p className="mt-3 flex-1 text-xs text-muted-foreground">
          {product.specifications.slice(0, 2).join(" · ")}
        </p>
        <div className="mt-4">
          <QuoteButton slug={product.slug} title={product.title} />
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
          <Link
            to="/products/$slug"
            params={{ slug: product.slug }}
            className="inline-flex items-center gap-1 text-sm font-bold text-secondary hover:underline"
          >
            Details <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <a
            href={waLink(
              `Hi Arpit Traders, please confirm the current rate and availability of ${product.title}.`,
            )}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-3 py-2.5 text-sm font-bold text-white hover:bg-green-800"
          >
            <MessageCircle aria-hidden="true" className="h-4 w-4" /> Ask price
          </a>
        </div>
      </div>
    </article>
  );
}
