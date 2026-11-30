// Small Shields-style helpers shared by the registry badges in src/badges/.

const PRERELEASE = /[-.+]?(alpha|beta|rc|pre|preview|dev|snapshot|canary|nightly)/i;

/** Shields `addv`: prefix a "v" when the version starts with a digit. */
export function addV(version) {
  const v = String(version ?? "").trim();
  return /^\d/.test(v) ? `v${v}` : v;
}

/** Shields `versionColor`: pre-releases and 0.x are orange, everything else blue. */
export function versionColor(version) {
  const v = String(version ?? "").trim().replace(/^v/i, "");
  if (/^0\./.test(v) || PRERELEASE.test(v)) return "orange";
  return "blue";
}

export function versionBadge(label, version) {
  return { label, message: addV(version), color: versionColor(version) };
}

/** Shields `downloadCount` colour scale. */
export function downloadColor(count) {
  if (!(count > 0)) return "red";
  if (count < 10) return "yellow";
  if (count < 100) return "yellowgreen";
  if (count < 1000) return "green";
  return "brightgreen";
}

/** Compares dotted numeric versions ("1.31.10" > "1.30.8"). */
export function compareNumericVersions(a, b) {
  const pa = String(a).replace(/^v/i, "").split(".").map(Number);
  const pb = String(b).replace(/^v/i, "").split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (diff) return diff;
  }
  return 0;
}

/** Highest strict `X.Y.Z` (optionally `v`-prefixed) entry, or undefined. */
export function highestSemver(versions) {
  return versions
    .filter((v) => /^v?\d+\.\d+\.\d+$/.test(String(v)))
    .sort(compareNumericVersions)
    .at(-1);
}

export const JSON_HEADERS = { Accept: "application/json", "User-Agent": "terminal-shields" };
