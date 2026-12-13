# terminal-shields

Shields.io-style badges, drawn as a compact terminal one-liner.

Same URL idea as [Shields](https://shields.io). Different look: monospace, glow, content-width.

**Live:** [terminal-shields.vercel.app](https://terminal-shields.vercel.app) · includes a badge generator

[![build](https://terminal-shields.vercel.app/badge/build-passing-brightgreen)](https://terminal-shields.vercel.app)
[![stars](https://terminal-shields.vercel.app/github/stars/seuthootDev/terminal-shields)](https://github.com/seuthootDev/terminal-shields)
[![license](https://terminal-shields.vercel.app/github/license/seuthootDev/terminal-shields?logo=opensourceinitiative&theme=green)](./LICENSE)
[![npm](https://terminal-shields.vercel.app/npm/v/express)](https://terminal-shields.vercel.app)

## Stack — several badges in one terminal window

`/stack` draws up to 8 badges as prompt lines of a single terminal window. Each `b` is the path of a badge this service already serves (static or live), in display order:

![stack](https://terminal-shields.vercel.app/stack?b=%2Fgithub%2Fstars%2FseuthootDev%2Fterminal-shields%3Flogo%3Dgithub&b=%2Fnpm%2Fv%2Freact%3Flogo%3Dreact&b=%2Fbadge%2Fbuild-passing-brightgreen&b=%2Fgithub%2Flicense%2FseuthootDev%2Fterminal-shields&title=terminal-shields)

```
https://terminal-shields.vercel.app/stack?b=%2Fgithub%2Fstars%2FseuthootDev%2Fterminal-shields%3Flogo%3Dgithub&b=%2Fnpm%2Fv%2Freact%3Flogo%3Dreact&b=%2Fbadge%2Fbuild-passing-brightgreen&b=%2Fgithub%2Flicense%2FseuthootDev%2Fterminal-shields&title=terminal-shields
```

- **`b`** (repeat, 1–8): a badge path such as `/npm/v/react` or `/badge/build-passing-brightgreen`. URL-encode each value (`encodeURIComponent`) so it can carry its own query: `/npm/v/react?logo=react&label=react` becomes `b=%2Fnpm%2Fv%2Freact%3Flogo%3Dreact%26label%3Dreact`. Simple paths without `&` also work unencoded.
- **Per line** (inside `b`): `label`, `color`, `logo`, `logoColor`, `cacheSeconds` and the badge's own options, exactly as on the single badge.
- **Window** (on `/stack`): `theme` (`amber` default, `green`, `cyan` — sets the line style of every line), `bg` (any [`?bg=` preset](#background-bg) or hex; `powershell` / `cmd` get Windows-style window buttons, everything else macOS-style dots), `title` (window title, default `bash`, empty for none, max 60 chars), `blink=1`, `cacheSeconds`.
- A line that fails (unknown path, API error) shows `error: …` in its slot; the rest of the window still renders. The cursor sits on the last line only.
- Cache time is the shortest of the lines' cache times; a window with a failed line is not cached.
- Lines are resolved inside the service, never fetched over HTTP. `/endpoint`, `/website` and `/badge/dynamic/json` fetch a caller-supplied URL, so they cannot be stacked (nor can `/stack` itself).

## Examples

- code coverage: ![coverage](https://terminal-shields.vercel.app/badge/coverage-80%25-yellowgreen?theme=cyan)
- stable release: ![version](https://terminal-shields.vercel.app/badge/version-1.2.3-blue)
- package manager release: ![gem](https://terminal-shields.vercel.app/badge/gem-2.2.0-blue)
- dependencies: ![dependencies](https://terminal-shields.vercel.app/badge/dependencies-out_of_date-orange)
- static analysis grade: ![codacy](https://terminal-shields.vercel.app/badge/codacy-B-green)
- SemVer: ![semver](https://terminal-shields.vercel.app/badge/semver-2.0.0-blue)
- donations: ![receives](https://terminal-shields.vercel.app/badge/receives-2.00_USD%2Fweek-yellow)
- downloads: ![downloads](https://terminal-shields.vercel.app/badge/downloads-13k%2Fmonth-brightgreen)
- rating: ![rating](https://terminal-shields.vercel.app/badge/rating-4%2F5-brightgreen)
- uptime: ![uptime](https://terminal-shields.vercel.app/badge/uptime-100%25-brightgreen?theme=cyan)
- build status: ![build](https://terminal-shields.vercel.app/badge/build-passing-brightgreen)
- failing build: ![failing](https://terminal-shields.vercel.app/badge/build-failing-red)
- node engine: ![node](https://terminal-shields.vercel.app/badge/node-%3E%3D18-brightgreen)
- python: ![python](https://terminal-shields.vercel.app/badge/python-3.12-blue)
- custom hex color: ![made with](https://terminal-shields.vercel.app/badge/made_with-terminal--shields-8A2BE2)

Live GitHub / npm:

- repo stars: ![gh stars](https://terminal-shields.vercel.app/github/stars/badges/shields)
- repo license: ![gh license](https://terminal-shields.vercel.app/github/license/badges/shields)
- last commit: ![gh last commit](https://terminal-shields.vercel.app/github/last-commit/badges/shields)
- forks: ![gh forks](https://terminal-shields.vercel.app/github/forks/badges/shields)
- watchers: ![gh watchers](https://terminal-shields.vercel.app/github/watchers/badges/shields)
- followers: ![gh followers](https://terminal-shields.vercel.app/github/followers/badges/shields)
- contributors: ![gh contributors](https://terminal-shields.vercel.app/github/contributors/badges/shields)
- open issues: ![gh issues](https://terminal-shields.vercel.app/github/issues/badges/shields)
- open PRs: ![gh PRs](https://terminal-shields.vercel.app/github/issues-pr/badges/shields)
- draft PRs: ![gh draft PRs](https://terminal-shields.vercel.app/github/issues-pr/badges/shields?draft=true)
- PR state: ![gh PR state](https://terminal-shields.vercel.app/github/pulls/detail/state/badges/shields/12232)
- issue state: ![gh issue state](https://terminal-shields.vercel.app/github/issues/detail/state/badges/shields/979)
- branches: ![gh branches](https://terminal-shields.vercel.app/github/branches/badges/shields)
- repo size: ![gh repo size](https://terminal-shields.vercel.app/github/repo-size/badges/shields)
- latest release: ![gh release](https://terminal-shields.vercel.app/github/v/release/badges/shields)
- Actions build: ![gh workflow](https://terminal-shields.vercel.app/github/actions/workflow/status/badges/shields/deploy-docs.yml)
- commit activity: ![gh commit activity](https://terminal-shields.vercel.app/github/commit-activity/m/badges/shields)
- top language: ![gh top language](https://terminal-shields.vercel.app/github/languages/top/badges/shields)
- Hacktoberfest: ![hacktoberfest](https://terminal-shields.vercel.app/github/hacktoberfest/2026/badges/shields?suggestion_label=hacktoberfest)
- Codecov coverage: ![codecov](https://terminal-shields.vercel.app/codecov/c/github/codecov/example-python)
- WakaTime repo time: ![wakatime](https://terminal-shields.vercel.app/wakatime/github/wakatime/sublime-wakatime)
- live demo: ![live demo](https://terminal-shields.vercel.app/website?url=https%3A%2F%2Fterminal-shields.vercel.app)
- npm package: ![npm](https://terminal-shields.vercel.app/npm/v/express)
- scoped npm: ![babel](https://terminal-shields.vercel.app/npm/v/@babel/core)
- npm downloads: ![npm downloads](https://terminal-shields.vercel.app/npm/dm/express)
- npm license: ![npm license](https://terminal-shields.vercel.app/npm/l/express)
- Homebrew formula version: ![homebrew](https://terminal-shields.vercel.app/homebrew/v/git)
- PyPI package: ![pypi](https://terminal-shields.vercel.app/pypi/v/requests)
- Open VSX extension version: ![open vsx](https://terminal-shields.vercel.app/open-vsx/v/esbenp/prettier-vscode)
- PyPI downloads: ![pypi downloads](https://terminal-shields.vercel.app/pypi/dm/requests)
- NuGet package: ![nuget](https://terminal-shields.vercel.app/nuget/v/newtonsoft.json)
- CRAN package version: ![cran](https://terminal-shields.vercel.app/cran/v/ggplot2)
- Docker pulls: ![docker pulls](https://terminal-shields.vercel.app/docker/pulls/_/alpine)
- Maven Central artifact version: ![maven-central](https://terminal-shields.vercel.app/maven-central/v/org.apache.commons/commons-lang3)
- Docker last updated: ![docker last updated](https://terminal-shields.vercel.app/docker/last-updated/_/alpine)
- custom JSON endpoint: ![endpoint](https://terminal-shields.vercel.app/endpoint?url=https%3A%2F%2Fshields.redsparr0w.com%2F2473%2Fmonday)
- endpoint with message override: ![endpoint override](https://terminal-shields.vercel.app/endpoint?url=https%3A%2F%2Fshields.redsparr0w.com%2F2473%2Fmonday&message=custom%20message)
- dynamic JSON: ![dynamic json](https://terminal-shields.vercel.app/badge/dynamic/json?url=https%3A%2F%2Fregistry.npmjs.org%2Fexpress%2Flatest&query=%24.version&label=express&prefix=v)

## Themes

| theme | line |
|-------|------|
| `amber` (default) | `$ stars: 128 █` |
| `green` | `>_ build [PASSING]` |
| `cyan` | `coverage [██████░░] 75%` |

![amber](https://terminal-shields.vercel.app/badge/stars-128-yellow?theme=amber)
![green](https://terminal-shields.vercel.app/badge/build-passing-brightgreen?theme=green)
![cyan](https://terminal-shields.vercel.app/badge/coverage-75%25-blue?theme=cyan)

### Background (`?bg=`)

Terminal window presets (independent of layout theme):

| bg | look |
|----|------|
| `ubuntu` | classic aubergine |
| `powershell` | blue console |
| `macos` | dark graphite |
| `cmd` | near-black |
| `matrix` | deep black-green |
| `gnome` / `dracula` / `solarized` / `nord` | popular terminal palettes |

Also accepts hex: `?bg=1a1a2e`

![ubuntu](https://terminal-shields.vercel.app/badge/shell-ubuntu-yellow?theme=amber&bg=ubuntu)
![powershell](https://terminal-shields.vercel.app/badge/shell-powershell-blue?theme=amber&bg=powershell)
![matrix](https://terminal-shields.vercel.app/badge/shell-matrix-brightgreen?theme=green&bg=matrix)

### Logos (`?logo=`) — Simple Icons, monochrome

Icons from [Simple Icons](https://simpleicons.org) are painted the **same color as the text** (terminal look). Use the icon slug (`qt`, `react`, `typescript`, …). Add `?logoColor=<colour>` to paint the logo in a different colour instead — a named colour (`?logoColor=red`) or a hex value (`?logoColor=00ff00`); a missing or unknown value keeps the text colour.

![qt](https://terminal-shields.vercel.app/badge/qml-41CD52?logo=qt&theme=amber)
![react](https://terminal-shields.vercel.app/badge/react-18-blue?logo=react&theme=amber)
![typescript](https://terminal-shields.vercel.app/badge/typescript-5-blue?logo=typescript&theme=amber)
![github](https://terminal-shields.vercel.app/github/stars/seuthootDev/terminal-shields?logo=github&theme=amber)
![node](https://terminal-shields.vercel.app/badge/node-%3E%3D18-brightgreen?logo=nodedotjs&theme=green)
![python](https://terminal-shields.vercel.app/badge/python-3.12-blue?logo=python&theme=amber)

```
https://terminal-shields.vercel.app/badge/qml-41CD52?logo=qt&theme=amber
https://terminal-shields.vercel.app/badge/react-18-blue?logo=react
```

Brand marks belong to their owners. See the [Simple Icons disclaimer](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md).

### Cursor blink (amber `█` only)

Add `?blink=1` for a SMIL opacity toggle on the block cursor. Works in GitHub README `<img>` tags (no JS).

![blink](https://terminal-shields.vercel.app/badge/build-passing-brightgreen?theme=amber&blink=1)

```
https://terminal-shields.vercel.app/badge/build-passing-brightgreen?theme=amber&blink=1
```

## Static badge

```
https://terminal-shields.vercel.app/badge/LABEL-MESSAGE-COLOR
https://terminal-shields.vercel.app/static/v1?label=LABEL&message=MESSAGE&color=COLOR
```

| URL input | Output |
|-----------|--------|
| `_` or `%20` | space |
| `__` | `_` |
| `--` | `-` |

```markdown
![build](https://terminal-shields.vercel.app/badge/build-passing-brightgreen)
![coverage](https://terminal-shields.vercel.app/badge/coverage-80%25-yellowgreen?theme=cyan)
![stars](https://terminal-shields.vercel.app/badge/stars-128-yellow?theme=amber)
![license](https://terminal-shields.vercel.app/github/license/USER/REPO?logo=opensourceinitiative&theme=green)
```

Named colors follow Shields (`brightgreen`, `green`, `yellow`, `orange`, `red`, `blue`, `grey`) and CSS color names (`purple`, `teal`, `navy`, etc.), plus hex (`8A2BE2`).

## Live services

```
https://terminal-shields.vercel.app/github/stars/:user/:repo
https://terminal-shields.vercel.app/github/license/:user/:repo
https://terminal-shields.vercel.app/github/last-commit/:user/:repo?branch=main
https://terminal-shields.vercel.app/github/forks/:user/:repo
https://terminal-shields.vercel.app/github/watchers/:user/:repo
https://terminal-shields.vercel.app/github/followers/:user
https://terminal-shields.vercel.app/github/contributors/:user/:repo
https://terminal-shields.vercel.app/github/issues/:user/:repo
https://terminal-shields.vercel.app/github/issues-pr/:user/:repo?draft=true
https://terminal-shields.vercel.app/github/:kind/detail/state/:user/:repo/:number
https://terminal-shields.vercel.app/github/branches/:user/:repo
https://terminal-shields.vercel.app/github/repo-size/:user/:repo
https://terminal-shields.vercel.app/github/v/release/:user/:repo
https://terminal-shields.vercel.app/github/actions/workflow/status/:user/:repo/:workflow
https://terminal-shields.vercel.app/github/commit-activity/:interval/:user/:repo?branch=main
https://terminal-shields.vercel.app/github/languages/top/:user/:repo
https://terminal-shields.vercel.app/github/hacktoberfest/:year/:user/:repo?suggestion_label=hacktoberfest
https://terminal-shields.vercel.app/codecov/c/github/:user/:repo
https://terminal-shields.vercel.app/github/v/tag/:user/:repo?sort=semver&filter=v1.*&include_prereleases
https://terminal-shields.vercel.app/github/v/release/:user/:repo?include_prereleases
https://terminal-shields.vercel.app/github/release-date/:user/:repo
https://terminal-shields.vercel.app/github/downloads/:user/:repo/total
https://terminal-shields.vercel.app/github/downloads/:user/:repo/:tag/total
https://terminal-shields.vercel.app/github/issues-closed/:user/:repo
https://terminal-shields.vercel.app/github/issues-pr-closed/:user/:repo
https://terminal-shields.vercel.app/github/created-at/:user/:repo
https://terminal-shields.vercel.app/github/stars/:user
https://terminal-shields.vercel.app/github/commits-since/:user/:repo/:version/:branch?
https://terminal-shields.vercel.app/github/package-json/v/:user/:repo?branch=main
https://terminal-shields.vercel.app/github/go-mod/go-version/:user/:repo?branch=main
https://terminal-shields.vercel.app/github/languages/count/:user/:repo
https://terminal-shields.vercel.app/github/languages/code-size/:user/:repo
https://terminal-shields.vercel.app/github/sponsors/:user
https://terminal-shields.vercel.app/liberapay/receives/:entity  (example: /liberapay/receives/Liberapay)
https://terminal-shields.vercel.app/github/discussions/:user/:repo
https://terminal-shields.vercel.app/github/check-runs/:user/:repo/:ref
https://terminal-shields.vercel.app/github/labels/:user/:repo/:name
https://terminal-shields.vercel.app/github/size/:user/:repo/:path?branch=main
https://terminal-shields.vercel.app/github/milestones/:state/:user/:repo
https://terminal-shields.vercel.app/github/directory-file-count/:user/:repo/:path?type=file&extension=js
https://terminal-shields.vercel.app/github/deployments/:user/:repo/:environment
https://terminal-shields.vercel.app/github/gist/last-commit/:gistId
https://terminal-shields.vercel.app/github/gist/stars/:gistId
https://terminal-shields.vercel.app/github/:kind/detail/:property/:user/:repo/:number  (title, author, label, comments, age, last-update, milestone)
https://terminal-shields.vercel.app/wakatime/user/:user
https://terminal-shields.vercel.app/outagedeck/status/:provider
https://terminal-shields.vercel.app/wakatime/user/:user/project/:project
https://terminal-shields.vercel.app/wakatime/github/:owner/:repo
https://terminal-shields.vercel.app/website?url=https://example.com
https://terminal-shields.vercel.app/wordpress/plugin/v/:slug
https://terminal-shields.vercel.app/npm/v/:package
https://terminal-shields.vercel.app/npm/v/@:scope/:package
https://terminal-shields.vercel.app/npm/v/:package/:tag
https://terminal-shields.vercel.app/npm/:interval/:package
https://terminal-shields.vercel.app/npm/l/:package
https://terminal-shields.vercel.app/pub/v/:package
https://terminal-shields.vercel.app/pypi/v/:package
https://terminal-shields.vercel.app/homebrew/v/:formula
https://terminal-shields.vercel.app/homebrew/cask/v/:cask  (example: /homebrew/cask/v/visual-studio-code)
https://terminal-shields.vercel.app/pypi/:interval/:package
https://terminal-shields.vercel.app/homebrew/installs/:period/:formula  (dm: 30 days, dq: 90 days, dy: 365 days)
https://terminal-shields.vercel.app/gem/v/:gem
https://terminal-shields.vercel.app/gem/dt/:gem  (example: /gem/dt/rails)
https://terminal-shields.vercel.app/nuget/v/:package
https://terminal-shields.vercel.app/cran/v/:pkg
https://terminal-shields.vercel.app/classicpress/:type/cp-version/:slug  (type: plugin or theme)
https://terminal-shields.vercel.app/hexpm/dt/:package
https://terminal-shields.vercel.app/docker/pulls/:user/:repo
https://terminal-shields.vercel.app/maven-central/v/:group/:artifact
https://terminal-shields.vercel.app/cocoapods/v/:pod  (example: /cocoapods/v/Alamofire)
https://terminal-shields.vercel.app/clojars/v/:clojar  (group/artifact or artifact, example: /clojars/v/metosin/reitit)
https://terminal-shields.vercel.app/react-native-directory/:package
https://terminal-shields.vercel.app/react-native-directory/@:scope/:package
https://terminal-shields.vercel.app/docker/last-updated/:user/:repo/:tag?
https://terminal-shields.vercel.app/docker/image-size/:user/:repo/:tag?
https://terminal-shields.vercel.app/open-vsx/v/:namespace/:extension
https://terminal-shields.vercel.app/open-vsx/dt/:namespace/:extension
https://terminal-shields.vercel.app/npm/dt/:package
https://terminal-shields.vercel.app/npm/types/:package
https://terminal-shields.vercel.app/npm/unpacked-size/:package
https://terminal-shields.vercel.app/node/v/:package
https://terminal-shields.vercel.app/bundlephobia/min/:package
https://terminal-shields.vercel.app/bundlephobia/minzip/:package
https://terminal-shields.vercel.app/jsdelivr/npm/:period/:package
https://terminal-shields.vercel.app/pypi/l/:package
https://terminal-shields.vercel.app/pypi/pyversions/:package
https://terminal-shields.vercel.app/pypi/status/:package
https://terminal-shields.vercel.app/pypi/format/:package
https://terminal-shields.vercel.app/pypi/types/:package
https://terminal-shields.vercel.app/pypi/wheel/:package
https://terminal-shields.vercel.app/pypi/implementation/:package
https://terminal-shields.vercel.app/crates/v/:crate
https://terminal-shields.vercel.app/crates/l/:crate  (example: /crates/l/serde)
https://terminal-shields.vercel.app/crates/d/:crate
https://terminal-shields.vercel.app/crates/dr/:crate
https://terminal-shields.vercel.app/docker/v/:user/:repo
https://terminal-shields.vercel.app/docker/stars/:user/:repo
https://terminal-shields.vercel.app/packagist/v/:vendor/:package
https://terminal-shields.vercel.app/packagist/dt/:vendor/:package
https://terminal-shields.vercel.app/nuget/dt/:package
https://terminal-shields.vercel.app/hexpm/v/:package
https://terminal-shields.vercel.app/conda/v/:channel/:package
https://terminal-shields.vercel.app/conda/d/:channel/:package
https://terminal-shields.vercel.app/aur/version/:package
https://terminal-shields.vercel.app/aur/votes/:package
https://terminal-shields.vercel.app/amo/v/:addon
https://terminal-shields.vercel.app/modrinth/dt/:projectId  (slug or ID, example: /modrinth/dt/sodium)
https://terminal-shields.vercel.app/amo/users/:addon
https://terminal-shields.vercel.app/visual-studio-marketplace/v/:extensionId
https://terminal-shields.vercel.app/visual-studio-marketplace/i/:extensionId
https://terminal-shields.vercel.app/f-droid/v/:appId
https://terminal-shields.vercel.app/discord/:serverId
https://terminal-shields.vercel.app/endpoint?url=https://example.com/badge.json
https://terminal-shields.vercel.app/badge/dynamic/json?url=https://example.com/data.json&query=$.version
```

Append `?label=` to any live service badge to replace its label, for example `/github/stars/USER/REPO?label=likes`. An empty or missing value keeps the service's own label. Append `?cacheSeconds=` to any live service badge to keep it cached longer, for example `/github/stars/USER/REPO?cacheSeconds=3600`. It can only raise the cache time above the 1800s default, up to one day (86400s); a smaller or invalid value is ignored.

```markdown
![stars](https://terminal-shields.vercel.app/github/stars/USER/REPO)
![license](https://terminal-shields.vercel.app/github/license/USER/REPO)
![last commit](https://terminal-shields.vercel.app/github/last-commit/USER/REPO)
![forks](https://terminal-shields.vercel.app/github/forks/USER/REPO)
![watchers](https://terminal-shields.vercel.app/github/watchers/USER/REPO)
![followers](https://terminal-shields.vercel.app/github/followers/USER)
![contributors](https://terminal-shields.vercel.app/github/contributors/USER/REPO)
![issues](https://terminal-shields.vercel.app/github/issues/USER/REPO)
![PRs](https://terminal-shields.vercel.app/github/issues-pr/USER/REPO)
![PR state](https://terminal-shields.vercel.app/github/pulls/detail/state/USER/REPO/1)
![branches](https://terminal-shields.vercel.app/github/branches/USER/REPO)
![repo size](https://terminal-shields.vercel.app/github/repo-size/USER/REPO)
![release](https://terminal-shields.vercel.app/github/v/release/USER/REPO)
![build](https://terminal-shields.vercel.app/github/actions/workflow/status/USER/REPO/ci.yml)
![commit activity](https://terminal-shields.vercel.app/github/commit-activity/m/USER/REPO)
![top language](https://terminal-shields.vercel.app/github/languages/top/USER/REPO)
![hacktoberfest](https://terminal-shields.vercel.app/github/hacktoberfest/2026/USER/REPO)
![codecov](https://terminal-shields.vercel.app/codecov/c/github/USER/REPO)
![wakatime](https://terminal-shields.vercel.app/wakatime/github/USER/REPO)
![live demo](https://terminal-shields.vercel.app/website?url=https%3A%2F%2Fyour-demo.example.com)
![npm](https://terminal-shields.vercel.app/npm/v/express)
![babel](https://terminal-shields.vercel.app/npm/v/@babel/core)
![downloads](https://terminal-shields.vercel.app/npm/dm/express)
![npm license](https://terminal-shields.vercel.app/npm/l/express)
![pypi](https://terminal-shields.vercel.app/pypi/v/requests)
![docker pulls](https://terminal-shields.vercel.app/docker/pulls/_/alpine)
![custom](https://terminal-shields.vercel.app/endpoint?url=https%3A%2F%2Fexample.com%2Fbadge.json)
![dynamic](https://terminal-shields.vercel.app/badge/dynamic/json?url=https%3A%2F%2Fexample.com%2Fdata.json&query=%24.version)
```

`github/last-commit` reports the tip commit's age the way GitHub itself phrases it: `today`, `yesterday`, `last sunday` (2–6 days back), then `N weeks/months/years ago`. `?branch=` picks a branch other than the default.

`github/watchers` reports subscriber count (GitHub's "Watch" button, not stargazers). `github/contributors` counts non-anonymous contributors; repos too large for GitHub to compute (e.g. NixOS/nixpkgs) show `repository too large` in grey. `github/issues`/`issues-pr` are open counts (green at zero, yellow otherwise); `issues-pr?draft=true` counts only draft PRs (`draft PRs`), `?draft=false` only ready ones. `github/pulls/detail/state/:user/:repo/:number` (or `issues/…`) shows one PR or issue's state like Shields: draft PRs read `draft` (grey) even though GitHub reports them as open; closed PRs are `merged` or `rejected`; issues closed as not planned or duplicate say so. `github/branches` counts branches. `github/v/release` reads the latest GitHub Release, falling back to the newest tag if the repo has no releases. `github/actions/workflow/status` takes the workflow file name (e.g. `ci.yml`) and colors by the most recent run's conclusion.

`github/commit-activity` counts commits in the last week / month / year (`w` / `m` / `y`) or all time (`t`), e.g. `58/month`. `?branch=` picks a branch other than the default. `github/languages/top` shows the repo's largest language and its share of bytes (`javascript: 99.8%`).

`github/hacktoberfest/:year` follows the October event (UTC): before it starts it counts down (`3 days to go`), during October it shows PRs opened that month plus days left, and afterwards `is over! (N PRs)`. Open issues carrying the `?suggestion_label=` label (default `hacktoberfest`) are listed before and during the event.

`wakatime/*` reads coding time from WakaTime's public badges, no API key needed. Take the user id (a UUID, not your username) from the badge snippet on your WakaTime profile, and project ids from "Project Badges" at [wakatime.com/share](https://wakatime.com/share); `wakatime/github/:owner/:repo` works for repos with WakaTime "Repo Badges" enabled.

`npm/dw`, `npm/dm`, `npm/dy` show weekly / monthly / yearly downloads (`475M/month`). Scoped packages work too: `/npm/dm/@babel/core`.

`npm/l` reads the latest version's license. SPDX expressions (`(MIT OR Apache-2.0)`) and legacy multi-license manifests (`MIT, GPL-2.0`) are both shown; copyleft-only licenses are orange, everything else green.

`pypi/v` shows the latest PyPI release; `pypi/dd`, `pypi/dw`, `pypi/dm` show daily / weekly / monthly downloads from [pypistats](https://pypistats.org).

`gem/v` shows the latest version returned by [RubyGems](https://rubygems.org/).
`nuget/v` shows the latest stable NuGet version.

`docker/pulls` and `docker/last-updated` read Docker Hub; use `_` as the user for official images (`/docker/pulls/_/alpine`). `last-updated` shows the newest push across all tags, or one tag's push when you append it (`/docker/last-updated/_/alpine/latest`).

`docker/image-size` shows the size reported by Docker Hub for a tag. It defaults to `latest` when the tag is omitted.

`endpoint` renders any JSON that follows the [Shields endpoint schema](https://shields.io/badges/endpoint-badge), so you can badge whatever data you host:

```json
{ "schemaVersion": 1, "label": "hello", "message": "sweet world", "color": "orange" }
```

`label`, `color`, `namedLogo` (a Simple Icons slug), `logoColor`, `isError` and `cacheSeconds` (300s minimum) are honored; `?theme=`, `?bg=`, `?logo=`, `?logoColor=`, `?color=` still override. `?message=` replaces the endpoint's message (URL-encode spaces and symbols) unless the payload sets `isError: true`; an empty `?message=` is rejected.

`badge/dynamic/json` fetches any JSON and picks a value with [JSONPath](https://github.com/JSONPath-Plus/JSONPath) (`?query=$.version`); multiple matches are joined with `, `. `?label=`, `?prefix=`, `?suffix=` and the usual `?color=`/`?theme=` apply. Like Shields, script expressions (`?()`) are disabled.

`website` pings the given `url` and renders `up` (green) or `down` (red) — pass `?upMessage=` / `?downMessage=` to relabel either state. It's the "live demo" badge.

Optional: set `GITHUB_TOKEN` on Vercel for higher GitHub API limits.

## Local

```bash
npm install
npm run serve
```

Open `http://127.0.0.1:8000` — same generator UI as production.

## Contributing

New badges are welcome, especially ones [Shields.io](https://shields.io) already has. Pick an open [`shields parity`](https://github.com/seuthootDev/terminal-shields/issues?q=is%3Aissue+is%3Aopen+label%3A%22shields+parity%22) or [`good first issue`](https://github.com/seuthootDev/terminal-shields/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22) issue. Each badge is one new file in [`src/badges/`](src/badges/README.md), picked up automatically, so you never edit `src/server.js`. Run `npm test` before opening a PR.

Not ready to code? That is fine too. Starring the repo or sharing a badge you made also helps other people find the project.

### Contributors

Thanks to everyone who has sent a fix or a badge:

<a href="https://github.com/seuthootDev/terminal-shields/graphs/contributors"><img src="https://contrib.rocks/image?repo=seuthootDev/terminal-shields" alt="Contributors" /></a>

## License

[MIT](./LICENSE) © seuthootDev
