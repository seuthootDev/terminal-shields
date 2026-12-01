import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubDeployment } from "./github-deployments.js";

test("deployment badge reads the latest status of the latest deployment", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async (url) =>
    String(url).includes("/statuses") ? Response.json([{ state: "success" }]) : Response.json([{ id: 7 }])
  );
  assert.deepEqual(await fetchGithubDeployment("u", "r", "github-pages"), {
    label: "state",
    message: "success",
    color: "brightgreen"
  });
  assert.equal(
    fetch.mock.calls[0].arguments[0],
    "https://api.github.com/repos/u/r/deployments?environment=github-pages&per_page=1"
  );
  assert.equal(fetch.mock.calls[1].arguments[0], "https://api.github.com/repos/u/r/deployments/7/statuses?per_page=1");
});

test("deployment badge reports missing environments and repos", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json([]));
  await assert.rejects(fetchGithubDeployment("u", "r", "nowhere"), /no deployments found/);
  fetch.mock.mockImplementation(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubDeployment("u", "missing", "prod"), /repo not found/);
});
