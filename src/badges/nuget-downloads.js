import { formatMetric } from "../format.js";
import { downloadColor, JSON_HEADERS } from "../registryVersions.js";

export async function fetchNugetDownloads(pkg) {
  const id = String(pkg ?? "").trim();
  if (!/^[A-Za-z0-9_.-]+$/.test(id)) throw new Error("invalid package id");

  const url = `https://azuresearch-usnc.nuget.org/query?q=packageid:${encodeURIComponent(id)}&prerelease=true&semVerLevel=2`;
  const res = await fetch(url, { headers: JSON_HEADERS });
  if (!res.ok) throw new Error(`NuGet ${res.status}`);

  const match = (await res.json())?.data?.find((d) => String(d?.id).toLowerCase() === id.toLowerCase());
  if (!match) throw new Error("package not found");
  const total = match.totalDownloads;
  if (!Number.isSafeInteger(total) || total < 0) throw new Error("no download count found");
  return { label: "downloads", message: formatMetric(total), color: downloadColor(total) };
}

export default [
  { path: "/nuget/dt/:package", load: ({ params: p }) => fetchNugetDownloads(p.package) }
];
