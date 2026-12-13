import express from "express";

import { loadBadgeRoutes } from "./badgeRoutes.js";
import { inferTheme, toSvgColor } from "./colors.js";
import { fetchDynamicJsonBadge } from "./dynamic.js";
import { fetchEndpointBadge } from "./endpoint.js";
import { homePageHtml } from "./homePage.js";
import { fetchLogoPath } from "./logo.js";
import { parseBadgePath } from "./parse.js";
import { renderBadge, renderStack } from "./render.js";
import { parseStackQuery, pickStackTitle } from "./stack.js";
import { resolveTheme } from "./themes.js";
import { fetchWebsiteStatus } from "./website.js";

const app = express();
const PORT = Number.parseInt(process.env.PORT ?? "8000", 10);

function pickTheme(req, color) {
  return resolveTheme(req.query.theme)?.name ?? inferTheme(color);
}

function parseBlink(query) {
  const value = String(query?.blink ?? "").trim().toLowerCase();
  return value === "1" || value === "true" || value === "on";
}

function pickBg(req) {
  const raw = String(req.query.bg ?? "").trim();
  return raw || undefined;
}

function pickLogo(req) {
  const raw = String(req.query.logo ?? "").trim();
  return raw || undefined;
}

function pickLogoColor(req, fallback) {
  // A blank ?logoColor= keeps the endpoint's colour, like a blank ?logo= keeps namedLogo.
  const raw = String(req.query.logoColor ?? "").trim();
  return toSvgColor(raw || fallback);
}

function pickLabel(req, fallback) {
  const raw = String(req.query.label ?? "").trim();
  return raw || fallback;
}

function pickCacheSeconds(req, fallback) {
  const parsed = Number(String(req.query.cacheSeconds ?? "").trim());
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return fallback;
  }
  return Math.min(Math.max(Math.round(parsed), fallback), 86400);
}

async function loadLogo(logo) {
  if (!logo) return null;
  try {
    return await fetchLogoPath(logo);
  } catch {
    return null;
  }
}

async function sendBadge(res, { label, message, color, theme, bg, logo, logoColor, blink = false, maxAge = 3600 }) {
  const logoPath = await loadLogo(logo);
  const svg = renderBadge({
    label,
    message,
    theme,
    fg: toSvgColor(color) ?? undefined,
    bg,
    blink,
    logoPath,
    logoColor
  });
  res.set("Cache-Control", `public, max-age=${maxAge}`);
  res.type("image/svg+xml").send(svg);
}

function sendError(res, message) {
  const svg = renderBadge({
    label: "error",
    message,
    theme: "green",
    fg: "#dd4343"
  });
  res.set("Cache-Control", "no-store");
  res.type("image/svg+xml").status(200).send(svg);
}

async function sendServiceBadge(req, res, loader) {
  try {
    const data = await loader();
    const color = String(req.query.color ?? data.color);
    await sendBadge(res, {
      label: pickLabel(req, data.label),
      message: data.message,
      color,
      theme: pickTheme(req, color),
      bg: pickBg(req),
      logo: pickLogo(req) ?? data.logo,
      logoColor: pickLogoColor(req, data.logoColor),
      blink: parseBlink(req.query),
      maxAge: pickCacheSeconds(req, data.maxAge ?? 1800)
    });
  } catch (error) {
    sendError(res, String(error?.message ?? error));
  }
}

app.get(["/static/v1", "/static"], async (req, res) => {
  const message = String(req.query.message ?? "").trim();
  if (!message) {
    sendError(res, "message required");
    return;
  }
  const label = String(req.query.label ?? "").trim();
  const color = String(req.query.color ?? "brightgreen");
  await sendBadge(res, {
    label,
    message,
    color,
    theme: pickTheme(req, color),
    bg: pickBg(req),
    logo: pickLogo(req),
    logoColor: pickLogoColor(req),
    blink: parseBlink(req.query)
  });
});

app.get("/badge/dynamic/json", async (req, res) => {
  const { url, query, prefix, suffix } = req.query;
  const label = req.query.label == null ? undefined : String(req.query.label);
  await sendServiceBadge(req, res, () =>
    fetchDynamicJsonBadge({ url, query, label, prefix: String(prefix ?? ""), suffix: String(suffix ?? "") })
  );
});

app.get(/^\/badge\/(.+)$/, async (req, res) => {
  try {
    const parsed = parseBadgePath(req.params[0]);
    const color = String(req.query.color ?? parsed.color);
    await sendBadge(res, {
      label: parsed.label,
      message: parsed.message,
      color,
      theme: pickTheme(req, color),
      bg: pickBg(req),
      logo: pickLogo(req),
      logoColor: pickLogoColor(req),
      blink: parseBlink(req.query)
    });
  } catch (error) {
    sendError(res, String(error?.message ?? error));
  }
});

app.get("/endpoint", async (req, res) => {
  const message = req.query.message == null ? undefined : String(req.query.message);
  await sendServiceBadge(req, res, () => fetchEndpointBadge(req.query.url, { message }));
});

