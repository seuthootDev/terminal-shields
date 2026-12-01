import { fetchPubVersion } from "../pub.js";

export default [
  { path: "/pub/v/:package", load: ({ params: p }) => fetchPubVersion(p.package) }
];
