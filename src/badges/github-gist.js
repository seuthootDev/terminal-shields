import { formatMetric, formatRelativeDate } from "../format.js";
import { githubGet } from "../github.js";
import { githubGraphql } from "../githubGraphql.js";

const gistPath = (id) => `/gists/${encodeURIComponent(id)}`;

export async function fetchGistLastCommit(id) {
  const { json } = await githubGet(gistPath(id), "gist not found");
  if (!json.updated_at) throw new Error("no commits found");
  return { label: "last commit", message: formatRelativeDate(new Date(json.updated_at)), color: "blue" };
}

/** The REST API has no star count for gists: look up the owner, then ask GraphQL. */
export async function fetchGistStars(id) {
  if (!process.env.GITHUB_TOKEN?.trim()) throw new Error("GITHUB_TOKEN required");
  const { json } = await githubGet(gistPath(id), "gist not found");
  const login = json.owner?.login;
  if (!login) throw new Error("gist not found");
  const data = await githubGraphql(
    "query($login: String!, $name: String!) { user(login: $login) { gist(name: $name) { stargazerCount } } }",
    { login, name: String(id) },
    "gist not found"
  );
  const gist = data?.user?.gist;
  if (!gist) throw new Error("gist not found");
  return { label: "stars", message: formatMetric(gist.stargazerCount ?? 0), color: "blue" };
}

export default [
  { path: "/github/gist/last-commit/:gistId", load: ({ params }) => fetchGistLastCommit(params.gistId) },
  { path: "/github/gist/stars/:gistId", load: ({ params }) => fetchGistStars(params.gistId) }
];
