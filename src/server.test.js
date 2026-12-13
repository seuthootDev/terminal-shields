import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";

// Import the serverless app without binding the development port.
process.env.VERCEL = "1";
const { default: app } = await import("./server.js");

test("unknown routes render an error badge and known routes still work", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;

  for (const path of ["/pypi/dy/requests", "/npm/dd/express", "/github/stars", "/unknown"]) {
    await t.test(path, async () => {
      const response = await fetch(base + path);
      assert.match(response.headers.get("content-type"), /^image\/svg\+xml/);
      assert.equal(response.headers.get("cache-control"), "no-store");
      const body = await response.text();
      assert.match(body, /<svg/);
      assert.match(body, /UNKNOWN BADGE/);
    });
  }

  const home = await fetch(base + "/");
  assert.equal(home.status, 200);
  assert.match(home.headers.get("content-type"), /^text\/html/);
  const badge = await fetch(base + "/?label=test&message=ok");
  assert.equal(badge.status, 200);
  assert.match(badge.headers.get("content-type"), /^image\/svg\+xml/);
});

test("?logoColor= paints the logo without changing the text colour", async (t) => {
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;

  await t.test("named colour overrides the logo fill", async () => {
    const response = await fetch(base + "/?label=test&message=ok&logo=github&logoColor=red&theme=amber");
    assert.equal(response.status, 200);
    const body = await response.text();
    assert.equal(fills(body).logo, "#ff5555");
    assert.notEqual(fills(body).text, "#ff5555");
  });

  await t.test("hex value overrides the logo fill", async () => {
    const response = await fetch(base + "/?label=test&message=ok&logo=github&logoColor=00ff00");
    assert.equal(response.status, 200);
    const body = await response.text();
    assert.equal(fills(body).logo, "#00ff00");
  });

  await t.test("unknown colour falls back to the text colour", async () => {
    const response = await fetch(base + "/?label=test&message=ok&logo=github&logoColor=banana&theme=amber");
    assert.equal(response.status, 200);
    const body = await response.text();
    assert.doesNotMatch(body, /#ff5555/);
    assert.equal(fills(body).logo, fills(body).text);
  });

  await t.test("missing logoColor keeps the text colour", async () => {
    const response = await fetch(base + "/?label=test&message=ok&logo=github&theme=amber");
    assert.equal(response.status, 200);
    const body = await response.text();
    assert.equal(fills(body).logo, fills(body).text);
  });
});

test("endpoint logoColor paints the logo unless the query overrides it", async (t) => {
  const realFetch = globalThis.fetch;
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ schemaVersion: 1, message: "passing", namedLogo: "github", logoColor: "red" })
  );
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  const url = `http://127.0.0.1:${server.address().port}/endpoint?url=https://example.org/badge.json&theme=amber`;

  const badge = await realFetch(url);
  assert.equal(fills(await badge.text()).logo, "#ff5555");
  const override = await realFetch(url + "&logoColor=00ff00");
  assert.equal(fills(await override.text()).logo, "#00ff00");
  const unknown = await realFetch(url + "&logoColor=banana");
  const { logo, text } = fills(await unknown.text());
  assert.equal(logo, text);
  const blank = await realFetch(url + "&logoColor=%20");
  assert.equal(fills(await blank.text()).logo, "#ff5555");
});

test("endpoint without logoColor keeps the logo in the text colour", async (t) => {
  const realFetch = globalThis.fetch;
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ schemaVersion: 1, message: "passing", namedLogo: "github" })
  );
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  const url = `http://127.0.0.1:${server.address().port}/endpoint?url=https://example.org/badge.json&theme=amber`;

  const { logo, text } = fills(await (await realFetch(url)).text());
  assert.ok(logo, "logo is rendered");
  assert.equal(logo, text);
});

test("?label= overrides the label on a live service badge", async (t) => {
  const realFetch = globalThis.fetch;
  t.mock.method(globalThis, "fetch", async (url, ...args) => {
    if (String(url).startsWith("http://127.0.0.1")) {
      return realFetch(url, ...args);
    }
    return Response.json({ version: "7.1.3", downloads: 12000000 });
  });

  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;

  const res = await fetch(`${base}/gem/v/rails?label=likes`);
  assert.equal(res.status, 200);
  const body = await res.text();
  assert.match(body, /\$ likes: v7\.1\.3/);
  assert.doesNotMatch(body, /gem:/);
  const fallback = await fetch(`${base}/gem/v/rails`);
  assert.equal(fallback.status, 200);
  const fallbackBody = await fallback.text();
  assert.match(fallbackBody, /\$ gem: v7\.1\.3/);
});

test("?cacheSeconds= raises the cache time on a live service badge", async (t) => {
  const realFetch = globalThis.fetch;
  t.mock.method(globalThis, "fetch", async (url, ...args) => {
    if (String(url).startsWith("http://127.0.0.1")) {
      return realFetch(url, ...args);
    }
    return Response.json({ version: "7.1.3", downloads: 12000000 });
  });

       const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;

       for (const [query, maxAge] of [
         ["?cacheSeconds=3600", "public, max-age=3600"],
         ["?cacheSeconds=60", "public, max-age=1800"],
         ["?cacheSeconds=999999", "public, max-age=86400"],
         ["?cacheSeconds=soon", "public, max-age=1800"],
         ["", "public, max-age=1800"],
        ]) {
         const res = await fetch(`${base}/gem/v/rails${query}`);
         assert.equal(res.status, 200);
         assert.equal(res.headers.get("cache-control"), maxAge);
         await res.text();
       }
});

function fills(body) {
  const logo = body.match(/<path[^>]*fill="([^"]+)"/)?.[1];
  const text = body.match(/<text[^>]*fill="([^"]+)"/)?.[1];
  assert.ok(logo, "expected a logo <path fill> in the badge");
  assert.ok(text, "expected a <text fill> in the badge");
  return { logo, text };
}
