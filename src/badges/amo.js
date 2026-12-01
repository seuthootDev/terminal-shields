import { formatMetric } from "../format.js";
import { downloadColor, JSON_HEADERS, versionBadge } from "../registryVersions.js";

async function fetchAddon(addon) {
  const slug = String(addon ?? "").trim();
  if (!slug) throw new Error("addon required");

  const res = await fetch(`https://addons.mozilla.org/api/v5/addons/addon/${encodeURIComponent(slug)}/`, { headers: JSON_HEADERS });
  if (res.status === 404 || res.status === 401) throw new Error("addon not found");
  if (!res.ok) throw new Error(`addons.mozilla.org ${res.status}`);
  return res.json();
}

export async function fetchAmoVersion(addon) {
  const version = (await fetchAddon(addon))?.current_version?.version;
  if (typeof version !== "string" || !version.trim()) throw new Error("no version found");
  return versionBadge("mozilla add-on", version.trim());
}

export async function fetchAmoUsers(addon) {
  const users = (await fetchAddon(addon))?.average_daily_users;
  if (!Number.isSafeInteger(users) || users < 0) throw new Error("no user count found");
  return { label: "users", message: formatMetric(users), color: downloadColor(users) };
}

export default [
  { path: "/amo/v/:addon", load: ({ params: p }) => fetchAmoVersion(p.addon) },
  { path: "/amo/users/:addon", load: ({ params: p }) => fetchAmoUsers(p.addon) }
];
