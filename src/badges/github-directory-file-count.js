import { formatMetric } from "../format.js";
import { githubGet } from "../github.js";

const encodePath = (path) => String(path).split("/").map(encodeURIComponent).join("/");

/** Count directory entries; `type` is file|dir, `extension` (files only) like "js". */
export function countEntries(entries, { type, extension } = {}) {
  let list = entries;
  if (type) list = list.filter((entry) => entry.type === type);
  if (extension) list = list.filter((entry) => entry.type === "file" && entry.name.endsWith(`.${extension}`));
  return list.length;
}

export async function fetchGithubDirectoryFileCount(user, repo, path = "", { type, extension } = {}) {
  if (type && type !== "file" && type !== "dir") throw new Error("type must be file or dir");
  if (extension && type !== "file") throw new Error("extension needs type=file");
  const { json } = await githubGet(
    `/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/contents/${encodePath(path)}`,
    "repo or directory not found"
  );
  if (!Array.isArray(json)) throw new Error("not a directory");
  return { label: "files", message: formatMetric(countEntries(json, { type, extension })), color: "blue" };
}

const optional = (value) => String(value ?? "").trim() || undefined;

export default [
  {
    // Path is optional (repo root when omitted) and may contain slashes.
    path: "/github/directory-file-count/:user/:repo/:path(.+)?",
    load: ({ params: p, query }) =>
      fetchGithubDirectoryFileCount(p.user, p.repo, p.path ?? "", { type: optional(query.type), extension: optional(query.extension) })
  }
];
