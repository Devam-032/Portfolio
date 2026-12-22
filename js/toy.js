import { step } from './control.js'; import { carSvg, turnWheels, BASE } from './car.js';
const M = 52, CX = 235, CY = 150, k = 2.7 * M / BASE;            // pixels per metre, where the car sits, size of the drawn car
export function toy(root) {
  const svg = root.querySelector('svg'), read = root.querySelector('.toy-read b'); let car = { x: 0, y: 0, dir: 0, wheel: 0 }, trail = [], held = false, last = 0, on = 0, side = 1, calmFor = 0;
  svg.innerHTML = `<path class="lane" d="M0 22H900M0 278H900" stroke="#fff" stroke-width="5"/><path class="dash" stroke="#ffc21a" stroke-width="5" stroke-dasharray="30 22" d="M-60 150H960"/><path class="trail" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="3"/>${carSvg('mine')}`;
  const el = svg.querySelector('.mine'), dash = svg.querySelector('.dash'), tr = svg.querySelector('.trail'), both = () => root.querySelector('input:checked').value === 'both';
  function show() {
    el.setAttribute('transform', `translate(${CX} ${CY + car.y * M}) rotate(${car.dir * 180 / Math.PI}) scale(${k})`); turnWheels(el, car.wheel); dash.setAttribute('stroke-dashoffset', car.x * M % 52);
    tr.setAttribute('d', trail.length > 1 ? 'M' + trail.map(p => `${(CX + (p[0] - car.x) * M).toFixed(1)} ${(CY + p[1] * M).toFixed(1)}`).join('L') : ''); read.textContent = `${Math.abs(Math.round(car.y * 100))} cm`;
  }
  function tick(now) {
    let dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!held) for (; dt > 0; dt -= .01) car = step(car, both(), Math.min(.01, dt));
    trail.push([car.x, car.y]); while (trail.length && car.x - trail[0][0] > 6) trail.shift(); show();
    calmFor = !held && Math.abs(car.y) < .004 && Math.abs(car.dir) < .004 ? calmFor + 1 : 0;
    on = seen && calmFor < 90 ? requestAnimationFrame(tick) : 0;          // stands still once it is back on the line, or out of sight
  }
  let seen = true; const go = () => { calmFor = 0; if (!on && seen) { last = performance.now(); on = requestAnimationFrame(tick); } };
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && Math.abs(car.y) > .01) go(); }).observe(svg);
  const at = e => { const b = svg.getBoundingClientRect(); return ((e.clientY - b.top) / b.height * 300 - CY) / M; }; let grab = 0;
  svg.addEventListener('pointerdown', e => { held = true; grab = car.y - at(e); svg.classList.add('held'); svg.setPointerCapture(e.pointerId); go(); });
  svg.addEventListener('pointermove', e => { if (held) { car = { ...car, y: Math.max(-1.7, Math.min(1.7, at(e) + grab)), dir: 0, wheel: 0 }; trail = []; } });
  for (const t of ['pointerup', 'pointercancel']) svg.addEventListener(t, () => { held = false; svg.classList.remove('held'); });
  root.querySelector('#push').addEventListener('click', () => { side = -side; car = { ...car, y: side * 1.3, dir: 0, wheel: 0 }; trail = []; go(); });
  show();
}
