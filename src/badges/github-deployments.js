import { githubGet } from "../github.js";

const STATE_COLORS = { success: "brightgreen", error: "red", failure: "red", inactive: "lightgrey" };

export async function fetchGithubDeployment(user, repo, environment) {
  const base = `/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/deployments`;
  const { json: deployments } = await githubGet(`${base}?environment=${encodeURIComponent(environment)}&per_page=1`);
  if (!deployments.length) throw new Error("no deployments found");
  const { json: statuses } = await githubGet(`${base}/${deployments[0].id}/statuses?per_page=1`, "deployment not found");
  const state = statuses[0]?.state;
  if (!state) return { label: "state", message: "unknown", color: "lightgrey" };
  return { label: "state", message: state.replace("_", " "), color: STATE_COLORS[state] ?? "yellow" };
}

export default [
  {
    path: "/github/deployments/:user/:repo/:environment",
    load: ({ params: p }) => fetchGithubDeployment(p.user, p.repo, p.environment)
  }
];
