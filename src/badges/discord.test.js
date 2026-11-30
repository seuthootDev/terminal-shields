import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchDiscordOnline } from "./discord.js";

test("discord shows online members from the widget", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ presence_count: 1234 }));
  assert.deepEqual(await fetchDiscordOnline("81384788765712384"), { label: "chat", message: "1.2k online", color: "brightgreen" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://discord.com/api/v10/guilds/81384788765712384/widget.json");
});

test("discord reports disabled widgets, unknown servers and invalid ids", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ message: "Unknown Guild" }, { status: 404 }));
  fetch.mock.mockImplementationOnce(async () => Response.json({ message: "Widget Disabled", code: 50004 }, { status: 403 }));
  await assert.rejects(fetchDiscordOnline("102860784329052160"), /widget disabled/);
  await assert.rejects(fetchDiscordOnline("123456789"), /invalid server/);
  await assert.rejects(fetchDiscordOnline("abc"), /invalid server id/);
});
