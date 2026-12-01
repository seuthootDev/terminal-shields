import { formatMetric } from "../format.js";
import { downloadColor, JSON_HEADERS } from "../registryVersions.js";

export async function fetchPackagistDownloads(vendor, pkg) {
  const v = String(vendor ?? "").trim();
  const p = String(pkg ?? "").trim();
  if (!v || !p) throw new Error("vendor and package required");

  const url = `https://packagist.org/packages/${encodeURIComponent(v)}/${encodeURIComponent(p)}.json`;
  const res = await fetch(url, { headers: JSON_HEADERS });
  if (res.status === 404) throw new Error("package not found");
  if (!res.ok) throw new Error(`Packagist ${res.status}`);

  const total = (await res.json())?.package?.downloads?.total;
  if (!Number.isSafeInteger(total) || total < 0) throw new Error("no download count found");
  return { label: "downloads", message: formatMetric(total), color: downloadColor(total) };
}

export default [
  { path: "/packagist/dt/:vendor/:package", load: ({ params: p }) => fetchPackagistDownloads(p.vendor, p.package) }
];
