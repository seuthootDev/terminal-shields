import { fetchHexTotalDownloads } from "../hexpm.js";

export default [
  { path: "/hexpm/dt/:package", load: ({ params: p }) => fetchHexTotalDownloads(p.package) }
];
