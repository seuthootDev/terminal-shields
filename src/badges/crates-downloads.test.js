import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchCratesDownloads } from "./crates-downloads.js";

test("crates.io total and recent downloads", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ crate: { downloads: 1808246018, recent_downloads: 469743775 } }));
  assert.deepEqual(await fetchCratesDownloads("serde", "d"), { label: "downloads", message: "1.8B", color: "brightgreen" });
  assert.deepEqual(await fetchCratesDownloads("serde", "dr"), { label: "recent downloads", message: "470M", color: "brightgreen" });
});

test("crates.io downloads reports missing crates", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchCratesDownloads("missing", "d"), /crate not found/);
  await assert.rejects(fetchCratesDownloads("serde", "x"), /kind must be/);
});
