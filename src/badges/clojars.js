import { addV } from "../registryVersions.js";

const HEADERS = { Accept: "application/json", "User-Agent": "terminal-shields" };
const PRERELEASE = /[-.+]?(alpha|beta|rc|pre|preview|dev|snapshot|canary|nightly)/i;

export async function fetchClojarsVersion(clojar) {
  const path = clojar.split("/").map(encodeURIComponent).join("/");
  const response = await fetch(`https://clojars.org/api/artifacts/${path}`, { headers: HEADERS });
  if (response.status === 404) throw new Error("artifact not found");
  if (!response.ok) throw new Error(`Clojars ${response.status}`);
  const data = await response.json();
  const version = String(data?.latest_release ?? data?.latest_version ?? "").trim();
  if (!version) throw new Error("no version found");
  return { label: "clojars", message: addV(version), color: PRERELEASE.test(version) ? "orange" : "blue" };
}

export default [
  { path: "/clojars/v/:group/:artifact", load: ({ params }) => fetchClojarsVersion(`${params.group}/${params.artifact}`) },
  { path: "/clojars/v/:clojar", load: ({ params }) => fetchClojarsVersion(params.clojar) },
];
