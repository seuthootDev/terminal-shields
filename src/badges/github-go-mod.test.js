import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubGoModVersion, parseGoModVersion } from "./github-go-mod.js";

test("go.mod parsing finds the go directive", () => {
  assert.equal(parseGoModVersion("module example.com/x\n\ngo 1.22\n\nrequire (\n)\n"), "1.22");
  assert.equal(parseGoModVersion("module x\ngo 1.21.5 // pinned\ntoolchain go1.22.0\n"), "1.21.5");
  assert.equal(parseGoModVersion("module x\n"), undefined);
});

test("github go-mod go version", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response("module github.com/u/r\n\ngo 1.22\n"));
  assert.deepEqual(await fetchGithubGoModVersion("u", "r"), { label: "go", message: "v1.22", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://raw.githubusercontent.com/u/r/HEAD/go.mod");
});

test("github go-mod reports missing files and missing directive", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response("module x\n"));
  fetch.mock.mockImplementationOnce(async () => new Response("404: Not Found", { status: 404 }), 0);
  await assert.rejects(fetchGithubGoModVersion("u", "missing"), /go\.mod not found/);
  await assert.rejects(fetchGithubGoModVersion("u", "r"), /no go version/);
});
