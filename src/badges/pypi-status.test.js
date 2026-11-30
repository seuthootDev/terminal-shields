import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchPypiStatus } from "./pypi-status.js";

test("pypi-status uses the PyPI classifiers", async (t) => {
  let classifiers;
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ info: { classifiers } }));
  const cases = [[["Topic :: Utilities", "Development Status :: 5 - Production/Stable"], "stable", "brightgreen"], [["Topic :: Utilities"], "unknown", "lightgrey"]];
  for (const [values, message, color] of cases) {
    classifiers = values;
    assert.deepEqual(await fetchPypiStatus("example"), { label: "status", message, color });
  }
  assert.equal(fetch.mock.calls[0].arguments[0], "https://pypi.org/pypi/example/json");
});

test("pypi-status reports an unknown PyPI package", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchPypiStatus("missing"), /package not found/);
});
