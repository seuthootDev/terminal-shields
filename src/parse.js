import { isValidColor } from "./colors.js";

function escapeFormat(text) {
  return String(text ?? "")
      .replace(/(^|[^_])((?:__)*)_(?!_)/g, "$1$2 ")
      .replace(/__/g, "_")
}

function splitDashes(raw) {
  const parts = [];
  let buf = "";
  for (let i = 0; i < raw.length; i += 1) {
    if (raw[i] === "-" && raw[i + 1] === "-") {
      buf += "-";
      i += 1;
    } else if (raw[i] === "-") {
      parts.push(buf);
      buf = "";
    } else {
      buf += raw[i];
    }
  }
  parts.push(buf);
  return parts;
}

export function parseBadgePath(rawPath) {
  let raw = String(rawPath ?? "");
  try {
    raw = decodeURIComponent(raw);
  } catch {
    // keep raw
  }
  raw = raw.replace(/\.svg$/i, "").replace(/^\/+/, "");
  const parts = splitDashes(raw);
  const last = parts[parts.length - 1] ?? "";
  const colorPart = last.split("_").pop();
  const color = isValidColor(colorPart) ? colorPart : null;
  const messageParts = color ? parts.slice(0, -1) : parts;
  const label = escapeFormat(messageParts[0] ?? "");
  const message = escapeFormat(messageParts.slice(1).join("-") || "");
  return { label, message, color };
}
