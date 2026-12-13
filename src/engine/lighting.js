import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Warm sun with soft shadows, sky/ground fill, and a soft environment for reflections.
export function createLighting(scene, renderer, { background }) {
  scene.background = new THREE.Color(background);
  scene.fog = new THREE.Fog(background, 70, 190);

  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;

  scene.add(new THREE.HemisphereLight(0xfff4e4, 0xb59f84, 0.6));

  const sun = new THREE.DirectionalLight(0xfff0d8, 2.7);
  sun.position.set(-30, 46, 20);
  sun.castShadow = true;
  const cam = sun.shadow.camera;
  cam.left = cam.bottom = -82;
  cam.right = cam.top = 82;
  cam.near = 1;
  cam.far = 170;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.035;
  scene.add(sun);

  const fill = new THREE.DirectionalLight(0xd4dceb, 0.4);
  fill.position.set(30, 18, -24);
  scene.add(fill);

  return { sun };
}
