import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchDockerVersion } from "./docker-version.js";

test("docker version picks the highest semver tag", async (t) => {
  const tags = ["latest", "1.31", "1.30.8", "1.31.10", "1.31.10-alpine", "mainline"];
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ results: tags.map((name) => ({ name })) }));
  assert.deepEqual(await fetchDockerVersion("_", "nginx"), { label: "version", message: "v1.31.10", color: "blue" });
  assert.match(fetch.mock.calls[0].arguments[0], /repositories\/library\/nginx\/tags\?page_size=100/);
});

test("docker version falls back to latest and reports missing repositories", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ results: [{ name: "latest" }, { name: "edge" }] }));
  assert.equal((await fetchDockerVersion("me", "app")).message, "latest");
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchDockerVersion("me", "missing"), /not found/);
  fetch.mock.mockImplementationOnce(async () => Response.json({ results: [] }));
  await assert.rejects(fetchDockerVersion("me", "empty"), /no tags found/);
});
