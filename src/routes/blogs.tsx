import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen } from "lucide-react";
import { SiteLayout } from "@/components/site/SiteLayout";
import { pageMeta, collectionSchema, jsonLd } from "@/lib/seo";
import { guides } from "@/features/blog/data";

export const Route = createFileRoute("/blogs")({
  head: () => ({
    ...pageMeta({
      title: "Building Material Buying Guides | Arpit Traders Bundki",
      description:
        "Practical buying guides for cement, steel, plumbing, water tanks and material quotations in Bundki and Nagina.",
      path: "/blogs",
    }),
    scripts: [
      {
        type: "application/ld+json",
        children: jsonLd(
          collectionSchema(
            "Building material buying guides",
            "/blogs",
            guides.map((guide) => ({ name: guide.title, path: `/blogs/${guide.slug}` })),
          ),
        ),
      },
    ],
  }),
  component: GuidesPage,
});
function GuidesPage() {
  return (
    <SiteLayout>
      <section className="bg-secondary py-12 text-white md:py-16">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">
          <BookOpen aria-hidden="true" className="mb-4 h-8 w-8 text-primary-glow" />
          <h1 className="text-4xl font-extrabold md:text-5xl">Building material buying guides</h1>
          <p className="mt-4 max-w-2xl text-white/80">
            Practical advice for preparing a material enquiry, comparing products and planning your
            next shop visit.
          </p>
        </div>
      </section>
      <section className="mx-auto grid max-w-7xl gap-5 px-4 py-12 md:grid-cols-2 lg:px-8">
        {guides.map((guide) => (
          <article
            key={guide.slug}
            className="flex flex-col rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-card)]"
          >
            <h2 className="text-2xl font-bold text-secondary">
              <Link to="/blogs/$slug" params={{ slug: guide.slug }}>
                {guide.title}
              </Link>
            </h2>
            <p className="mt-3 flex-1 leading-7 text-muted-foreground">{guide.description}</p>
            <p lang="hi" className="mt-4 text-sm leading-7 text-muted-foreground">
              {guide.hindiSummary}
            </p>
            <Link
              to="/blogs/$slug"
              params={{ slug: guide.slug }}
              className="mt-6 inline-flex items-center gap-2 self-start font-bold text-secondary hover:underline"
            >
              Read guide <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </Link>
          </article>
        ))}
      </section>
    </SiteLayout>
  );
}
