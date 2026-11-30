import { formatMetric } from "../format.js";
import { fetchGithubRelease, githubGet } from "../github.js";

/** Commits on `branch` (default HEAD) since `version`; `latest` resolves to the latest release. */
export async function fetchGithubCommitsSince(user, repo, version, branch) {
  const base = version === "latest" ? (await fetchGithubRelease(user, repo)).message : version;
  const head = branch || "HEAD";
  const { json } = await githubGet(
    `/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/compare/${encodeURIComponent(base)}...${encodeURIComponent(head)}`,
    "repo or version not found"
  );
  return { label: `commits since ${base}`, message: formatMetric(json.ahead_by ?? 0), color: "blue" };
}

export default [
  {
    path: "/github/commits-since/:user/:repo/:version",
    load: ({ params: p }) => fetchGithubCommitsSince(p.user, p.repo, p.version)
  },
  {
    path: "/github/commits-since/:user/:repo/:version/:branch",
    load: ({ params: p }) => fetchGithubCommitsSince(p.user, p.repo, p.version, p.branch)
  }
];
