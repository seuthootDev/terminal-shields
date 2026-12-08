import assert from "node:assert/strict";
import { test } from "node:test";

import { toSvgColor } from "./colors.js";

test("returns CSS named colors unchanged", () => {
  assert.equal(toSvgColor("purple"), "purple");
});

test("normalizes CSS named colors to lowercase", () => {
  assert.equal(toSvgColor("Teal"), "teal");
});

test("prefers the terminal palette for shared color names", () => {
  assert.equal(toSvgColor("red"), "#ff5555");
});

test("returns undefined for unknown colors", () => {
  assert.equal(toSvgColor("notacolor"), undefined);
});
