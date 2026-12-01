import { fetchHomebrewVersion } from "../homebrew.js";

export default [
  { path: "/homebrew/v/:formula", load: ({ params: p }) => fetchHomebrewVersion(p.formula) }
];
