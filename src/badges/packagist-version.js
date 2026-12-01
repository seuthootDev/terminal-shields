import { compareNumericVersions, JSON_HEADERS, versionBadge } from "../registryVersions.js";

function packagistName(vendor, pkg) {
  const v = String(vendor ?? "").trim().toLowerCase();
  const p = String(pkg ?? "").trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9_.-]*$/.test(v) || !/^[a-z0-9][a-z0-9_.-]*$/.test(p)) throw new Error("invalid package name");
  return `${v}/${p}`;
}

/** Highest stable release from the Composer v2 metadata (newest pre-release only as a fallback). */
export async function fetchPackagistVersion(vendor, pkg) {
  const name = packagistName(vendor, pkg);
  const res = await fetch(`https://repo.packagist.org/p2/${name}.json`, { headers: JSON_HEADERS });
  if (res.status === 404) throw new Error("package not found");
  if (!res.ok) throw new Error(`Packagist ${res.status}`);

  const releases = ((await res.json())?.packages?.[name] ?? []).filter(
    (r) => typeof r?.version === "string" && !/dev/i.test(r.version)
  );
  const stable = releases.filter((r) => /^\d+(\.\d+)*$/.test(r.version_normalized ?? ""));
  const best = stable.sort((a, b) => compareNumericVersions(a.version_normalized, b.version_normalized)).at(-1) ?? releases[0];
  if (!best) throw new Error("no version found");
  return versionBadge("packagist", best.version.replace(/^v/i, ""));
}

export default [
  { path: "/packagist/v/:vendor/:package", load: ({ params: p }) => fetchPackagistVersion(p.vendor, p.package) }
];
