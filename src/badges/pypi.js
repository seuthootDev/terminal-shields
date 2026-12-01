import { formatDownloads } from "../format.js";
import { fetchPypiDownloads, fetchPypiVersion } from "../pypi.js";

export default [
  { path: "/pypi/v/:pkg", load: ({ params: p }) => fetchPypiVersion(p.pkg) },
  {
    path: "/pypi/:interval(dd|dw|dm)/:pkg",
    load: async ({ params: p }) => formatDownloads(await fetchPypiDownloads(p.pkg, p.interval))
  }
];
