import { fetchNpmManifest, npmRoutes } from "../npmManifest.js";

export async function fetchNodeVersion(name) {
  const engine = String((await fetchNpmManifest(name)).engines?.node ?? "").trim();
  if (!engine) return { label: "node", message: "unknown", color: "lightgrey" };
  return { label: "node", message: engine, color: "brightgreen" };
}

export default npmRoutes("/node/v", (name) => fetchNodeVersion(name));
