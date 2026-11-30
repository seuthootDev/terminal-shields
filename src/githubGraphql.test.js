import assert from "node:assert/strict";
import { test } from "node:test";

import { githubGraphql } from "./githubGraphql.js";

const withToken = (t, token = "test-token") => {
  const previous = process.env.GITHUB_TOKEN;
  if (token === null) delete process.env.GITHUB_TOKEN;
  else process.env.GITHUB_TOKEN = token;
  t.after(() => (previous === undefined ? delete process.env.GITHUB_TOKEN : (process.env.GITHUB_TOKEN = previous)));
};

test("graphql needs GITHUB_TOKEN and does not call the API without it", async (t) => {
  withToken(t, null);
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({}));
  await assert.rejects(githubGraphql("{ viewer { login } }"), /GITHUB_TOKEN required/);
  assert.equal(fetch.mock.callCount(), 0);
});

test("graphql posts the query with the token and maps errors", async (t) => {
  withToken(t);
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ data: { viewer: { login: "me" } } }));
  assert.deepEqual(await githubGraphql("{ viewer { login } }", { a: 1 }), { viewer: { login: "me" } });
  const [url, init] = fetch.mock.calls[0].arguments;
  assert.equal(url, "https://api.github.com/graphql");
  assert.equal(init.method, "POST");
  assert.equal(init.headers.Authorization, "Bearer test-token");
  assert.deepEqual(JSON.parse(init.body).variables, { a: 1 });

  fetch.mock.mockImplementation(async () => Response.json({ errors: [{ type: "NOT_FOUND", message: "nope" }] }));
  await assert.rejects(githubGraphql("{}", {}, "thing not found"), /thing not found/);
  fetch.mock.mockImplementation(async () => Response.json({ errors: [{ message: "boom" }] }));
  await assert.rejects(githubGraphql("{}"), /boom/);
});
