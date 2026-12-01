import { formatBytes } from "../bytes.js";
import { githubGet } from "../github.js";

export { formatBytes };

const encodePath = (path) => String(path).split("/").map(encodeURIComponent).join("/");

export async function fetchGithubFileSize(user, repo, path, branch) {
  const ref = branch ? `?ref=${encodeURIComponent(branch)}` : "";
  const { json } = await githubGet(
    `/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/contents/${encodePath(path)}${ref}`,
    "repo or file not found"
  );
  if (Array.isArray(json) || json.type !== "file") throw new Error("not a regular file");
  return { label: "size", message: formatBytes(json.size ?? 0), color: "blue" };
}

export default [
  {
    // :path(.+) so nested paths (src/index.js) work; ?branch= picks a ref.
    path: "/github/size/:user/:repo/:path(.+)",
    load: ({ params: p, query }) => fetchGithubFileSize(p.user, p.repo, p.path, String(query.branch ?? "").trim() || undefined)
  }
];
