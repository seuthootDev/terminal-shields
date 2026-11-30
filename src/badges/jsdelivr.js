import { formatMetric } from "../format.js";
import { npmPackageName } from "../npmManifest.js";

const PERIODS = { hd: "day", hw: "week", hm: "month", hy: "year" };

export async function fetchJsdelivrHits(raw, period) {
  const unit = PERIODS[period];
  if (!unit) throw new Error("period must be hd, hw, hm or hy");
  const name = npmPackageName(raw);
  const slug = name.startsWith("@") ? name : encodeURIComponent(name);
  const res = await fetch(`https://data.jsdelivr.com/v1/stats/packages/npm/${slug}?period=${unit}`, {
    headers: { Accept: "application/json", "User-Agent": "terminal-shields" }
  });
  if (res.status === 404 || res.status === 400) throw new Error("package not found");
  if (!res.ok) throw new Error(`jsDelivr ${res.status}`);
  const total = (await res.json()).hits?.total;
  if (typeof total !== "number") throw new Error("no stats found");
  return { label: "jsdelivr", message: `${formatMetric(total)}/${unit}`, color: total > 0 ? "brightgreen" : "lightgrey" };
}

const PERIOD = ":period(hd|hw|hm|hy)";
export default [
  { path: `/jsdelivr/npm/${PERIOD}/@:scope/:pkg`, load: ({ params: p }) => fetchJsdelivrHits(`@${p.scope}/${p.pkg}`, p.period) },
  { path: `/jsdelivr/npm/${PERIOD}/:pkg`, load: ({ params: p }) => fetchJsdelivrHits(p.pkg, p.period) }
];
