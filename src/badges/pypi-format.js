import { fetchPypiJson } from "../pypiJson.js";

/** True when the latest release ships a wheel. Throws when it has no files at all. */
export function hasWheel(data) {
  const urls = data?.urls ?? [];
  if (!urls.length) throw new Error("no release files");
  return urls.some((file) => file.packagetype === "bdist_wheel");
}

export async function fetchPypiFormat(pkg) {
  const wheel = hasWheel(await fetchPypiJson(pkg));
  return { label: "format", message: wheel ? "wheel" : "source", color: wheel ? "brightgreen" : "yellow" };
}

export default [{ path: "/pypi/format/:pkg", load: ({ params }) => fetchPypiFormat(params.pkg) }];
