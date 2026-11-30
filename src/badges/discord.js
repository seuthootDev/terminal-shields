import { formatMetric } from "../format.js";
import { JSON_HEADERS } from "../registryVersions.js";

/** Online members from the server widget (Shields: label "chat", "N online"). */
export async function fetchDiscordOnline(serverId) {
  const id = String(serverId ?? "").trim();
  if (!/^\d{5,25}$/.test(id)) throw new Error("invalid server id");

  const res = await fetch(`https://discord.com/api/v10/guilds/${id}/widget.json`, { headers: JSON_HEADERS });
  if (res.status === 404) throw new Error("invalid server");
  if (res.status === 403) throw new Error("widget disabled");
  if (!res.ok) throw new Error(`Discord ${res.status}`);

  const count = (await res.json())?.presence_count;
  if (!Number.isSafeInteger(count) || count < 0) throw new Error("no member count found");
  return { label: "chat", message: `${formatMetric(count)} online`, color: "brightgreen" };
}

export default [
  { path: "/discord/:serverId", load: ({ params: p }) => fetchDiscordOnline(p.serverId) }
];
