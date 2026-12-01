import { formatMetric } from "../format.js";
import { NPM_HEADERS, npmPackageName, npmRoutes } from "../npmManifest.js";

const FIRST_DAY = "2015-01-10"; // the npm downloads API has no data before this
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_RANGE_DAYS = 540; // the API caps a range at 18 months

const ymd = (date) => date.toISOString().slice(0, 10);

/** Consecutive START:END ranges of at most 18 months from 2015-01-10 to `now`. */
export function downloadRanges(now = new Date()) {
  const ranges = [];
  const end = Date.parse(ymd(now));
  for (let start = Date.parse(FIRST_DAY); start <= end; start += MAX_RANGE_DAYS * DAY_MS) {
    const last = Math.min(start + (MAX_RANGE_DAYS - 1) * DAY_MS, end);
    ranges.push(`${ymd(new Date(start))}:${ymd(new Date(last))}`);
  }
  return ranges;
}

export async function fetchNpmTotalDownloads(raw, now = new Date()) {
  const name = npmPackageName(raw);
  // point API takes scoped names as-is: /START:END/@scope/name
  const slug = name.startsWith("@") ? name : encodeURIComponent(name);
  const counts = await Promise.all(
    downloadRanges(now).map(async (range) => {
      const res = await fetch(`https://api.npmjs.org/downloads/point/${range}/${slug}`, { headers: NPM_HEADERS });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`npm downloads ${res.status}`);
      return Number((await res.json()).downloads ?? 0);
    })
  );
  if (counts.every((c) => c === null)) throw new Error("package not found");
  const count = counts.reduce((sum, c) => sum + (c ?? 0), 0);
  return { label: "downloads", message: `${formatMetric(count)} total`, color: count > 0 ? "brightgreen" : "lightgrey" };
}

export default npmRoutes("/npm/dt", (name) => fetchNpmTotalDownloads(name));
