import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubMilestones } from "./github-milestones.js";

test("milestones counts the milestones in a state", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json([{}, {}, {}]));
  assert.deepEqual(await fetchGithubMilestones("u", "r", "open"), { label: "milestones", message: "3 open", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/u/r/milestones?state=open&per_page=100");
  assert.equal((await fetchGithubMilestones("u", "r", "all")).message, "3 total");
});

test("milestones rejects bad states and missing repos", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubMilestones("u", "r", "weird"), /state must be/);
  await assert.rejects(fetchGithubMilestones("u", "missing", "closed"), /repo not found/);
});
