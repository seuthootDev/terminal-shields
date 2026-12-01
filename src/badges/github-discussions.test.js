import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubDiscussions } from "./github-discussions.js";

const withToken = (t, token = "test-token") => {
  const previous = process.env.GITHUB_TOKEN;
  if (token === null) delete process.env.GITHUB_TOKEN;
  else process.env.GITHUB_TOKEN = token;
  t.after(() => (previous === undefined ? delete process.env.GITHUB_TOKEN : (process.env.GITHUB_TOKEN = previous)));
};

test("discussions count reads repository.discussions.totalCount", async (t) => {
  withToken(t);
  t.mock.method(globalThis, "fetch", async () => Response.json({ data: { repository: { discussions: { totalCount: 42 } } } }));
  assert.deepEqual(await fetchGithubDiscussions("vercel", "next.js"), { label: "discussions", message: "42 total", color: "blue" });
});

test("discussions reports a missing repo", async (t) => {
  withToken(t);
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ data: { repository: null }, errors: [{ type: "NOT_FOUND", message: "Could not resolve" }] })
  );
  await assert.rejects(fetchGithubDiscussions("u", "missing"), /repo not found/);
});
