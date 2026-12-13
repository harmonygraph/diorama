import * as THREE from 'three';

// Procedural, hand-drawn-looking textures painted on canvases at startup.
// No image files to ship or license.

function paint(size, draw) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  draw(c.getContext('2d'), size);
  return c;
}

function toTexture(canvas, renderer, { srgb = true, repeat = 1 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  t.repeat.set(repeat, repeat);
  return t;
}

function blotches(g, s, rnd, n, rMin, rMax, dark, light) {
  for (let i = 0; i < n; i++) {
    const x = rnd.range(0, s), y = rnd.range(0, s), r = rnd.range(rMin, rMax);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rnd() < 0.5 ? dark : light);
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
}

function specks(g, s, rnd, n, colors) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = colors[i % colors.length];
    g.globalAlpha = rnd.range(0.04, 0.22);
    const r = rnd.range(0.4, 1.8);
    g.fillRect(rnd.range(0, s), rnd.range(0, s), r, r);
  }
  g.globalAlpha = 1;
}

function hatch(g, s, rnd, n, maxAlpha) {
  g.strokeStyle = '#3a2e24';
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    g.globalAlpha = rnd.range(0.02, maxAlpha);
    const x = rnd.range(-20, s), y = rnd.range(0, s), l = rnd.range(6, 22);
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * 0.9); g.stroke();
  }
  g.globalAlpha = 1;
}

export function createTextures(renderer, rnd) {
  const stone = paint(512, (g, s) => {
    g.fillStyle = '#cdc6b8'; g.fillRect(0, 0, s, s);
    blotches(g, s, rnd, 40, 20, 90, 'rgba(90,75,60,.10)', 'rgba(255,250,240,.12)');
    specks(g, s, rnd, 14000, ['#2e261f', '#6b5d4f', '#fffaf0']);
    hatch(g, s, rnd, 900, 0.12);
  });

  const paper = paint(1024, (g, s) => {
    g.fillStyle = '#e5ddce'; g.fillRect(0, 0, s, s);
    blotches(g, s, rnd, 60, 60, 220, 'rgba(150,125,95,.07)', 'rgba(255,252,245,.10)');
    specks(g, s, rnd, 26000, ['#4a3c30', '#8b7a66', '#fffdf6']);
    hatch(g, s, rnd, 500, 0.05);
  });

  // One 1024px tile = 16 m of ground, 8 cells of 2 m, with slightly wobbly ink lines.
  const grid = paint(1024, (g, s) => {
    g.strokeStyle = '#5d4433'; g.lineCap = 'round';
    const step = s / 8;
    for (let k = 0; k <= 8; k++) for (const vertical of [0, 1]) {
      g.lineWidth = rnd.range(1.6, 2.6); g.globalAlpha = rnd.range(0.35, 0.6);
      g.beginPath();
      for (let t = 0; t <= s; t += 32) {
        const p = k * step + rnd.range(-1.2, 1.2);
        vertical ? g.lineTo(p, t) : g.lineTo(t, p);
      }
      g.stroke();
    }
    g.globalAlpha = 0.5; g.fillStyle = '#5d4433';
    for (let a = 0; a < 8; a++) for (let b = 0; b < 8; b++) g.fillRect(a * step + step / 2 - 1, b * step + step / 2 - 1, 2, 2);
  });

  const cell = paint(256, (g, s) => {
    g.drawImage(paper, 0, 0, s, s);
    g.strokeStyle = '#5d4433'; g.globalAlpha = 0.55; g.lineWidth = 3;
    g.strokeRect(1.5, 1.5, s - 3, s - 3);
  });

  return {
    stoneMap: toTexture(stone, renderer),
    stoneBump: toTexture(stone, renderer, { srgb: false }),
    paperMap: toTexture(paper, renderer, { repeat: 25 }),
    gridMap: toTexture(grid, renderer, { repeat: 25 }),
    // A fresh cell texture per plinth, so each can have its own repeat.
    cellMap: (repeatX, repeatY) => {
      const t = toTexture(cell, renderer);
      t.repeat.set(repeatX, repeatY);
      return t;
    },
  };
}
