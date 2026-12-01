import assert from "node:assert/strict";
import { test } from "node:test";

import routes, { fetchGithubIssueDetail } from "./github-issue-detail.js";

const NOW = new Date("2026-11-30T00:00:00Z");
const ISSUE = {
  title: "Add dark mode",
  user: { login: "octocat" },
  labels: [
    { name: "bug", color: "e11d21" },
    { name: "help wanted", color: "008672" }
  ],
  comments: 8,
  created_at: "2026-11-16T00:00:00Z",
  updated_at: "2026-11-27T12:00:00Z",
  milestone: { title: "v2.0" }
};

test("issue detail renders each property", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(ISSUE));
  const get = (property) => fetchGithubIssueDetail("u", "r", "issues", property, "42", NOW);
  assert.deepEqual(await get("title"), { label: "issue 42", message: "Add dark mode", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/u/r/issues/42");
  assert.deepEqual(await get("author"), { label: "author", message: "octocat", color: "blue" });
  assert.deepEqual(await get("label"), { label: "label", message: "bug | help wanted", color: "e11d21" });
  assert.deepEqual(await get("comments"), { label: "comments", message: "8", color: "blue" });
  assert.deepEqual(await get("age"), { label: "created", message: "2 weeks ago", color: "blue" });
  assert.equal((await get("last-update")).label, "updated");
  assert.deepEqual(await get("milestone"), { label: "milestone", message: "v2.0", color: "blue" });

  fetch.mock.mockImplementation(async () => Response.json({ ...ISSUE, labels: [], milestone: null, pull_request: {} }));
  assert.equal((await fetchGithubIssueDetail("u", "r", "pulls", "title", "7", NOW)).label, "pull request 7");
  assert.equal((await get("label")).message, "no labels");
  assert.equal((await get("milestone")).message, "no milestone");
});

test("issue detail reports missing issues and invalid input", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(ISSUE));
  // #42 is an issue, so asking for it as a pull request is not found.
  await assert.rejects(fetchGithubIssueDetail("u", "r", "pulls", "title", "42"), /not found/);
  await assert.rejects(fetchGithubIssueDetail("u", "r", "issues", "title", "abc"), /invalid number/);
  fetch.mock.mockImplementation(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubIssueDetail("u", "r", "issues", "title", "999999"), /not found/);
});

test("issue detail routes keep the kind and number constraints", () => {
  assert.equal(routes.length, 7);
  for (const { path } of routes) {
    assert.match(path, /^\/github\/:kind\(issues\|pulls\)\/detail\/[a-z-]+\/:user\/:repo\/:number\(\\d\+\)$/);
  }
});
