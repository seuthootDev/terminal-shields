import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchPypiImplementation } from "./pypi-implementation.js";

test("pypi-implementation uses the PyPI classifiers", async (t) => {
  let classifiers;
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ info: { classifiers } }));
  const cases = [[["Programming Language :: Python :: Implementation :: CPython", "Programming Language :: Python :: Implementation :: PyPy", "Programming Language :: Python :: Implementation :: CPython"], "cpython | pypy", "blue"], [["Programming Language :: Python :: 3"], "cpython", "blue"]];
  for (const [values, message, color] of cases) {
    classifiers = values;
    assert.deepEqual(await fetchPypiImplementation("example"), { label: "implementation", message, color });
  }
  assert.equal(fetch.mock.calls[0].arguments[0], "https://pypi.org/pypi/example/json");
});

test("pypi-implementation reports an unknown PyPI package", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchPypiImplementation("missing"), /package not found/);
});
