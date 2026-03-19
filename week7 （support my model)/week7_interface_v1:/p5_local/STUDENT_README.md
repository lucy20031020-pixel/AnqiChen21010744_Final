# p5 local project

Data-driven bar animation. Evidence scores map to bar height. Speed slider and pause toggle control behaviour.

## What it shows

- Loads JSON from `/public`
- `score` maps to bar height; `group` maps to colour
- Draw loop updates every frame; phase drives the wobble animation
- Slider: speed. Checkbox: pause bars. Key `r`: reset phase

## Two sketches

1. **Main sketch** (`src/main.js`) – Full Vite project with data loading, slider, checkbox, keyboard
2. **Template** (`p5_template.js`) – Minimal setup for the p5 web editor (copy/paste into https://editor.p5js.org/)

## What to change

| Item | Location | Notes |
|------|----------|-------|
| Dataset | `main.js` – `DATA_URL` | Must be in `public/` |
| Value mapping | `main.js` – `getValue(d)` | What field drives bar height |
| Visual property | `main.js` – colour logic in draw loop | e.g. colour by group, size by confidence |
| Control | `index.html` + `main.js` | Add slider, checkbox, or key handler |

## What students should change first

1. **One variable mapping** – Change `getValue` to use `confidence` instead of `score`
2. **One control** – Add a slider for `maxH` (max bar height) or change the speed range
3. **One visual property** – Map `group` to bar width instead of (or as well as) colour

## Minimum modification task

- Change one mapping (e.g. score → height to confidence → height)
- Change one control (e.g. add a slider for max bar height)

## Stretch modification task

- Add one more encoding: bar width by confidence, or opacity by another value
