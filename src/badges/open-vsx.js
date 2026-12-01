import { fetchOpenVsxDownloads, fetchOpenVsxVersion } from "../openvsx.js";

export default [
  { path: "/open-vsx/v/:namespace/:extension", load: ({ params: p }) => fetchOpenVsxVersion(p.namespace, p.extension) },
  { path: "/open-vsx/dt/:namespace/:extension", load: ({ params: p }) => fetchOpenVsxDownloads(p.namespace, p.extension) }
];
