import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchNodeVersion } from "./node-version.js";

test("node version reads engines.node from the latest manifest", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ engines: { node: ">=18" } }));
  assert.deepEqual(await fetchNodeVersion("@babel/core"), { label: "node", message: ">=18", color: "brightgreen" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://registry.npmjs.org/@babel%2fcore/latest");
});

test("node version reports missing packages and missing engines", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({}));
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchNodeVersion("missing"), /package not found/);
  assert.deepEqual(await fetchNodeVersion("noengines"), { label: "node", message: "unknown", color: "lightgrey" });
});
