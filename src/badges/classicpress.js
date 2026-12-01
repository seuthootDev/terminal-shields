const HEADERS = { Accept: "application/json", "User-Agent": "terminal-shields" };

export async function fetchClassicPressVersion(type, slug) {
  const url = new URL(`https://directory.classicpress.net/wp-json/wp/v2/${type}s/`);
  url.searchParams.set("byslug", slug);
  url.searchParams.set("_fields", "meta");
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(`ClassicPress ${response.status}`);
  const items = await response.json();
  if (!Array.isArray(items)) throw new Error("invalid ClassicPress response");
  if (!items.length) throw new Error(`${type} not found`);
  const version = items[0]?.meta?.requires_cp?.trim();
  if (!version) throw new Error("not set");
  return { label: "classicpress", message: `v${version.replace(/^v/i, "")}`, color: "blue" };
}

export default [
  { path: "/classicpress/:type(plugin|theme)/cp-version/:slug", load: ({ params }) => fetchClassicPressVersion(params.type, params.slug) },
];
