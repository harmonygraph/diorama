// Global knobs. Change these to reshape the whole world.

export const CONFIG = {
  seed: 11,               // same seed → same world every load
  objectCount: 300,       // size of the shape pool shared by every stage
  worldRadius: 42,        // how far the scattered "reality" reaches
  background: 0xe7dfd0,   // paper colour (also used for fog)

  // The "model": the few shapes chosen out of reality, in row order.
  // The first model.length objects in the pool are these heroes.
  model: [
    { type: 'box', size: 2.2 },
    { type: 'cylinder', size: 2.2 },
    { type: 'cone', size: 2.0 },
    { type: 'darkSphere', size: 2.6 },
    { type: 'slab', size: 1.8 },
    { type: 'rustSphere', size: 1.0 },
  ],
  modelGap: 1.2,

  transition: { duration: 1.7, rippleSpread: 0.9, jitter: 0.25, maxArc: 6 },
  tourInterval: 7000,     // ms per stage when the tour is playing
};
