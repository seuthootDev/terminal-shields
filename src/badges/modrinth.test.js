import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchModrinthDownloads } from "./modrinth.js";

test("formats the total project downloads", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ slug: "sodium", id: "AANobbMI", downloads: 261374965 }));
  assert.deepEqual(await fetchModrinthDownloads("sodium"),
    { label: "downloads", message: "261M", color: "brightgreen" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.modrinth.com/v2/project/sodium");
});

test("reports a missing project or an invalid response", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchModrinthDownloads("missing"), /project not found/);
  fetch.mock.mockImplementation(async () => Response.json({ slug: "odd" }));
  await assert.rejects(fetchModrinthDownloads("odd"), /invalid Modrinth response/);
  fetch.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  await assert.rejects(fetchModrinthDownloads("sodium"), /Modrinth 503/);
});
