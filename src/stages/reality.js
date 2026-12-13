import { empty, scatter } from '../world/layouts.js';

export default {
  name: 'Reality',
  caption: 'Dense, corrective, and larger than any account.',
  grid: 0,
  plinths: [],
  decoration: null,
  camera: { position: [40, 27, 40], target: [0, 0, 0] },
  layout: (ctx) => scatter(ctx, empty(ctx), { includeHeroes: true }),
};
