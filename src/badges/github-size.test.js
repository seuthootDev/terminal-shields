import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubFileSize, formatBytes } from "./github-size.js";

test("formatBytes is 1000-based with 3 significant digits", () => {
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(12345), "12.3 kB");
  assert.equal(formatBytes(1200), "1.2 kB");
  assert.equal(formatBytes(4_560_000), "4.56 MB");
});

test("file size reads the contents API, with nested paths and ?branch=", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ type: "file", size: 8480 }));
  assert.deepEqual(await fetchGithubFileSize("u", "r", "src/my file.js", "dev"), {
    label: "size",
    message: "8.48 kB",
    color: "blue"
  });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/u/r/contents/src/my%20file.js?ref=dev");
});

test("file size rejects directories and missing files", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json([{ type: "file" }]));
  await assert.rejects(fetchGithubFileSize("u", "r", "src"), /not a regular file/);
  fetch.mock.mockImplementation(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubFileSize("u", "r", "missing.js"), /not found/);
});
