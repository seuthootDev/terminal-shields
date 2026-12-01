import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchPypiWheel } from "./pypi-wheel.js";

test("pypi wheel says yes when a wheel is published, no otherwise", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ urls: [{ packagetype: "sdist" }] }));
  fetch.mock.mockImplementationOnce(async () => Response.json({ urls: [{ packagetype: "bdist_wheel" }] }));
  assert.deepEqual(await fetchPypiWheel("requests"), { label: "wheel", message: "yes", color: "brightgreen" });
  assert.deepEqual(await fetchPypiWheel("old"), { label: "wheel", message: "no", color: "red" });
});

test("pypi wheel reports missing packages", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchPypiWheel("missing"), /package not found/);
});
