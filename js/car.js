// The car from above, pointing right, with the middle of its rear axle at 0,0. 132 long, 60 wide, 82 between the axles.
export const BASE = 82;
const tyre = (x, y) => `<rect class="tyre" x="${x - 12}" y="${y - 5}" width="24" height="10" rx="3"/>`;
export const carSvg = (cls = '') => `<g class="${cls}"><path class="beam" fill="url(#beam)" d="M104-22 390-120V120L104 22z"/>${tyre(0, -26)}${tyre(0, 26)}<g class="wheel" transform="translate(${BASE} -26)">${tyre(0, 0)}</g><g class="wheel" transform="translate(${BASE} 26)">${tyre(0, 0)}</g>
<path class="body" d="M-14-28Q-25-27-25-14V14Q-25 27-14 28H78Q107 26 107 6V-6Q107-26 78-28z"/><path class="glass" d="M56-22Q66-12 66 0T56 22L42 18V-18zM0-18-9-21Q-14 0-9 21L0 18zM5-23H50L40-20.500H12zM5 23H50L40 20.500H12z"/>
<path class="lamp" d="M92-22 102-14V-9L90-17zM92 22 102 14V9L90 17z"/><path class="tail" d="M-25-23h5v12h-5zM-25 11h5v12h-5z"/><path class="back" d="M-25-10h4v6h-4zM-25 4h4v6h-4z"/></g>`;
export function turnWheels(el, angle) { for (const w of el.querySelectorAll('.wheel')) w.setAttribute('transform', w.getAttribute('transform').replace(/ rotate.*/, '') + ` rotate(${angle * 180 / Math.PI})`); }
