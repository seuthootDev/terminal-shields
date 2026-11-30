import { fetchRawGithubFile, versionBadge } from "./github-package-json.js";

/** The `go 1.22` directive of a go.mod file, or undefined. */
export function parseGoModVersion(text) {
  return /^\s*go\s+(\d+(?:\.\d+)*)\s*(?:\/\/.*)?$/m.exec(String(text))?.[1];
}

export async function fetchGithubGoModVersion(user, repo, branch) {
  const version = parseGoModVersion(await fetchRawGithubFile(user, repo, "go.mod", branch));
  if (!version) throw new Error("no go version in go.mod");
  return versionBadge("go", version);
}

const optional = (value) => String(value ?? "").trim() || undefined;

export default [
  {
    path: "/github/go-mod/go-version/:user/:repo",
    load: ({ params: p, query }) => fetchGithubGoModVersion(p.user, p.repo, optional(query.branch))
  }
];
