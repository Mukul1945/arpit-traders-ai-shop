// Run after a build with VITE_API_BASE_URL=https://catalog.example.test,
// VITE_GOOGLE_REVIEWS_ENABLED=true and VITE_GOOGLE_SITE_VERIFICATION=test_verification.
import assert from "node:assert/strict";
import handler from "../.output/server/index.mjs";

let calls = 0;
globalThis.fetch = async (input) => {
  const url = new URL(input instanceof Request ? input.url : input);
  assert.equal(url.origin, "https://catalog.example.test");
  // Paid Google lookups must never happen during SSR, prefetch, or crawling.
  assert.notEqual(url.pathname, "/api/v1/google-reviews");
  calls++;
  return Response.json([]);
};
async function page(path) {
  const response = await handler.fetch(
    new Request("https://website.example.test" + path),
    {},
    { waitUntil() {} },
  );
  assert.equal(response.status, 200);
  return response.text();
}
const home = await page("/");
assert.match(home, /Read Google reviews/);
assert.match(home, /Write a Google review/);
assert.match(home, /share\.google\/o1snU2nh2OExduDdU/);
assert.match(home, /google-site-verification[^>]*test_verification/);
assert.match(home, /"@type":\["HardwareStore","LocalBusiness"\]/);
assert.match(home, /"@type":"WebSite"/);
assert.match(home, /rel="canonical" href="https:\/\/arpit-traders-ai-shop\.vercel\.app\/?"/);
assert.doesNotMatch(
  home,
  /Rajesh Kumar|Anita Sharma|Mohammed Aslam|aggregateRating|hasOfferCatalog/,
);
assert.ok(calls > 0);
assert.match(await page("/privacy"), /Google Privacy Policy/);
assert.match(await page("/privacy"), /Google Terms of Service/);
console.log("Google review fallback, no paid SSR request, privacy and SEO checks passed.");
