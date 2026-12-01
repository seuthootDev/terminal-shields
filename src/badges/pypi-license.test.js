import assert from "node:assert/strict";
import { test } from "node:test";

import { fetchPypiLicense, pypiLicenses } from "./pypi-license.js";

test("pypiLicenses prefers the SPDX expression, then classifiers, then a short license field", () => {
  assert.deepEqual(pypiLicenses({ license_expression: "MIT", license: "BSD" }), ["MIT"]);
  assert.deepEqual(
    pypiLicenses({ classifiers: ["License :: OSI Approved :: Apache Software License"], license: "whatever" }),
    ["Apache-2.0"]
  );
  assert.deepEqual(pypiLicenses({ classifiers: ["License :: OSI Approved :: Zope Public License"] }), ["Zope Public"]);
  assert.deepEqual(pypiLicenses({ license: "BSD-3-Clause" }), ["BSD-3-Clause"]);
  assert.deepEqual(pypiLicenses({ license: "Copyright (c) 2020 someone\n\nPermission is hereby granted..." }), []);
  assert.deepEqual(pypiLicenses({ license: "UNKNOWN" }), []);
});

test("pypi license reads the package JSON", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () =>
    Response.json({ info: { license_expression: null, license: "Apache-2.0", classifiers: ["License :: OSI Approved :: Apache Software License"] } })
  );
  assert.deepEqual(await fetchPypiLicense("requests"), { label: "license", message: "Apache-2.0", color: "green" });
  assert.equal(fetch.mock.calls[0].arguments[0], "https://pypi.org/pypi/requests/json");
});

test("pypi license reports missing packages and unknown licenses", async (t) => {
  const fetch = t.mock.method(globalThis, "fetch", async () => Response.json({ info: { classifiers: [] } }));
  fetch.mock.mockImplementationOnce(async () => new Response(null, { status: 404 }));
  await assert.rejects(fetchPypiLicense("missing"), /package not found/);
  assert.deepEqual(await fetchPypiLicense("nolicense"), { label: "license", message: "unknown", color: "lightgrey" });
});
