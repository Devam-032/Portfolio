import test from 'node:test'; import assert from 'node:assert/strict';
import { route, along, place, schedule } from '../js/path.js'; import { step, CAR } from '../js/control.js'; import { BASE } from '../js/car.js';
const R = 125, road = route([[1500, 100], [800, 100], [800, 500], [1200, 500], [1200, 1200], [100, 1200], [100, 3000], [1200, 3000], [1200, 5000]], R), bay = route([[1200, 5000], [1200, 4815], [885, 4815]], R);
test('the road has no gaps and no sudden turns', () => { for (let s = 0; s < road.len; s += 2) { const a = along(road, s), b = along(road, Math.min(road.len, s + 2)); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < 2.001); assert.ok(Math.abs(Math.sin(a.dir - b.dir)) < .02); } });
test('the car always moves the way its rear wheels point, also in reverse', () => { for (let s = 0; s < road.len + bay.len - 1; s += 3) { if (Math.abs(s - road.len) < 2) continue; const a = place(road, bay, s), b = place(road, bay, s + 1), side = -(b.x - a.x) * Math.sin(a.dir) + (b.y - a.y) * Math.cos(a.dir), ahead = (b.x - a.x) * Math.cos(a.dir) + (b.y - a.y) * Math.sin(a.dir); assert.ok(Math.abs(side) < .02); assert.ok(ahead * a.gear > .9); } });
test('it changes to reverse without jumping or spinning', () => { const a = place(road, bay, road.len), b = place(road, bay, road.len + .01); assert.ok(Math.hypot(a.x - b.x, a.y - b.y) < .1); assert.ok(Math.cos(a.dir - b.dir) > .999); });
test('no bend is tighter than a real car can steer', () => assert.ok(Math.atan(BASE / R) < 38 * Math.PI / 180));
test('scrolling down never drives backwards, and the end is in the bay', () => { const aim = schedule(road, bay, 0, 5200, 2300); let s = 0; for (let y = 0; y <= 5200; y += 5) { const n = aim(y); assert.ok(n >= s); s = n; } assert.equal(s, road.len + bay.len); const p = place(road, bay, s); assert.ok(Math.abs(p.x - 885) < .5 && Math.abs(p.y - 4815) < .5); });
const run = (both, t) => { let c = { x: 0, y: 1.3, dir: 0, wheel: 0 }, worst = 0; for (let i = 0; i < t * 100; i++) { c = step(c, both, .01); if (i > (t - 6) * 100) worst = Math.max(worst, Math.abs(c.y)); } return worst; };
test('demo: position only keeps swinging, position and heading settles', () => { assert.ok(run(false, 20) > .8); assert.ok(run(true, 14) < .01); });

test('it parks between its neighbours without touching them', () => {
  const corners = p => [[-26, -31], [108, -31], [108, 31], [-26, 31]].map(([a, b]) => [p.x + a * Math.cos(p.dir) - b * Math.sin(p.dir), p.y + a * Math.sin(p.dir) + b * Math.cos(p.dir)]);
  const apart = (A, B) => [A, B].some(P => P.some((p, i) => { const q = P[(i + 1) % 4], n = [q[1] - p[1], p[0] - q[0]], d = P_ => P_.map(c => c[0] * n[0] + c[1] * n[1]), a = d(A), b = d(B); return Math.max(...a) < Math.min(...b) || Math.max(...b) < Math.min(...a); }));
  const others = [-88, 88].map(h => corners({ x: 885, y: 4815 + h, dir: 0 })); for (let s = road.len; s <= road.len + bay.len; s += 2) for (const o of others) assert.ok(apart(corners(place(road, bay, s)), o), `touches at ${s - road.len}`);
});
