# Diorama

A 3D diorama built with Three.js. Stone shapes sit on a paper-and-grid surface and rearrange themselves through a sequence of narrative stages. The default story goes **Reality → Model → Decision → Environment → Feedback → Inherited world**. You can orbit the scene or walk through it in first person.

- Soft shadows, ambient occlusion (GTAO), ACES tone mapping and PBR materials
- Procedural, hand-drawn-looking textures, so there are no image assets
- Orbit camera that glides to each stage's viewpoint
- First-person walking with collision, stepping and jumping, plus touch controls
- Everything is driven by data: stages, shapes, plinths and ground marks are each a small definition

## Run it

```bash
npm install
npm run dev       # local dev server with hot reload
npm run build     # production build in dist/
npm run preview   # serve the build locally
```

`dist/` is static and works from any folder, so you can host it on GitHub Pages, Netlify or Vercel, or on any web server.

## Controls

| | |
|---|---|
| Orbit | drag to rotate · scroll or pinch to zoom |
| Stages | click the stage bar · keys 1–9 · Play tour |
| Walk | **Walk in first person**, then WASD/arrows · Shift to run · Space to jump · mouse to look · Esc to exit |
| Touch walk | left thumb moves · right thumb looks |

## Project layout

```
src/
  main.js              wires everything together and runs the frame loop
  config.js            seed, pool size, the model's shapes, timing
  stages/              the story: one file per stage, ordered in index.js
  world/
    shapes.js          shape registry (geometry, size, collision, material)
    layouts.js         layout helpers: scatter, gridFill, modelRow
    plinths.js         plinth sets
    decorations.js     dashed rays, arcs, paths drawn on the ground
    materials.js       named materials
    transitions.js     animates shapes between layouts
    ground.js          paper ground and grid overlay
  engine/
    renderer.js        renderer, post-processing, quality switch
    lighting.js        sun, fill, environment
    textures.js        procedural canvas textures
    random.js          seeded random numbers
  controls/
    orbit.js           orbit camera with stage fly-to
    walk.js            first-person movement and collision
  ui/overlay.js        caption, stage bar, buttons, hints
```

## How it works

There is one **pool** of shape objects (300 by default), shared by every stage. A stage's `layout(ctx)` returns an array with one entry per object: either `{ x, y, z, ry, s }` to put the object somewhere, or `null` to hide it. Switching stages animates every object from its current pose to its new one. Objects arc through the air, staggered outward from the centre.

The first few objects in the pool are the **model**, the shapes listed in `config.js`. Layout helpers place them in a row on a plinth, scatter them back into reality, or set them on the grid.

All layouts come from a seeded random generator, so the world is the same on every load. Change `CONFIG.seed` to get a different one.

## Extending it

### Add a stage

Create `src/stages/my-stage.js`:

```js
import { empty, modelRow, gridFill } from '../world/layouts.js';

export default {
  name: 'Drift',
  caption: 'The grid loosens at its edges.',
  grid: 0.6,                       // grid overlay opacity, 0–1
  plinths: ['main'],               // plinth sets to raise (world/plinths.js)
  decoration: 'arcs',              // ground marks (world/decorations.js), or null
  camera: { position: [30, 20, 30], target: [0, 1, 0] },
  layout: (ctx) => {
    const L = modelRow(ctx, empty(ctx));
    return gridFill(ctx, L, { exclude: 14, density: 0.35 });
  },
};
```

Then add it to the array in `src/stages/index.js`. The stage bar, the number keys and the tour pick it up automatically.

Layout helpers fill the array in place and never move an object that already has a place, so you can combine them:

- `modelRow(ctx, L, { scale, y, x, z })` puts the model's shapes in a row
- `scatter(ctx, L, { center, radius, squash, count, size, includeHeroes })` places shapes at random without overlaps
- `gridFill(ctx, L, { exclude, heroesOnGrid, spacing, radius, density })` lines shapes up on the grid

You can also write a layout from scratch. Loop over `ctx.objects` (each has a `type`) and use `ctx.rnd` so the result stays repeatable.

### Add a shape type

Add an entry to `SHAPES` in `src/world/shapes.js`:

```js
torus: {
  geometry: () => new THREE.TorusGeometry(0.4, 0.15, 24, 64).rotateX(Math.PI / 2).translate(0, 0.15, 0),
  width: 1.1, radius: 0.55, height: 0.3, material: 'rust', weight: 6, sizes: [0.8, 2], sketch: true,
},
```

Build the geometry with its base at `y = 0`. `weight` controls how often the shape shows up in random scatters. To load a GLTF model instead, return its geometry from `geometry()`, or extend `createShapes` to clone a loaded mesh.

### Add a material

Add it to `createMaterials` in `src/world/materials.js`, then refer to it by name in a shape's `material` field.

### Add ground marks or plinths

- **Ground marks:** add a builder to `DECORATIONS` in `decorations.js` that returns `{ paths, heads, crosses }` in ground coordinates. Use it from a stage as `decoration: 'name'`.
- **Plinths:** add a named set to `PLINTHS` in `plinths.js` as `[width, height, depth, x, y, z]` entries. Use it from a stage as `plinths: ['name']`. Walk mode treats plinths as solid, so you can step onto any that are 0.45 m tall or less.

### Change the story's look

`config.js` holds the seed, the pool size, the model's shapes and sizes, and the transition timing. `engine/lighting.js` controls the sun's angle and colour, the fog and the background. `engine/textures.js` paints the stone and paper.

## Debugging

`window.diorama` exposes `{ scene, camera, objects, STAGES, setStage }` in the browser console.

## License

MIT. See `LICENSE`.
