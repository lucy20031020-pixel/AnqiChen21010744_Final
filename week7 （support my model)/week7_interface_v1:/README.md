# Week 7: Interface from Evidence

Translate computational evidence into interface forms. Three projects: D3, p5, Three.js + WebXR.

## Structure

```
week7/
  data/                    # Shared sample datasets (evidence_sample.csv, .json, _b.json)
  d3_browser/              # D3 bar chart + threshold slider
  p5_local/                # p5 data-driven animation
  three_xr/                # Three.js scene + WebXR + data binding
  notes.md                 # Student notes (fill in as you go)
  README.md                # This file
```

## Prerequisites

Install Node.js (LTS recommended): https://nodejs.org

Check installation:
```bash
node -v   # e.g. v20.x or v22.x
npm -v    # e.g. 10.x
```

## Run instructions

Each project runs independently. Same steps for all three.

### Mac (Terminal)

```bash
cd d3_browser
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

### Windows (PowerShell)

```powershell
cd d3_browser
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

### Run other projects

| Project | Path | URL |
|---------|------|-----|
| D3 | `cd d3_browser` | http://localhost:5173 |
| p5 | `cd p5_local` | http://localhost:5173 |
| Three.js | `cd three_xr` | http://localhost:5173 |

Run one at a time. Stop the server with `Ctrl+C` before starting another.

## Stop the server

Press `Ctrl+C` in the terminal.

## Pedagogical flow

1. **D3 first** – Start with the Observable reference, change data in the browser, then run the local version. See `d3_browser/STUDENT_README.md` for the dataset swap checklist.

2. **p5 second** – Data-driven animation, frame loop, UI controls. Use the main sketch or `p5_template.js` in the p5 web editor.

3. **Three.js third** – 3D bar chart on a platform, OrbitControls, lil-gui, WebXR. Data drives bar heights; toggle datasets via GUI or key `d`.

## Why datasets in each project's `/public`

Vite serves files from `/public` at the root path. Each project copies the datasets it needs into its own `public/` folder so:

- Fetch paths like `/evidence_sample.csv` work without CORS issues
- Projects stay self-contained and runnable on their own

The shared `/data` folder holds the canonical copies; projects use copies in their `public/` for runtime.

## Pre-class checklist

Before running the workshop, verify:

- [ ] `node -v` and `npm -v` succeed
- [ ] `cd d3_browser && npm install && npm run dev` – chart loads, slider works
- [ ] `cd p5_local && npm install && npm run dev` – bars animate, speed slider and pause toggle work
- [ ] `cd three_xr && npm install && npm run dev` – scene loads, GUI works, key `d` toggles dataset
- [ ] CSV/JSON load without errors; check browser console if blank

## Troubleshooting

| Problem | What to check |
|---------|----------------|
| `command not found: npm` | Install Node.js, restart terminal |
| `missing package.json` | Make sure you `cd` into the project folder (d3_browser, p5_local, or three_xr) before `npm install` |
| Port 5173 in use | Stop any other Vite dev server (`Ctrl+C`), or run `npm run dev -- --port 5174` |
| Blank page | Open DevTools (F12), check Console for errors. Common: wrong file path, CORS, or column name mismatch |
| CSV numbers as strings | Use `+row.columnName` or `parseFloat()` when parsing |
| Data not loading | Files must be in each project's `/public` folder. Vite serves them from the root path (e.g. `/evidence_sample.csv`) |
