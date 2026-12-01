# Badges

Each live badge is a file in this folder. Files are loaded automatically (tests excluded), so adding a badge never touches `src/server.js`, and badge PRs don't conflict with each other.

A file default-exports an array of routes. `load(req)` returns `{ label, message, color }` (optionally `logo`, `maxAge`); the server handles theme, `?label=`, `?color=`, `?logo=`, `?cacheSeconds=` and errors.

```js
// src/badges/nuget-version.js
const HEADERS = { Accept: "application/json", "User-Agent": "terminal-shields" };

export async function fetchNugetVersion(pkg) {
  const res = await fetch(`https://api.nuget.org/v3-flatcontainer/${encodeURIComponent(pkg.toLowerCase())}/index.json`, { headers: HEADERS });
  if (res.status === 404) throw new Error("package not found");
  if (!res.ok) throw new Error(`NuGet ${res.status}`);
  const { versions } = await res.json();
  const version = versions?.filter((v) => !v.includes("-")).at(-1);
  if (!version) throw new Error("no version found");
  return { label: "nuget", message: `v${version}`, color: "blue" };
}

export default [
  { path: "/nuget/v/:package", load: ({ params }) => fetchNugetVersion(params.package) }
];
```

Guidelines:

- **One new badge = one new file**, named after the route (`pypi-typing.js`, `homebrew-installs.js`). Keep the fetcher in the same file. Reuse helpers from `src/` (for example `formatMetric` / `formatDownloads` in `src/format.js`) instead of editing shared modules.
- Put a test next to it (`nuget-version.test.js`) with `fetch` mocked: one success case, one missing/invalid case.
- Throw an `Error` with a short message (`package not found`); it is shown as the error badge.
- Add the route to the **Live services** list in the main `README.md`.
