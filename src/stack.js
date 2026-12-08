// /stack?b=<badge path>&b=<badge path>… renders several badges as lines of one
// terminal window. Each `b` is a path this app already serves (optionally with
// its own ?query, URL-encoded). Lines are resolved in-process through the same
// static parser and src/badges/ route table as single badges: nothing here
// builds or fetches a URL from user input.

export const MAX_STACK_LINES = 8;
export const MAX_TITLE_LENGTH = 60;
const MAX_LINE_LENGTH = 512;

// Routes that fetch a caller-supplied URL, or that are not badges, are not
// allowed inside a stack.
const BLOCKED = [/^\/stack(?:[/.]|$)/i, /^\/endpoint(?:[/.]|$)/i, /^\/website(?:[/.]|$)/i, /^\/badge\/dynamic(?:\/|$)/i];

function toList(value) {
  if (value == null) return [];
  return Array.isArray(value) ? value : [value];
}

/** Validate one `b` value and split it into { path, query }. Throws on bad input. */
export function parseStackLine(raw) {
  if (typeof raw !== "string") throw new Error("invalid line");
  const value = raw.trim();
  if (!value) throw new Error("empty line");
  if (value.length > MAX_LINE_LENGTH) throw new Error("line too long");
  // eslint-disable-next-line no-control-regex
  if (/[\u0000-\u001f\u007f\\]/.test(value)) throw new Error("invalid line");
  if (!value.startsWith("/") || value.startsWith("//")) throw new Error("line must be a badge path like /npm/v/react");

  const cut = value.indexOf("?");
  const path = cut === -1 ? value : value.slice(0, cut);
  const search = cut === -1 ? "" : value.slice(cut + 1);
  if (path === "/" || BLOCKED.some((re) => re.test(path))) throw new Error(`${path} cannot be stacked`);

  return { path, query: Object.fromEntries(new URLSearchParams(search)) };
}

/** Parse the `b` params of a /stack request. Throws when the stack as a whole is unusable. */
export function parseStackQuery(query = {}) {
  const raw = toList(query.b);
  if (raw.length === 0) throw new Error("b required");
  if (raw.length > MAX_STACK_LINES) throw new Error(`at most ${MAX_STACK_LINES} lines`);
  return raw.map((value) => {
    try {
      return { ...parseStackLine(value), error: null };
    } catch (error) {
      return { path: typeof value === "string" ? value : "", query: {}, error: error.message };
    }
  });
}

export function pickStackTitle(query = {}) {
  const raw = query.title;
  if (typeof raw !== "string") return "bash";
  return raw.trim().slice(0, MAX_TITLE_LENGTH);
}
