import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, MessageCircle, Share2, Copy } from "lucide-react";
import { useState } from "react";
import { loadCatalog, loadPublishedShorts } from "@/features/products/public-catalog";
import { CatalogError, CatalogPending } from "@/features/products/CatalogError";
import { SiteLayout } from "@/components/site/SiteLayout";
import { pageMeta, videoSchema, jsonLd } from "@/lib/seo";
import { waLink } from "@/lib/site-config";
import { VideoPlayer } from "@/features/shorts/VideoPlayer";
import { ShortCard } from "@/features/shorts/ShortCard";

export const Route = createFileRoute("/shorts_/$slug")({
  staleTime: 0,
  headers: () => ({ "Cache-Control": "no-store" }),
  errorComponent: CatalogError,
  pendingComponent: CatalogPending,

  loader: async ({ params }) => {
    const [videos, { products }] = await Promise.all([loadPublishedShorts(), loadCatalog()]);
    const video = videos.find((v) => v.slug === params.slug);
    if (!video) throw notFound();
    return {
      ...video,
      related: videos.filter((v) => v.slug !== video.slug),
      products: products.filter((p) => video.productSlugs.includes(p.slug)),
    };
  },
  head: ({ loaderData }) =>
    loaderData
      ? {
          ...pageMeta({
            title: `${loaderData.title} | Arpit Traders Shorts`,
            description: loaderData.description,
            path: `/shorts/${loaderData.slug}`,
            image: loaderData.poster,
            type: "video.other",
          }),
          scripts: [{ type: "application/ld+json", children: jsonLd(videoSchema(loaderData)) }],
        }
      : {
          meta: [
            { title: "Video not found | Arpit Traders" },
            { name: "robots", content: "noindex, follow" },
          ],
        },
  component: WatchPage,
});
function WatchPage() {
  const video = Route.useLoaderData();
  const [feedback, setFeedback] = useState("");
  const { products, related } = video;
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: video.title, url: window.location.href });
      else {
        await navigator.clipboard.writeText(window.location.href);
        setFeedback("Link copied");
      }
    } catch {
      setFeedback("Couldn't share automatically. Copy the page URL from your browser.");
    }
  }
  return (
    <SiteLayout>
      <div className="mx-auto max-w-6xl px-4 py-8 md:py-12 lg:px-8">
        <Link
          to="/shorts"
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-secondary hover:underline"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" /> All shorts
        </Link>
        <div className="grid items-start gap-8 md:grid-cols-[380px_1fr]">
          <VideoPlayer
            key={video.slug}
            title={video.title}
            src={video.src}
            poster={video.poster}
            captionsUrl={video.captionsUrl}
            captionsLanguage={video.captionsLanguage}
          />
          <div>
            <h1 className="text-3xl font-extrabold text-secondary md:text-4xl">{video.title}</h1>
            <p className="mt-4 text-lg leading-7 text-muted-foreground">{video.description}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={share}
                className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-3 font-bold text-secondary"
              >
                <Share2 aria-hidden="true" className="h-4 w-4" /> Share / copy link
              </button>
              <a
                href={waLink(
                  `Hi Arpit Traders, I watched ${video.title} and would like more details.`,
                )}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-4 py-3 font-bold text-white"
              >
                <MessageCircle aria-hidden="true" className="h-4 w-4" /> Enquire
              </a>
            </div>
            {feedback && (
              <p
                role="status"
                className="mt-2 flex items-center gap-1 text-sm text-muted-foreground"
              >
                <Copy aria-hidden="true" className="h-4 w-4" />
                {feedback}
              </p>
            )}
            {products.length > 0 && (
              <section className="mt-8">
                <h2 className="text-xl font-bold text-secondary">Featured materials</h2>
                <ul className="mt-3 space-y-2">
                  {products.map((product) => (
                    <li key={product.slug}>
                      <Link
                        to="/products/$slug"
                        params={{ slug: product.slug }}
                        className="block rounded-lg border border-border p-3 font-semibold text-secondary hover:bg-muted"
                      >
                        {product.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </div>
        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="mb-5 text-xl font-bold text-secondary">More videos</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {related.map((item) => (
                <ShortCard key={item.slug} video={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </SiteLayout>
  );
}
