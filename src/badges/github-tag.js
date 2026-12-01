import { githubGet } from "../github.js";

const SEMVER = /^v?(\d+)(?:\.(\d+))?(?:\.(\d+))?(?:-([0-9A-Za-z.-]+))?(?:\+[0-9A-Za-z.-]+)?$/;

/** "v1.2.3-beta.1" -> { parts: [1, 2, 3], pre: ["beta", "1"] }; null when not semver-ish. */
export function parseSemver(tag) {
  const m = SEMVER.exec(String(tag).trim());
  if (!m) return null;
  return { parts: [m[1], m[2], m[3]].map((n) => Number(n ?? 0)), pre: m[4] ? m[4].split(".") : [] };
}

function comparePre(a, b) {
  if (!a.length || !b.length) return b.length - a.length; // a release beats its pre-releases
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] === undefined) return -1;
    if (b[i] === undefined) return 1;
    const na = /^\d+$/.test(a[i]);
    const nb = /^\d+$/.test(b[i]);
    if (na && nb && Number(a[i]) !== Number(b[i])) return Number(a[i]) - Number(b[i]);
    if (na !== nb) return na ? -1 : 1;
    if (!na && a[i] !== b[i]) return a[i] < b[i] ? -1 : 1;
  }
  return 0;
}

export function compareSemver(a, b) {
  const pa = parseSemver(a);
  const pb = parseSemver(b);
  for (let i = 0; i < 3; i++) {
    if (pa.parts[i] !== pb.parts[i]) return pa.parts[i] - pb.parts[i];
  }
  return comparePre(pa.pre, pb.pre);
}

export const isPrerelease = (tag) => (parseSemver(tag)?.pre.length ?? 0) > 0;

/** Shields-style tag filter: `*` matches anything, a leading `!` negates. */
export function matchesFilter(tag, filter) {
  if (!filter) return true;
  const negate = filter.startsWith("!");
  const glob = negate ? filter.slice(1) : filter;
  const escaped = glob.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&"));
  return new RegExp(`^${escaped.join(".*")}$`).test(tag) !== negate;
}

/** Pick the badge tag from GitHub's list (newest first). */
export function pickTag(names, { sort = "date", filter, includePrereleases = false } = {}) {
  const matching = names.filter((name) => matchesFilter(name, filter));
  if (sort !== "semver") return matching[0];
  const semver = matching.filter((name) => parseSemver(name));
  const stable = includePrereleases ? semver : semver.filter((name) => !isPrerelease(name));
  const pool = stable.length ? stable : semver;
  return pool.sort(compareSemver).at(-1);
}

export async function fetchGithubTag(user, repo, { sort, filter, includePrereleases } = {}) {
  if (sort && sort !== "date" && sort !== "semver") throw new Error("sort must be date or semver");
  const perPage = sort === "semver" || filter ? 100 : 1;
  const { json } = await githubGet(`/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/tags?per_page=${perPage}`);
  const tag = pickTag(json.map((t) => t.name), { sort, filter, includePrereleases });
  if (!tag) throw new Error("no tags found");
  return { label: "tag", message: tag, color: isPrerelease(tag) ? "orange" : "blue" };
}

const optional = (value) => String(value ?? "").trim() || undefined;

export default [
  {
    path: "/github/v/tag/:user/:repo",
    load: ({ params: p, query }) =>
      fetchGithubTag(p.user, p.repo, {
        sort: optional(query.sort),
        filter: optional(query.filter),
        includePrereleases: query.include_prereleases !== undefined
      })
  }
];
