import { licenseColor } from "../npm.js";
import { fetchPypiJson } from "../pypiJson.js";

// Trove classifier names -> SPDX ids for the common licenses.
const CLASSIFIER_SPDX = {
  "Apache Software License": "Apache-2.0",
  "MIT License": "MIT",
  "MIT No Attribution License (MIT-0)": "MIT-0",
  "BSD License": "BSD",
  "ISC License (ISCL)": "ISC",
  "Mozilla Public License 2.0 (MPL 2.0)": "MPL-2.0",
  "GNU General Public License v2 (GPLv2)": "GPL-2.0",
  "GNU General Public License v3 (GPLv3)": "GPL-3.0",
  "GNU General Public License v2 or later (GPLv2+)": "GPL-2.0-or-later",
  "GNU General Public License v3 or later (GPLv3+)": "GPL-3.0-or-later",
  "GNU Lesser General Public License v2 (LGPLv2)": "LGPL-2.0",
  "GNU Lesser General Public License v3 (LGPLv3)": "LGPL-3.0",
  "GNU Lesser General Public License v2 or later (LGPLv2+)": "LGPL-2.0-or-later",
  "GNU Lesser General Public License v3 or later (LGPLv3+)": "LGPL-3.0-or-later",
  "GNU Affero General Public License v3": "AGPL-3.0",
  "GNU Affero General Public License v3 or later (AGPLv3+)": "AGPL-3.0-or-later",
  "Python Software Foundation License": "PSF-2.0",
  "The Unlicense (Unlicense)": "Unlicense",
  "Eclipse Public License 2.0 (EPL-2.0)": "EPL-2.0"
};

const MAX_LICENSE_TEXT = 40; // longer `info.license` values are usually the full license text

/** License names for a PyPI `info` object, in Shields' order of preference. */
export function pypiLicenses(info = {}) {
  const expression = String(info.license_expression ?? "").trim();
  if (expression) return [expression];

  const fromClassifiers = (info.classifiers ?? [])
    .filter((c) => c.startsWith("License :: OSI Approved :: "))
    .map((c) => c.split(" :: ").at(-1).trim())
    .map((name) => CLASSIFIER_SPDX[name] ?? name.replace(/ License$/, ""));
  if (fromClassifiers.length) return [...new Set(fromClassifiers)];

  const text = String(info.license ?? "").trim();
  if (text && text.length <= MAX_LICENSE_TEXT && !text.includes("\n") && text.toUpperCase() !== "UNKNOWN") return [text];
  return [];
}

export async function fetchPypiLicense(pkg) {
  const { info } = await fetchPypiJson(pkg);
  const licenses = pypiLicenses(info);
  return { label: "license", message: licenses.length ? licenses.join(", ") : "unknown", color: licenseColor(licenses) };
}

export default [{ path: "/pypi/l/:pkg", load: ({ params }) => fetchPypiLicense(params.pkg) }];
