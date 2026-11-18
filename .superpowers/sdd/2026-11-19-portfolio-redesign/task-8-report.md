# Task 8 report

Status: done. Tests: `node --test` 45 pass, 0 fail (39 old + 5 interact + 1 html).

## Changes per brief section
1. Type scale: tokens on :root (--fs-display/h2/h3/h4/lead/body/small/tag/label) used throughout; body 16/1.65 Plex Sans, p max 68ch, result line in --ink, tabular-nums on results and tables. Diagram viewBox narrowed 640 -> 480 with 14-unit text (about 14 px at the 500 px column, about 10 px at 340 px); chart default viewBox 480x290, ticks/legend 14 units, wider left margin.
2. Sections: header block (large mono blue numeral kicker, serif h2, muted lead intro) per section; padding-block clamp(56px,9vw,112px); ink rule between sections; sections 1/3 on grid, 2/4 on full-bleed --band (light #f2f5f8, dark #0b1622) via new `.wrap` inner column. Cases separated by ink rule; on >=1100 px the section number is a large numeral in an 84 px left grid column, inline above title below that. "Filed" is an h3 (18 px serif) inside section 2. IDs/anchors unchanged.
3. Reactive (js/interact.js, init called from main.js): sticky translucent header (<=56 px, backdrop blur with solid fallback, hairline after scroll via .is-scrolled), 2 px progress bar (rAF, passive scroll), IntersectionObserver scrollspy (aria-current), reveal on scroll (html.js-reveal only added by JS; not under reduced motion or `?static=1`), stack map lift + stronger top rule + `.is-linked` outline on matching cases + "-> n case studies" / "outside the pipeline" hint, evidence cells fill 120 ms apart, chart crosshair with readout (pointer + arrow/Home/End/Esc, tabindex 0; attachChart is null-safe and called in main.js when a chart figure is inserted), link hover underline offset 3 px, theme cross-fade on body, footer "up top" link.
4. Tests: tests/interact.test.js (nearestIndex, progress), html.test.js extended (h2 titles, anchors, interact.js before main.js).

## Screenshots (.superpowers/sdd/2026-11-19-portfolio-redesign/shots/)
t8-light-1280.png, t8-dark-1280.png (6200 px tall, top part of page only), t8-light-360.png, t8-dark-360.png (iframe at 360 px via w360-light/dark.html), t8-chart-crosshair.png (synthetic chart, crosshair working). Saw: clear alternating band/grid sections, large kickers, readable diagrams, compact header; mobile header shows only section numerals. 360 px iframe scrollWidth 345 (no horizontal scroll).

## Concerns
- Headless Edge here reports prefers-reduced-motion: reduce (OS setting), so reveal is skipped by default; verified the reveal path with `--blink-settings=prefersReducedMotion=0` (html gets js-reveal, elements gain .reveal/.is-in). `?static=1` also skips it.
- No chart CSVs exist in assets, so the crosshair was verified on a synthetic chart only.
- Kicker is 20 px (brief said label-sized but also "large numeral"); chose large.
- Case numeral in margin uses an 84 px grid column inside the 1120 px column (a true outside margin does not exist at 1100 px).
- Mobile nav hides section names visually (still in DOM for screen readers) to keep the header on one row.
- Edge screenshots of tall pages truncated at 6200 px; the lower sections were checked in the 360 px shots only coarsely.
