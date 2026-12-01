import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchPackagistDownloads } from "./packagist-downloads.js";

test("packagist downloads reads the total download count", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ package: { downloads: { total: 637354354 } } }));
  assert.deepEqual(await fetchPackagistDownloads("laravel", "framework"), { label: "downloads", message: "637M", color: "brightgreen" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://packagist.org/packages/laravel/framework.json");
});

test("packagist downloads reports missing packages and bad responses", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ package: {} }));
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchPackagistDownloads("nope", "nope"), /not found/);
  await assert.rejects(fetchPackagistDownloads("a", "b"), /no download count/);
});
