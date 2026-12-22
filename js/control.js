// The small demo: a kinematic bicycle model with textbook feedback. Metres, radians, seconds.
export const CAR = { base: 2.7, speed: 2, lock: .6 }, GAIN = { offset: .8, heading: 2.7 };
export const steer = (car, both) => Math.max(-CAR.lock, Math.min(CAR.lock, -GAIN.offset * car.y - (both ? GAIN.heading * car.dir : 0)));
export function step(car, both, dt) {
  const want = steer(car, both), rate = 2.5 * dt, wheel = car.wheel + Math.max(-rate, Math.min(rate, want - car.wheel));
  const dir = car.dir + CAR.speed / CAR.base * Math.tan(wheel) * dt;
  return { x: car.x + CAR.speed * Math.cos(dir) * dt, y: car.y + CAR.speed * Math.sin(dir) * dt, dir, wheel };
}
