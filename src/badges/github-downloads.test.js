import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubDownloads, fetchGithubReleaseDownloads, sumAssetDownloads } from "./github-downloads.js";

test("github downloads sums every asset of every release", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json([{ assets: [{ download_count: 1_000_000 }, { download_count: 200_000 }] }, { assets: [] }])
  );
  assert.deepEqual(await fetchGithubDownloads("cli", "cli"), { label: "downloads", message: "1.2M", color: "brightgreen" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/cli/cli/releases?per_page=100");
});

test("github downloads shows 0 for a repo without releases", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json([]));
  assert.deepEqual(await fetchGithubDownloads("u", "r"), { label: "downloads", message: "0", color: "red" });
  assert.equal(sumAssetDownloads([{}]), 0);
});

test("github downloads for the latest release or a tag", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ assets: [{ download_count: 3400 }] }));
  assert.deepEqual(await fetchGithubReleaseDownloads("u", "r", "latest"), {
    label: "downloads@latest",
    message: "3.4k",
    color: "brightgreen"
  });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/u/r/releases/latest");
  assert.equal((await fetchGithubReleaseDownloads("u", "r", "v1.0")).label, "downloads@v1.0");
  assert.equal(fetch.mock.calls[1].arguments[0], "https://api.github.com/repos/u/r/releases/tags/v1.0");
});

test("github downloads reports missing repos and releases", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubDownloads("u", "missing"), /repo not found/);
  await assert.rejects(fetchGithubReleaseDownloads("u", "r", "latest"), /release not found/);
});
