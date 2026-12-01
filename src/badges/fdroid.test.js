import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchFdroidVersion } from "./fdroid.js";

test("f-droid shows the suggested version", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      suggestedVersionCode: 1019001,
      packages: [
        { versionName: "1.20.0-alpha1", versionCode: 1020001 },
        { versionName: "1.19.1", versionCode: 1019001 }
      ]
    })
  );
  assert.deepEqual(await fetchFdroidVersion("org.fdroid.fdroid"), { label: "f-droid", message: "v1.19.1", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://f-droid.org/api/v1/packages/org.fdroid.fdroid");
});

test("f-droid reports missing apps and invalid ids", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ packages: [] }));
  fetch.mock.mockImplementationOnce(async () => Response.json({ error: "NOT_FOUND" }, { status: 404 }));
  await assert.rejects(fetchFdroidVersion("zzz.nope"), /not found/);
  await assert.rejects(fetchFdroidVersion("org.example.app"), /no version found/);
  await assert.rejects(fetchFdroidVersion("noDots"), /invalid/);
});
