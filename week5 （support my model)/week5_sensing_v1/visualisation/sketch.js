// p5.js sketch — sensing threshold + event eligibility visualisation
// copy + paste the code inside sketch.js file (name of the code file should remain as sketch only on the browser)
// Expects:
// sound_log.json
// sound_meta.json
// Interactive sensing governance demo:
// - threshold slider (pre-algorithmic gate)
// - moderation slider: min consecutive samples above threshold to count as an "event"
// - optional smoothing
// - synthetic "wave" view to show what the system *doesn't* actually capture

// --- Globals (must be defined before any function uses them) ---
var rawLog = [];
var meta = { threshold: 120 };

// UI
var thSlider, consSlider, smoothToggle, waveToggle;
var playToggle;
var cur= 0;
var playing = true;


function preload() {
}

async function setup() {
  createCanvas(1150, 620);
  textFont("monospace", 12);

  // load your data file (must be uploaded in p5 editor)
  const res = await fetch("moderated_log.json");
  rawLog = await res.json();

  if (rawLog && !Array.isArray(rawLog)) {
    rawLog = Object.values(rawLog);
  }

  // Controls
  thSlider = createSlider(0, 255, (rawLog[0]?.threshold ?? meta.threshold), 1);
  thSlider.position(20, 20);
  thSlider.style("width", "240px");

  consSlider = createSlider(1, 30, 6, 1);
  consSlider.position(20, 60);
  consSlider.style("width", "240px");

  smoothToggle = createCheckbox("smoothing (EMA)", true);
  smoothToggle.position(280, 18);

  waveToggle = createCheckbox("show synthetic wave panel", true);
  waveToggle.position(280, 48);

  playToggle = createCheckbox("play", true);
  playToggle.position(500, 18);
  playToggle.changed(() => {
    playing = playToggle.checked();
  });

  // If loaded as object (rare), normalize to array
  if (rawLog && !Array.isArray(rawLog)) {
    rawLog = Object.values(rawLog);
  }
}

function draw() {
  background(255);

  if (!rawLog || rawLog.length === 0) {
    fill(0);
    text("No data loaded. Check that data/raw_log.json exists and is served via a local server.", 20, 110);
    return;
  }

  const thresholdVal = thSlider.value();
  const minConsec = consSlider.value();
  const doSmooth = smoothToggle.checked();
  const showWave = waveToggle.checked();

  // Panels
  const topPad = 110;
  const padL = 60, padR = 20;

  const panel1 = { x: padL, y: topPad, w: width - padL - padR, h: 260 }; // main graph
  const panel2 = { x: padL, y: topPad + 290, w: width - padL - padR, h: 200 }; // wave / eligibility

  // Header UI labels
  noStroke();
  fill(0);
  text("threshold (gate):", 20, 15);
  text(thresholdVal, 210, 15);
  text("moderation: min consecutive above-threshold samples =", 20, 95);
  text(minConsec, 395, 95);

  // --- Compute derived fields live (so sliders change outcomes) ---
  const series = computeSeries(rawLog, thresholdVal, minConsec, doSmooth);
  if (!series || series.length === 0) return;

// make sure cur is always valid
cur = constrain(cur, 0, series.length - 1);


  // --- Draw main signal panel ---
  drawSignalPanel(panel1, series, thresholdVal);

  // Cur playback
  if (playing) {
    cur = (cur + 3) % series.length;
  }

  drawCur(panel1, series, cur);
  drawHoverInfo(panel1, series, thresholdVal);

  // --- Draw wave / eligibility panel ---
  if (showWave) {
    drawWaveAndEligibility(panel2, series, thresholdVal, cur);
  } else {
    // fallback: compact eligibility stats
    drawEligibilitySummary(panel2, series);
  }
}

