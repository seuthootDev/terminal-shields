import { fetchCrate } from "../crates.js";
import { formatMetric } from "../format.js";

const KINDS = {
  d: { field: "downloads", label: "downloads" },
  dr: { field: "recent_downloads", label: "recent downloads" } // last 90 days
};

export async function fetchCratesDownloads(name, kind) {
  const spec = KINDS[kind];
  if (!spec) throw new Error("kind must be d or dr");
  const crate = await fetchCrate(name);
  const count = Number(crate[spec.field] ?? 0);
  return { label: spec.label, message: formatMetric(count), color: count > 0 ? "brightgreen" : "lightgrey" };
}

export default [
  { path: "/crates/d/:crate", load: ({ params }) => fetchCratesDownloads(params.crate, "d") },
  { path: "/crates/dr/:crate", load: ({ params }) => fetchCratesDownloads(params.crate, "dr") }
];
