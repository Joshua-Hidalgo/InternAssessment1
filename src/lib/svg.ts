/**
 * Builds a closed wavy SVG path starting at (0, 0).
 * `period` = width of one wave, `amp` = wave height, `count` = number of waves,
 * `depth` = how far the filled area goes down. Animate it by translating
 * exactly 2 periods to the left for a seamless loop.
 */
export function wavePath(period: number, amp: number, count: number, depth: number) {
  let d = "M0 0";
  for (let i = 0; i < count; i++) {
    d += ` q${period / 4} ${-amp} ${period / 2} 0 q${period / 4} ${amp} ${period / 2} 0`;
  }
  return `${d} V${depth} H0 Z`;
}
