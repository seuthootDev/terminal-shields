// crates.io API client. crates.io rejects requests without a descriptive User-Agent.
const HEADERS = { Accept: "application/json", "User-Agent": "terminal-shields (https://github.com/seuthootDev/terminal-shields)" };

export async function fetchCrate(crate) {
  const name = String(crate ?? "").trim();
  if (!name) throw new Error("crate required");
  const res = await fetch(`https://crates.io/api/v1/crates/${encodeURIComponent(name)}`, { headers: HEADERS });
  if (res.status === 404) throw new Error("crate not found");
  if (!res.ok) throw new Error(`crates.io ${res.status}`);
  const data = await res.json();
  if (!data?.crate) throw new Error("crate not found");
  return data.crate;
}
