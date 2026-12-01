import { formatRelativeDate } from "../format.js";
import { fetchRepo } from "../github.js";

export async function fetchGithubCreatedAt(user, repo, now = new Date()) {
  const { created_at: createdAt } = await fetchRepo(user, repo);
  if (!createdAt) throw new Error("no creation date");
  return { label: "created at", message: formatRelativeDate(new Date(createdAt), now), color: "blue" };
}

export default [
  { path: "/github/created-at/:user/:repo", load: ({ params: p }) => fetchGithubCreatedAt(p.user, p.repo) }
];
