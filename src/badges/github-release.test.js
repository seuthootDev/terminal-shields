import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubRelease } from "../github.js";

test("github release skips pre-releases by default", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ tag_name: "v1.9.0" }));
  assert.deepEqual(await fetchGithubRelease("u", "r"), { label: "release", message: "v1.9.0", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/u/r/releases/latest");
});

test("github release ?include_prereleases takes the newest non-draft release", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json([
      { tag_name: "v2.1.0", draft: true },
      { tag_name: "v2.0.0-beta.1", prerelease: true },
      { tag_name: "v1.9.0" }
    ])
  );
  assert.deepEqual(await fetchGithubRelease("u", "r", { includePrereleases: true }), {
    label: "release",
    message: "v2.0.0-beta.1",
    color: "orange"
  });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/u/r/releases?per_page=10");
});

test("github release ?include_prereleases falls back to tags, and reports missing repos", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  fetch.mock.mockImplementationOnce(async () => Response.json([]), 0);
  fetch.mock.mockImplementationOnce(async () => Response.json([{ name: "v0.1" }]), 1);
  assert.equal((await fetchGithubRelease("u", "r", { includePrereleases: true })).message, "v0.1");
  await assert.rejects(fetchGithubRelease("u", "missing", { includePrereleases: true }), /repo not found/);
});
