import { githubGet } from "../github.js";

const FAILING = new Set(["failure", "timed_out", "cancelled", "action_required", "startup_failure"]);

/** Combine check runs: any failure -> failing, anything unfinished -> pending, otherwise passing. */
export function checkRunsState(runs) {
  if (!runs?.length) return { message: "no check runs", color: "lightgrey" };
  if (runs.some((run) => FAILING.has(run.conclusion))) return { message: "failing", color: "red" };
  if (runs.some((run) => run.status !== "completed")) return { message: "pending", color: "yellow" };
  return { message: "passing", color: "brightgreen" };
}

export async function fetchGithubCheckRuns(user, repo, ref) {
  const { json } = await githubGet(
    `/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/commits/${encodeURIComponent(ref)}/check-runs?per_page=100`,
    "repo or ref not found"
  );
  return { label: "checks", ...checkRunsState(json.check_runs) };
}

export default [
  // :ref(.+) so branch names with slashes (feature/x) work.
  { path: "/github/check-runs/:user/:repo/:ref(.+)", load: ({ params: p }) => fetchGithubCheckRuns(p.user, p.repo, p.ref) }
];
