import { fetchPypiJson } from "../pypiJson.js";
import { hasWheel } from "./pypi-format.js";

export async function fetchPypiWheel(pkg) {
  const wheel = hasWheel(await fetchPypiJson(pkg));
  return { label: "wheel", message: wheel ? "yes" : "no", color: wheel ? "brightgreen" : "red" };
}

export default [{ path: "/pypi/wheel/:pkg", load: ({ params }) => fetchPypiWheel(params.pkg) }];
