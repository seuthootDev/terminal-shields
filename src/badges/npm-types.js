import { fetchNpmManifest, npmPackageExists, npmRoutes } from "../npmManifest.js";

/** DefinitelyTyped name: express -> @types/express, @babel/core -> @types/babel__core */
export function definitelyTypedName(name) {
  return `@types/${name.startsWith("@") ? name.slice(1).replace("/", "__") : name}`;
}

// Conditional exports nest: { ".": { import: { types: "./index.d.mts" } } }
const hasTypesCondition = (entry) =>
  entry !== null && typeof entry === "object" && ("types" in entry || Object.values(entry).some(hasTypesCondition));

const rootExport = (exports) =>
  exports && typeof exports === "object" && "." in exports ? exports["."] : exports;

const bundlesTypes = (m) =>
  Boolean(m.types || m.typings || m.files?.includes("index.d.ts") || hasTypesCondition(rootExport(m.exports)));

export async function fetchNpmTypes(name) {
  const manifest = await fetchNpmManifest(name);
  if (bundlesTypes(manifest)) return { label: "types", message: "included", color: "blue" };
  if (!name.startsWith("@types/")) {
    const typesName = definitelyTypedName(name);
    if (await npmPackageExists(typesName)) return { label: "types", message: typesName, color: "blue" };
  }
  return { label: "types", message: "missing", color: "lightgrey" };
}

export default npmRoutes("/npm/types", (name) => fetchNpmTypes(name));
