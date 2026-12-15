import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchCratesVersion } from "./crates-version.js";

test("crates.io version prefers max_stable_version and sends a User-Agent", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ crate: { max_stable_version: "1.0.219", max_version: "1.1.0-beta.1" } })
  );
  assert.deepEqual(await fetchCratesVersion("serde"), { label: "crates.io", message: "v1.0.219", color: "blue" });
  const [url, init] = fetch.mock.calls[0].arguments;
  assert.equal(url, "https://crates.io/api/v1/crates/serde");
  assert.match(init.headers["User-Agent"], /terminal-shields/);
});

test("crates.io version falls back to max_version and reports missing crates", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ crate: { max_stable_version: null, max_version: "0.1.0-alpha" } }));
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchCratesVersion("missing"), /crate not found/);
  assert.deepEqual(await fetchCratesVersion("pre"), { label: "crates.io", message: "v0.1.0-alpha", color: "orange" });
});

test("crates.io colors pre-1.0 stable and release candidate versions orange", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ crate: { max_stable_version: "0.12.9", max_version: "0.13.0-beta.1" } })
  );
  fetch.mock.mockImplementationOnce(async () =>
    Response.json({ crate: { max_stable_version: null, max_version: "2.0.0-rc.1" } })
  );
  assert.deepEqual(await fetchCratesVersion("candidate"), { label: "crates.io", message: "v2.0.0-rc.1", color: "orange" });
  assert.deepEqual(await fetchCratesVersion("pre-one"), { label: "crates.io", message: "v0.12.9", color: "orange" });
});
