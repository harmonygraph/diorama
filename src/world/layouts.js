import { SHAPES, randomType } from './shapes.js';

// Layout helpers that stages compose.
//
// A layout is an array with one entry per object in the pool:
//   { x, y, z, ry, s }  → place the object there (ry = yaw, s = size)
//   null                → hide it (it shrinks away)
//
// `ctx` holds { objects, model, modelGap, rnd, worldRadius }.
// Helpers fill a layout in place, so a stage can call several in turn:
// objects that already have a place are never moved by a later helper.

export const empty = (ctx) => new Array(ctx.objects.length).fill(null);

const heroCount = (ctx) => ctx.model.length;
const isFree = (ctx, L, i, includeHeroes = false) => L[i] === null && (includeHeroes || i >= heroCount(ctx));
const fits = (placed, x, z, r) => placed.every((p) => Math.hypot(p.x - x, p.z - z) > p.r + r + 0.35);

// The model: hero shapes in a row (on a plinth, if y matches its top).
export function modelRow(ctx, L, { scale = 1, y = 0.8, x = 0, z = 0 } = {}) {
  const widths = ctx.model.map((m) => SHAPES[m.type].width * m.size * scale);
  const gap = ctx.modelGap * scale;
  const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
  let cx = -total / 2;
  ctx.model.forEach((m, i) => {
    L[i] = { x: x + cx + widths[i] / 2, y, z, ry: 0, s: m.size * scale };
    cx += widths[i] + gap;
  });
  return L;
}

// Random, non-overlapping scatter inside an ellipse.
//   includeHeroes: also scatter the model's shapes (as in raw reality)
//   count:         stop after this many
//   size:          [min, max], defaults to each shape's own `sizes`
export function scatter(ctx, L, { center = [0, 0], radius = ctx.worldRadius, squash = 1, count = Infinity, size, includeHeroes = false } = {}) {
  const { rnd, objects } = ctx;
  const placed = L.filter(Boolean).map((p, i) => ({ x: p.x, z: p.z, r: 0 }));
  let n = 0;
  for (let i = 0; i < objects.length && n < count; i++) {
    if (!isFree(ctx, L, i, includeHeroes)) continue;
    const def = SHAPES[objects[i].type];
    const s = i < heroCount(ctx) ? ctx.model[i].size * 0.8 : rnd.range(...(size ?? def.sizes));
    const r = def.radius * s;
    for (let k = 0; k < 40; k++) {
      const d = radius * Math.sqrt(rnd()), a = rnd() * Math.PI * 2;
      const x = center[0] + Math.cos(a) * d, z = center[1] + Math.sin(a) * d * squash;
      if (fits(placed, x, z, r)) {
        placed.push({ x, z, r });
        L[i] = { x, y: 0, z, ry: rnd.range(0, Math.PI * 2), s };
        n++;
        break;
      }
    }
  }
  return L;
}

// Orderly grid world: shapes aligned to grid cells.
//   exclude:       leave an empty circle of this radius in the middle
//   heroesOnGrid:  place the model's shapes on grid cells too (larger than the rest)
export function gridFill(ctx, L, { exclude = 0, heroesOnGrid = false, spacing = 4, radius = 40, density = 0.62 } = {}) {
  const { rnd, objects } = ctx;
  const cells = [];
  const span = Math.ceil(radius / spacing);
  for (let i = -span; i < span; i++) for (let j = -span; j < span; j++) {
    const x = i * spacing + 1, z = j * spacing + 1, d = Math.hypot(x, z);
    if (d < radius && d > exclude && rnd() < density) cells.push({ x, z, d });
  }
  rnd.shuffle(cells);

  if (heroesOnGrid) {
    let h = 0;
    for (const c of cells) {
      if (h >= heroCount(ctx)) break;
      if (c.d > 7 && L[h] === null) { c.used = true; L[h] = { x: c.x, y: 0, z: c.z, ry: 0, s: ctx.model[h].size * 0.7 }; h++; }
    }
  }

  for (const c of cells) {
    if (c.used) continue;
    const want = randomType(rnd);
    let idx = objects.findIndex((o, i) => isFree(ctx, L, i) && o.type === want);
    if (idx < 0) idx = objects.findIndex((o, i) => isFree(ctx, L, i));
    if (idx < 0) break;
    const t = objects[idx].type;
    const s = t === 'slab' ? 0.75 : (t === 'rustSphere' || t === 'darkSphere') ? rnd.range(0.7, 1) : rnd.range(0.75, 1.05);
    L[idx] = { x: c.x, y: 0, z: c.z, ry: rnd() < 0.5 ? 0 : Math.PI / 2, s };
  }
  return L;
}
