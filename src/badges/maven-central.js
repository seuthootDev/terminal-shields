import { fetchMavenVersion } from "../maven.js";

export default [
  { path: "/maven-central/v/:group/:artifact", load: ({ params: p }) => fetchMavenVersion(p.group, p.artifact) }
];
