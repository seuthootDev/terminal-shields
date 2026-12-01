import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubSponsors } from "./github-sponsors.js";

const withToken = (t, token = "test-token") => {
  const previous = process.env.GITHUB_TOKEN;
  if (token === null) delete process.env.GITHUB_TOKEN;
  else process.env.GITHUB_TOKEN = token;
  t.after(() => (previous === undefined ? delete process.env.GITHUB_TOKEN : (process.env.GITHUB_TOKEN = previous)));
};

test("sponsors count reads repositoryOwner.sponsors.totalCount", async (t) => {
  withToken(t);
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ data: { repositoryOwner: { sponsors: { totalCount: 1234 } } } })
  );
  assert.deepEqual(await fetchGithubSponsors("sindresorhus"), { label: "sponsors", message: "1.2k", color: "blue" });
  assert.deepEqual(JSON.parse(fetch.mock.calls[0].arguments[1].body).variables, { login: "sindresorhus" });
});

test("sponsors reports a missing user and a missing token", async (t) => {
  withToken(t);
  t.mock.method(globalThis, "fetch", async () =>
    Response.json({ data: { repositoryOwner: null }, errors: [{ type: "NOT_FOUND", message: "Could not resolve" }] })
  );
  await assert.rejects(fetchGithubSponsors("nobody"), /user not found/);
  delete process.env.GITHUB_TOKEN;
  await assert.rejects(fetchGithubSponsors("octocat"), /GITHUB_TOKEN required/);
});
