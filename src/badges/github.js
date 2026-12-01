import { formatMetric } from "../format.js";
import {
  fetchGithubBranches,
  fetchGithubCommitActivity,
  fetchGithubContributors,
  fetchGithubFollowers,
  fetchGithubForks,
  fetchGithubHacktoberfest,
  fetchGithubIssues,
  fetchGithubIssueState,
  fetchGithubIssuesPr,
  fetchGithubLastCommit,
  fetchGithubLicense,
  fetchGithubRelease,
  fetchGithubRepoSize,
  fetchGithubStars,
  fetchGithubTopLanguage,
  fetchGithubWatchers,
  fetchGithubWorkflowStatus,
  parseDraftFilter
} from "../github.js";

const metric = async (promise) => {
  const data = await promise;
  return { ...data, message: formatMetric(data.message) };
};

const optional = (value) => String(value ?? "").trim() || undefined;

export default [
  { path: "/github/stars/:user/:repo", load: ({ params: p }) => metric(fetchGithubStars(p.user, p.repo)) },
  { path: "/github/license/:user/:repo", load: ({ params: p }) => fetchGithubLicense(p.user, p.repo) },
  {
    path: "/github/last-commit/:user/:repo",
    load: ({ params: p, query }) => fetchGithubLastCommit(p.user, p.repo, optional(query.branch))
  },
  { path: "/github/forks/:user/:repo", load: ({ params: p }) => metric(fetchGithubForks(p.user, p.repo)) },
  { path: "/github/watchers/:user/:repo", load: ({ params: p }) => metric(fetchGithubWatchers(p.user, p.repo)) },
  { path: "/github/followers/:user", load: ({ params: p }) => metric(fetchGithubFollowers(p.user)) },
  { path: "/github/contributors/:user/:repo", load: ({ params: p }) => metric(fetchGithubContributors(p.user, p.repo)) },
  { path: "/github/issues/:user/:repo", load: ({ params: p }) => fetchGithubIssues(p.user, p.repo) },
  {
    path: "/github/issues-pr/:user/:repo",
    load: ({ params: p, query }) => fetchGithubIssuesPr(p.user, p.repo, parseDraftFilter(query.draft))
  },
  {
    path: "/github/:kind(issues|pulls)/detail/state/:user/:repo/:number(\\d+)",
    load: ({ params: p }) => fetchGithubIssueState(p.user, p.repo, p.kind, p.number)
  },
  { path: "/github/branches/:user/:repo", load: ({ params: p }) => fetchGithubBranches(p.user, p.repo) },
  { path: "/github/repo-size/:user/:repo", load: ({ params: p }) => fetchGithubRepoSize(p.user, p.repo) },
  {
    path: "/github/v/release/:user/:repo",
    load: ({ params: p, query }) =>
      fetchGithubRelease(p.user, p.repo, { includePrereleases: query.include_prereleases !== undefined })
  },
  {
    path: "/github/actions/workflow/status/:user/:repo/:workflow",
    load: ({ params: p }) => fetchGithubWorkflowStatus(p.user, p.repo, p.workflow)
  },
  {
    path: "/github/commit-activity/:interval/:user/:repo",
    load: async ({ params: p, query }) => {
      const data = await fetchGithubCommitActivity(p.user, p.repo, p.interval, optional(query.branch));
      const count = formatMetric(data.count);
      return { ...data, message: data.unit ? `${count}/${data.unit}` : count };
    }
  },
  { path: "/github/languages/top/:user/:repo", load: ({ params: p }) => fetchGithubTopLanguage(p.user, p.repo) },
  {
    path: "/github/hacktoberfest/:year/:user/:repo",
    load: ({ params: p, query }) => fetchGithubHacktoberfest(p.user, p.repo, p.year, optional(query.suggestion_label))
  }
];
