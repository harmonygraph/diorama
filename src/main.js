import './style.css';
import * as THREE from 'three';
import { CONFIG } from './config.js';
import { STAGES } from './stages/index.js';
import { createRandom } from './engine/random.js';
import { createRenderer, createPipeline } from './engine/renderer.js';
import { createLighting } from './engine/lighting.js';
import { createTextures } from './engine/textures.js';
import { createMaterials } from './world/materials.js';
import { createShapes } from './world/shapes.js';
import { createGround } from './world/ground.js';
import { createPlinths } from './world/plinths.js';
import { createDecorations } from './world/decorations.js';
import { createTransitions } from './world/transitions.js';
import { createOrbit } from './controls/orbit.js';
import { createWalk } from './controls/walk.js';
import { createOverlay, HINTS } from './ui/overlay.js';

const canvas = document.getElementById('scene');
const touch = matchMedia('(pointer:coarse)').matches;
let high = !touch && innerWidth > 700;
let current = 0, tourTimer = null, linesOn = true;

const ui = createOverlay(STAGES, {
  onStage: (i) => setStage(i),
  onWalk: () => (walk.active ? exitWalk() : enterWalk()),
  onTour: () => (tourTimer ? stopTour() : startTour()),
  onLines: () => { linesOn = !linesOn; materials.sketch.visible = linesOn; ui.setLines(linesOn); },
  onQuality: () => { high = !high; pipeline.setQuality(high, lights.sun); ui.setQuality(high); },
});
addEventListener('error', (e) => ui.fail('Something went wrong loading the scene: ' + (e.message || 'unknown error')));

/* ---------- build the world ---------- */
let renderer;
try { renderer = createRenderer(canvas); }
catch { ui.fail('WebGL is not available in this browser.'); throw new Error('WebGL unavailable'); }

const rnd = createRandom(CONFIG.seed);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, 0.1, 500);
const lights = createLighting(scene, renderer, CONFIG);
const textures = createTextures(renderer, rnd);
const materials = createMaterials(textures);
const objects = createShapes(scene, materials, rnd, CONFIG);
const ground = createGround(scene, materials);
const plinths = createPlinths(scene, materials, textures);
const decorations = createDecorations(scene, rnd);
const pipeline = createPipeline(renderer, scene, camera);

// Every stage's layout is computed once, up front, from the same seed.
const ctx = { objects, model: CONFIG.model, modelGap: CONFIG.modelGap, worldRadius: CONFIG.worldRadius, rnd };
const layouts = STAGES.map((s) => s.layout(ctx));
const transitions = createTransitions(objects, rnd, CONFIG.transition);

/* ---------- controls ---------- */
const clock = new THREE.Clock();
const orbit = createOrbit(camera, canvas);
const walk = createWalk({
  camera, canvas, objects, plinths,
  joystickEl: ui.joystick,
  onExit: () => exitWalk(),
  onLockChange: (locked, refused) => {
    ui.setCrosshair(locked);
    if (refused) ui.setHint(HINTS.walkDrag);
  },
});

function enterWalk() {
  orbit.enabled = false;
  orbit.stopGlide();
  const how = walk.enter(orbit.target, touch);
  ui.setWalk(true);
  ui.setHint(how === 'touch' ? HINTS.walkTouch : HINTS.walkLocked);
}
function exitWalk() {
  if (!walk.active) return;
  walk.exit();
  const dir = new THREE.Vector3();
  camera.getWorldDirection(dir);
  orbit.lookFrom(camera.position, dir);
  orbit.enabled = true;
  ui.setWalk(false);
  ui.setHint(HINTS.orbit);
  ui.setCrosshair(false);
}

function setStage(i, fromTour = false) {
  current = i;
  ui.setStage(i);
  transitions.apply(layouts[i], clock.elapsedTime);
  if (!walk.active) orbit.flyTo(STAGES[i].camera);
  if (!fromTour) stopTour();
}
function startTour() {
  ui.setTour(true);
  setStage((current + 1) % STAGES.length, true);
  tourTimer = setInterval(() => setStage((current + 1) % STAGES.length, true), CONFIG.tourInterval);
}
function stopTour() {
  if (!tourTimer) return;
  clearInterval(tourTimer);
  tourTimer = null;
  ui.setTour(false);
}

addEventListener('keydown', (e) => {
  const n = /^Digit(\d)$/.exec(e.code);
  if (n && +n[1] >= 1 && +n[1] <= STAGES.length) setStage(+n[1] - 1);
});

/* ---------- start ---------- */
transitions.apply(layouts[0], 0, true);
transitions.step(0);
orbit.flyTo(STAGES[0].camera, true);
ui.setStage(0);
ui.setHint(HINTS.orbit);
pipeline.setQuality(high, lights.sun);
ui.setQuality(high);

let first = true;
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  const stage = STAGES[current], f = 1 - Math.exp(-dt * 3);

  transitions.step(clock.elapsedTime);
  ground.update(stage.grid, f);
  plinths.update(stage.plinths, f);
  decorations.update(stage.decoration, f);
  if (walk.active) walk.update(dt); else orbit.update(dt);

  pipeline.render();
  if (first) { first = false; ui.hideLoading(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Handy for poking at the scene from the browser console.
window.diorama = { scene, camera, objects, STAGES, setStage };
