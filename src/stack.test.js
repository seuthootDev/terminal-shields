import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";

import { renderStack } from "./render.js";
import { MAX_STACK_LINES, parseStackLine, parseStackQuery, pickStackTitle } from "./stack.js";

process.env.VERCEL = "1";
const { default: app } = await import("./server.js");

test("parseStackLine splits a badge path from its own encoded query", () => {
  assert.deepEqual(parseStackLine("/npm/v/react"), { path: "/npm/v/react", query: {} });
  // what Express hands over after decoding b=%2Fnpm%2Fv%2Freact%3Flogo%3Dreact%26label%3Dreact
  assert.deepEqual(parseStackLine("/npm/v/react?logo=react&label=react"), {
    path: "/npm/v/react",
    query: { logo: "react", label: "react" }
  });
  assert.deepEqual(parseStackLine("/badge/coverage-80%25-green?label=a%26b"), {
    path: "/badge/coverage-80%25-green",
    query: { label: "a&b" }
  });
});

test("parseStackLine rejects anything that is not an internal badge path", () => {
  for (const bad of [
    "https://example.com/x.svg",
    "//example.com/x",
    "npm/v/react",
    "/",
    "/stack?b=/npm/v/react",
    "/endpoint?url=https://example.com",
    "/website?url=https://example.com",
    "/badge/dynamic/json?url=https://example.com&query=$.a",
    "/npm/v/re\nact",
    "/npm\\v\\react",
    "",
    `/badge/${"a".repeat(600)}-blue`
  ]) {
    assert.throws(() => parseStackLine(bad), Error, bad);
  }
  assert.throws(() => parseStackLine(["/npm/v/react"]), /invalid line/);
});

test("parseStackQuery enforces the line limit and keeps bad lines in their slot", () => {
  assert.throws(() => parseStackQuery({}), /b required/);
  assert.throws(() => parseStackQuery({ b: Array(MAX_STACK_LINES + 1).fill("/badge/a-b") }), /at most 8 lines/);
  assert.equal(parseStackQuery({ b: Array(MAX_STACK_LINES).fill("/badge/a-b") }).length, MAX_STACK_LINES);

  const lines = parseStackQuery({ b: ["/badge/a-b", "https://evil.test", "/npm/v/react"] });
  assert.equal(lines.length, 3);
  assert.equal(lines[0].error, null);
  assert.match(lines[1].error, /badge path/);
  assert.equal(lines[2].path, "/npm/v/react");
  assert.equal(parseStackQuery({ b: "/badge/a-b" }).length, 1);
});

test("pickStackTitle defaults to bash, allows empty and caps the length", () => {
  assert.equal(pickStackTitle({}), "bash");
  assert.equal(pickStackTitle({ title: "" }), "");
  assert.equal(pickStackTitle({ title: "x".repeat(100) }).length, 60);
  assert.equal(pickStackTitle({ title: ["a", "b"] }), "bash");
});

const texts = (svg) => [...svg.matchAll(/<text [^>]*font-weight="bold"[^>]*>([\s\S]*?)<\/text>/g)].map((m) => m[1]);

test("renderStack draws one line per badge with the cursor on the last line only", () => {
  const svg = renderStack({
    lines: [
      { label: "build", message: "passing", fg: "#55ee22" },
      { label: "npm", message: "v19.0.0" },
      { label: "stars", message: "3" }
    ],
    theme: "amber",
    title: "demo"
  });
  const lines = texts(svg);
  assert.deepEqual(lines, ["$ build: passing", "$ npm: v19.0.0", "$ stars: 3 █"]);
  assert.equal((svg.match(/█/g) ?? []).length, 1);
  assert.match(svg, />demo<\/text>/);
  assert.match(svg, /<circle /);
});

