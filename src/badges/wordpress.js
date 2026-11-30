import { fetchWordPressPluginVersion } from "../wordpress.js";

export default [
  { path: "/wordpress/plugin/v/:slug", load: ({ params: p }) => fetchWordPressPluginVersion(p.slug) }
];
