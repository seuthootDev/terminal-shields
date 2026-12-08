import { resolveBackground, THEMES } from "./themes.js";
import { toSvgColor } from "./colors.js";

function escapeXml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const FONT_SIZE = 11;
const CHAR_W = FONT_SIZE * 0.62;
const HEIGHT = 20;
const PAD_X = 6;
const TEXT_Y = 14;
const LOGO_SIZE = 12;
const LOGO_GAP = 4;
const LOGO_VIEW = 24;

function meterBar(percent) {
  const clamped = Math.max(0, Math.min(100, percent));
  const filled = Math.round((clamped / 100) * 8);
  return `${"█".repeat(filled)}${"░".repeat(8 - filled)}`;
}

function parsePercent(message) {
  const match = String(message).trim().match(/^(\d+(?:\.\d+)?)%$/);
  return match ? Number(match[1]) : null;
}

export function buildDisplayText({ label, message, theme }) {
  const layout = THEMES[theme]?.format ?? "prompt";
  const hasLabel = Boolean(label);

  if (layout === "crt") {
    const value = String(message).toUpperCase();
    if (hasLabel) return `>_ ${label} [${value}]`;
    return `>_ [${value}]`;
  }

  if (layout === "meter") {
    const percent = parsePercent(message);
    if (percent !== null) {
      const head = hasLabel ? label : "stat";
      return `${head} [${meterBar(percent)}] ${message}`;
    }
    if (hasLabel) return `${label}: ${message}`;
    return String(message);
  }

  if (hasLabel) return `$ ${label}: ${message} █`;
  return `$ ${message} █`;
}

const CURSOR_SUFFIX = " █";

export function splitCursor(text) {
  if (text.endsWith(CURSOR_SUFFIX)) {
    return { main: text.slice(0, -CURSOR_SUFFIX.length), cursor: " █" };
  }
  return { main: text, cursor: null };
}

function cursorBlinkMarkup() {
  return ` █<animate attributeName="opacity" values="1;0" dur="1.06s" repeatCount="indefinite" calcMode="discrete"/>`;
}

function renderText({ x, y, fill, filterId, main, cursor, blink }) {
  const attrs = `x="${x}" y="${y}" font-family="Courier New, ui-monospace, monospace" font-size="${FONT_SIZE}" font-weight="bold" fill="${fill}" filter="url(#${filterId})"`;
  if (cursor && blink) {
    return `<text ${attrs}>${escapeXml(main)}<tspan>${cursorBlinkMarkup()}</tspan></text>`;
  }
  return `<text ${attrs}>${escapeXml(main + (cursor ?? ""))}</text>`;
}

function neonFilterDef(id) {
  return `<filter id="${id}" x="-18%" y="-22%" width="136%" height="144%" color-interpolation-filters="sRGB">
      <feGaussianBlur in="SourceGraphic" stdDeviation="0.35" result="glow-soft"/>
      <feGaussianBlur in="SourceGraphic" stdDeviation="0.85" result="glow-mid"/>
      <feMerge>
        <feMergeNode in="glow-mid"/>
        <feMergeNode in="glow-soft"/>
        <feMergeNode in="SourceGraphic"/>
      </feMerge>
    </filter>`;
}

function renderLogo({ path, x, y, size, fill, filterId }) {
  const scale = size / LOGO_VIEW;
  return `<g transform="translate(${x}, ${y})" filter="url(#${filterId})">
    <g transform="scale(${scale})">
      <path d="${path}" fill="${fill}"/>
    </g>
  </g>`;
}

