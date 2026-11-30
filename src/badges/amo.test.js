import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchAmoUsers, fetchAmoVersion } from "./amo.js";

test("amo reads the current version and daily users", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ current_version: { version: "1.58.0" }, average_daily_users: 9_800_000 })
  );
  assert.deepEqual(await fetchAmoVersion("ublock-origin"), { label: "mozilla add-on", message: "v1.58.0", color: "blue" });
  assert.deepEqual(await fetchAmoUsers("ublock-origin"), { label: "users", message: "9.8M", color: "brightgreen" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://addons.mozilla.org/api/v5/addons/addon/ublock-origin/");
});

test("amo reports missing add-ons and bad responses", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({}));
  fetch.mock.mockImplementationOnce(async () => Response.json({ detail: "Not found." }, { status: 404 }));
  await assert.rejects(fetchAmoVersion("missing"), /not found/);
  await assert.rejects(fetchAmoVersion("x"), /no version found/);
  await assert.rejects(fetchAmoUsers("x"), /no user count/);
});
