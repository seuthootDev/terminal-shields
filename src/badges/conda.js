import { formatMetric } from "../format.js";
import { downloadColor, JSON_HEADERS, versionBadge } from "../registryVersions.js";

const NAME = /^[A-Za-z0-9][A-Za-z0-9_.-]*$/;

async function fetchCondaPackage(channel, pkg) {
  const c = String(channel ?? "").trim();
  const p = String(pkg ?? "").trim();
  if (!NAME.test(c) || !NAME.test(p)) throw new Error("invalid channel or package");

  const res = await fetch(`https://api.anaconda.org/package/${c}/${p}`, { headers: JSON_HEADERS });
  if (res.status === 404) throw new Error("package not found");
  if (!res.ok) throw new Error(`Anaconda ${res.status}`);
  return res.json();
}

export async function fetchCondaVersion(channel, pkg) {
  const version = (await fetchCondaPackage(channel, pkg))?.latest_version;
  if (typeof version !== "string" || !version.trim()) throw new Error("no version found");
  return versionBadge("conda", version.trim());
}

export async function fetchCondaDownloads(channel, pkg) {
  const files = (await fetchCondaPackage(channel, pkg))?.files;
  if (!Array.isArray(files)) throw new Error("no download count found");
  const total = files.reduce((sum, f) => sum + (Number.isFinite(f?.ndownloads) ? f.ndownloads : 0), 0);
  return { label: "downloads", message: formatMetric(total), color: downloadColor(total) };
}

export default [
  { path: "/conda/v/:channel/:package", load: ({ params: p }) => fetchCondaVersion(p.channel, p.package) },
  { path: "/conda/d/:channel/:package", load: ({ params: p }) => fetchCondaDownloads(p.channel, p.package) }
];
