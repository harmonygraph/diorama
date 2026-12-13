import * as THREE from 'three';

// Named materials. A shape type refers to one of these by name in shapes.js.
export function createMaterials(tex) {
  const stone = [0xffffff, 0xf1ebe0, 0xe4ddd2].map((color) => new THREE.MeshStandardMaterial({
    color, map: tex.stoneMap, bumpMap: tex.stoneBump, bumpScale: 0.7, roughness: 0.9,
  }));

  return {
    // 'stone' is a list: objects cycle through slight tint variations.
    stone,
    dark: new THREE.MeshStandardMaterial({ color: 0x30353b, roughness: 0.3, metalness: 0.55, bumpMap: tex.stoneBump, bumpScale: 0.15 }),
    rust: new THREE.MeshStandardMaterial({ color: 0x7c4529, roughness: 0.55, metalness: 0.2, bumpMap: tex.stoneBump, bumpScale: 0.3 }),
    sketch: new THREE.LineBasicMaterial({ color: 0x3a2c20, transparent: true, opacity: 0.42 }),
    plinth: (map) => new THREE.MeshStandardMaterial({ map, roughness: 0.92, bumpMap: tex.stoneBump, bumpScale: 0.3 }),
    ground: new THREE.MeshStandardMaterial({ map: tex.paperMap, roughness: 0.96 }),
    grid: new THREE.MeshStandardMaterial({ map: tex.gridMap, transparent: true, opacity: 0, depthWrite: false, roughness: 1 }),
  };
}

export function materialFor(materials, name, index) {
  const m = materials[name];
  return Array.isArray(m) ? m[index % m.length] : m;
}