export function renderBadge({
  label = "",
  message,
  theme = "amber",
  fg,
  bg,
  blink = false,
  logoPath = null,
  logoColor
}) {
  const palette = THEMES[theme] ?? THEMES.amber;
  const text = buildDisplayText({ label, message, theme: palette.name });
  const { main, cursor } = splitCursor(text);
  const hasLogo = Boolean(logoPath);
  const logoOffset = hasLogo ? LOGO_SIZE + LOGO_GAP : 0;
  const width = Math.max(
    40,
    Math.ceil(PAD_X * 2 + logoOffset + text.length * CHAR_W)
  );
  const fill = fg ?? palette.fg;
  const logoFill = toSvgColor(logoColor) ?? fill;
  const background = resolveBackground(bg) ?? toSvgColor(bg) ?? palette.bg;
  const filterId = `neon-${palette.name}`;
  const border = fill;
  const textX = PAD_X + logoOffset;
  const logoY = (HEIGHT - LOGO_SIZE) / 2;

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${HEIGHT}" viewBox="0 0 ${width} ${HEIGHT}" role="img" aria-label="${escapeXml(text)}">
  <title>${escapeXml(text)}</title>
  <defs>
    ${neonFilterDef(filterId)}
  </defs>
  <rect width="${width}" height="${HEIGHT}" rx="3" fill="${background}"/>
  <rect width="${width}" height="${HEIGHT}" rx="3" fill="none" stroke="${border}" stroke-opacity="0.16" stroke-width="0.5"/>
  ${hasLogo ? renderLogo({ path: logoPath, x: PAD_X, y: logoY, size: LOGO_SIZE, fill: logoFill, filterId }) : ""}
  ${renderText({ x: textX, y: TEXT_Y, fill, filterId, main, cursor, blink: blink && Boolean(cursor) })}
</svg>`;
}

const STACK_LINE_H = 18;
const STACK_TITLE_H = 22;
const STACK_PAD_X = 10;
const STACK_PAD_TOP = 8;
const STACK_PAD_BOTTOM = 7;
const STACK_DOTS = ["#ff5f56", "#ffbd2e", "#27c93f"];
const WINDOWS_CHROME = new Set(["powershell", "cmd"]);

/** Blend a #rrggbb colour toward white by `amount` (0..1). */
function lighten(hex, amount) {
  const match = String(hex).match(/^#([\da-f]{6})$/i);
  if (!match) return hex;
  const channels = [0, 2, 4].map((i) => Number.parseInt(match[1].slice(i, i + 2), 16));
  return `#${channels
    .map((c) => Math.round(c + (255 - c) * amount).toString(16).padStart(2, "0"))
    .join("")}`;
}

function stackControls({ windows, width, stroke }) {
  if (!windows) {
    return STACK_DOTS.map((fill, i) => `<circle cx="${14 + i * 14}" cy="${STACK_TITLE_H / 2}" r="4.5" fill="${fill}"/>`).join("\n  ");
  }
  // Windows-style minimise / maximise / close on the right.
  const y = STACK_TITLE_H / 2;
  const x = width - 64;
  const attrs = `stroke="${stroke}" stroke-opacity="0.7" stroke-width="1" fill="none"`;
  return [
    `<line x1="${x}" y1="${y}" x2="${x + 9}" y2="${y}" ${attrs}/>`,
    `<rect x="${x + 22}" y="${y - 4.5}" width="9" height="9" ${attrs}/>`,
    `<path d="M${x + 44} ${y - 4.5}l9 9M${x + 53} ${y - 4.5}l-9 9" ${attrs}/>`
  ].join("\n  ");
}

/**
 * One terminal window holding several badge lines.
 * lines: [{ label, message, fg, logoPath, logoColor }]; the cursor sits on the last line only.
 */
export function renderStack({ lines, theme = "amber", bg, title = "", blink = false }) {
  const palette = THEMES[theme] ?? THEMES.amber;
  const background = resolveBackground(bg) ?? toSvgColor(bg) ?? palette.bg;
  const bgKey = String(bg ?? "").trim().toLowerCase();
  const windows = WINDOWS_CHROME.has(bgKey);
  const filterId = `neon-${palette.name}`;
  const clipId = `stack-${palette.name}`;
  const titleText = String(title ?? "");

  const rows = lines.map((line, index) => {
    const { main } = splitCursor(buildDisplayText({ label: line.label, message: line.message, theme: palette.name }));
    const last = index === lines.length - 1;
    return { ...line, main, cursor: last ? CURSOR_SUFFIX : null };
  });
  const hasLogo = rows.some((row) => row.logoPath);
  const logoOffset = hasLogo ? LOGO_SIZE + LOGO_GAP : 0;
  const longest = Math.max(0, ...rows.map((row) => row.main.length + (row.cursor ?? "").length));
  const controlsW = windows ? 72 : 56;
  const width = Math.max(
    160,
    Math.ceil(STACK_PAD_X * 2 + logoOffset + longest * CHAR_W),
    Math.ceil(controlsW * 2 + titleText.length * CHAR_W)
  );
  const height = STACK_TITLE_H + STACK_PAD_TOP + rows.length * STACK_LINE_H + STACK_PAD_BOTTOM;
  const label = rows.map((row) => row.main).join(" | ");

  const body = rows
    .map((row, index) => {
      const fill = row.fg ?? palette.fg;
      const top = STACK_TITLE_H + STACK_PAD_TOP + index * STACK_LINE_H;
      const textY = top + TEXT_Y - 1;
      const logo = row.logoPath
        ? renderLogo({
            path: row.logoPath,
            x: STACK_PAD_X,
            y: top + (STACK_LINE_H - LOGO_SIZE) / 2 - 1,
            size: LOGO_SIZE,
            fill: toSvgColor(row.logoColor) ?? fill,
            filterId
          })
        : "";
      const text = renderText({
        x: STACK_PAD_X + logoOffset,
        y: textY,
        fill,
        filterId,
        main: row.main,
        cursor: row.cursor,
        blink: blink && Boolean(row.cursor)
      });
      return `${logo}${logo ? "\n  " : ""}${text}`;
    })
    .join("\n  ");

  const titleMarkup = titleText
    ? `<text x="${windows ? STACK_PAD_X : width / 2}" y="${STACK_TITLE_H / 2 + 4}" text-anchor="${windows ? "start" : "middle"}" font-family="Courier New, ui-monospace, monospace" font-size="${FONT_SIZE}" fill="${palette.fg}" fill-opacity="0.7">${escapeXml(titleText)}</text>`
    : "";

  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(label)}">
  <title>${escapeXml(label)}</title>
  <defs>
    ${neonFilterDef(filterId)}
    <clipPath id="${clipId}"><rect width="${width}" height="${height}" rx="6"/></clipPath>
  </defs>
  <g clip-path="url(#${clipId})">
    <rect width="${width}" height="${height}" fill="${background}"/>
    <rect width="${width}" height="${STACK_TITLE_H}" fill="${lighten(background, 0.1)}"/>
    <line x1="0" y1="${STACK_TITLE_H}" x2="${width}" y2="${STACK_TITLE_H}" stroke="${palette.fg}" stroke-opacity="0.14" stroke-width="0.5"/>
  </g>
  <rect x="0.25" y="0.25" width="${width - 0.5}" height="${height - 0.5}" rx="6" fill="none" stroke="${palette.fg}" stroke-opacity="0.2" stroke-width="0.5"/>
  ${stackControls({ windows, width, stroke: palette.fg })}
  ${titleMarkup}
  ${body}
</svg>`;
}
