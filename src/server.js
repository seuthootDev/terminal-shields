import express from "express";

import { loadBadgeRoutes } from "./badgeRoutes.js";
import { inferTheme, toSvgColor } from "./colors.js";
import { fetchDynamicJsonBadge } from "./dynamic.js";
import { fetchEndpointBadge } from "./endpoint.js";
import { homePageHtml } from "./homePage.js";
import { fetchLogoPath } from "./logo.js";
import { parseBadgePath } from "./parse.js";
import { renderBadge } from "./render.js";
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

function pickLogoColor(req) {
  return toSvgColor(String(req.query.logoColor ?? "").trim());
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

async function sendBadge(res, { label, message, color, theme, bg, logo, logoColor, blink = false, maxAge = 3600 }) {
  let logoPath = null;
  if (logo) {
    try {
      logoPath = await fetchLogoPath(logo);
    } catch {
      logoPath = null;
    }
  }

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
      logoColor: pickLogoColor(req),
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
let badgeLoadError = null;
const badgesReady = loadBadgeRoutes().then(
  (routes) => {
    for (const { path, load } of routes) {
      badgeRouter.get(path, (req, res) => sendServiceBadge(req, res, () => load(req)));
    }
  },
  (error) => {
    badgeLoadError = error;
    console.error(error);
  }
);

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
