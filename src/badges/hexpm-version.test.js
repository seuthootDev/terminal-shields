import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchHexVersion } from "./hexpm-version.js";

test("hex version reads latest_stable_version", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ latest_stable_version: "1.7.14", latest_version: "1.8.0-rc.0" })
  );
  assert.deepEqual(await fetchHexVersion("phoenix"), { label: "hex", message: "v1.7.14", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://hex.pm/api/packages/phoenix");
});

test("hex version reports missing and invalid packages", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({}));
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchHexVersion("missing"), /not found/);
  await assert.rejects(fetchHexVersion("phoenix"), /no version found/);
  await assert.rejects(fetchHexVersion("Bad-Name"), /invalid/);
});
