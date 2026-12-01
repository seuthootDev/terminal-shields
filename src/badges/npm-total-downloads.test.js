import assert from "node:assert/strict";
import { test } from "node:test";

import { downloadRanges, fetchNpmTotalDownloads } from "./npm-total-downloads.js";

const NOW = new Date("2017-01-01T12:00:00Z");

test("downloadRanges splits 2015-01-10..now into ranges of at most 18 months", () => {
  assert.deepEqual(downloadRanges(NOW), ["2015-01-10:2016-07-02", "2016-07-03:2017-01-01"]);
});

test("npm total downloads sums every range", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ downloads: 1_600_000 }));
  assert.deepEqual(await fetchNpmTotalDownloads("@babel/core", NOW), { label: "downloads", message: "3.2M total", color: "brightgreen" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.npmjs.org/downloads/point/2015-01-10:2016-07-02/@babel/core");
});

test("npm total downloads reports missing packages", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ error: "package x not found" }, { status: 404 }));
  await assert.rejects(fetchNpmTotalDownloads("missing", NOW), /package not found/);
});
