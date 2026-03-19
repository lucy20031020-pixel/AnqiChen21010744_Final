# D3 browser project

Bar chart of evidence scores by group. Threshold slider filters bars.

## What it shows

- Loads CSV from `/public`
- Maps `group` to x-axis, `score` to bar height
- Slider filters points below the threshold

## Observable reference

Before running locally: https://observablehq.com/@d3/bar-chart

Change the dataset in the Observable notebook to see how scales and axes respond. Then run the local version for the same pattern with your own data.

## What to change

| Item | Location | Notes |
|------|----------|-------|
| Dataset file | `main.js` – `DATA_URL` | Must be in `public/` |
| Column names | `main.js` – accessors (`GROUP_ACCESSOR`, `SCORE_ACCESSOR`) | Match your CSV headers |
| Parse numbers | `main.js` – `loadData()` row mapping | Use `+row.columnName` for numeric columns |
| Scale domains | `main.js` – `xScale.domain`, `yScale.domain` | Adjust if data range changes |

## Dataset swap checklist

1. Copy your CSV into `public/`
2. Update `DATA_URL` to your filename
3. Update `ID_ACCESSOR`, `GROUP_ACCESSOR`, `SCORE_ACCESSOR` to match your columns
4. In `loadData()`, add `+` or `parseFloat` for any numeric columns
5. Adjust `yScale.domain` if your values are not 0–1
6. Check the console (F12) for errors if the chart is blank

## Minimum modification task

- Change one mapping: e.g. use `confidence` instead of `score` for bar height
- Change one interaction: e.g. add a second slider or change the filter logic

## Stretch modification task

- Add one more encoding: colour bars by group, or size by confidence