function computeSeries(logArr, thresholdVal, minConsec, doSmooth) {
  // normalize value; also cap extreme outliers for plotting
  const levels = logArr.map(r => {
    let v = Number(r.value);
    if (!isFinite(v)) v = 0;
    // if your log has values >100 (like 170), we clamp for display
    // (keeps focus on "thresholding", not sensor range quirks)
    return constrain(v, 0, 120);
  });

  // smoothing (EMA)
  let smoothed = [];
  if (doSmooth) {
    const alpha = 0.25;
    let ema = levels[0];
    smoothed.push(ema);
    for (let i = 1; i < levels.length; i++) {
      ema = alpha * levels[i] + (1 - alpha) * ema;
      smoothed.push(ema);
    }
  } else {
    smoothed = levels.slice();
  }

  // above-threshold boolean
  const above = smoothed.map(v => v >= thresholdVal);

  // moderation: consecutive-run event eligibility
  // mark an event at the *start* index when a run reaches minConsec
  let keptEvent = new Array(smoothed.length).fill(false);
  let run = 0;
  for (let i = 0; i < above.length; i++) {
    if (above[i]) {
      run += 1;
      if (run === minConsec) {
        // event becomes "eligible" here (start of stable run)
        keptEvent[i - (minConsec - 1)] = true;
      }
    } else {
      run = 0;
    }
  }

  return smoothed.map((v, i) => ({
    t: logArr[i].t ?? i,
    timestamp: logArr[i].timestamp ?? null,
    value: v,
    above_threshold: above[i],
    kept_event_live: keptEvent[i], // live computed
  }));
}

function drawSignalPanel(panel, series, thresholdVal) {
  // axes
  stroke(0);
  noFill();
  rect(panel.x, panel.y, panel.w, panel.h);

  const maxV = 120; // align with computeSeries clamp
  const xFor = (i) => panel.x + (i / (series.length - 1)) * panel.w;
  const yFor = (v) => panel.y + panel.h - (v / maxV) * panel.h;

  // threshold line
  stroke(0);
  drawingContext.setLineDash([6, 6]);
  const yTh = yFor(thresholdVal);
  line(panel.x, yTh, panel.x + panel.w, yTh);
  drawingContext.setLineDash([]);

  noStroke();
  fill(0);
  text(`threshold = ${thresholdVal}`, panel.x + 10, yTh - 8);

  // signal
  stroke(0);
  noFill();
  beginShape();
  for (let i = 0; i < series.length; i++) {
    vertex(xFor(i), yFor(series[i].value));
  }
  endShape();

  // mark "eligible events" (moderation output)
  for (let i = 0; i < series.length; i++) {
    if (series[i].kept_event_live) {
      const x = xFor(i);
      stroke(0);
      line(x, panel.y, x, panel.y + panel.h);
      noStroke();
      fill(0);
      circle(x, yFor(series[i].value), 6);
    }
  }

  // footer stats
  const trigCount = series.filter(r => r.above_threshold).length;
  const keptCount = series.filter(r => r.kept_event_live).length;
  noStroke();
  fill(0);
  text(`samples: ${series.length}`, panel.x, panel.y + panel.h + 18);
  text(`above threshold: ${trigCount}`, panel.x + 170, panel.y + panel.h + 18);
  text(`eligible events: ${keptCount}`, panel.x + 380, panel.y + panel.h + 18);
  text(`(vertical lines + dots = events that pass moderation)`, panel.x + 560, panel.y + panel.h + 18);

  // panel title
  fill(0);
  text("Panel A: numeric sensing stream (what the device 'sees')", panel.x, panel.y - 12);
}

function drawCur(panel, series, idx) {
  const x = panel.x + (idx / (series.length - 1)) * panel.w;
  stroke(0);
  line(x, panel.y, x, panel.y + panel.h);
}

function drawHoverInfo(panel, series, thresholdVal) {
  // mouse to index
  if (mouseX < panel.x || mouseX > panel.x + panel.w || mouseY < panel.y || mouseY > panel.y + panel.h) return;

  const i = Math.round(map(mouseX, panel.x, panel.x + panel.w, 0, series.length - 1));
  const row = series[constrain(i, 0, series.length - 1)];

  const info = [
    `i: ${i}`,
    `value: ${row.value.toFixed(1)}`,
    `above_threshold: ${row.above_threshold}`,
    `eligible_event: ${row.kept_event_live}`,
  ];

  noStroke();
  fill(255);
  rect(mouseX + 12, mouseY + 12, 220, 80);
  stroke(0);
  noFill();
  rect(mouseX + 12, mouseY + 12, 220, 80);

  noStroke();
  fill(0);
  for (let k = 0; k < info.length; k++) {
    text(info[k], mouseX + 20, mouseY + 30 + k * 16);
  }
}

