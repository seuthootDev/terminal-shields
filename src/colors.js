const NAMED_COLORS = {
  brightgreen: "#55ee22",
  green: "#78d418",
  yellow: "#ffe033",
  yellowgreen: "#b8e020",
  orange: "#ff8844",
  red: "#ff5555",
  blue: "#33bbff",
  grey: "#888888",
  gray: "#888888",
  lightgrey: "#bbbbbb",
  lightgray: "#bbbbbb",
  critical: "#ff5555",
  important: "#ff8844",
  success: "#55ee22",
  informational: "#33bbff",
  inactive: "#bbbbbb"
};

// https://www.w3.org/TR/css-color-4/#named-colors
const CSS_NAMED_COLORS = new Set([
  "aliceblue",
  "antiquewhite",
  "aqua",
  "aquamarine",
  "azure",
  "beige",
  "bisque",
  "black",
  "blanchedalmond",
  "blue",
  "blueviolet",
  "brown",
  "burlywood",
  "cadetblue",
  "chartreuse",
  "chocolate",
  "coral",
  "cornflowerblue",
  "cornsilk",
  "crimson",
  "cyan",
  "darkblue",
  "darkcyan",
  "darkgoldenrod",
  "darkgray",
  "darkgreen",
  "darkgrey",
  "darkkhaki",
  "darkmagenta",
  "darkolivegreen",
  "darkorange",
  "darkorchid",
  "darkred",
  "darksalmon",
  "darkseagreen",
  "darkslateblue",
  "darkslategray",
  "darkslategrey",
  "darkturquoise",
  "darkviolet",
  "deeppink",
  "deepskyblue",
  "dimgray",
  "dimgrey",
  "dodgerblue",
  "firebrick",
  "floralwhite",
  "forestgreen",
  "fuchsia",
  "gainsboro",
  "ghostwhite",
  "gold",
  "goldenrod",
  "gray",
  "green",
  "greenyellow",
  "grey",
  "honeydew",
  "hotpink",
  "indianred",
  "indigo",
  "ivory",
  "khaki",
  "lavender",
  "lavenderblush",
  "lawngreen",
  "lemonchiffon",
  "lightblue",
  "lightcoral",
  "lightcyan",
  "lightgoldenrodyellow",
  "lightgray",
  "lightgreen",
  "lightgrey",
  "lightpink",
  "lightsalmon",
  "lightseagreen",
  "lightskyblue",
  "lightslategray",
  "lightslategrey",
  "lightsteelblue",
  "lightyellow",
  "lime",
  "limegreen",
  "linen",
  "magenta",
  "maroon",
  "mediumaquamarine",
  "mediumblue",
  "mediumorchid",
  "mediumpurple",
  "mediumseagreen",
  "mediumslateblue",
  "mediumspringgreen",
  "mediumturquoise",
  "mediumvioletred",
  "midnightblue",
  "mintcream",
  "mistyrose",
  "moccasin",
  "navajowhite",
  "navy",
  "oldlace",
  "olive",
  "olivedrab",
  "orange",
  "orangered",
  "orchid",
  "palegoldenrod",
  "palegreen",
  "paleturquoise",
  "palevioletred",
  "papayawhip",
  "peachpuff",
  "peru",
  "pink",
  "plum",
  "powderblue",
  "purple",
  "rebeccapurple",
  "red",
  "rosybrown",
  "royalblue",
  "saddlebrown",
  "salmon",
  "sandybrown",
  "seagreen",
  "seashell",
  "sienna",
  "silver",
  "skyblue",
  "slateblue",
  "slategray",
  "slategrey",
  "snow",
  "springgreen",
  "steelblue",
  "tan",
  "teal",
  "thistle",
  "tomato",
  "turquoise",
  "violet",
  "wheat",
  "white",
  "whitesmoke",
  "yellow",
  "yellowgreen"
]);

const HEX = /^#?([\da-f]{3}|[\da-f]{6})$/i;

export function isNamedColor(color) {
  const key = String(color ?? "").toLowerCase();
  return Boolean(NAMED_COLORS[key]) || CSS_NAMED_COLORS.has(key);
}

export function isHexColor(color) {
  return HEX.test(String(color ?? "").trim());
}

export function isValidColor(color) {
  return isNamedColor(color) || isHexColor(color);
}

export function toSvgColor(color) {
  const raw = String(color ?? "").trim();
  const key = raw.toLowerCase();
  const named = NAMED_COLORS[key];
  if (named) return named;
  if (CSS_NAMED_COLORS.has(key)) return key;
  const hex = raw.match(HEX);
  if (!hex) return undefined;
  const digits = hex[1];
  if (digits.length === 3) {
    return `#${digits.split("").map((ch) => ch + ch).join("").toLowerCase()}`;
  }
  return `#${digits.toLowerCase()}`;
}

export function inferTheme(color) {
  const key = String(color ?? "").toLowerCase();
  if (["green", "brightgreen", "success", "yellowgreen"].includes(key)) return "green";
  if (["red", "critical"].includes(key)) return "green";
  // cyan/meter is opt-in via ?theme=cyan (best for percentages)
  return "amber";
}
