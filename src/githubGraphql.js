import { githubHeaders } from "./github.js";

// Shared GitHub GraphQL helper for the sponsors, discussions and gist stars badges.
// This file has no routes of its own; it exports an empty array so the badge loader accepts it.

/** POST a GraphQL query. Needs GITHUB_TOKEN; a NOT_FOUND error throws `${notFound}`. Returns `data`. */
export async function githubGraphql(query, variables, notFound = "not found") {
  if (!process.env.GITHUB_TOKEN?.trim()) throw new Error("GITHUB_TOKEN required");
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...githubHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables })
  });
  if (!res.ok) throw new Error(`GitHub API ${res.status}`);
  const { data, errors } = await res.json();
  if (errors?.length) {
    if (errors.some((e) => e.type === "NOT_FOUND")) throw new Error(notFound);
    throw new Error(errors[0].message ?? "GitHub GraphQL error");
  }
  return data;
}

