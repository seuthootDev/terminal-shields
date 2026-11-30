import { fetchPypiJson } from "../pypiJson.js";

const DEVELOPMENT_STATUS = {
  1: ["planning", "lightgrey"],
  2: ["pre-alpha", "red"],
  3: ["alpha", "orange"],
  4: ["beta", "yellow"],
  5: ["stable", "brightgreen"],
  6: ["mature", "blue"],
  7: ["inactive", "lightgrey"],
};

export async function fetchPypiStatus(pkg) {
  const { classifiers = [] } = (await fetchPypiJson(pkg)).info ?? {};
  const rank = classifiers
    .map((value) => /^Development Status :: ([1-7]) - .+$/i.exec(value)?.[1])
    .find(Boolean);
  const [message, color] = DEVELOPMENT_STATUS[rank] ?? ["unknown", "lightgrey"];
  return { label: "status", message, color };
}

export default [
  { path: "/pypi/status/:pkg", load: ({ params }) => fetchPypiStatus(params.pkg) }
];
