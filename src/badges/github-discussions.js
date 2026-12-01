import { formatMetric } from "../format.js";
import { githubGraphql } from "../githubGraphql.js";

export async function fetchGithubDiscussions(user, repo) {
  const data = await githubGraphql(
    "query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) { discussions { totalCount } } }",
    { owner: user, name: repo },
    "repo not found"
  );
  if (!data?.repository) throw new Error("repo not found");
  return { label: "discussions", message: `${formatMetric(data.repository.discussions.totalCount)} total`, color: "blue" };
}

export default [
  { path: "/github/discussions/:user/:repo", load: ({ params: p }) => fetchGithubDiscussions(p.user, p.repo) }
];
