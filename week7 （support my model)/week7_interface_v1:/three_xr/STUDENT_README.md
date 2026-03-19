# Three.js + WebXR project

3D bar chart on a platform. Data-driven bar heights, OrbitControls, lil-gui, and WebXR.

## What it shows

- Platform: flat floor for the chart
- Bars: heights from JSON; colour by group
- OrbitControls: drag to rotate, scroll to zoom
- GUI: bar scale, auto-rotate, light, background, dataset A/B
- Key `d`: toggle dataset A / B
- WebXR: VR button; use a supported browser and headset

## What to change

| Item | Location | Notes |
|------|----------|-------|
| Dataset paths | `main.js` – `DATA_A_URL`, `DATA_B_URL` | Must be in `public/` |
| Value → height | `main.js` – `updateBars()` | Change `val` or `scale` |
| GUI controls | `main.js` – `setupGUI()` | Add or remove sliders |

## XR testing

- Supported browsers: Chrome, Firefox, Edge (recent versions)
- VR headset: Quest, Vive, etc. connected via browser
- Click "Enter VR" when the button appears

## Minimum modification task

- Change one mapping: e.g. map `confidence` to bar height instead of `score`
- Change one GUI control: e.g. add a slider for bar spacing

## Stretch modification task

- Add one more encoding: bar colour by a second value, or bar width by confidence
