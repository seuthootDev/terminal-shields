import assert from "node:assert/strict";
import { test } from "node:test";

import { formatBytes } from "./bytes.js";
import { formatKbSize, formatMetric } from "./format.js";

for (const [format, cases] of [
  [formatMetric, [
    [999.4, "999"],
    [999.6, "1k"],
    [999_499, "999k"],
    [999_500, "1M"],
    [999_999, "1M"],
    [-999_500, "-1M"],
    [999_999_999, "1B"]
  ]],
  [formatKbSize, [
    [1023.4, "1023 KB"],
    [1023.6, "1 MB"],
    [1048063, "1023 MB"],
    [1048575, "1 GB"]
  ]],
  [formatBytes, [
    [999.4, "999 B"],
    [999.6, "1 kB"],
    [7994, "7.99 kB"],
    [999_499, "999 kB"],
    [999_999, "1 MB"],
    [999_999_999_999_999, "1000 TB"]
  ]]
]) {
  for (const [input, expected] of cases) {
    test(`${format.name}(${input}) formats as ${expected}`, () => {
      assert.equal(format(input), expected);
    });
  }
}
