import { formatMetric } from "../format.js";
import { addV, JSON_HEADERS } from "../registryVersions.js";

async function fetchAurInfo(pkg) {
  const name = String(pkg ?? "").trim();
  if (!name) throw new Error("package required");

  const res = await fetch(`https://aur.archlinux.org/rpc/v5/info?arg[]=${encodeURIComponent(name)}`, { headers: JSON_HEADERS });
  if (!res.ok) throw new Error(`AUR ${res.status}`);
  const data = await res.json();
  if (data?.type === "error") throw new Error(String(data.error ?? "AUR error").toLowerCase());
  const info = data?.results?.[0];
  if (!info) throw new Error("package not found");
  return info;
}

/** Shields colours an out-of-date AUR package orange. */
export async function fetchAurVersion(pkg) {
  const info = await fetchAurInfo(pkg);
  if (typeof info.Version !== "string" || !info.Version) throw new Error("no version found");
  return { label: "aur", message: addV(info.Version), color: info.OutOfDate ? "orange" : "blue" };
}

export async function fetchAurVotes(pkg) {
  const votes = (await fetchAurInfo(pkg)).NumVotes;
  if (!Number.isSafeInteger(votes) || votes < 0) throw new Error("no vote count found");
  return { label: "votes", message: formatMetric(votes), color: "blue" };
}

export default [
  { path: "/aur/version/:package", load: ({ params: p }) => fetchAurVersion(p.package) },
  { path: "/aur/votes/:package", load: ({ params: p }) => fetchAurVotes(p.package) }
];
