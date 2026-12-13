import { empty, modelRow, scatter, gridFill } from '../world/layouts.js';

export default {
  name: 'Inherited world',
  caption: 'Later thought begins inside the representation.',
  grid: 1,
  plinths: ['tiers'],
  decoration: 'path',
  camera: { position: [-14, 28, 50], target: [-12, 0, 12] },
  layout: (ctx) => {
    const L = empty(ctx);
    modelRow(ctx, L, { scale: 0.42, y: 1.2, x: -1, z: 1 });          // small model on the top tier
    scatter(ctx, L, { center: [-53, 40], radius: 11, squash: 0.7, count: 34, size: [0.6, 1.8] }); // leftover reality, past the ✕
    return gridFill(ctx, L, { exclude: 13.5 });
  },
};
