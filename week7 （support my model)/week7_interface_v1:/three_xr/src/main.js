/**
 * Three.js: 3D bar chart of evidence stream.
 * Data fields: { t, value, context, threshold, triggered, kept_event }
 */

import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { VRButton } from "three/addons/webxr/VRButton.js";
import GUI from "lil-gui";

const DATA_A_URL = "/evidence_sample.json";
const DATA_B_URL = "/evidence_sample_b.json";

let scene, camera, renderer, controls;
let barsGroup, platform, dirLight;
let dataA = [],
  dataB = [];
let useDatasetA = true;

const params = {
  barScale: 2, // multiplier on normalized height
  rotationSpeed: 0,
  lightIntensity: 1,
  backgroundColor: "#1a1a2e",
  dataset: "A",
  windowN: 80, // show last N samples (IMPORTANT)
};

function asNum(x, fallback = 0) {
  const n = typeof x === "number" ? x : parseFloat(x);
  return Number.isFinite(n) ? n : fallback;
}

function createScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(params.backgroundColor);

  camera = new THREE.PerspectiveCamera(
    50,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 4, 8);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  renderer.shadowMap.enabled = true;
  renderer.xr.enabled = true;

  const container = document.getElementById("app");
  container.appendChild(renderer.domElement);
  container.appendChild(VRButton.createButton(renderer)); // put button with the app

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.05;

  dirLight = new THREE.DirectionalLight(0xffffff, params.lightIntensity);
  dirLight.position.set(5, 10, 5);
  dirLight.castShadow = true;
  scene.add(dirLight);
  scene.add(new THREE.AmbientLight(0x606060, 0.6));

  // Platform (floor)
  const platformGeo = new THREE.PlaneGeometry(10, 5);
  const platformMat = new THREE.MeshStandardMaterial({
    color: 0x2d3748,
    metalness: 0.15,
    roughness: 0.85,
  });
  platform = new THREE.Mesh(platformGeo, platformMat);
  platform.rotation.x = -Math.PI / 2;
  platform.receiveShadow = true;
  scene.add(platform);

  // Bars group
  barsGroup = new THREE.Group();
  barsGroup.position.y = 0.01;
  scene.add(barsGroup);
}

function createBar(x, z, height, color) {
  const geo = new THREE.BoxGeometry(0.18, height, 0.18);
  const mat = new THREE.MeshStandardMaterial({ color });
  const bar = new THREE.Mesh(geo, mat);
  bar.position.set(x, height / 2, z);
  bar.castShadow = true;
  return bar;
}

function colorForDatum(d) {
  // emphasize what becomes "event"
  if (d.kept_event) return 0xf59e0b; // amber
  if (d.triggered) return 0xef4444; // red

  // context colour fallback (optional)
  const ctx = (d.context || "").toLowerCase();
  if (ctx.includes("corridor")) return 0x94a3b8; // slate
  if (ctx.includes("quiet")) return 0x22c55e; // green
  if (ctx.includes("noisy")) return 0x3b82f6; // blue
  return 0x64748b;
}

function updateBars() {
  barsGroup.clear();

  const raw = useDatasetA ? dataA : dataB;
  if (!raw || raw.length === 0) return;

  // show last N points so bars are visible
  const view = raw.slice(Math.max(0, raw.length - params.windowN));

  // mapping: value(0..255) -> height
  const maxVal = 255;
  const baseH = 0.12; // minimum height so you always see something
  const maxH = 3.2; // visual cap
  const spacing = 0.22;

  const totalWidth = (view.length - 1) * spacing;
  const startX = -totalWidth / 2;

  view.forEach((d, i) => {
    const v = asNum(d.value, 0);
    const norm = THREE.MathUtils.clamp(v / maxVal, 0, 1);

    const h = THREE.MathUtils.clamp(baseH + norm * maxH * params.barScale, 0.12, 8);

    const x = startX + i * spacing;
    const col = colorForDatum(d);

    // single row along X axis
    barsGroup.add(createBar(x, 0, h, col));
  });

  // keep group on platform
  barsGroup.position.z = 0;
  barsGroup.rotation.x = 0;
}

async function loadData() {
  const [a, b] = await Promise.all([
    fetch(DATA_A_URL).then((r) => r.json()).catch(() => []),
    fetch(DATA_B_URL).then((r) => r.json()).catch(() => []),
  ]);
  dataA = Array.isArray(a) ? a : [];
  dataB = Array.isArray(b) ? b : [];
  updateBars();
}

function setupGUI() {
  const gui = new GUI();

  gui.add(params, "barScale", 0.5, 4, 0.25).name("Bar height scale").onChange(updateBars);
  gui.add(params, "windowN", 20, 200, 1).name("Window (N bars)").onChange(updateBars);

  gui.add(params, "rotationSpeed", 0, 0.02, 0.001).name("Auto rotate");

  gui.add(params, "lightIntensity", 0.2, 2, 0.1).name("Light").onChange((v) => {
    dirLight.intensity = v;
  });

  gui.addColor(params, "backgroundColor").name("Background").onChange((c) => {
    scene.background.set(c);
  });

  gui
    .add(params, "dataset", ["A", "B"])
    .name("Dataset")
    .onChange((v) => {
      useDatasetA = v === "A";
      updateBars();
    });
}

function animate() {
  if (params.rotationSpeed > 0) barsGroup.rotation.y += params.rotationSpeed;
  controls.update();
  renderer.render(scene, camera);
}

function onResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

window.addEventListener("keydown", (e) => {
  if (e.key === "d" || e.key === "D") {
    useDatasetA = !useDatasetA;
    params.dataset = useDatasetA ? "A" : "B";
    updateBars();
  }
  if (e.key === "r" || e.key === "R") {
    barsGroup.rotation.y = 0;
  }
});

window.addEventListener("resize", onResize);

createScene();
setupGUI();
loadData().catch((err) => console.error("Data load failed:", err));
renderer.setAnimationLoop(animate);