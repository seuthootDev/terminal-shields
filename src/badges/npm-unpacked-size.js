import { formatBytes } from "../bytes.js";
import { fetchNpmManifest, npmRoutes } from "../npmManifest.js";

export async function fetchNpmUnpackedSize(name) {
  const size = (await fetchNpmManifest(name)).dist?.unpackedSize;
  if (size == null) return { label: "unpacked size", message: "unknown", color: "lightgrey" };
  return { label: "unpacked size", message: formatBytes(size), color: "blue" };
}

export default npmRoutes("/npm/unpacked-size", (name) => fetchNpmUnpackedSize(name));
