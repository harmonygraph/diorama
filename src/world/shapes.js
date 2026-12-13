import * as THREE from 'three';
import { materialFor } from './materials.js';

// Shape registry. To add a shape type, add an entry here.
//   geometry: built with its base at y = 0 (so it sits on the ground)
//   width:    footprint along x at size 1 (used to space the model row)
//   radius:   collision/spacing radius at size 1
//   height:   height at size 1 (lower than ~0.4 m after scaling can be stepped over)
//   material: a name from materials.js
//   weight:   how common it is in random scatters (0 = never picked at random)
//   sizes:    [min, max] size when scattered as "reality"
//   sketch:   draw ink outlines on hard edges
export const SHAPES = {
  box: {
    geometry: () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0),
    width: 1, radius: 0.71, height: 1, material: 'stone', weight: 26, sizes: [0.7, 2.4], sketch: true,
  },
  cylinder: {
    geometry: () => new THREE.CylinderGeometry(0.45, 0.45, 1.1, 56).translate(0, 0.55, 0),
    width: 0.9, radius: 0.46, height: 1.1, material: 'stone', weight: 12, sizes: [0.7, 2.4], sketch: true,
  },
  cone: {
    geometry: () => new THREE.ConeGeometry(0.5, 1.4, 56).translate(0, 0.7, 0),
    width: 1, radius: 0.5, height: 1.4, material: 'stone', weight: 11, sizes: [0.7, 2.4], sketch: true,
  },
  pyramid: {
    geometry: () => new THREE.ConeGeometry(0.62, 0.95, 4).rotateY(Math.PI / 4).translate(0, 0.475, 0),
    width: 0.9, radius: 0.62, height: 0.95, material: 'stone', weight: 14, sizes: [0.7, 2.4], sketch: true,
  },
  sphere: {
    geometry: () => new THREE.SphereGeometry(0.5, 64, 40).translate(0, 0.5, 0),
    width: 1, radius: 0.5, height: 1, material: 'stone', weight: 8, sizes: [0.7, 2.4],
  },
  darkSphere: {
    geometry: 'sphere', width: 1, radius: 0.5, height: 1, material: 'dark', weight: 7, sizes: [0.6, 2.1],
  },
  rustSphere: {
    geometry: 'sphere', width: 1, radius: 0.5, height: 1, material: 'rust', weight: 8, sizes: [0.6, 2.1],
  },
  slab: {
    geometry: () => new THREE.BoxGeometry(1.6, 0.6, 0.9).translate(0, 0.3, 0),
    width: 1.6, radius: 0.92, height: 0.6, material: 'stone', weight: 12, sizes: [0.7, 2.4], sketch: true,
  },
};

const TYPES = Object.keys(SHAPES);

// Weighted random type, using each shape's `weight`.
export function randomType(rnd, allowed = TYPES) {
  const total = allowed.reduce((a, t) => a + SHAPES[t].weight, 0);
  let r = rnd() * total;
  for (const t of allowed) if ((r -= SHAPES[t].weight) < 0) return t;
  return allowed[0];
}

// Build the shared pool of shape objects. The first `model.length` are the model's heroes.
export function createShapes(scene, materials, rnd, { objectCount, model }) {
  const geometries = {}, edges = {};
  const geometryOf = (type) => {
    const def = SHAPES[type];
    const key = typeof def.geometry === 'string' ? def.geometry : type;
    if (!geometries[key]) geometries[key] = (SHAPES[key].geometry)();
    return geometries[key];
  };

  const objects = [];
  for (let i = 0; i < objectCount; i++) {
    const type = i < model.length ? model[i].type : randomType(rnd);
    const def = SHAPES[type];
    const geo = geometryOf(type);
    const mesh = new THREE.Mesh(geo, materialFor(materials, def.material, i));
    mesh.castShadow = mesh.receiveShadow = true;
    if (def.sketch) {
      edges[type] ??= new THREE.EdgesGeometry(geo, 30);
      mesh.add(new THREE.LineSegments(edges[type], materials.sketch));
    }
    mesh.scale.setScalar(0);
    mesh.visible = false;
    scene.add(mesh);
    objects.push({ type, mesh, tween: null });
  }
  return objects;
}
