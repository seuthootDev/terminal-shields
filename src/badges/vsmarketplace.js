import { formatMetric } from "../format.js";
import { downloadColor, versionBadge } from "../registryVersions.js";

const QUERY_URL = "https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery";
const PRERELEASE_KEY = "Microsoft.VisualStudio.Code.PreRelease";

/** Same request as Shields' visual-studio-marketplace base service (filterType 7 = extension name, flags 914). */
async function fetchExtension(extensionId) {
  const id = String(extensionId ?? "").trim();
  if (!/^[\w-]+\.[\w.-]+$/.test(id)) throw new Error("invalid extension id");

  const res = await fetch(QUERY_URL, {
    method: "POST",
    headers: {
      Accept: "application/json;api-version=3.0-preview.1",
      "Content-Type": "application/json",
      "User-Agent": "terminal-shields"
    },
    body: JSON.stringify({ filters: [{ criteria: [{ filterType: 7, value: id }] }], flags: 914 })
  });
  if (!res.ok) throw new Error(`VS Marketplace ${res.status}`);
  const extension = (await res.json())?.results?.[0]?.extensions?.[0];
  if (!extension) throw new Error("extension not found");
  return extension;
}

function isPreRelease(version) {
  return (version?.properties ?? []).some((p) => p?.key === PRERELEASE_KEY && p?.value === "true");
}

export async function fetchVsMarketplaceVersion(extensionId, includePrereleases = false) {
  const versions = (await fetchExtension(extensionId)).versions ?? [];
  const pick = includePrereleases ? versions[0] : (versions.find((v) => !isPreRelease(v)) ?? versions[0]);
  if (typeof pick?.version !== "string" || !pick.version) throw new Error("no version found");
  return versionBadge("vs marketplace", pick.version);
}

/** Shields counts marketplace installs plus on-prem downloads. */
export async function fetchVsMarketplaceInstalls(extensionId) {
  const stats = (await fetchExtension(extensionId)).statistics ?? [];
  const stat = (name) => stats.find((s) => s?.statisticName === name)?.value;
  const installs = stat("install");
  if (!Number.isFinite(installs)) throw new Error("no install count found");
  const total = installs + (Number.isFinite(stat("onpremDownloads")) ? stat("onpremDownloads") : 0);
  return { label: "installs", message: formatMetric(total), color: downloadColor(total) };
}

export default [
  {
    path: "/visual-studio-marketplace/v/:extensionId",
    load: ({ params: p, query }) => fetchVsMarketplaceVersion(p.extensionId, query.include_prereleases !== undefined)
  },
  { path: "/visual-studio-marketplace/i/:extensionId", load: ({ params: p }) => fetchVsMarketplaceInstalls(p.extensionId) }
];
