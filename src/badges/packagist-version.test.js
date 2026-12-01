import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchPackagistVersion } from "./packagist-version.js";

test("packagist version reads the highest stable release", async (t) => {
  const releases = [
    { version: "v13.0.0-beta1", version_normalized: "13.0.0.0-beta1" },
    { version: "v12.2.0", version_normalized: "12.2.0.0" },
    { version: "v12.10.1", version_normalized: "12.10.1.0" }
  ];
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ packages: { "laravel/framework": releases } }));
  assert.deepEqual(await fetchPackagistVersion("laravel", "framework"), { label: "packagist", message: "v12.10.1", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://repo.packagist.org/p2/laravel/framework.json");
});

test("packagist version reports missing and invalid packages", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ packages: { "a/b": [] } }));
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchPackagistVersion("nope", "nope"), /not found/);
  await assert.rejects(fetchPackagistVersion("a", "b"), /no version found/);
  await assert.rejects(fetchPackagistVersion("../x", "y"), /invalid/);
});