test("renderStack follows the theme line style and blinks only the last cursor", () => {
  const green = texts(renderStack({ lines: [{ label: "build", message: "passing" }, { label: "ci", message: "ok" }], theme: "green" }));
  assert.deepEqual(green, ["&gt;_ build [PASSING]", "&gt;_ ci [OK] █"]);
  const cyan = renderStack({ lines: [{ label: "cov", message: "75%" }, { label: "x", message: "y" }], theme: "cyan", blink: true });
  assert.deepEqual(texts(cyan)[0], "cov [██████░░] 75%");
  assert.equal((cyan.match(/<animate /g) ?? []).length, 1);
});

test("renderStack escapes labels, messages and the title", () => {
  const svg = renderStack({ lines: [{ label: "<b>", message: `"&'` }], title: "</svg><script>" });
  assert.doesNotMatch(svg, /<b>|<script>/);
  assert.match(svg, /\$ &lt;b&gt;: &quot;&amp;&#39;/);
  assert.match(svg, /&lt;\/svg&gt;&lt;script&gt;/);
});

test("renderStack grows with the longest line and uses window chrome per bg preset", () => {
  const short = renderStack({ lines: [{ label: "a", message: "b" }] });
  const long = renderStack({ lines: [{ label: "a", message: "b" }, { label: "a", message: "x".repeat(80) }] });
  const width = (svg) => Number(svg.match(/<svg[^>]* width="(\d+)"/)[1]);
  const height = (svg) => Number(svg.match(/<svg[^>]* height="(\d+)"/)[1]);
  assert.ok(width(long) > width(short));
  assert.ok(height(long) > height(short));
  const ps = renderStack({ lines: [{ label: "a", message: "b" }], bg: "powershell" });
  assert.match(ps, /fill="#012456"/);
  assert.doesNotMatch(ps, /<circle /);
});

test("GET /stack resolves lines through the badge routes and isolates failures", async (t) => {
  const realFetch = globalThis.fetch;
  const outbound = [];
  t.mock.method(globalThis, "fetch", async (url, ...args) => {
    if (String(url).startsWith("http://127.0.0.1")) return realFetch(url, ...args);
    outbound.push(String(url));
    if (String(url).includes("rubygems.org")) return Response.json({ version: "7.1.3", downloads: 12000000 });
    return new Response(null, { status: 404 });
  });
  const server = app.listen(0, "127.0.0.1");
  t.after(() => new Promise((resolve) => server.close(resolve)));
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;
  const stack = (...lines) => `${base}/stack?${lines.map((l) => `b=${encodeURIComponent(l)}`).join("&")}`;

  await t.test("mixed static, live and failing lines", async () => {
    const res = await fetch(
      stack("/badge/build-passing-brightgreen", "/gem/v/rails?label=rails&cacheSeconds=7200", "/nope/x", "/endpoint?url=http://169.254.169.254/") + "&title=ci"
    );
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type"), /^image\/svg\+xml/);
    assert.equal(res.headers.get("cache-control"), "no-store");
    const lines = texts(await res.text());
    assert.deepEqual(lines, [
      "$ build: passing",
      "$ rails: v7.1.3",
      "$ error: unknown badge",
      "$ error: /endpoint cannot be stacked █"
    ]);
    assert.ok(!outbound.some((url) => url.includes("169.254")), "a stack must never fetch a caller-supplied URL");
  });

  await t.test("cache time is the minimum of the lines", async () => {
    const res = await fetch(stack("/badge/a-b-blue", "/gem/v/rails?cacheSeconds=7200"));
    assert.equal(res.headers.get("cache-control"), "public, max-age=3600");
    await res.text();
    const live = await fetch(stack("/badge/a-b-blue", "/gem/v/rails"));
    assert.equal(live.headers.get("cache-control"), "public, max-age=1800");
    await live.text();
  });

  await t.test("too many lines or none render a single error badge", async () => {
    const tooMany = await (await fetch(stack(...Array(9).fill("/badge/a-b")))).text();
    assert.match(tooMany, /AT MOST 8 LINES/);
    assert.match(await (await fetch(`${base}/stack`)).text(), /B REQUIRED/);
  });
});
