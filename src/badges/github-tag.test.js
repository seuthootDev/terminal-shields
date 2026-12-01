import assert from "node:assert/strict";
import { test } from "node:test";

import { compareSemver, fetchGithubTag, matchesFilter, pickTag } from "./github-tag.js";

const tags = (...names) => Response.json(names.map((name) => ({ name })));

test("github tag shows the newest tag", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => tags("v5.3.0"));
  assert.deepEqual(await fetchGithubTag("expressjs", "express"), { label: "tag", message: "v5.3.0", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/expressjs/express/tags?per_page=1");
});

test("github tag sort=semver and filter pick from the full list", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => tags("v3.0.0-rc.1", "v2.10.0", "v2.9.1", "latest", "v1.0.0"));
  assert.equal((await fetchGithubTag("u", "r", { sort: "semver" })).message, "v2.10.0");
  assert.deepEqual(await fetchGithubTag("u", "r", { sort: "semver", includePrereleases: true }), {
    label: "tag",
    message: "v3.0.0-rc.1",
    color: "orange"
  });
  assert.equal((await fetchGithubTag("u", "r", { sort: "semver", filter: "v1.*" })).message, "v1.0.0");
  assert.equal((await fetchGithubTag("u", "r", { filter: "!v*" })).message, "latest");
  assert.match(fetch.mock.calls[0].arguments[0], /per_page=100$/);
});

test("github tag helpers", () => {
  assert.ok(compareSemver("v1.10.0", "v1.9.0") > 0);
  assert.ok(compareSemver("1.0.0", "1.0.0-beta") > 0);
  assert.ok(compareSemver("1.0.0-beta.2", "1.0.0-beta.10") < 0);
  assert.ok(matchesFilter("v2.3.1", "v2.*"));
  assert.ok(!matchesFilter("v2.3.1", "!v2.*"));
  assert.equal(pickTag([], {}), undefined);
});

test("github tag reports missing repos, empty tag lists and bad sort", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => tags());
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubTag("u", "missing"), /repo not found/);
  await assert.rejects(fetchGithubTag("u", "r"), /no tags found/);
  await assert.rejects(fetchGithubTag("u", "r", { sort: "size" }), /sort must be/);
});
