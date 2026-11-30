import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchNugetDownloads } from "./nuget-downloads.js";

test("nuget downloads reads totalDownloads of the matching package", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ data: [{ id: "Newtonsoft.Json", totalDownloads: 4_100_000_000 }] })
  );
  assert.deepEqual(await fetchNugetDownloads("newtonsoft.json"), { label: "downloads", message: "4.1B", color: "brightgreen" });
  assert.match(fetch.mock.calls[0].arguments[0], /query\?q=packageid:newtonsoft\.json&prerelease=true/);
});

test("nuget downloads reports missing packages and invalid ids", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ totalHits: 0, data: [] }));
  await assert.rejects(fetchNugetDownloads("zzz.nope"), /not found/);
  await assert.rejects(fetchNugetDownloads("bad id"), /invalid/);
});
