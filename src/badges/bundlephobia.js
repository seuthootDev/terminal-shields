import { formatBytes } from "../bytes.js";
import { npmPackageName, npmRoutes } from "../npmManifest.js";

const KINDS = {
  min: { field: "size", label: "minified size" },
  minzip: { field: "gzip", label: "minzipped size" }
};

export async function fetchBundleSize(raw, kind) {
  const spec = KINDS[kind];
  if (!spec) throw new Error("kind must be min or minzip");
  const name = npmPackageName(raw);
  const res = await fetch(`https://bundlephobia.com/api/size?package=${encodeURIComponent(name)}`, {
    headers: { Accept: "application/json", "User-Agent": "terminal-shields" }
  });
  if (res.status === 404) throw new Error("package not found");
  if (!res.ok) throw new Error(`bundlephobia ${res.status}`);
  const size = (await res.json())[spec.field];
  if (typeof size !== "number") throw new Error("size unavailable");
  return { label: spec.label, message: formatBytes(size), color: "blue" };
}

export default [
  ...npmRoutes("/bundlephobia/min", (name) => fetchBundleSize(name, "min")),
  ...npmRoutes("/bundlephobia/minzip", (name) => fetchBundleSize(name, "minzip"))
];
