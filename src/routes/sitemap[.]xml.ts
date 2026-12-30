import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { absoluteUrl } from "@/lib/site-config";
import { guides } from "@/features/blog/data";
import { loadCatalog, loadPublishedShorts } from "@/features/products/public-catalog";

function escapeXml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
function entry(path: string) {
  return `<url><loc>${escapeXml(absoluteUrl(path))}</loc></url>`;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        let products, videos;
        try {
          [{ products }, videos] = await Promise.all([loadCatalog(), loadPublishedShorts()]);
        } catch {
          return new Response("Catalog unavailable", {
            status: 503,
            headers: { "Cache-Control": "no-store" },
          });
        }
        const entries = [
          "/",
          "/products",
          "/gallery",
          "/contact",
          "/blogs",
          ...guides.map((guide) => `/blogs/${guide.slug}`),
          ...products.map((product) => `/products/${product.slug}`),
        ].map(entry);
        if (videos.length) {
          entries.push(entry("/shorts"));
          // Only published, playable videos with actual metadata are included.
          for (const video of videos) {
            entries.push(
              `<url><loc>${escapeXml(absoluteUrl(`/shorts/${video.slug}`))}</loc><video:video><video:thumbnail_loc>${escapeXml(absoluteUrl(video.poster))}</video:thumbnail_loc><video:title>${escapeXml(video.title)}</video:title><video:description>${escapeXml(video.description)}</video:description><video:content_loc>${escapeXml(absoluteUrl(video.src))}</video:content_loc><video:publication_date>${escapeXml(video.uploadDate)}</video:publication_date></video:video></url>`,
            );
          }
        }
        const xml = [
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">',
          ...entries,
          "</urlset>",
        ].join("\n");
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "no-store",
          },
        });
      },
    },
  },
});
