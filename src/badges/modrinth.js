import { formatMetric } from "../format.js";
import { downloadColor } from "../registryVersions.js";

const HEADERS = { Accept: "application/json", "User-Agent": "terminal-shields" };

export async function fetchModrinthDownloads(projectId) {
  const url = `https://api.modrinth.com/v2/project/${encodeURIComponent(projectId)}`;
  const response = await fetch(url, { headers: HEADERS });
  if (response.status === 404) throw new Error("project not found");
  if (!response.ok) throw new Error(`Modrinth ${response.status}`);
  const { downloads } = await response.json();
  if (!Number.isFinite(downloads)) throw new Error("invalid Modrinth response");
  return { label: "downloads", message: formatMetric(downloads), color: downloadColor(downloads) };
}

export default [
  { path: "/modrinth/dt/:projectId", load: ({ params }) => fetchModrinthDownloads(params.projectId) },
];
