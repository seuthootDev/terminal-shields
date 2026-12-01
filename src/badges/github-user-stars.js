import { formatMetric } from "../format.js";
import { githubGet } from "../github.js";

const MAX_PAGES = 10; // 1,000 repos

const hasNextPage = (res) => /rel="next"/.test(res.headers.get("link") ?? "");

/** Total stars across the repos a user or org owns (first 1,000 repos). */
export async function fetchGithubUserStars(user) {
  let total = 0;
  for (let page = 1; page <= MAX_PAGES; page++) {
    const { json, res } = await githubGet(
      `/users/${encodeURIComponent(user)}/repos?per_page=100&type=owner&page=${page}`,
      "user not found"
    );
    total += json.reduce((sum, r) => sum + Number(r.stargazers_count ?? 0), 0);
    if (!hasNextPage(res)) break;
  }
  return { label: "stars", message: formatMetric(total), color: "yellow" };
}

export default [{ path: "/github/stars/:user", load: ({ params: p }) => fetchGithubUserStars(p.user) }];
