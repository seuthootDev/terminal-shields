import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchNugetVersion, pickLatestStableVersion } from "./nuget-version.js";

test("nuget version returns the latest stable version", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ versions: ["1.0.0", "1.1.0-alpha", "1.1.0"] }));
  assert.deepEqual(await fetchNugetVersion("Newtonsoft.Json"), { label: "nuget", message: "v1.1.0", color: "blue" });
  const [url, init] = fetch.mock.calls[0].arguments;
  assert.equal(url, "https://api.nuget.org/v3-flatcontainer/newtonsoft.json/index.json");
  assert.match(init.headers["User-Agent"], /terminal-shields/);
});

test("pickLatestStableVersion skips prereleases", () => {
  assert.equal(pickLatestStableVersion(["1.0.0", "1.1.0-alpha", "1.1.0"]), "1.1.0");
  assert.equal(pickLatestStableVersion(["2.0.0-rc.1", "1.9.0"]), "1.9.0");
  assert.equal(pickLatestStableVersion(["3.0.0-beta"]), null);
  assert.equal(pickLatestStableVersion([]), null);
  assert.equal(pickLatestStableVersion(undefined), null);
});

test("nuget version reports a missing package", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchNugetVersion("missing"), /package not found/);
});
