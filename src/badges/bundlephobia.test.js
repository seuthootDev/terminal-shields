import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchBundleSize } from "./bundlephobia.js";

test("bundlephobia minified and minzipped sizes", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ size: 12300, gzip: 4100 }));
  assert.deepEqual(await fetchBundleSize("react", "min"), { label: "minified size", message: "12.3 kB", color: "blue" });
  assert.deepEqual(await fetchBundleSize("@babel/core", "minzip"), { label: "minzipped size", message: "4.1 kB", color: "blue" });
  assert.equal(fetch.mock.calls[1].arguments[0], "https://bundlephobia.com/api/size?package=%40babel%2Fcore");
});

test("bundlephobia reports missing packages", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ error: { code: "PackageNotFoundError" } }, { status: 404 }));
  await assert.rejects(fetchBundleSize("missing", "min"), /package not found/);
});
