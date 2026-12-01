import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchOutageDeckStatus } from "./outagedeck.js";

test("renders each public status with the expected color", async (t) => {
  let code;
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ data: { currentStatus: { code } } }));
  const cases = [
    ["operational", "operational", "brightgreen"],
    ["degraded", "degraded", "yellow"],
    ["partial_outage", "partial outage", "orange"],
    ["major_outage", "major outage", "red"],
    ["maintenance", "maintenance", "blue"],
    ["unknown", "unknown", "lightgrey"],
    ["unrecognized", "unknown", "lightgrey"],
  ];
  for (const [value, message, color] of cases) {
    code = value;
    assert.deepEqual(await fetchOutageDeckStatus("github"), { label: "status", message, color });
  }
  assert.equal(fetch.mock.calls[0].arguments[0], "https://outagedeck.com/api/v1/providers/github");
});

test("reports a missing or unavailable provider", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchOutageDeckStatus("missing"), /provider not found/);
  fetch.mock.mockImplementation(async () => new Response(null, { status: 503 }));
  await assert.rejects(fetchOutageDeckStatus("github"), /OutageDeck 503/);
});
