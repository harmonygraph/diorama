import * as THREE from 'three';

// Plinth sets, by name. A stage lists the sets it shows, e.g. plinths: ['main'].
// Each entry: [width, height, depth, x, y, z]. y is where its base sits.
export const PLINTHS = {
  main: [[21, 0.8, 4.6, 0, 0, 0]],
  tiers: [
    [26, 0.4, 16, -1, 0, 1],
    [19, 0.4, 10.5, -1, 0.4, 1],
    [12, 0.4, 5.5, -1, 0.8, 1],
  ],
};

function buildPlinth(scene, materials, tex, [w, h, d, x, y, z]) {
  const geo = new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0);
  const mesh = new THREE.Mesh(geo, materials.plinth(tex.cellMap(w / 2, d / 2)));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), materials.sketch));

  const group = new THREE.Group();
  group.add(mesh);
  group.position.set(x, y, z);
  group.scale.set(1, 0.001, 1);
  group.visible = false;
  scene.add(group);
  // `box` is used by walk-mode collision; `k` is 0 (hidden) … 1 (fully raised).
  return { group, box: { x, z, hx: w / 2, hz: d / 2, top: y + h }, k: 0 };
}

export function createPlinths(scene, materials, tex) {
  const sets = {};
  for (const [name, list] of Object.entries(PLINTHS)) sets[name] = list.map((spec) => buildPlinth(scene, materials, tex, spec));
  const all = Object.values(sets).flat();

  return {
    all,
    // Raise the sets this stage names, lower the rest.
    update(activeNames, f) {
      for (const [name, list] of Object.entries(sets)) {
        const on = activeNames.includes(name) ? 1 : 0;
        for (const p of list) {
          p.k += (on - p.k) * f;
          p.group.scale.y = Math.max(p.k, 0.001);
          p.group.visible = p.k > 0.01;
        }
      }
    },
  };
}
