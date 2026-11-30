import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubClosedCount } from "./github-issues-closed.js";

test("github closed issues and pull requests count via search", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ total_count: 1234 }));
  assert.deepEqual(await fetchGithubClosedCount("u", "r", "issue"), { label: "issues", message: "1.2k closed", color: "yellow" });
  assert.deepEqual(await fetchGithubClosedCount("u", "r", "pr"), { label: "pull requests", message: "1.2k closed", color: "yellow" });
  const url = new URL(fetch.mock.calls[1].arguments[0]);
  assert.equal(url.searchParams.get("q"), "repo:u/r is:pr is:closed");
});

test("github closed issues: zero and missing repo", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ total_count: 0 }));
  assert.equal((await fetchGithubClosedCount("u", "r", "issue")).color, "brightgreen");
  fetch.mock.mockImplementation(async () => new Response(null, { status: 422 }));
  await assert.rejects(fetchGithubClosedCount("u", "missing", "issue"), /repo not found/);
});
