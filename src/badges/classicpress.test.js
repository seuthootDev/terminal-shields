import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchClassicPressVersion } from "./classicpress.js";

test("reads the minimum ClassicPress version from plugin metadata", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json([{ meta: { requires_cp: "1.7" } }]));
  assert.deepEqual(await fetchClassicPressVersion("plugin", "switch-to-classicpress"),
    { label: "classicpress", message: "v1.7", color: "blue" });
  const url = new URL(fetch.mock.calls[0].arguments[0]);
  assert.equal(url.pathname, "/wp-json/wp/v2/plugins/");
  assert.equal(url.searchParams.get("byslug"), "switch-to-classicpress");
  assert.equal(url.searchParams.get("_fields"), "meta");
});

test("reads themes from the theme directory", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json([{ meta: { requires_cp: "2.0" } }]));
  assert.equal((await fetchClassicPressVersion("theme", "demo")).message, "v2.0");
  assert.equal(new URL(fetch.mock.calls[0].arguments[0]).pathname, "/wp-json/wp/v2/themes/");
});

test("diagnoses missing items and unset metadata", async (t) => {
  t.mock.method(globalThis, "fetch", async (request) =>
    Response.json(new URL(request).searchParams.get("byslug") === "missing"
      ? [] : [{ meta: { requires_cp: "" } }]));
  await assert.rejects(fetchClassicPressVersion("plugin", "missing"), /plugin not found/);
  await assert.rejects(fetchClassicPressVersion("theme", "unset"), /not set/);
});
