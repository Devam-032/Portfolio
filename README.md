# Devam Shah, portfolio

Live: https://devam-032.github.io/Portfolio/

The page is a road. A car drives along it as you scroll, steering with real car geometry, and reverses into a parking bay next to the contact details. "Night" turns the headlights on. If your device asks for less motion, the car moves only with your scrolling and the video waits for you to press play.

## Files

| File | What it does |
| --- | --- |
| `index.html` | all the words |
| `styles.css` | look and layout, day and night |
| `js/main.js` | lays the road around the text, drives the car, connects the rest |
| `js/path.js` | the road's shape, reversing, and where the car should be |
| `js/car.js` | the drawing of the car |
| `js/toy.js`, `js/control.js` | the "push the car" demo, a textbook bicycle model |
| `js/charts.js` | the three charts, drawn from the CSV files in `assets/` |

No build step and nothing to install.

## Run and test

```
python -m http.server 8090      then open http://localhost:8090
node --test                     needs Node 22 or newer
```
