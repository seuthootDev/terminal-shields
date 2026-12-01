// Shared PyPI JSON API fetch for the PyPI badge files in src/badges/.
const HEADERS = { Accept: "application/json", "User-Agent": "terminal-shields" };

export async function fetchPypiJson(pkg) {
  const name = String(pkg ?? "").trim();
  if (!name) throw new Error("package required");
  const res = await fetch(`https://pypi.org/pypi/${encodeURIComponent(name)}/json`, { headers: HEADERS });
  if (res.status === 404) throw new Error("package not found");
  if (!res.ok) throw new Error(`PyPI ${res.status}`);
  return res.json();
}
