const HEADERS = { Accept: "application/json", "User-Agent": "terminal-shields" };

const COLORS = {
  operational: "brightgreen",
  degraded: "yellow",
  partial_outage: "orange",
  major_outage: "red",
  maintenance: "blue",
  unknown: "lightgrey",
};

export async function fetchOutageDeckStatus(provider) {
  const url = `https://outagedeck.com/api/v1/providers/${encodeURIComponent(provider)}`;
  const response = await fetch(url, { headers: HEADERS });
  if (response.status === 404) throw new Error("provider not found");
  if (!response.ok) throw new Error(`OutageDeck ${response.status}`);
  const { data } = await response.json();
  const code = data?.currentStatus?.code;
  const status = Object.hasOwn(COLORS, code) ? code : "unknown";
  return { label: "status", message: status.replaceAll("_", " "), color: COLORS[status] };
}

export default [
  { path: "/outagedeck/status/:provider", load: ({ params }) => fetchOutageDeckStatus(params.provider) },
];
