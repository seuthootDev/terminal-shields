import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubReleaseDate } from "./github-release-date.js";

const NOW = new Date("2026-11-30T00:00:00Z");

test("github release date shows how long ago the latest release was published", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ published_at: "2026-08-30T00:00:00Z" }));
  assert.deepEqual(await fetchGithubReleaseDate("expressjs", "express", NOW), {
    label: "release date",
    message: "3 months ago",
    color: "blue"
  });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/expressjs/express/releases/latest");
});

test("github release date: no releases vs missing repo", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }), 0);
  fetch.mock.mockImplementationOnce(async () => Response.json({ name: "r" }), 1);
  assert.deepEqual(await fetchGithubReleaseDate("u", "r", NOW), {
    label: "release date",
    message: "no releases",
    color: "lightgrey"
  });
  await assert.rejects(fetchGithubReleaseDate("u", "missing", NOW), /repo not found/);
});
