import { fetchCrate } from "../crates.js";
import { versionColor } from "../registryVersions.js";

export async function fetchCratesVersion(name) {
  const crate = await fetchCrate(name);
  const version = crate.max_stable_version || crate.max_version;
  if (!version) throw new Error("no version found");
  return { label: "crates.io", message: `v${String(version).replace(/^v/i, "")}`, color: versionColor(version) };
}

export default [{ path: "/crates/v/:crate", load: ({ params }) => fetchCratesVersion(params.crate) }];
