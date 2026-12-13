import * as THREE from 'three';

// Paper ground plus a separate grid overlay whose opacity each stage controls.
export function createGround(scene, materials) {
  const geo = new THREE.PlaneGeometry(420, 420).rotateX(-Math.PI / 2);

  const ground = new THREE.Mesh(geo, materials.ground);
  ground.receiveShadow = true;
  scene.add(ground);

  const grid = new THREE.Mesh(geo, materials.grid);
  grid.position.y = 0.012;
  grid.receiveShadow = true;
  grid.renderOrder = 1;
  scene.add(grid);

  return {
    update(targetOpacity, f) {
      materials.grid.opacity += (targetOpacity - materials.grid.opacity) * f;
    },
  };
}
