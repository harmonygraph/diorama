import * as THREE from 'three';

// Dashed ink marks drawn flat on the ground. A stage names one with decoration: 'rays'.
// Each builder returns { paths, heads, crosses } in ground coordinates [x, z]:
//   paths:   polylines drawn dashed
//   heads:   arrowheads [x, z, dirX, dirZ]
//   crosses: ✕ marks [x, z]

export const bezier = (a, c, b, n = 50) => Array.from({ length: n + 1 }, (_, i) => {
  const t = i / n, u = 1 - t;
  return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
});
const arrowAtEnd = (p) => {
  const a = p[p.length - 1], b = p[p.length - 2];
  return [a[0], a[1], a[0] - b[0], a[1] - b[1]];
};

export const DECORATIONS = {
  // Lines radiating out from the model plinth.
  rays: (rnd) => ({
    paths: Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * Math.PI * 2 + 0.08, c = Math.cos(a), s = Math.sin(a), L = rnd.range(9, 17);
      return [[c * 12.5, s * 4], [c * (12.5 + L), s * (4 + L * 0.8)]];
    }),
  }),

  // Arrows curving from the world back toward the model.
  arcs: () => {
    const left = bezier([-20, 14], [-21, 2], [-12.6, 1.2]);
    const right = bezier([20, 14], [21, 2], [12.6, 1.2]);
    const front = bezier([6, 18], [-2, 9], [-1, 4]);
    return { paths: [left, right, front], heads: [left, right, front].map(arrowAtEnd) };
  },

  // A path leading out of the represented world, ending in a ✕.
  path: () => ({ paths: [bezier([-11, 9.5], [-20, 30], [-40, 32])], crosses: [[-41.5, 32.3]] }),
};

function buildMesh({ paths = [], heads = [], crosses = [] }) {
  const v = [], width = 0.11, dash = 0.7, gap = 0.5;
  const quad = (ax, az, bx, bz, w) => {
    const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = (-dz / l) * w / 2, nz = (dx / l) * w / 2;
    v.push(ax + nx, 0, az + nz, bx + nx, 0, bz + nz, bx - nx, 0, bz - nz, ax + nx, 0, az + nz, bx - nx, 0, bz - nz, ax - nx, 0, az - nz);
  };
  for (const pts of paths) {
    let travelled = 0;
    for (let i = 1; i < pts.length; i++) {
      const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 0.06));
      for (let k = 0; k < n; k++) {
        if (travelled % (dash + gap) < dash) {
          quad(ax + (bx - ax) * k / n, az + (bz - az) * k / n, ax + (bx - ax) * (k + 1) / n, az + (bz - az) * (k + 1) / n, width);
        }
        travelled += L / n;
      }
    }
  }
  for (const [x, z, dx, dz] of heads) {
    const l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l;
    v.push(x + ux * 1.1, 0, z + uz * 1.1, x - uz * 0.5, 0, z + ux * 0.5, x + uz * 0.5, 0, z - ux * 0.5);
  }
  for (const [x, z] of crosses) {
    quad(x - 0.9, z - 0.9, x + 0.9, z + 0.9, 0.2);
    quad(x - 0.9, z + 0.9, x + 0.9, z - 0.9, 0.2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  const mesh = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x6e4a33, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
  mesh.position.y = 0.03;
  mesh.renderOrder = 2;
  mesh.visible = false;
  return mesh;
}

export function createDecorations(scene, rnd) {
  const meshes = {};
  for (const [name, build] of Object.entries(DECORATIONS)) {
    meshes[name] = buildMesh(build(rnd));
    scene.add(meshes[name]);
  }
  return {
    update(activeName, f) {
      for (const [name, m] of Object.entries(meshes)) {
        const o = m.material;
        o.opacity += ((name === activeName ? 0.85 : 0) - o.opacity) * f;
        m.visible = o.opacity > 0.01;
      }
    },
  };
}
