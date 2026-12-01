import assert from "node:assert/strict";
import { test } from "node:test";
import routes, { fetchReactNativePlatforms } from "./react-native-directory.js";

test("lists supported platforms and preserves the scoped package name", async (t) => {
  const pkg = "@example/mobile-storage";
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({
    [pkg]: { ios: true, android: true, web: false, harmony: "@harmony/storage", vegaos: "", configure: true },
  }));
  const [scoped] = routes;
  assert.deepEqual(await scoped.load({ params: { scope: "example", pkg: "mobile-storage" } }),
    { label: "platforms", message: "Android | iOS | HarmonyOS", color: "blue" });
  const url = new URL(fetch.mock.calls[0].arguments[0]);
  assert.equal(url.origin, "https://reactnative.directory");
  assert.equal(url.pathname, "/api/library");
  assert.equal(url.searchParams.get("name"), pkg);
});

test("rejects an unknown package or missing platform data", async (t) => {
  t.mock.method(globalThis, "fetch", async (request) =>
    Response.json(new URL(request).searchParams.get("name") === "missing" ? {} : { unsupported: {} }));
  await assert.rejects(fetchReactNativePlatforms("missing"), /package not found/);
  await assert.rejects(fetchReactNativePlatforms("unsupported"), /no platforms found/);
});
