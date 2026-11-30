import { formatMetric } from "../format.js";
import { githubHeaders } from "../github.js";

/** Closed issue / PR count via the search API (Shields: `issues: 120 closed`). */
export async function fetchGithubClosedCount(user, repo, kind) {
  const q = `repo:${user}/${repo} is:${kind} is:closed`;
  const res = await fetch(`https://api.github.com/search/issues?q=${encodeURIComponent(q)}&per_page=1`, {
    headers: githubHeaders()
  });
  if (res.status === 404 || res.status === 422) throw new Error("repo not found");
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const count = Number((await res.json()).total_count ?? 0);
  return {
    label: kind === "pr" ? "pull requests" : "issues",
    message: `${formatMetric(count)} closed`,
    color: count > 0 ? "yellow" : "brightgreen"
  };
}

export default [
  { path: "/github/issues-closed/:user/:repo", load: ({ params: p }) => fetchGithubClosedCount(p.user, p.repo, "issue") },
  { path: "/github/issues-pr-closed/:user/:repo", load: ({ params: p }) => fetchGithubClosedCount(p.user, p.repo, "pr") }
];