function drawWaveAndEligibility(panel, series, thresholdVal, idx) {
  stroke(0);
  noFill();
  rect(panel.x, panel.y, panel.w, panel.h);

  // left: "synthetic wave" (NOT real audio)
  // We draw a wave whose amplitude = value, frequency = fixed.
  // The point: the system never had real waveform — we are visualizing what is missing.
  const leftW = Math.floor(panel.w * 0.55);
  const rightW = panel.w - leftW - 10;

  const waveBox = { x: panel.x, y: panel.y, w: leftW, h: panel.h };
  const eligBox = { x: panel.x + leftW + 10, y: panel.y, w: rightW, h: panel.h };

  // Titles
  noStroke();
  fill(0);
  text("Panel B1: synthetic wave (illustrative only)", waveBox.x + 8, waveBox.y + 16);
  text("Panel B2: visibility / exclusion summary", eligBox.x + 8, eligBox.y + 16);

  // Wave draw
  const v = series[idx].value;
  const amp = map(v, 0, 120, 0, waveBox.h * 0.35);
  const baseY = waveBox.y + waveBox.h * 0.55;

  // background band
  noStroke();
  fill(245);
  rect(waveBox.x + 1, waveBox.y + 24, waveBox.w - 2, waveBox.h - 26);

  // wave line
  stroke(0);
  noFill();
  beginShape();
  const freq = 0.06; // fixed synthetic frequency
  for (let x = 0; x < waveBox.w; x++) {
    const t = (frameCount * 0.8 + x) * freq;
    const y = baseY + Math.sin(t) * amp;
    vertex(waveBox.x + x, y);
  }
  endShape();

  // Gate overlay: if below threshold, fade the wave
  if (v < thresholdVal) {
    noStroke();
    fill(255, 230);
    rect(waveBox.x + 1, waveBox.y + 24, waveBox.w - 2, waveBox.h - 26);
    fill(0);
    text("below threshold → treated as 'noise' (ignored)", waveBox.x + 12, waveBox.y + waveBox.h - 12);
  } else {
    fill(0);
    text("above threshold → eligible for moderation", waveBox.x + 12, waveBox.y + waveBox.h - 12);
  }

  // Eligibility summary box
  const aboveCount = series.filter(r => r.above_threshold).length;
  const keptCount = series.filter(r => r.kept_event_live).length;
  const total = series.length;
  const dropped = total - aboveCount;

  // simple bars (no color dependency; just strokes)
  const barX = eligBox.x + 20;
  const barY = eligBox.y + 60;
  const barW = eligBox.w - 40;
  const barH = 18;

  // dropped bar
  stroke(0);
  noFill();
  rect(barX, barY, barW, barH);
  const droppedW = (dropped / total) * barW;
  fill(0);
  rect(barX, barY, droppedW, barH);

  noStroke();
  fill(0);
  text(`dropped (below threshold): ${dropped}/${total}`, barX, barY - 8);

  // above-threshold bar
  stroke(0);
  noFill();
  rect(barX, barY + 55, barW, barH);
  const aboveW = (aboveCount / total) * barW;
  fill(0);
  rect(barX, barY + 55, aboveW, barH);

  noStroke();
  fill(0);
  text(`above threshold (candidate data): ${aboveCount}/${total}`, barX, barY + 47);

  // kept events bar (event count normalized to max possible events)
  const maxEvents = Math.max(1, Math.floor(total / 4));
  stroke(0);
  noFill();
  rect(barX, barY + 110, barW, barH);
  const keptW = (Math.min(keptCount, maxEvents) / maxEvents) * barW;
  fill(0);
  rect(barX, barY + 110, keptW, barH);

  noStroke();
  fill(0);
  text(`eligible events (after moderation): ${keptCount}`, barX, barY + 102);

  // current sample readout
  const row = series[idx];
if (!row) return;
  text(
    `now: level=${row.value.toFixed(1)} | above=${row.above_threshold} | event=${row.kept_event_live}`,
    eligBox.x + 20,
    eligBox.y + eligBox.h - 18
  );
}

function drawEligibilitySummary(panel, series) {
  stroke(0);
  noFill();
  rect(panel.x, panel.y, panel.w, panel.h);
  noStroke();
  fill(0);
  text("Panel B: eligibility summary (wave panel disabled)", panel.x + 8, panel.y + 16);

  const total = series.length;
  const aboveCount = series.filter(r => r.above_threshold).length;
  const keptCount = series.filter(r => r.kept_event_live).length;

  text(`samples: ${total}`, panel.x + 20, panel.y + 60);
  text(`above threshold: ${aboveCount}`, panel.x + 20, panel.y + 80);
  text(`eligible events: ${keptCount}`, panel.x + 20, panel.y + 100);
}
