import assert from "node:assert/strict";
import { test } from "node:test";

import { isNamedColor, isValidColor, toSvgColor } from "./colors.js";

test("supports CSS named colors while preserving Shields palette", () => {
  assert.equal(toSvgColor("purple"), "purple");
  assert.equal(toSvgColor("Teal"), "teal");
  assert.equal(toSvgColor("red"), "#ff5555");
  assert.equal(toSvgColor("notacolor"), undefined);
  assert.equal(isNamedColor("purple"), true);
  assert.equal(isValidColor("Teal"), true);
  assert.equal(isValidColor("notacolor"), false);
});
