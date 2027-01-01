// Run after VITE_API_BASE_URL=https://catalog.example.test npm run build.
import assert from "node:assert/strict";
import handler from "../.output/server/index.mjs";

function image(n, placement, title, extra = {}) {
  const hex = n.toString(16).padStart(32, "0");
  return {
    id: `12345678-1234-1234-1234-${n.toString().padStart(12, "0")}`,
    placement, title, alt: title, category: "shop", status: "published", sort_order: n,
    image_url: `https://res.cloudinary.com/test/image/upload/v1/arpit-traders/site_image/${hex}/${hex}.webp`,
    ...extra,
  };
}
let images = [
  image(1, "about", "Real storefront photo"),
  image(2, "hero", "Real desktop banner"),
  image(3, "hero_mobile", "Real mobile banner"),
  image(4, "logo", "Real store logo"),
  image(6, "gallery", "Second gallery photo"),
  image(5, "gallery", "First gallery photo"),
  image(7, "gallery", "Private draft photo", { status: "draft" }),
  image(8, "gallery", "Unsafe gallery photo", { image_url: "https://example.org/foo.jpg" }),
];
let imageFailure = false, catalogFailure = false;
globalThis.fetch = async (input) => {
  const url = new URL(input instanceof Request ? input.url : input);
  assert.equal(url.origin, "https://catalog.example.test");
  if (url.pathname === "/api/v1/site-images") {
    return imageFailure ? new Response(null, { status: 503 }) : Response.json(images);
  }
  return catalogFailure ? new Response(null, { status: 503 }) : Response.json([]);
};
async function page(path) {
  const response = await handler.fetch(new Request("https://website.example.test" + path), {}, { waitUntil() {} });
  assert.equal(response.status, 200);
  return response.text();
}
let html = await page("/");
assert.match(html, /Real storefront photo/);
assert.match(html, /Real desktop banner/);
assert.match(html, /Real store logo/);
assert.match(html, /f_auto,q_auto,w_768,c_limit/);
assert.match(html, /f_auto,q_auto,w_1120,c_limit/);
html = await page("/gallery");
assert.match(html, /First gallery photo/);
assert.match(html, /Second gallery photo/);
assert.ok(html.indexOf("First gallery photo") < html.indexOf("Second gallery photo"));
assert.doesNotMatch(html, /Private draft photo|Unsafe gallery photo/);
images = images.filter((row) => row.placement !== "gallery");
html = await page("/gallery");
assert.match(html, /No gallery photos/);
assert.doesNotMatch(html, /First gallery photo/);
imageFailure = true;
html = await page("/");
assert.match(html, /Arpit Traders hardware shop/);
assert.doesNotMatch(html, /Real storefront photo/);
html = await page("/gallery");
assert.match(html, /Stacked PVC pipes in warehouse/);
catalogFailure = true;
html = await page("/");
assert.match(html, /Product catalog temporarily unavailable/);
assert.match(html, /About Us/);
assert.match(html, /Request quotation/);
console.log("Public website image and independent homepage failure checks passed.");
