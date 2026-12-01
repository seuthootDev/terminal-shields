import { formatDownloads } from "../format.js";
import { fetchNpmDownloads, fetchNpmLicense, fetchNpmVersion } from "../npm.js";

const scoped = (p) => `@${p.scope}/${p.pkg}`;
const tagOf = (value) => String(value ?? "latest").trim() || "latest";

// Scoped routes come first so "@scope" is never read as a package name.
export default [
  {
    path: "/npm/:interval(dw|dm|dy)/@:scope/:pkg",
    load: async ({ params: p }) => formatDownloads(await fetchNpmDownloads(scoped(p), p.interval))
  },
  {
    path: "/npm/:interval(dw|dm|dy)/:pkg",
    load: async ({ params: p }) => formatDownloads(await fetchNpmDownloads(p.pkg, p.interval))
  },
  { path: "/npm/l/@:scope/:pkg", load: ({ params: p }) => fetchNpmLicense(scoped(p)) },
  { path: "/npm/l/:pkg", load: ({ params: p }) => fetchNpmLicense(p.pkg) },
  { path: "/npm/v/@:scope/:pkg", load: ({ params: p, query }) => fetchNpmVersion(scoped(p), tagOf(query.tag)) },
  { path: "/npm/v/:pkg/:tag?", load: ({ params: p, query }) => fetchNpmVersion(p.pkg, tagOf(p.tag ?? query.tag)) }
];
