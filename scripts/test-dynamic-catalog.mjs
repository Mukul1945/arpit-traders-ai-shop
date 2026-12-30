// Run after VITE_API_BASE_URL=https://catalog.example.test npm run build.
// Uses an in-process mock API; no real Supabase/Cloudinary/Vercel calls.
import assert from "node:assert/strict";
import handler from "../.output/server/index.mjs";

const base = "https://catalog.example.test";
const category = { id: "test-category", slug: "test", name: "Test materials" };
let products = [
  {
    category_id: category.id,
    status: "published",
    slug: "test-tank",
    title: "Dynamic test tank",
    description: "Test description",
    local_intro: "Local test",
    advantages: [],
    specifications: [],
    applications: [],
    image_urls: ["https://res.cloudinary.com/test/image/upload/v1/tank.jpg"],
  },
  {
    category_id: category.id,
    status: "draft",
    slug: "hidden-draft",
    title: "Hidden draft",
    description: "Private test",
    local_intro: "",
    advantages: [],
    specifications: [],
    applications: [],
    image_urls: [],
  },
];
let videos = [];
let fail = false;
globalThis.fetch = async (input) => {
  const url = new URL(input instanceof Request ? input.url : input);
  assert.equal(url.origin, base, "No external requests are allowed during this test");
  if (fail) return new Response(null, { status: 503 });
  const data = {
    "/api/v1/products": products,
    "/api/v1/categories": [category],
    "/api/v1/videos": videos,
  }[url.pathname];
  if (data === undefined) return new Response(null, { status: 404 });
  return Response.json(data);
};

async function page(path) {
  const response = await handler.fetch(
    new Request("https://website.example.test" + path),
    {},
    { waitUntil() {} },
  );
  return { status: response.status, html: await response.text() };
}

let result = await page("/");
assert.equal(result.status, 200);
assert.match(result.html, /Dynamic test tank/);
assert.match(result.html, /f_auto,q_auto,w_1000,c_limit/);
assert.doesNotMatch(result.html, /Hidden draft/);
assert.doesNotMatch(result.html, /ACC Cement Showcase/);
result = await page("/products");
assert.equal(result.status, 200);
assert.match(result.html, /Dynamic test tank/);
assert.doesNotMatch(result.html, /Hidden draft/);

products[0].title = "Edited cloud tank";
result = await page("/products/test-tank");
assert.equal(result.status, 200);
assert.match(result.html, /Edited cloud tank/);
assert.match((await page("/")).html, /Edited cloud tank/);
assert.equal((await page("/products/hidden-draft")).status, 404);

videos = [
  {
    slug: "published-test-video",
    title: "Published test video",
    description: "Test video description",
    video_url: "https://res.cloudinary.com/test/video/upload/v1/sample.mp4",
    poster_url: "https://res.cloudinary.com/test/video/upload/so_0/v1/sample.jpg",
    published_at: "2026-01-01T12:00:00Z",
  },
];
assert.match((await page("/shorts")).html, /Published test video/);
assert.match((await page("/shorts/published-test-video")).html, /sample\.mp4/);
assert.match((await page("/")).html, /Published test video/);
assert.match((await page("/sitemap.xml")).html, /products\/test-tank/);
assert.match((await page("/sitemap.xml")).html, /shorts\/published-test-video/);

products = products.map((p) => ({ ...p, status: "archived" }));
assert.equal((await page("/products/test-tank")).status, 404);
assert.doesNotMatch((await page("/products")).html, /Edited cloud tank/);
assert.doesNotMatch((await page("/sitemap.xml")).html, /products\/test-tank/);

fail = true;
assert.match((await page("/products")).html, /catalog is temporarily unavailable/);
assert.equal((await page("/sitemap.xml")).status, 503);
console.log("Dynamic storefront rendering checks passed.");
