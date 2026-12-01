import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubCodeSize, fetchGithubLanguageCount } from "./github-languages.js";

test("github language count and code size read /languages", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ JavaScript: 1_000_000, CSS: 300_000, HTML: 63_000, Shell: 200 })
  );
  assert.deepEqual(await fetchGithubLanguageCount("u", "r"), { label: "languages", message: "4", color: "blue" });
  assert.deepEqual(await fetchGithubCodeSize("u", "r"), { label: "code size", message: "1.3 MB", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/u/r/languages");
});

test("github languages: empty repo and missing repo", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({}));
  assert.equal((await fetchGithubLanguageCount("u", "r")).message, "0");
  assert.equal((await fetchGithubCodeSize("u", "r")).message, "0 KB");
  fetch.mock.mockImplementation(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubLanguageCount("u", "missing"), /repo not found/);
  await assert.rejects(fetchGithubCodeSize("u", "missing"), /repo not found/);
});
