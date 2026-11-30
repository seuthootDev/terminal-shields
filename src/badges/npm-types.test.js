import assert from "node:assert/strict";
import { test } from "node:test";

import { definitelyTypedName, fetchNpmTypes } from "./npm-types.js";

test("definitelyTypedName maps scoped packages", () => {
  assert.equal(definitelyTypedName("express"), "@types/express");
  assert.equal(definitelyTypedName("@babel/core"), "@types/babel__core");
});

test("npm types: included, @types/… or missing", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async (url) => {
    if (url.endsWith("/vite/latest")) return Response.json({ types: "./index.d.ts" });
    if (url.endsWith("/esm/latest")) return Response.json({ exports: { ".": { import: { types: "./i.d.mts" } }, "./x": { types: "./x.d.ts" } } });
    if (url.endsWith("/@types%2fbabel__core")) return new Response(null, { status: 200 });
    if (url.endsWith("/latest")) return Response.json({ name: "x" });
    return new Response(null, { status: 404 });
  });
  assert.deepEqual(await fetchNpmTypes("vite"), { label: "types", message: "included", color: "blue" });
  assert.deepEqual(await fetchNpmTypes("esm"), { label: "types", message: "included", color: "blue" });
  assert.deepEqual(await fetchNpmTypes("@babel/core"), { label: "types", message: "@types/babel__core", color: "blue" });
  assert.equal(fetch.mock.calls[2].arguments[0], "https://registry.npmjs.org/@babel%2fcore/latest");
  assert.deepEqual(await fetchNpmTypes("untyped"), { label: "types", message: "missing", color: "lightgrey" });
});

test("npm types reports missing packages", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchNpmTypes("missing"), /package not found/);
});
