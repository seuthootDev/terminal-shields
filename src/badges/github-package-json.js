const HEADERS = { "User-Agent": "terminal-shields" };

/** Raw file from a repo at `branch` (default HEAD = default branch). */
export async function fetchRawGithubFile(user, repo, file, branch) {
  const ref = (branch || "HEAD").split("/").map(encodeURIComponent).join("/");
  const url = `https://raw.githubusercontent.com/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/${ref}/${file}`;
  const res = await fetch(url, { headers: HEADERS });
  if (res.status === 404) throw new Error(`repo or ${file} not found`);
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  return res.text();
}

/** Shields renders versions with a `v` prefix; pre-releases are orange. */
export function versionBadge(label, version) {
  const v = String(version);
  return { label, message: /^\d/.test(v) ? `v${v}` : v, color: v.includes("-") ? "orange" : "blue" };
}

export async function fetchGithubPackageJsonVersion(user, repo, branch) {
  let pkg;
  try {
    pkg = JSON.parse(await fetchRawGithubFile(user, repo, "package.json", branch));
  } catch (err) {
    if (err instanceof SyntaxError) throw new Error("invalid package.json");
    throw err;
  }
  if (typeof pkg?.version !== "string" || !pkg.version) throw new Error("no version in package.json");
  return versionBadge("version", pkg.version);
}

const optional = (value) => String(value ?? "").trim() || undefined;

export default [
  {
    path: "/github/package-json/v/:user/:repo",
    load: ({ params: p, query }) => fetchGithubPackageJsonVersion(p.user, p.repo, optional(query.branch))
  }
];
