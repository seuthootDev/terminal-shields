import assert from "node:assert/strict";
import { test } from "node:test";

import { formatBytes } from "../bytes.js";
import { fetchNpmUnpackedSize } from "./npm-unpacked-size.js";

test("formatBytes uses SI units with 3 significant digits", () => {
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(7994), "7.99 kB");
  assert.equal(formatBytes(245488), "245 kB");
  assert.equal(formatBytes(12_300_000), "12.3 MB");
});

test("npm unpacked size reads dist.unpackedSize", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ dist: { unpackedSize: 173872 } }));
  assert.deepEqual(await fetchNpmUnpackedSize("@babel/core"), { label: "unpacked size", message: "174 kB", color: "blue" });
});

test("npm unpacked size reports missing packages and missing sizes", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ dist: {} }));
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchNpmUnpackedSize("missing"), /package not found/);
  assert.deepEqual(await fetchNpmUnpackedSize("old"), { label: "unpacked size", message: "unknown", color: "lightgrey" });
});
