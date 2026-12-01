import assert from "node:assert/strict";
import { test } from "node:test";

import { checkRunsState, fetchGithubCheckRuns } from "./github-check-runs.js";

test("check runs combine into passing, failing or pending", () => {
  const ok = { status: "completed", conclusion: "success" };
  assert.equal(checkRunsState([ok, { status: "completed", conclusion: "skipped" }]).message, "passing");
  assert.equal(checkRunsState([ok, { status: "completed", conclusion: "failure" }]).message, "failing");
  assert.equal(checkRunsState([ok, { status: "in_progress", conclusion: null }]).message, "pending");
  assert.equal(checkRunsState([{ status: "in_progress" }, { status: "completed", conclusion: "timed_out" }]).message, "failing");
  assert.equal(checkRunsState([]).message, "no check runs");
});

test("check runs badge reads the check runs of a commit", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ total_count: 1, check_runs: [{ status: "completed", conclusion: "success" }] })
  );
  assert.deepEqual(await fetchGithubCheckRuns("badges", "shields", "feature/x"), {
    label: "checks",
    message: "passing",
    color: "brightgreen"
  });
  assert.equal(
    fetch.mock.calls[0].arguments[0],
    "https://api.github.com/repos/badges/shields/commits/feature%2Fx/check-runs?per_page=100"
  );
});

test("check runs reports a missing repo or ref", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubCheckRuns("u", "r", "nope"), /not found/);
});
