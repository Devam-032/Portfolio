// The road: straight pieces joined by arcs. A car whose rear axle follows it, pointing along it, moves exactly like a real one.
// Positions are page pixels, x right and y down. Angles are clockwise.
export function route(points, radius) {
  const parts = []; let from = points[0], len = 0;
  const add = p => { p.at = len; len += p.len; parts.push(p); };
  const line = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > .01) add({ len: l, a, dir: Math.atan2(b[1] - a[1], b[0] - a[0]), bend: 0 }); };
  for (let i = 1; i < points.length - 1; i++) {
    const p = points[i], q = points[i + 1], a = Math.atan2(p[1] - from[1], p[0] - from[0]), b = Math.atan2(q[1] - p[1], q[0] - p[0]);
    const turn = Math.atan2(Math.sin(b - a), Math.cos(b - a)); if (Math.abs(turn) < 1e-6) continue;
    const cut = radius * Math.tan(Math.abs(turn) / 2), start = [p[0] - Math.cos(a) * cut, p[1] - Math.sin(a) * cut];
    line(from, start); add({ len: radius * Math.abs(turn), a: start, dir: a, bend: Math.sign(turn) / radius });
    from = [p[0] + Math.cos(b) * cut, p[1] + Math.sin(b) * cut];
  }
  line(from, points.at(-1));
  return { parts, len };
}
export function along({ parts, len }, s) {
  s = Math.max(0, Math.min(len, s)); let p = parts.find(p => s <= p.at + p.len) ?? parts.at(-1);
  const d = s - p.at, dir = p.dir + p.bend * d;
  if (!p.bend) return { x: p.a[0] + Math.cos(dir) * d, y: p.a[1] + Math.sin(dir) * d, dir, bend: 0 };
  return { x: p.a[0] + (Math.sin(dir) - Math.sin(p.dir)) / p.bend, y: p.a[1] - (Math.cos(dir) - Math.cos(p.dir)) / p.bend, dir, bend: p.bend };
}
export function draw({ parts }) {
  let d = `M${parts[0].a}`;
  for (const p of parts) { const e = along({ parts: [{ ...p, at: 0 }], len: p.len }, p.len); d += p.bend ? `A${1 / Math.abs(p.bend)} ${1 / Math.abs(p.bend)} 0 0 ${p.bend > 0 ? 1 : 0} ${e.x} ${e.y}` : `L${e.x} ${e.y}`; }
  return d;
}
// Where the car is: first the road, then in reverse along the second route into the bay.
export function place(road, bay, s) {
  if (s <= road.len) return { ...along(road, s), gear: 1 };
  const p = along(bay, s - road.len); return { ...p, dir: p.dir + Math.PI, bend: -p.bend, gear: -1 };
}
// How far to drive for a reading position. The road runs sideways at times, so its height is averaged over a stretch
// longer than any crossing: the car then keeps moving steadily and stays near the middle of the window.
export function schedule(road, bay, from, to, span) {
  const n = Math.ceil(road.len / 12), ys = Array.from({ length: n + 1 }, (_, i) => along(road, i / n * road.len).y), sum = [0];
  ys.forEach((y, i) => sum.push(sum[i] + y));
  const w = Math.ceil(span / 24), at = i => { const k = Math.min(w, i, n - i); return (sum[i + k + 1] - sum[i - k]) / (2 * k + 1); };
  const table = ys.map((_, i) => [at(i), i / n * road.len]), end = to - Math.min(420, (to - from) * .1), low = end - 900, last = table.at(-1)[0];
  for (const row of table) if (row[0] > low) row[0] = low + (row[0] - low) * (end - low) / (last - low);
  table.push([to, road.len + bay.len]);
  for (let i = 1; i < table.length; i++) table[i][0] = Math.max(table[i][0], table[i - 1][0] + .001);
  return y => { let a = 0, b = table.length - 1; if (y <= table[0][0]) return 0; if (y >= table[b][0]) return table[b][1]; while (b - a > 1) { const m = (a + b) >> 1; table[m][0] <= y ? a = m : b = m; } const [p, q] = [table[a], table[b]]; return p[1] + (q[1] - p[1]) * (y - p[0]) / (q[0] - p[0]); };
}
