import { empty, modelRow, gridFill } from '../world/layouts.js';

export default {
  name: 'Feedback',
  caption: 'The reorganized world increasingly resembles the model.',
  grid: 1,
  plinths: ['main'],
  decoration: 'arcs',
  camera: { position: [22, 21, 34], target: [0, 1, 0] },
  layout: (ctx) => {
    const L = modelRow(ctx, empty(ctx));
    return gridFill(ctx, L, { exclude: 14 });
  },
};
