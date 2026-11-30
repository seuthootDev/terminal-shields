import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchJsdelivrHits } from "./jsdelivr.js";

test("jsdelivr hits for a period", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ hits: { total: 1_200_000 } }));
  assert.deepEqual(await fetchJsdelivrHits("@babel/core", "hm"), { label: "jsdelivr", message: "1.2M/month", color: "brightgreen" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://data.jsdelivr.com/v1/stats/packages/npm/@babel/core?period=month");
});

test("jsdelivr reports missing packages and bad periods", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchJsdelivrHits("missing", "hd"), /package not found/);
  await assert.rejects(fetchJsdelivrHits("jquery", "hx"), /period must be/);
});
