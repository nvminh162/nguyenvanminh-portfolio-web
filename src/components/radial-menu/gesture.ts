// The first emoji is centered at twelve o'clock, with equal space on each side.
export function reactionIndex(dx: number, dy: number, count: number) {
  const angle = Math.atan2(dx, -dy);
  return (Math.round(angle * count / (2 * Math.PI)) + count) % count;
}
