import { fetchCranVersion } from "../cran.js";

export default [
  { path: "/cran/v/:pkg", load: ({ params: p }) => fetchCranVersion(p.pkg) }
];
