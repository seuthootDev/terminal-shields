import assert from "node:assert/strict";
import { test } from "node:test";
import { fetchLiberapayReceiving } from "./liberapay.js";

test("shows the weekly amount received", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ username: "Liberapay", receiving: { amount: "849.38", currency: "EUR" } }));
  assert.deepEqual(await fetchLiberapayReceiving("Liberapay"),
    { label: "receives", message: "849.38 EUR/week", color: "brightgreen" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://liberapay.com/Liberapay/public.json");
});

test("shows anonymous when the income is hidden", async (t) => {
  t.mock.method(globalThis, "fetch", async () => Response.json({ username: "shy", receiving: null }));
  assert.deepEqual(await fetchLiberapayReceiving("shy"),
    { label: "receives", message: "anonymous", color: "lightgrey" });
});

test("reports a missing entity", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchLiberapayReceiving("missing"), /entity not found/);
  fetch.mock.mockImplementation(async () => new Response(null, { status: 500 }));
  await assert.rejects(fetchLiberapayReceiving("Liberapay"), /Liberapay 500/);
});
