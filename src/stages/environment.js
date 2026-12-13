import { empty, gridFill } from '../world/layouts.js';

export default {
  name: 'Environment',
  caption: 'The world is reorganized around the decision.',
  grid: 1,
  plinths: [],
  decoration: null,
  camera: { position: [36, 25, 36], target: [0, 0, 0] },
  layout: (ctx) => gridFill(ctx, empty(ctx), { heroesOnGrid: true }),
};
