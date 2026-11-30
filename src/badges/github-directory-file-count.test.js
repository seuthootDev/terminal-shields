import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchGithubDirectoryFileCount } from "./github-directory-file-count.js";

const ENTRIES = [
  { name: "a.js", type: "file" },
  { name: "b.md", type: "file" },
  { name: "lib", type: "dir" }
];

test("directory file count counts entries, with type and extension filters", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json(ENTRIES));
  assert.deepEqual(await fetchGithubDirectoryFileCount("u", "r"), { label: "files", message: "3", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://api.github.com/repos/u/r/contents/");
  assert.equal((await fetchGithubDirectoryFileCount("u", "r", "src/lib", { type: "dir" })).message, "1");
  assert.equal(fetch.mock.calls[1].arguments[0], "https://api.github.com/repos/u/r/contents/src/lib");
  assert.equal((await fetchGithubDirectoryFileCount("u", "r", "", { type: "file", extension: "js" })).message, "1");
});

test("directory file count rejects files, bad filters and missing paths", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ type: "file" }));
  await assert.rejects(fetchGithubDirectoryFileCount("u", "r", "README.md"), /not a directory/);
  await assert.rejects(fetchGithubDirectoryFileCount("u", "r", "", { type: "link" }), /type must be/);
  await assert.rejects(fetchGithubDirectoryFileCount("u", "r", "", { extension: "js" }), /extension needs type=file/);
  fetch.mock.mockImplementation(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchGithubDirectoryFileCount("u", "r", "missing"), /not found/);
});
