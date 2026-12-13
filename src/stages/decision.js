import { empty, modelRow } from '../world/layouts.js';

export default {
  name: 'Decision',
  caption: 'Action begins from the simplified representation.',
  grid: 0.15,
  plinths: ['main'],
  decoration: 'rays',
  camera: { position: [12, 17, 31], target: [0, 1, 0] },
  layout: (ctx) => modelRow(ctx, empty(ctx)),
};