app.get("/website", async (req, res) => {
  const upMessage = String(req.query.upMessage ?? "up").trim() || "up";
  const downMessage = String(req.query.downMessage ?? "down").trim() || "down";
  await sendServiceBadge(req, res, () =>
    fetchWebsiteStatus(req.query.url, { upMessage, downMessage })
  );
});

// Live service badges live in src/badges/, one file per service or badge.
// They load asynchronously, so requests wait for them on the first hit.
const badgeRouter = express.Router();
// The same routes again, but a match hands back the route's loader instead of
// rendering, so /stack can resolve a sub-path without an HTTP round trip.
const badgeDataRouter = express.Router();
let badgeLoadError = null;
const badgesReady = loadBadgeRoutes().then(
  (routes) => {
    for (const { path, load } of routes) {
      badgeRouter.get(path, (req, res) => sendServiceBadge(req, res, () => load(req)));
      badgeDataRouter.get(path, (req) => req.onBadgeMatch(() => load(req)));
    }
  },
  (error) => {
    badgeLoadError = error;
    console.error(error);
  }
);

/** Find the live badge route for `path`; resolves to a loader, or null when nothing matches. */
async function findLiveLoader(path, query) {
  await badgesReady;
  if (badgeLoadError) throw new Error("badges failed to load");
  return new Promise((resolve, reject) => {
    const req = { method: "GET", url: path, query, headers: {}, onBadgeMatch: resolve };
    badgeDataRouter.handle(req, {}, (error) => (error ? reject(error) : resolve(null)));
  });
}

/** label / message / colour / logo / cache time for one stack line, as its own badge URL would render it. */
async function resolveStackLine({ path, query }) {
  const req = { query };
  let data;
  let defaultAge = 1800;
  const staticMatch = path.match(/^\/badge\/(.+)$/i);
  if (/^\/static(?:\/v1)?$/i.test(path)) {
    const message = String(query.message ?? "").trim();
    if (!message) throw new Error("message required");
    data = { label: String(query.label ?? "").trim(), message, color: "brightgreen" };
    defaultAge = 3600;
  } else if (staticMatch) {
    data = parseBadgePath(staticMatch[1]);
    defaultAge = 3600;
  } else {
    const load = await findLiveLoader(path, query);
    if (!load) throw new Error("unknown badge");
    data = await load();
  }
  return {
    label: pickLabel(req, data.label),
    message: data.message,
    color: String(query.color ?? data.color),
    logo: pickLogo(req) ?? data.logo,
    logoColor: pickLogoColor(req),
    maxAge: pickCacheSeconds(req, data.maxAge ?? defaultAge)
  };
}

const STACK_ERROR_COLOR = "#dd4343";

app.get("/stack", async (req, res) => {
  let lines;
  try {
    lines = parseStackQuery(req.query);
  } catch (error) {
    sendError(res, String(error?.message ?? error));
    return;
  }

  const settled = await Promise.allSettled(
    lines.map((line) => (line.error ? Promise.reject(new Error(line.error)) : resolveStackLine(line)))
  );
  const rows = await Promise.all(
    settled.map(async (result) => {
      if (result.status === "rejected") {
        return { label: "error", message: String(result.reason?.message ?? result.reason), fg: STACK_ERROR_COLOR, failed: true };
      }
      const line = result.value;
      return {
        label: line.label,
        message: line.message,
        fg: toSvgColor(line.color) ?? undefined,
        logoPath: await loadLogo(line.logo),
        logoColor: line.logoColor,
        maxAge: line.maxAge
      };
    })
  );

  const svg = renderStack({
    lines: rows,
    theme: resolveTheme(req.query.theme)?.name ?? "amber",
    bg: pickBg(req),
    title: pickStackTitle(req.query),
    blink: parseBlink(req.query)
  });
  if (rows.some((row) => row.failed)) {
    res.set("Cache-Control", "no-store");
  } else {
    const maxAge = Math.min(...rows.map((row) => row.maxAge));
    res.set("Cache-Control", `public, max-age=${pickCacheSeconds(req, maxAge)}`);
  }
  res.type("image/svg+xml").send(svg);
});

app.use(async (req, res, next) => {
  await badgesReady;
  if (badgeLoadError) {
    sendError(res, "badges failed to load");
    return;
  }
  badgeRouter(req, res, next);
});

app.get("/", async (req, res) => {
  if (req.query.label || req.query.message) {
    const message = String(req.query.message ?? "").trim();
    if (!message) {
      sendError(res, "message required");
      return;
    }
    const label = String(req.query.label ?? "").trim();
    const color = String(req.query.color ?? "brightgreen");
    await sendBadge(res, {
      label,
      message,
      color,
      theme: pickTheme(req, color),
      bg: pickBg(req),
      logo: pickLogo(req),
      logoColor: pickLogoColor(req),
      blink: parseBlink(req.query)
    });
    return;
  }

  res.type("html").send(homePageHtml());
});

app.use((req, res) => sendError(res, "unknown badge"));

if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`terminal-shields listening on http://127.0.0.1:${PORT}`);
  });
}

export default app;
