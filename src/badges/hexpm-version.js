import { JSON_HEADERS, versionBadge } from "../registryVersions.js";

export async function fetchHexVersion(pkg) {
  const name = String(pkg ?? "").trim();
  if (!/^[a-z][a-z0-9_]*$/.test(name)) throw new Error("invalid Hex package name");

  const res = await fetch(`https://hex.pm/api/packages/${name}`, { headers: JSON_HEADERS });
  if (res.status === 404) throw new Error("package not found");
  if (!res.ok) throw new Error(`Hex.pm ${res.status}`);

  const data = await res.json();
  const version = data?.latest_stable_version ?? data?.latest_version;
  if (typeof version !== "string" || !version.trim()) throw new Error("no version found");
  return versionBadge("hex", version.trim());
}

export default [
  { path: "/hexpm/v/:package", load: ({ params: p }) => fetchHexVersion(p.package) }
];
