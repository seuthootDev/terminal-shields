import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubUserStars } from "./github-user-stars.js";

test("github user stars sums every owned repo across pages", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json([{ stargazers_count: 200 }]));
  fetch.mock.mockImplementationOnce(
    async () =>
      Response.json([{ stargazers_count: 1000 }, { stargazers_count: 5 }], {
        headers: { link: '<https://api.github.com/user/1/repos?page=2>; rel="next"' }
      }),
    0
  );
  assert.deepEqual(await fetchGithubUserStars("octocat"), { label: "stars", message: "1.2k", color: "yellow" });
  assert.equal(fetch.mock.callCount(), 2);
  assert.equal(
    fetch.mock.calls[0].arguments[0],
    "https://api.github.com/users/octocat/repos?per_page=100&type=owner&page=1"
  );
});

test("github user stars reports missing users", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubUserStars("missing"), /user not found/);
});
