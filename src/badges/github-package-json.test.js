import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubPackageJsonVersion } from "./github-package-json.js";

test("github package.json version reads the default branch, or ?branch=", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(JSON.stringify({ version: "1.4.0" })));
  assert.deepEqual(await fetchGithubPackageJsonVersion("u", "r"), { label: "version", message: "v1.4.0", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://raw.githubusercontent.com/u/r/HEAD/package.json");
  await fetchGithubPackageJsonVersion("u", "r", "next");
  assert.equal(fetch.mock.calls[1].arguments[0], "https://raw.githubusercontent.com/u/r/next/package.json");
});

test("github package.json version reports missing files and bad content", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response("{}"));
  fetch.mock.mockImplementationOnce(async () => new Response("404: Not Found", { status: 404 }), 0);
  fetch.mock.mockImplementationOnce(async () => new Response("<html>"), 1);
  await assert.rejects(fetchGithubPackageJsonVersion("u", "missing"), /package\.json not found/);
  await assert.rejects(fetchGithubPackageJsonVersion("u", "r"), /invalid package\.json/);
  await assert.rejects(fetchGithubPackageJsonVersion("u", "r"), /no version/);
});
