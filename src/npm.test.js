import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchNpmVersion } from "./npm.js";

async function badgeColor(version) {
  const original = globalThis.fetch;
  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    json: async () => ({ latest: version }),
  });
  try {
    return (await fetchNpmVersion("some-package")).color;
  } finally {
    globalThis.fetch = original;
  }
}

test("npm version badge color follows the version", async () => {
  assert.equal(await badgeColor("1.2.3"), "blue");
  assert.equal(await badgeColor("1.2.3-beta.1"), "orange");
  assert.equal(await badgeColor("0.4.0"), "yellow");
});
