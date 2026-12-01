import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubLabel } from "./github-labels.js";

test("label badge uses the label name and colour", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ name: "good first issue", color: "7057ff" }));
  assert.deepEqual(await fetchGithubLabel("u", "r", "good first issue"), {
    label: "label",
    message: "good first issue",
    color: "7057ff"
  });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/u/r/labels/good%20first%20issue");
});

test("label badge reports a missing label", async (t) => {
  t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubLabel("u", "r", "nope"), /label not found/);
});
