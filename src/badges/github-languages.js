import { formatKbSize } from "../format.js";
import { githubGet } from "../github.js";

async function fetchLanguages(user, repo) {
  const { json } = await githubGet(`/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/languages`);
  return json ?? {};
}

export async function fetchGithubLanguageCount(user, repo) {
  const count = Object.keys(await fetchLanguages(user, repo)).length;
  return { label: "languages", message: String(count), color: "blue" };
}

export async function fetchGithubCodeSize(user, repo) {
  const bytes = Object.values(await fetchLanguages(user, repo)).reduce((sum, n) => sum + Number(n), 0);
  return { label: "code size", message: formatKbSize(bytes / 1024), color: "blue" };
}

export default [
  { path: "/github/languages/count/:user/:repo", load: ({ params: p }) => fetchGithubLanguageCount(p.user, p.repo) },
  { path: "/github/languages/code-size/:user/:repo", load: ({ params: p }) => fetchGithubCodeSize(p.user, p.repo) }
];
