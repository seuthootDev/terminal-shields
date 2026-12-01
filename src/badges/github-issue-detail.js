import { formatMetric, formatRelativeDate } from "../format.js";
import { githubGet } from "../github.js";

// Issue/PR detail badges (title, author, label, comments, age, last update, milestone).
// The `state` property lives in ../badges/github.js; all share GET /repos/:user/:repo/issues/:number,
// which also answers for pull requests.

const PROPERTIES = {
  title: (json, { kind, number }) => ({
    label: `${"pull_request" in json || kind === "pulls" ? "pull request" : "issue"} ${number}`,
    message: json.title,
    color: "blue"
  }),
  author: (json) => ({ label: "author", message: json.user?.login ?? "ghost", color: "blue" }),
  label: (json) => {
    const labels = json.labels ?? [];
    if (!labels.length) return { label: "label", message: "no labels", color: "lightgrey" };
    return { label: "label", message: labels.map((l) => l.name).join(" | "), color: labels[0].color || "blue" };
  },
  comments: (json) => ({ label: "comments", message: formatMetric(json.comments ?? 0), color: "blue" }),
  age: (json, { now }) => ({ label: "created", message: formatRelativeDate(new Date(json.created_at), now), color: "blue" }),
  "last-update": (json, { now }) => ({
    label: "updated",
    message: formatRelativeDate(new Date(json.updated_at), now),
    color: "blue"
  }),
  milestone: (json) =>
    json.milestone?.title
      ? { label: "milestone", message: json.milestone.title, color: "blue" }
      : { label: "milestone", message: "no milestone", color: "lightgrey" }
};

export async function fetchGithubIssueDetail(user, repo, kind, property, number, now = new Date()) {
  const render = PROPERTIES[property];
  if (!render) throw new Error("unknown property");
  if (kind !== "issues" && kind !== "pulls") throw new Error("kind must be issues or pulls");
  if (!/^\d+$/.test(String(number))) throw new Error("invalid number");
  const { json } = await githubGet(
    `/repos/${encodeURIComponent(user)}/${encodeURIComponent(repo)}/issues/${number}`,
    "issue, pull request or repo not found"
  );
  if (kind === "pulls" && !("pull_request" in json)) throw new Error("issue, pull request or repo not found");
  return render(json, { kind, number, now });
}

export default Object.keys(PROPERTIES).map((property) => ({
  path: `/github/:kind(issues|pulls)/detail/${property}/:user/:repo/:number(\\d+)`,
  load: ({ params: p }) => fetchGithubIssueDetail(p.user, p.repo, p.kind, property, p.number)
}));
