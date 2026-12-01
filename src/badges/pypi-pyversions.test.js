import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchPypiPythonVersions, pythonVersions } from "./pypi-pyversions.js";

test("pythonVersions sorts X.Y classifiers numerically", () => {
  assert.deepEqual(
    pythonVersions([
      "Programming Language :: Python :: 3",
      "Programming Language :: Python :: 3.10",
      "Programming Language :: Python :: 3.9",
      "Programming Language :: Python :: 3 :: Only",
      "Programming Language :: Python :: Implementation :: CPython"
    ]),
    ["3.9", "3.10"]
  );
  assert.deepEqual(pythonVersions(["Programming Language :: Python :: 3"]), ["3"]);
});

test("pypi pyversions joins classifier versions", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ info: { classifiers: ["Programming Language :: Python :: 3.12", "Programming Language :: Python :: 3.9"] } })
  );
  assert.deepEqual(await fetchPypiPythonVersions("requests"), { label: "python", message: "3.9 | 3.12", color: "blue" });
});

test("pypi pyversions falls back to requires_python, and reports missing packages", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ info: { classifiers: [], requires_python: ">=3.8" } }));
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchPypiPythonVersions("missing"), /package not found/);
  assert.deepEqual(await fetchPypiPythonVersions("pkg"), { label: "python", message: ">=3.8", color: "blue" });
});
