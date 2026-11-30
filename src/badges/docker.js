import { fetchDockerImageSize, fetchDockerLastUpdated, fetchDockerPulls } from "../docker.js";
import { formatMetric } from "../format.js";

export default [
  {
    path: "/docker/pulls/:user/:repo",
    load: async ({ params: p }) => {
      const data = await fetchDockerPulls(p.user, p.repo);
      return { ...data, message: formatMetric(data.count) };
    }
  },
  { path: "/docker/last-updated/:user/:repo/:tag?", load: ({ params: p }) => fetchDockerLastUpdated(p.user, p.repo, p.tag) },
  { path: "/docker/image-size/:user/:repo/:tag?", load: ({ params: p }) => fetchDockerImageSize(p.user, p.repo, p.tag) }
];
