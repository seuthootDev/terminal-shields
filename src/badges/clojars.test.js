import assert from "node:assert/strict";
import { test } from "node:test";
import routes, { fetchClojarsVersion } from "./clojars.js";

test("reads the latest release for group/artifact and bare artifact names", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ latest_release: "0.20.4", latest_version: "0.21.0-SNAPSHOT" }));
  const [grouped, bare] = routes;
  assert.deepEqual(await grouped.load({ params: { group: "metosin", artifact: "malli" } }),
    { label: "clojars", message: "v0.20.4", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://clojars.org/api/artifacts/metosin/malli");
  await bare.load({ params: { clojar: "hiccup" } });
  assert.equal(fetch.mock.calls[1].arguments[0], "https://clojars.org/api/artifacts/hiccup");
});

test("falls back to latest_version and colours pre-releases orange", async (t) => {
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ latest_release: null, latest_version: "1.0.0-SNAPSHOT" }));
  assert.deepEqual(await fetchClojarsVersion("demo"),
    { label: "clojars", message: "v1.0.0-SNAPSHOT", color: "orange" });
});

test("reports a missing artifact or missing version", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchClojarsVersion("missing/artifact"), /artifact not found/);
  fetch.mock.mockImplementation(async () => Response.json({ latest_release: null, latest_version: null }));
  await assert.rejects(fetchClojarsVersion("empty"), /no version found/);
});
