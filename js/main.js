import { route, draw, place, schedule } from './path.js'; import { carSvg, turnWheels, BASE } from './car.js'; import { toy } from './toy.js'; import { parse, trackingChart, loopChart, runsChart } from './charts.js';
const $ = (s, r = document) => r.querySelector(s), html = document.documentElement, svg = $('#road'), cars = $('#cars'), calm = matchMedia('(prefers-reduced-motion: reduce)');

// ---- the road, laid out around the text
let road, bay, aim, mine, done, u = 1, s = 0, v = 0, wheel = 0, frame = 0, last = 0, size = '';
const top = el => el.getBoundingClientRect().top + scrollY;
function lay() {
  const W = html.clientWidth, H = document.body.offsetHeight; if (`${W} ${H} ${innerHeight}` === size) return; const first = !size; size = `${W} ${H} ${innerHeight}`;
  const wide = matchMedia('(min-width: 1000px)').matches, R = (u = wide ? 1 : matchMedia('(min-width: 600px)').matches ? .46 : .32) * 125, box = $('.hero').getBoundingClientRect(), hero = top($('.hero')), left = wide ? box.left + 75 : 75 * u + 6, right = box.right - 75, pts = [];
  let dir;
  if (wide) {
    const mid = box.left + box.width * .66, y1 = hero + 120, y2 = hero + box.height * .62; pts.push([W + 260, y1], [mid, y1], [mid, y2], [right, y2]); let x = right;
    for (const part of document.querySelectorAll('.stretch')) { const to = part.dataset.lane === 'left' ? left : right, y = top(part) + 165; pts.push([x, y], [to, y]); x = to; }
    dir = -1;
  } else { const y1 = hero + R * 1.2, y2 = hero + R * 3.5; pts.push([W + 120, y1], [W * .52, y1], [W * .52, y2], [left, y2]); dir = 1; }
  const x = pts.at(-1)[0], yb = wide ? top($('.contact')) + $('.contact').offsetHeight / 2 : H - 165, deep = 190 * u; pts.push([x, yb + R + 60 * u]);
  road = route(pts, R); bay = route([[x, yb + R + 60 * u], [x, yb], [x + dir * (R + deep), yb]], R);
  aim = schedule(road, bay, 0, H - innerHeight * .5 - 12, wide ? 2300 : 900);
  const d = draw(road), a = x + dir * 66 * u, b = x + dir * (R + deep + 48 * u), h = 88 * u, tail = H + 90, pad = `M${a} ${yb - 1.5 * h}H${b}V${yb + 1.5 * h}H${a}z`;
  const other = y => `<g transform="translate(${x + dir * (R + deep)} ${y}) rotate(${dir < 0 ? 0 : 180}) scale(${u})">${carSvg('parked')}</g>`, on = `${d}V${tail}`;
  for (const el of [svg, cars]) { el.setAttribute('viewBox', `0 0 ${W} ${H}`); el.style.height = `${H}px`; }
  svg.innerHTML = `<defs><linearGradient id="beam"><stop stop-color="#ffe9a8" stop-opacity=".5"/><stop offset="1" stop-color="#ffe9a8" stop-opacity="0"/></linearGradient></defs>
<path class="edge" d="${on}" stroke-width="${150 * u}"/><path class="bed" d="${on}" stroke-width="${150 * u - Math.max(4, 8 * u)}"/><path class="pad" d="${pad}"/><path class="bay" stroke-width="${Math.max(2, 4 * u)}" d="${[-1.5, -.5, .5, 1.5].map(i => `M${a} ${yb + i * h}H${b}`).join('')}"/>
<path class="plan" d="${d}" stroke-width="${Math.max(2, 4 * u)}" stroke-dasharray="${26 * u} ${24 * u}"/><path class="done" d="${d}" stroke-width="${Math.max(2, 4 * u)}" stroke-dasharray="${road.len} 99999"/>`; cars.innerHTML = other(yb - h) + other(yb + h) + carSvg('mine');
  mine = $('.mine', cars); done = $('.done', svg); if (first) s = calm.matches || scrollY >= 50 ? goal() : 0; show(); wake();
}
const goal = () => aim(scrollY + innerHeight * .5);
function show() {
  const p = place(road, bay, s); mine.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.dir * 180 / Math.PI}) scale(${u})`); turnWheels(mine, wheel);
  done.setAttribute('stroke-dasharray', `${Math.min(s, road.len)} 99999`);
}

// ---- driving: the car glides after the reader. Its speed never jumps, however coarse the steps of a mouse wheel are.
let aimed = 0, since = 0;
function tick(now) {
  const dt = Math.max(0, Math.min(.05, (now - last) / 1000)), to = goal(), far = calm.matches ? 900 : 1700, pull = 7; last = now; let gap = to - s;
  if (to !== aimed) { aimed = to; since = now; }
  if (Math.abs(gap) > far) { s = calm.matches ? to : to - Math.sign(gap) * far; v = 0; gap = to - s; }          // a jump by the menu: come in from just outside the window
  const most = 2600 * 2 / pull, near = s + Math.max(-most, Math.min(most, gap)), off = s - near, k = (v + pull * off) * dt, fade = Math.exp(-pull * dt);
  s = near + (off + k) * fade; v = (v - pull * k) * fade; if (Math.abs(to - s) < .3 && Math.abs(v) < 4) { s = to; v = 0; }
  const p = place(road, bay, s), turn = Math.atan(p.bend * BASE * u); wheel += (turn - wheel) * Math.min(1, dt * 14);
  mine.classList.toggle('braking', now - since > 160 && Math.abs(v) > 40); mine.classList.toggle('reversing', p.gear * v < -4); show();
  const rest = s === to && Math.abs(turn - wheel) < .004; if (rest) mine.classList.remove('braking', 'reversing'); frame = rest ? 0 : requestAnimationFrame(tick);
}
function wake() { if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); } }
lay(); new ResizeObserver(lay).observe(document.body); addEventListener('resize', lay); addEventListener('scroll', wake, { passive: true }); document.fonts?.ready.then(lay);
window.portfolio = { get s() { return s; }, get goal() { return goal(); }, place: x => place(road, bay, x), get road() { return road; }, get bay() { return bay; } };

// ---- day and night
const button = $('#theme'), name = () => button.textContent = html.dataset.theme === 'dark' ? 'Day' : 'Night'; name();
button.addEventListener('click', () => { html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark'; try { localStorage.setItem('theme', html.dataset.theme); } catch { /* not allowed to remember */ } name(); });

// ---- the figures
toy($('#toy'));
for (const [id, file, make] of [['#chart-tracking', 'stanley-vs-lqr', trackingChart], ['#chart-loop', 'ekf-paths', loopChart], ['#chart-runs', 'dqn-runs', runsChart]]) fetch(`assets/${file}.csv`).then(r => { if (!r.ok) throw r.status; return r.text(); }).then(t => { const rows = parse(t), box = $(`${id} div`); let w = 0; new ResizeObserver(() => { if (box.clientWidth && box.clientWidth !== w) box.innerHTML = make(rows, w = box.clientWidth); }).observe(box); }).catch(() => { $(id).hidden = true; });
for (const film of document.querySelectorAll('.film video')) if (calm.matches) film.controls = true; else new IntersectionObserver(([e]) => { e.isIntersecting ? film.play().catch(() => { film.controls = true; }) : film.pause(); }, { threshold: .3 }).observe(film);
$('#copy').addEventListener('click', async e => { try { await navigator.clipboard.writeText('devamwork01@gmail.com'); e.target.textContent = 'Copied'; } catch { e.target.textContent = 'Please copy by hand'; } setTimeout(() => { e.target.textContent = 'Copy'; }, 2500); });
