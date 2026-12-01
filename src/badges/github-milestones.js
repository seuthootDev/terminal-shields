import { formatMetric } from "../format.js";
import { githubGet } from "../github.js";

const STATES = new Set(["open", "closed", "all"]);

export async function fetchGithubMilestones(user, repo, state) {
  if (!STATES.has(state)) throw new Error("state must be open, closed or all");
  const { json } = await githubGet(
    `/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/milestones?state=${state}&per_page=100`
  );
  const count = formatMetric(json.length);
  return { label: "milestones", message: `${count} ${state === "all" ? "total" : state}`, color: "blue" };
}

export default [
  {
    path: "/github/milestones/:state(open|closed|all)/:user/:repo",
    load: ({ params: p }) => fetchGithubMilestones(p.user, p.repo, p.state)
  }
];
