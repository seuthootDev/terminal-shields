import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubCommitsSince } from "./github-commits-since.js";

test("github commits since a version", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ ahead_by: 34 }));
  assert.deepEqual(await fetchGithubCommitsSince("u", "r", "v1.2.0"), {
    label: "commits since v1.2.0",
    message: "34",
    color: "blue"
  });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/u/r/compare/v1.2.0...HEAD");
});

test("github commits since latest resolves the latest release, on a branch", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ ahead_by: 1500 }));
  fetch.mock.mockImplementationOnce(async () => Response.json({ tag_name: "v2.0.0" }), 0);
  assert.deepEqual(await fetchGithubCommitsSince("u", "r", "latest", "dev"), {
    label: "commits since v2.0.0",
    message: "1.5k",
    color: "blue"
  });
  assert.equal(fetch.mock.calls[1].arguments[0], "https://api.github.com/repos/u/r/compare/v2.0.0...dev");
});

test("github commits since reports unknown repos or versions", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubCommitsSince("u", "r", "v0.0.0"), /repo or version not found/);
});
