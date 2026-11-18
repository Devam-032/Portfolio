# Devam Shah — Portfolio

A static single-page portfolio: "Control and estimation, validated beyond simulation." It presents an autonomy stack map, selected work with an evidence level for each (simulation, hardware, vehicle), a track record and contact details. There is a light theme and a dark "blueprint" theme.

**Live site:** https://devam-032.github.io/Portfolio/

## Structure

```
index.html        static shell (header, hero, section containers, contact)
styles.css        design tokens (light + blueprint), layout, responsive rules
js/csv.js         CSV parser
js/charts.js      statistics and SVG line charts
js/data.js        all content: layers, case studies, patents, timeline, validateData
js/diagrams.js    illustrative SVG diagrams
js/render.js      pure HTML-string renderers
js/main.js        DOM wiring: render, figures, theme toggle, lazy video
assets/           images, video loops, posters, CSVs, resume
tools/            build_media.py (reproducible media prep)
tests/            node --test suites
```

No build step, framework or package manager. Modules use a small UMD pattern so the same files load in the browser (classic `<script defer>`) and in Node tests.

## Run locally

```
python -m http.server 8080
```

Then open http://localhost:8080/. Add `?theme=light` or `?theme=dark` to force a theme.

## Tests

```
node --test
```

## Adding a case study

Add an entry to `CASES` in `js/data.js` (copy an existing one). Each case needs an `id`, `layers`, `title`, `summary`, `evidence` (`sim`, `hw` or `vehicle`) and a `figure` of type `csvChart`, `image`, `video` or `diagram`. `validateData` and the tests reject malformed entries, so run `node --test` after editing.

## Data files

Charts are drawn from CSVs in `assets/`. If a CSV is missing, the case falls back to its summary statistics table.

- `assets/stanley-vs-lqr.csv`: columns `s_m, cte_stanley_m, cte_lqr_m`
- `assets/ekf-paths.csv`: columns `gt_x, gt_y, odom_x, odom_y, ekf_x, ekf_y`

## Other switches

- `SHOW_FIELD_IMAGE` in `js/data.js` toggles the faint monochrome texture behind the Vehicle layer.
- `tools/build_media.py` regenerates the crops, posters and re-encoded videos in `assets/`. See its docstring for arguments (needs Pillow and ffmpeg).
