// Run after npm run build. No live accounts or network requests are used.
import assert from "node:assert/strict";
import handler from "../.output/server/index.mjs";

globalThis.fetch = async () => {
  throw new Error("Unexpected unauthenticated network request during admin SSR");
};
const response = await handler.fetch(
  new Request("https://website.example.test/admin"),
  {},
  {
    waitUntil() {},
  },
);
const html = await response.text();
assert.equal(response.status, 200);
assert.match(html, /Owner sign in/);
assert.match(html, /noindex, nofollow/);
assert.doesNotMatch(html, /Create draft and upload/);
console.log("Admin SSR auth gate and noindex checks passed.");
