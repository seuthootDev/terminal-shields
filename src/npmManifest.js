// Shared npm registry helpers for the npm badge files in src/badges/.
const NPM_REGISTRY = "https://registry.npmjs.org";
export const NPM_HEADERS = { Accept: "application/json", "User-Agent": "terminal-shields" };

export function npmPackageName(raw) {
  const name = String(raw ?? "").trim().replace(/^\/+|\/+$/g, "");
  if (!name) throw new Error("package required");
  return name;
}

/** Registry path segment: express -> express, @scope/name -> @scope%2fname */
export function npmRegistrySlug(raw) {
  const name = npmPackageName(raw);
  if (!name.startsWith("@")) return encodeURIComponent(name);
  const slash = name.indexOf("/");
  return `${name.slice(0, slash)}%2f${encodeURIComponent(name.slice(slash + 1))}`;
}

/** Manifest of the `latest` dist-tag. */
export async function fetchNpmManifest(raw) {
  const res = await fetch(`${NPM_REGISTRY}/${npmRegistrySlug(raw)}/latest`, { headers: NPM_HEADERS });
  if (res.status === 404) throw new Error("package not found");
  if (!res.ok) throw new Error(`npm registry ${res.status}`);
  return res.json();
}

/** True when the registry has a package with this name. */
export async function npmPackageExists(raw) {
  const res = await fetch(`${NPM_REGISTRY}/${npmRegistrySlug(raw)}`, { method: "HEAD", headers: NPM_HEADERS });
  if (res.status === 404) return false;
  if (!res.ok) throw new Error(`npm registry ${res.status}`);
  return true;
}

/** Routes for both "@scope/name" and "name"; scoped first so "@scope" is never read as a name. */
export function npmRoutes(prefix, load) {
  return [
    { path: `${prefix}/@:scope/:pkg`, load: (req) => load(`@${req.params.scope}/${req.params.pkg}`, req) },
    { path: `${prefix}/:pkg`, load: (req) => load(req.params.pkg, req) }
  ];
}
