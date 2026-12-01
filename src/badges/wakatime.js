import { fetchWakatimeRepo, fetchWakatimeUser, fetchWakatimeUserProject } from "../wakatime.js";

export default [
  { path: "/wakatime/user/:user/project/:project", load: ({ params: p }) => fetchWakatimeUserProject(p.user, p.project) },
  { path: "/wakatime/user/:user", load: ({ params: p }) => fetchWakatimeUser(p.user) },
  { path: "/wakatime/github/:owner/:repo", load: ({ params: p }) => fetchWakatimeRepo(p.owner, p.repo) }
];
