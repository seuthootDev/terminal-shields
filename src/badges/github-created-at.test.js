import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubCreatedAt } from "./github-created-at.js";

const NOW = new Date("2026-11-30T00:00:00Z");

test("github created-at shows the repo age", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ created_at: "2023-11-01T00:00:00Z" }));
  assert.deepEqual(await fetchGithubCreatedAt("expressjs", "express", NOW), {
    label: "created at",
    message: "3 years ago",
    color: "blue"
  });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/expressjs/express");
});

test("github created-at reports missing repos", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubCreatedAt("u", "missing", NOW), /repo not found/);
});
