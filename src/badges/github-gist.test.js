import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGistLastCommit, fetchGistStars } from "./github-gist.js";

test("gist last commit formats updated_at", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ updated_at: new Date().toISOString() }));
  assert.deepEqual(await fetchGistLastCommit("abc123"), { label: "last commit", message: "today", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/gists/abc123");
});

test("gist badges report missing gists", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGistLastCommit("nope"), /gist not found/);
});

test("gist stars looks up the owner, then the GraphQL stargazer count", async (t) => {
  const previous = process.env.GITHUB_TOKEN;
  process.env.GITHUB_TOKEN = "test-token";
  t.after(() => (previous === undefined ? delete process.env.GITHUB_TOKEN : (process.env.GITHUB_TOKEN = previous)));
  const fetch = t.mock.method(globalThis, "fetch", async (url) =>
    String(url).endsWith("/graphql")
      ? Response.json({ data: { user: { gist: { stargazerCount: 18 } } } })
      : Response.json({ owner: { login: "sindresorhus" } })
  );
  assert.deepEqual(await fetchGistStars("2b74"), { label: "stars", message: "18", color: "blue" });
  assert.deepEqual(JSON.parse(fetch.mock.calls[1].arguments[1].body).variables, { login: "sindresorhus", name: "2b74" });

  delete process.env.GITHUB_TOKEN;
  await assert.rejects(fetchGistStars("2b74"), /GITHUB_TOKEN required/);
});
