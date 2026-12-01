import { fetchPypiJson } from "../pypiJson.js";

const byVersion = (a, b) => {
  const [am, an = 0] = a.split(".").map(Number);
  const [bm, bn = 0] = b.split(".").map(Number);
  return am - bm || an - bn;
};

/** "Programming Language :: Python :: X.Y" classifiers, numerically sorted (3.9 before 3.10). */
export function pythonVersions(classifiers = []) {
  const found = classifiers
    .map((c) => /^Programming Language :: Python :: (\d+(?:\.\d+)?)$/.exec(c)?.[1])
    .filter(Boolean);
  const minor = found.filter((v) => v.includes("."));
  return [...new Set(minor.length ? minor : found)].sort(byVersion);
}

export async function fetchPypiPythonVersions(pkg) {
  const { info = {} } = await fetchPypiJson(pkg);
  const versions = pythonVersions(info.classifiers);
  if (versions.length) return { label: "python", message: versions.join(" | "), color: "blue" };
  const requires = String(info.requires_python ?? "").trim();
  if (requires) return { label: "python", message: requires, color: "blue" };
  return { label: "python", message: "unknown", color: "lightgrey" };
}

export default [{ path: "/pypi/pyversions/:pkg", load: ({ params }) => fetchPypiPythonVersions(params.pkg) }];
