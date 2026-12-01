import { formatRelativeDate } from "../format.js";
import { fetchRepo, githubGet } from "../github.js";

/** Date of the latest (non-pre-)release; `no releases` when the repo has none. */
export async function fetchGithubReleaseDate(user, repo, now = new Date()) {
  let release;
  try {
    ({ json: release } = await githubGet(
      `/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/releases/latest`,
      "no releases"
    ));
  } catch (err) {
    if (err.message !== "no releases") throw err;
    await fetchRepo(user, repo); // throws "repo not found" when the repo itself is missing
    return { label: "release date", message: "no releases", color: "lightgrey" };
  }
  const date = release.published_at ?? release.created_at;
  if (!date) throw new Error("no release date");
  return { label: "release date", message: formatRelativeDate(new Date(date), now), color: "blue" };
}

export default [
  { path: "/github/release-date/:user/:repo", load: ({ params: p }) => fetchGithubReleaseDate(p.user, p.repo) }
];
