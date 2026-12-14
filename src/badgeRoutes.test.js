import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";

import { badgeFiles, loadBadgeRoutes } from "./badgeRoutes.js";

process.env.VERCEL = "1";
const { default: app } = await import("./server.js");

test("every file in src/badges/ exports valid, unique routes", async () => {
  assert.ok(badgeFiles().length > 0);
  const routes = await loadBadgeRoutes();
  const seen = new Map();
  for (const { path, file } of routes) {
    assert.match(path, /^\//, `${file}: ${path} must start with /`);
    assert.ok(!seen.has(path), `${path} is defined in both ${seen.get(path)} and ${file}`);
    seen.set(path, file);
  }
});

test("badge routes are served, and route patterns still apply", async (t) => {
  const realFetch = globalThis.fetch;
  t.mock.method(globalThis, "fetch", async (url, ...args) =>
    String(url).startsWith("http://127.0.0.1") ? realFetch(url, ...args) : Response.json({ latest: { version: "1.6.0" } })
  );
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;

  assert.match(await (await fetch(`${base}/pub/v/http`)).text(), /v1\.6\.0/);
  // :number(\d+) only matches digits, so this falls through to the unknown-badge error.
  assert.match(await (await fetch(`${base}/github/issues/detail/state/u/r/abc`)).text(), /unknown badge/i);
  assert.doesNotMatch(await (await fetch(`${base}/github/issues/detail/state/u/r/123`)).text(), /unknown badge/i);
});

test("crates.io version routes render pre-1.0 orange unless the request overrides color", async (t) => {
  const realFetch = globalThis.fetch;
  t.mock.method(globalThis, "fetch", async (url, ...args) =>
    String(url).startsWith("http://127.0.0.1") ? realFetch(url, ...args) :
      Response.json({ crate: { max_stable_version: "0.8.5" } })
  );
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}/crates/v/rand`;
  const defaultSvg = await (await fetch(base)).text();
  assert.match(defaultSvg, /v0\.8\.5/);
  assert.match(defaultSvg, /fill="#ff8844"/i);
  const overrideSvg = await (await fetch(`${base}?color=red`)).text();
  assert.match(overrideSvg, /fill="#ff5555"/i);
});
