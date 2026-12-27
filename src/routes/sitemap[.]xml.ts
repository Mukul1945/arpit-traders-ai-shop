import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { site } from "@/lib/site-config";
import { catalog } from "@/features/products/catalog";
import { getPublishedShorts } from "@/features/shorts/data";

const BASE_URL = site.url;

interface SitemapEntry {
  path: string;
  changefreq?: "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";
  priority?: string;
  lastmod?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const entries: SitemapEntry[] = [
          { path: "/", changefreq: "weekly", priority: "1.0", lastmod: "2026-07-31" },
          { path: "/products", changefreq: "monthly", priority: "0.9", lastmod: "2026-07-31" },
          { path: "/gallery", changefreq: "monthly", priority: "0.7", lastmod: "2026-07-31" },
          { path: "/contact", changefreq: "yearly", priority: "0.8", lastmod: "2026-07-31" },
        ];

        entries.push(
          ...catalog.map((product): SitemapEntry => ({ path: `/products/${product.slug}` })),
        );
        const videos = getPublishedShorts();
        if (videos.length) {
          entries.push(
            { path: "/shorts" },
            ...videos.map((video): SitemapEntry => ({ path: `/shorts/${video.slug}` })),
          );
        }

        const urls = entries.map((e) =>
          [
            `  <url>`,
            `    <loc>${BASE_URL}${e.path}</loc>`,
            e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
            e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
            e.priority ? `    <priority>${e.priority}</priority>` : null,
            `  </url>`,
          ]
            .filter(Boolean)
            .join("\n"),
        );

        const xml = [
          `<?xml version="1.0" encoding="UTF-8"?>`,
          `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
          ...urls,
          `</urlset>`,
        ].join("\n");

        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
