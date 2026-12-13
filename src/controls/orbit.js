import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

// Orbit camera that glides to each stage's viewpoint until the user grabs it.
export function createOrbit(camera, dom) {
  const controls = new OrbitControls(camera, dom);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 4;
  controls.maxDistance = 130;
  controls.maxPolarAngle = 1.47;

  const goalPos = new THREE.Vector3(), goalTarget = new THREE.Vector3();
  let gliding = false;
  controls.addEventListener('start', () => { gliding = false; });

  return {
    controls,
    get target() { return controls.target; },
    set enabled(v) { controls.enabled = v; },
    flyTo({ position, target }, instant = false) {
      goalPos.set(...position);
      goalTarget.set(...target);
      gliding = true;
      if (instant) { camera.position.copy(goalPos); controls.target.copy(goalTarget); }
    },
    stopGlide() { gliding = false; },
    lookFrom(position, direction) {
      controls.target.copy(position).addScaledVector(direction, 12);
      controls.target.y = Math.max(0, controls.target.y);
    },
    update(dt) {
      if (gliding) {
        const a = 1 - Math.exp(-dt * 1.4);
        camera.position.lerp(goalPos, a);
        controls.target.lerp(goalTarget, a);
        if (camera.position.distanceTo(goalPos) < 0.05) gliding = false;
      }
      controls.update();
    },
  };
}
