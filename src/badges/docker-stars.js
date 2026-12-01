import { formatMetric } from "../format.js";
import { JSON_HEADERS as HEADERS } from "../registryVersions.js";

const DOCKER_HUB = "https://hub.docker.com/v2/repositories";

/** Shields convention: `_` means an official image (Docker Hub `library/`). */
function repoPath(user, repo) {
  const owner = String(user ?? "").trim();
  const name = String(repo ?? "").trim();
  if (!owner || !name) throw new Error("user and repo required");
  return `${owner === "_" ? "library" : encodeURIComponent(owner)}/${encodeURIComponent(name)}`;
}

async function fetchDockerJson(url, notFound) {
  const res = await fetch(url, { headers: HEADERS });
  if (res.status === 404) throw new Error(notFound);
  if (!res.ok) throw new Error(`Docker Hub ${res.status}`);
  return res.json();
}

export async function fetchDockerStars(user, repo) {
  const data = await fetchDockerJson(`${DOCKER_HUB}/${repoPath(user, repo)}/`, "repository not found");
  const count = data.star_count;
  if (!Number.isSafeInteger(count) || count < 0) throw new Error("no star count found");
  return { label: "docker stars", message: formatMetric(count), color: "blue" };
}

export default [
  { path: "/docker/stars/:user/:repo", load: ({ params }) => fetchDockerStars(params.user, params.repo) }
];
