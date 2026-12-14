import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { fetchNpmVersion } from "./npm.js";

const TAGS = {
  latest: "18.3.1",
  next: "19.0.0-rc-a19a8ab4-20240510",
  canary: "19.1.0-canary-1",
  zero: "0.4.2",
  prefixed: "v2.0.0"
};

const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});

function mockRegistry(tags = TAGS) {
  globalThis.fetch = async () => new Response(JSON.stringify(tags), { status: 200 });
}

test("a stable latest version is a blue npm badge", async () => {
  mockRegistry();
  assert.deepEqual(await fetchNpmVersion("react"), { label: "npm", message: "v18.3.1", color: "blue" });
});

test("pre-release dist-tags are orange and keep the npm@tag label", async () => {
  mockRegistry();
  assert.deepEqual(await fetchNpmVersion("react", "next"), {
    label: "npm@next",
    message: "v19.0.0-rc-a19a8ab4-20240510",
    color: "orange"
  });
  assert.equal((await fetchNpmVersion("react", "canary")).color, "orange");
});

test("a 0.x version is orange", async () => {
  mockRegistry();
  assert.deepEqual(await fetchNpmVersion("react", "zero"), { label: "npm@zero", message: "v0.4.2", color: "orange" });
});

test("a version that already starts with v gets no second v", async () => {
  mockRegistry();
  assert.equal((await fetchNpmVersion("react", "prefixed")).message, "v2.0.0");
});

test("an unknown dist-tag still throws", async () => {
  mockRegistry();
  await assert.rejects(fetchNpmVersion("react", "nope"), /tag 'nope' not found/);
});
