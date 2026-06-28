# Devam Shah — Portfolio

A single-page, terminal-themed portfolio site for Devam Shah — Senior Software Engineer working on autonomous systems (control, state estimation, sensor fusion, motion planning).

**Live site:** [devam-032.github.io/Portfolio](https://devam-032.github.io/Portfolio/)

## Overview

The site is built as a CRT/terminal-style interface with a JetBrains Mono typeface, scanline overlay, and a live IST clock. It walks through:

- **About** — background and focus areas
- **Skills** — control & estimation, planning, robotics software, languages/tools
- **Experience** — KPIT Technologies, IIT Madras research internship
- **Projects** — TurtleBot3 scan-to-plan pipeline, CARLA + ROS 2 lateral control stack, EKF landmark localization
- **Contact** — email, phone, GitHub, LinkedIn, résumé download

## Features

- Three selectable accent themes (mono / phosphor green / amber), persisted across visits
- Toggleable CRT scanline effect
- Animated typewriter line cycling through focus areas
- Scroll-triggered reveal animations
- Fully responsive nav (collapses on smaller screens)

## Tech Stack

- HTML5
- Vanilla JavaScript (`support.js`)
- Inline CSS — no external CSS framework
- Google Fonts (JetBrains Mono)

No build step, no dependencies, no package manager required.

## Project Structure

```
.
├── index.html      # Markup, inline styles, and component logic
├── support.js      # Runtime support script for the page
└── assets/         # Images, GIFs, video demos, résumé PDF
```

## Running Locally

Since this is a static site with no build step, just open it directly:

```bash
git clone https://github.com/Devam-032/Portfolio.git
cd Portfolio
open index.html        # macOS
# or just double-click index.html
```

For a local dev server (recommended, avoids any `file://` quirks):

```bash
npx serve .
```

## Deployment

Hosted via **GitHub Pages**, deployed from the `main` branch root.

To redeploy after changes:

```bash
git add .
git commit -m "update portfolio"
git push origin main
```

GitHub Pages automatically rebuilds the site within a minute or two of the push.

## Contact

- **Email:** devamwork01@gmail.com
- **LinkedIn:** [linkedin.com/in/devam-shah-0a8918227](https://linkedin.com/in/devam-shah-0a8918227)
- **GitHub:** [@Devam-032](https://github.com/Devam-032)

---

© 2026 Devam Shah · Bengaluru, India
