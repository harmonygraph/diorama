// The story, in order. To add a stage: create a file like the others and add it here.
//
// A stage is:
//   name, caption   text shown in the caption panel
//   grid            grid overlay opacity, 0–1
//   plinths         plinth sets to raise (see world/plinths.js)
//   decoration      ground marks to show, or null (see world/decorations.js)
//   camera          orbit viewpoint: { position, target }
//   layout(ctx)     where every shape goes (see world/layouts.js)
import reality from './reality.js';
import model from './model.js';
import decision from './decision.js';
import environment from './environment.js';
import feedback from './feedback.js';
import inherited from './inherited.js';

export const STAGES = [reality, model, decision, environment, feedback, inherited];
