import { formatMetric } from "../format.js";
import { githubGet } from "../github.js";

/** Sum `download_count` over every asset of the given releases. */
export function sumAssetDownloads(releases) {
  return releases.reduce(
    (total, release) => total + (release?.assets ?? []).reduce((sum, a) => sum + Number(a.download_count ?? 0), 0),
    0
  );
}

/** Shields' downloadCount colour scale. */
export function downloadsColor(count) {
  if (count === 0) return "red";
  if (count < 10) return "yellow";
  if (count < 100) return "yellowgreen";
  if (count < 1000) return "green";
  return "brightgreen";
}

const render = (label, count) => ({ label, message: formatMetric(count), color: downloadsColor(count) });

/** All assets of the newest 100 releases. A repo without releases shows 0. */
export async function fetchGithubDownloads(user, repo) {
  const { json } = await githubGet(`/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/releases?per_page=100`);
  return render("downloads", sumAssetDownloads(json));
}

/** Assets of one release: `latest` or a tag name. */
export async function fetchGithubReleaseDownloads(user, repo, tag) {
  const base = `/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/releases`;
  const path = tag === "latest" ? `${base}/latest` : `${base}/tags/${encodeURIComponent(tag)}`;
  const { json } = await githubGet(path, "repo or release not found");
  return render(`downloads@${tag}`, sumAssetDownloads([json]));
}

export default [
  { path: "/github/downloads/:user/:repo/total", load: ({ params: p }) => fetchGithubDownloads(p.user, p.repo) },
  {
    path: "/github/downloads/:user/:repo/:tag/total",
    load: ({ params: p }) => fetchGithubReleaseDownloads(p.user, p.repo, p.tag)
  }
];
