import { githubGet } from "../github.js";

export async function fetchGithubLabel(user, repo, name) {
  const { json } = await githubGet(
    `/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/labels/${encodeURIComponent(name)}`,
    "repo or label not found"
  );
  return { label: "label", message: json.name, color: json.color || "lightgrey" };
}

export default [
  { path: "/github/labels/:user/:repo/:name", load: ({ params: p }) => fetchGithubLabel(p.user, p.repo, p.name) }
];
