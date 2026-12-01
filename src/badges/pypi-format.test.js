import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchPypiFormat } from "./pypi-format.js";

test("pypi format is wheel when the latest release has a wheel, else source", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ urls: [{ packagetype: "sdist" }] }));
  fetch.mock.mockImplementationOnce(async () => Response.json({ urls: [{ packagetype: "bdist_wheel" }, { packagetype: "sdist" }] }));
  assert.deepEqual(await fetchPypiFormat("requests"), { label: "format", message: "wheel", color: "brightgreen" });
  assert.deepEqual(await fetchPypiFormat("old"), { label: "format", message: "source", color: "yellow" });
});

test("pypi format reports missing packages and releases without files", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ urls: [] }));
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchPypiFormat("missing"), /package not found/);
  await assert.rejects(fetchPypiFormat("empty"), /no release files/);
});
