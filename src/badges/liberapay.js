const HEADERS = { Accept: "application/json", "User-Agent": "terminal-shields" };

export async function fetchLiberapayReceiving(entity) {
  const url = `https://liberapay.com/${encodeURIComponent(entity)}/public.json`;
  const response = await fetch(url, { headers: HEADERS });
  if (response.status === 404) throw new Error("entity not found");
  if (!response.ok) throw new Error(`Liberapay ${response.status}`);
  const { receiving } = await response.json();
  if (receiving === null) return { label: "receives", message: "anonymous", color: "lightgrey" };
  if (!receiving?.amount || !receiving?.currency) throw new Error("invalid Liberapay response");
  return { label: "receives", message: `${receiving.amount} ${receiving.currency}/week`, color: "brightgreen" };
}

export default [
  { path: "/liberapay/receives/:entity", load: ({ params }) => fetchLiberapayReceiving(params.entity) },
];
