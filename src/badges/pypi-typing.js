import { fetchPypiJson } from "../pypiJson.js";

export async function fetchPypiTypes(pkg) {
  const { classifiers = [] } = (await fetchPypiJson(pkg)).info ?? {};
  const message = classifiers.includes("Typing :: Stubs Only")
    ? "stubs"
    : classifiers.includes("Typing :: Typed") ? "typed" : "untyped";
  return { label: "types", message, color: message === "untyped" ? "lightgrey" : "blue" };
}

export default [
  { path: "/pypi/types/:pkg", load: ({ params }) => fetchPypiTypes(params.pkg) }
];
