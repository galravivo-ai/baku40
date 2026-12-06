// Canvas drawing helpers shared by all the procedural art.
export type Ctx = CanvasRenderingContext2D;
export const INK = '#2b2457';

export function lin(c: Ctx, x0: number, y0: number, x1: number, y1: number, stops: [number, string][]) {
  const g = c.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  return g;
}
export function rad(c: Ctx, x: number, y: number, r0: number, r1: number, stops: [number, string][], fx = x, fy = y) {
  const g = c.createRadialGradient(fx, fy, r0, x, y, r1);
  stops.forEach(([o, col]) => g.addColorStop(o, col));
  return g;
}
export function rr(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const k = Math.min(r, w / 2, h / 2);
  c.beginPath();
  c.moveTo(x + k, y);
  c.arcTo(x + w, y, x + w, y + h, k);
  c.arcTo(x + w, y + h, x, y + h, k);
  c.arcTo(x, y + h, x, y, k);
  c.arcTo(x, y, x + w, y, k);
  c.closePath();
}
export function ell(c: Ctx, x: number, y: number, rx: number, ry: number, rot = 0) {
  c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, Math.PI * 2);
}
export function starPath(c: Ctx, cx: number, cy: number, R: number, r: number, n = 5, rot = -Math.PI / 2) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const rad2 = i % 2 === 0 ? R : r;
    const a = rot + (i * Math.PI) / n;
    const x = cx + Math.cos(a) * rad2, y = cy + Math.sin(a) * rad2;
    i === 0 ? c.moveTo(x, y) : c.lineTo(x, y);
  }
  c.closePath();
}
/** Fill the current path, then draw a cartoon outline. */
export function fs(c: Ctx, fill: string | CanvasGradient, lw = 6, stroke = INK) {
  c.fillStyle = fill; c.fill();
  if (lw > 0) { c.lineWidth = lw; c.strokeStyle = stroke; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
}
export function shade(hex: string, amt: number): string {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h, 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
}
export function gloss(c: Ctx, x: number, y: number, rx: number, ry: number, a = 0.45, rot = -0.4) {
  c.save(); c.globalAlpha = a; ell(c, x, y, rx, ry, rot); c.fillStyle = '#fff'; c.fill(); c.restore();
}
export function softShadow(c: Ctx, x: number, y: number, rx: number, ry: number, a = 0.25) {
  c.save(); ell(c, x, y, rx, ry); c.fillStyle = rad(c, x, y, 0, rx, [[0, `rgba(20,10,60,${a})`], [1, 'rgba(20,10,60,0)']]); c.fill(); c.restore();
}
export function seeded(seed: number) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}
