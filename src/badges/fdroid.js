import { JSON_HEADERS, versionBadge } from "../registryVersions.js";

/** The suggested (stable) release, as Shields shows it by default. */
export async function fetchFdroidVersion(appId) {
  const id = String(appId ?? "").trim();
  if (!/^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+$/.test(id)) throw new Error("invalid app id");

  const res = await fetch(`https://f-droid.org/api/v1/packages/${id}`, { headers: JSON_HEADERS });
  if (res.status === 404 || res.status === 403) throw new Error("app not found");
  if (!res.ok) throw new Error(`F-Droid ${res.status}`);

  const data = await res.json();
  const pkgs = Array.isArray(data?.packages) ? data.packages : [];
  const pick = pkgs.find((p) => p?.versionCode === data?.suggestedVersionCode) ?? pkgs[0];
  if (typeof pick?.versionName !== "string" || !pick.versionName) throw new Error("no version found");
  return versionBadge("f-droid", pick.versionName);
}

export default [
  { path: "/f-droid/v/:appId", load: ({ params: p }) => fetchFdroidVersion(p.appId) }
];
