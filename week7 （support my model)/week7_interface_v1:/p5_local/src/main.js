/**
 * p5 data-driven animation: sensor "value" stream as animated bars.
 * Dataset fields (expected): { t, value, context, threshold, triggered, kept_event }
 *
 * Controls:
 *  - #speed (range input) controls animation speed
 *  - #toggle (checkbox) pauses wobble
 *  - press 'r' to reset phase
 */

import p5 from "p5";

let data = [];
let speed = 1;
let pauseBars = false;
let phase = 0;

// EDIT HERE: dataset path (put evidence_sample.json in /public)
const DATA_URL = "/evidence_sample.json";

// show only last N samples so bars are visible
const WINDOW_N = 120;

function asNum(x, fallback = 0) {
  const n = typeof x === "number" ? x : parseFloat(x);
  return Number.isFinite(n) ? n : fallback;
}

function sketch(p) {
  p.setup = async function () {
    const cnv = p.createCanvas(640, 360);
    cnv.parent("#canvas-container");
    p.frameRate(60);

    try {
      const res = await fetch(DATA_URL);
      const json = await res.json();
      data = Array.isArray(json) ? json : [];
    } catch (e) {
      console.error("Data load failed:", e);
      data = [];
    }

    const speedEl = document.getElementById("speed");
    const toggleEl = document.getElementById("toggle");

    if (speedEl) {
      speed = asNum(speedEl.value, 1);
      speedEl.addEventListener("input", () => {
        speed = asNum(speedEl.value, 1);
      });
    }

    if (toggleEl) {
      pauseBars = !!toggleEl.checked;
      toggleEl.addEventListener("change", () => {
        pauseBars = !!toggleEl.checked;
      });
    }
  };

  p.draw = function () {
    p.background(26, 26, 46);
    if (!data || data.length === 0) return;

    // slice a window so bars aren't microscopic
    const start = Math.max(0, data.length - WINDOW_N);
    const view = data.slice(start);

    const w = p.width / view.length;
    const topPad = 30;
    const bottomPad = 50;
    const maxH = p.height - topPad - bottomPad;

    if (!pauseBars) phase += 0.02 * speed;

    // baseline line
    p.stroke(255, 255, 255, 40);
    p.strokeWeight(1);
    p.line(0, p.height - bottomPad, p.width, p.height - bottomPad);

    // optional: draw threshold as a horizontal guide (uses last point's threshold)
    const lastTh = asNum(view[view.length - 1]?.threshold, 120);
    const thY = p.map(lastTh, 0, 255, p.height - bottomPad, topPad);
    p.stroke(255, 255, 255, 60);
    p.line(0, thY, p.width, thY);
    p.noStroke();
    p.fill(255, 255, 255, 140);
    p.textSize(12);
    p.text(`threshold: ${Math.round(lastTh)}`, 10, thY - 8);

    for (let i = 0; i < view.length; i++) {
      const d = view[i];

      // EDIT HERE: main mapping
      // value (0-255) -> bar height
      const val = asNum(d.value, 0);
      const h = p.map(val, 0, 255, 2, maxH);

      const x = i * w + w * 0.12;
      const y = p.height - bottomPad - h;

      // small wobble to show "liveness"
      const wobble = pauseBars ? 0 : p.sin(phase + i * 0.35) * 2.5;

      // EDIT HERE: colour logic (event emphasis)
      // kept_event: strongest highlight, triggered: medium, else: low
      let col;
      if (d.kept_event) col = [245, 158, 11]; // amber
      else if (d.triggered) col = [239, 68, 68]; // red
      else col = [148, 163, 184]; // gray-blue

      p.push();
      p.translate(x + wobble, y);
      p.noStroke();
      p.fill(...col, 210);
      p.rect(0, 0, w * 0.76, h, 4);
      p.pop();
    }

    // small legend (simple + readable)
    p.noStroke();
    p.textSize(12);
    p.fill(148, 163, 184, 220);
    p.text("baseline", 10, p.height - 18);
    p.fill(239, 68, 68, 220);
    p.text("triggered", 90, p.height - 18);
    p.fill(245, 158, 11, 220);
    p.text("kept_event", 170, p.height - 18);
  };

  p.keyPressed = function () {
    if (p.key === "r" || p.key === "R") phase = 0;
  };
}

new p5(sketch);
