// Run after a build with VITE_API_BASE_URL=https://catalog.example.test.
import assert from "node:assert/strict";
import handler from "../.output/server/index.mjs";
import { matchesMaterialQuery } from "../src/features/products/local-materials.ts";

const category = { id: "fake-category", name: "Water tanks", slug: "water-tanks" };
const row = {
  category_id: category.id,
  slug: "test-himgiri",
  title: "Test Himgiri Tanks",
  description: "Storage tank",
  local_intro: "Tank information",
  status: "published",
  advantages: [],
  specifications: ["500 L"],
  applications: [],
  image_urls: [],
};
const product = {
  ...row,
  category: category.id,
  categoryName: category.name,
  localIntro: row.local_intro,
  image: "",
};
assert.equal(matchesMaterialQuery(product, "पानी की टंकी"), true);
assert.equal(matchesMaterialQuery(product, "tank 500"), true);
assert.equal(matchesMaterialQuery(product, "sariya"), false);

globalThis.fetch = async (input) => {
  const url = new URL(input instanceof Request ? input.url : input);
  assert.equal(url.origin, "https://catalog.example.test");
  if (url.pathname === "/api/v1/videos") return new Response(null, { status: 503 });
  if (url.pathname === "/api/v1/categories") return Response.json([category]);
  if (url.pathname === "/api/v1/products")
    return Response.json([row, { ...row, slug: "draft-tank", status: "draft" }]);
  return Response.json([]);
};
async function page(path) {
  const res = await handler.fetch(
    new Request("https://website.example.test" + path),
    {},
    { waitUntil() {} },
  );
  return { status: res.status, html: await res.text() };
}
let result = await page("/products/test-himgiri");
assert.equal(result.status, 200);
assert.match(result.html, /Test Himgiri Tanks in Bundki/);
assert.match(result.html, /How can I get a quote for a water tank/);
assert.match(result.html, /Quantity or variant/);
assert.match(result.html, /Village or delivery area/);
assert.match(result.html, /Send price enquiry on WhatsApp/);
assert.match(result.html, /query_place_id=ChIJS8Xr6PjfCzkROvP6l4Wo81k/);
assert.match(
  result.html,
  /rel="canonical" href="https:\/\/arpit-traders-ai-shop\.vercel\.app\/products\/test-himgiri"/,
);
assert.doesNotMatch(result.html, /"@type":"Offer"|aggregateRating/);
assert.equal((await page("/products/draft-tank")).status, 404);
assert.match((await page("/products")).html, /सामान खोजें/);
console.log("Local product SEO, multilingual matching, enquiry and video outage checks passed.");
