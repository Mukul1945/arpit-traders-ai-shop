import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clapperboard } from "lucide-react";
import { loadShortsPage, dynamicCatalog } from "@/features/products/public-catalog";
import { CatalogError, CatalogPending } from "@/features/products/CatalogError";
import { SiteLayout } from "@/components/site/SiteLayout";
import { pageMeta } from "@/lib/seo";
import { ShortCard } from "@/features/shorts/ShortCard";
import { LocalVideoPreview } from "@/features/shorts/LocalVideoPreview";

export const Route = createFileRoute("/shorts")({
  staleTime: 0,
  headers: () => ({ "Cache-Control": "no-store" }),
  errorComponent: CatalogError,
  pendingComponent: CatalogPending,
  loader: loadShortsPage,
  head: ({ loaderData }) =>
    pageMeta({
      title: "Shorts & Product Videos | Arpit Traders",
      description:
        "Product showcases and construction material videos from Arpit Traders in Bundki and Nagina.",
      path: "/shorts",
      robots: loaderData?.published.length ? "index, follow" : "noindex, follow",
    }),
  component: ShortsPage,
});
function ShortsPage() {
  const { published, videos } = Route.useLoaderData();
  return (
    <SiteLayout>
      <section className="bg-secondary py-12 text-white md:py-16">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <Clapperboard aria-hidden="true" className="mb-4 h-7 w-7 text-primary-glow" />
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
            Arpit Traders Shorts
          </h1>
          <p className="mt-4 max-w-2xl text-white/80">
            Product showcases, promotional films and construction material stories.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-10 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-secondary">
              {published.length ? "Latest videos" : "Coming soon"}
            </h2>
            {!published.length && (
              <p className="mt-2 text-sm text-muted-foreground">
                Promotional videos are being prepared.
              </p>
            )}
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 text-sm font-bold text-secondary hover:underline"
          >
            Explore materials <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {videos.map((video) => (
            <ShortCard key={video.slug} video={video} />
          ))}
        </div>
        {import.meta.env.DEV && !dynamicCatalog && <LocalVideoPreview />}
      </section>
    </SiteLayout>
  );
}
