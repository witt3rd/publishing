export const duration = 36,
  fps = 24,
  mm = 20;
const ramp = (x) => ((x = Math.max(0, Math.min(1, x))), x * x * (3 - 2 * x));
export function pose(t) {
  const b = (start, end) => ramp((t - start) / (end - start));
  const open = b(3, 5) - b(32, 34),
    spread = b(8, 10.5) - b(13, 15.5);
  // Pause at the top of a revolution for inspection and adjustment.
  const turns =
    (Math.min(t, 8) + Math.min(8, Math.max(0, t - 16)) + Math.max(0, t - 28)) /
    4;
  const theta = Math.PI * (0.5 - 2 * turns),
    r = 1.2 - 0.6 * b(24.5, 27);
  return {
    open,
    spread,
    turns,
    theta,
    r,
    x: r * Math.cos(theta),
    y: r * Math.sin(theta),
    stroke: 2 * r * mm,
  };
}
