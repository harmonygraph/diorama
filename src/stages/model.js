import { empty, modelRow } from '../world/layouts.js';

export default {
  name: 'Model',
  caption: 'Selected features are arranged into a usable form.',
  grid: 0.15,
  plinths: ['main'],
  decoration: null,
  camera: { position: [7, 7.5, 19], target: [0, 1.6, 0] },
  layout: (ctx) => modelRow(ctx, empty(ctx)),
};
