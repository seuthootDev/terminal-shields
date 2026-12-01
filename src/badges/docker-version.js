import { highestSemver, JSON_HEADERS, versionBadge } from "../registryVersions.js";

/** Highest semver-looking tag among the 100 most recently pushed (falls back to `latest`). */
export async function fetchDockerVersion(user, repo) {
  const owner = String(user ?? "").trim();
  const name = String(repo ?? "").trim();
  if (!owner || !name) throw new Error("user and repo required");
  const path = `${owner === "_" ? "library" : encodeURIComponent(owner)}/${encodeURIComponent(name)}`;

  const url = `https://hub.docker.com/v2/repositories/${path}/tags?page_size=100&ordering=last_updated`;
  const res = await fetch(url, { headers: JSON_HEADERS });
  if (res.status === 404) throw new Error("repository not found");
  if (!res.ok) throw new Error(`Docker Hub ${res.status}`);

  const tags = ((await res.json())?.results ?? []).map((t) => t?.name).filter((t) => typeof t === "string");
  const version = highestSemver(tags) ?? (tags.includes("latest") ? "latest" : undefined);
  if (!version) throw new Error("no tags found");
  return versionBadge("version", version);
}

export default [
  { path: "/docker/v/:user/:repo", load: ({ params: p }) => fetchDockerVersion(p.user, p.repo) }
];
