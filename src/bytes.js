/** Shields-style (SI, pretty-bytes) size: 7994 -> 7.99 kB, 245488 -> 245 kB */
export function formatBytes(bytes) {
  const num = Number(bytes);
  if (!Number.isFinite(num) || num < 0) return String(bytes);
  const roundedBytes = Math.round(num);
  if (roundedBytes < 1000) return `${roundedBytes} B`;
  const units = ["kB", "MB", "GB", "TB"];
  let value = num / 1000;
  let i = 0;
  while (value >= 1000 && i < units.length - 1) {
    value /= 1000;
    i += 1;
  }
  const rounded = Number(value.toPrecision(3));
  if (rounded >= 1000 && i < units.length - 1) return `1 ${units[i + 1]}`;
  return `${rounded} ${units[i]}`;
}
