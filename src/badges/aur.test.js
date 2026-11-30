import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchAurVersion, fetchAurVotes } from "./aur.js";

test("aur reads Version and NumVotes from the RPC info endpoint", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ resultcount: 1, results: [{ Name: "yay", Version: "13.1.0-1", NumVotes: 2651, OutOfDate: null }] })
  );
  assert.deepEqual(await fetchAurVersion("yay"), { label: "aur", message: "v13.1.0-1", color: "blue" });
  assert.deepEqual(await fetchAurVotes("yay"), { label: "votes", message: "2.7k", color: "blue" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://aur.archlinux.org/rpc/v5/info?arg[]=yay");
});

test("aur marks out-of-date packages and reports missing ones", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ resultcount: 0, results: [] }));
  fetch.mock.mockImplementationOnce(async () => Response.json({ results: [{ Version: "1.0-1", OutOfDate: 1700000000 }] }));
  assert.equal((await fetchAurVersion("old")).color, "orange");
  await assert.rejects(fetchAurVersion("missing"), /not found/);
  await assert.rejects(fetchAurVotes("missing"), /not found/);
});
