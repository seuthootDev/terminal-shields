import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchCondaDownloads, fetchCondaVersion } from "./conda.js";

const PANDAS = { latest_version: "2.2.3", files: [{ ndownloads: 20_000_000 }, { ndownloads: 5_000_000 }, {}] };

test("conda reads latest_version and sums file downloads", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(PANDAS));
  assert.deepEqual(await fetchCondaVersion("conda-forge", "pandas"), { label: "conda", message: "v2.2.3", color: "blue" });
  assert.deepEqual(await fetchCondaDownloads("conda-forge", "pandas"), { label: "downloads", message: "25M", color: "brightgreen" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.anaconda.org/package/conda-forge/pandas");
});

test("conda reports missing packages and invalid names", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({}));
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchCondaVersion("conda-forge", "missing"), /not found/);
  await assert.rejects(fetchCondaVersion("conda-forge", "pandas"), /no version found/);
  await assert.rejects(fetchCondaDownloads("conda-forge", "pandas"), /no download count/);
  await assert.rejects(fetchCondaDownloads("..", "x"), /invalid/);
});
