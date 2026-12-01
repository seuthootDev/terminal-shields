import { formatMetric } from "../format.js";
import { githubGraphql } from "../githubGraphql.js";

export async function fetchGithubSponsors(user) {
  const data = await githubGraphql(
    "query($login: String!) { repositoryOwner(login: $login) { ... on Sponsorable { sponsors { totalCount } } } }",
    { login: user },
    "user not found"
  );
  const owner = data?.repositoryOwner;
  if (!owner) throw new Error("user not found");
  return { label: "sponsors", message: formatMetric(owner.sponsors?.totalCount ?? 0), color: "blue" };
}

export default [{ path: "/github/sponsors/:user", load: ({ params }) => fetchGithubSponsors(params.user) }];
