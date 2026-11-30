import { fetchRubyGemsVersion } from "../rubygems.js";

export default [
  { path: "/gem/v/:gem", load: ({ params: p }) => fetchRubyGemsVersion(p.gem) }
];
