/** All question generators, keyed by lesson id. See generators/helpers.js for the rules they follow. */
import w0 from './generators/world0.js';
import w1 from './generators/world1.js';
import w2 from './generators/world2.js';
import w3 from './generators/world3.js';
export const GENERATORS = { ...w0, ...w1, ...w2, ...w3 };
