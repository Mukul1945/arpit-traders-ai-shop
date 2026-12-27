import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { getPublishedShorts, shorts } from "@/features/shorts/data";
import { ShortCard } from "@/features/shorts/ShortCard";

export function ShortsPreview() {
  const published = getPublishedShorts();
  const videos = (published.length ? published : shorts).slice(0, 3);
  return (
    <section className="border-y border-border bg-background">
      <div className="mx-auto max-w-7xl px-4 py-12 md:py-16 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-3xl font-extrabold text-secondary md:text-4xl">
              Watch &amp; explore
            </h2>
            <p className="mt-3 text-muted-foreground">
              {published.length
                ? "Discover our products in action."
                : "Our promotional video collection is coming soon. Illustrative previews below."}
            </p>
          </div>
          <Link
            to="/shorts"
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-3 text-sm font-bold text-secondary hover:bg-muted"
          >
            All shorts <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid snap-x snap-mandatory auto-cols-[62%] grid-flow-col gap-4 overflow-x-auto pb-3 sm:grid-flow-row sm:grid-cols-3 sm:overflow-visible md:gap-6 lg:max-w-4xl">
          {videos.map((video) => (
            <div key={video.slug} className="snap-start">
              <ShortCard video={video} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
