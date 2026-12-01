import { fetchPypiJson } from "../pypiJson.js";

export async function fetchPypiImplementation(pkg) {
  const { classifiers = [] } = (await fetchPypiJson(pkg)).info ?? {};
  const implementations = classifiers
    .map((value) => /^Programming Language :: Python :: Implementation :: (.+)$/.exec(value)?.[1]?.trim().toLowerCase())
    .filter(Boolean);
  const message = [...new Set(implementations)].join(" | ") || "cpython";
  return { label: "implementation", message, color: "blue" };
}

export default [
  { path: "/pypi/implementation/:pkg", load: ({ params }) => fetchPypiImplementation(params.pkg) }
];
