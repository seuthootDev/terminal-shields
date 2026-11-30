import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchPypiTypes } from "./pypi-typing.js";

test("pypi-types uses the PyPI classifiers", async (t) => {
  let classifiers;
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ info: { classifiers } }));
  const cases = [[["Typing :: Typed"], "typed", "blue"], [["Typing :: Stubs Only"], "stubs", "blue"], [["Programming Language :: Python :: 3"], "untyped", "lightgrey"]];
  for (const [values, message, color] of cases) {
    classifiers = values;
    assert.deepEqual(await fetchPypiTypes("example"), { label: "types", message, color });
  }
  assert.equal(fetch.mock.calls[0].arguments[0], "https://pypi.org/pypi/example/json");
});

test("pypi-types reports an unknown PyPI package", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchPypiTypes("missing"), /package not found/);
});
