import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { guides } from "@/features/blog/data";
export function GuidePreview() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:py-16 lg:px-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-secondary md:text-4xl">
            Plan your next build
          </h2>
          <p className="mt-3 text-muted-foreground">
            Useful checklists to prepare your building material enquiry.
          </p>
        </div>
        <Link
          to="/blogs"
          className="inline-flex items-center gap-2 text-sm font-bold text-secondary hover:underline"
        >
          All guides <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        {guides.map((guide) => (
          <article key={guide.slug} className="rounded-xl border border-border p-5">
            <h3 className="text-xl font-bold text-secondary">
              <Link to="/blogs/$slug" params={{ slug: guide.slug }}>
                {guide.title}
              </Link>
            </h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">{guide.description}</p>
            <Link
              to="/blogs/$slug"
              params={{ slug: guide.slug }}
              className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-secondary hover:underline"
            >
              Read guide <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
