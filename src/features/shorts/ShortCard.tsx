import { Link } from "@tanstack/react-router";
import { Clock, Play } from "lucide-react";
import type { Short } from "./data";

export function ShortCard({ video }: { video: Short }) {
  const poster = (
    <div className="relative aspect-[9/16] overflow-hidden rounded-xl bg-secondary">
      <img
        src={video.poster}
        alt={video.status === "draft" ? `Illustrative image for ${video.title}` : video.title}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
      />
      {video.status === "published" ? (
        <span className="absolute inset-0 grid place-items-center">
          <span className="rounded-full bg-black/65 p-4 text-white">
            <Play aria-hidden="true" className="h-6 w-6 fill-white" />
          </span>
        </span>
      ) : (
        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2.5 py-1.5 text-xs font-semibold text-white">
          <Clock aria-hidden="true" className="h-3.5 w-3.5" /> Coming soon
        </span>
      )}
    </div>
  );
  return (
    <article className="group min-w-0">
      {video.status === "published" ? (
        <Link
          to="/shorts/$slug"
          params={{ slug: video.slug }}
          className="block"
          aria-label={`Watch ${video.title}`}
        >
          {poster}
          <h3 className="mt-3 font-bold text-secondary">{video.title}</h3>
        </Link>
      ) : (
        <>
          {poster}
          <h3 className="mt-3 font-bold text-secondary">{video.title}</h3>
        </>
      )}
      <p className="mt-1 text-sm leading-5 text-muted-foreground">{video.description}</p>
    </article>
  );
}
