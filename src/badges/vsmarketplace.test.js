import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchVsMarketplaceInstalls, fetchVsMarketplaceVersion } from "./vsmarketplace.js";

const PRE = [{ key: "Microsoft.VisualStudio.Code.PreRelease", value: "true" }];
const EXTENSION = {
  versions: [{ version: "2026.11.1", properties: PRE }, { version: "1.88.0", properties: [] }],
  statistics: [
    { statisticName: "install", value: 29_990_000 },
    { statisticName: "onpremDownloads", value: 10_000 }
  ]
};

test("vs marketplace reads the stable version and installs", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ results: [{ extensions: [EXTENSION] }] }));
  assert.deepEqual(await fetchVsMarketplaceVersion("ms-python.python"), { label: "vs marketplace", message: "v1.88.0", color: "blue" });
  assert.equal((await fetchVsMarketplaceVersion("ms-python.python", true)).message, "v2026.11.1");
  assert.deepEqual(await fetchVsMarketplaceInstalls("ms-python.python"), { label: "installs", message: "30M", color: "brightgreen" });

  const [url, init] = fetch.mock.calls[0].arguments;
  assert.match(url, /extensionquery$/);
  assert.equal(init.method, "POST");
  assert.deepEqual(JSON.parse(init.body), { filters: [{ criteria: [{ filterType: 7, value: "ms-python.python" }] }], flags: 914 });
});

test("vs marketplace reports missing extensions and invalid ids", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ results: [{ extensions: [] }] }));
  await assert.rejects(fetchVsMarketplaceVersion("zzz.nope"), /not found/);
  await assert.rejects(fetchVsMarketplaceInstalls("zzz.nope"), /not found/);
  await assert.rejects(fetchVsMarketplaceVersion("nodot"), /invalid/);
});
