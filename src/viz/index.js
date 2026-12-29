/** Registry of interactive tools. Each module exports default mount(el, params, {compact}) and returns a cleanup function. */
import { h } from '../ui/dom.js';
const load = {
  plot: () => import('./plot.js'),
  limit: () => import('./limit.js'),
  derivative: () => import('./derivative.js'),
  integral: () => import('./integral.js'),
  series: () => import('./series.js'),
  curve: () => import('./curve.js'),
  circle: () => import('./circle.js'),
  surface: () => import('./surface.js'),
  multivar: () => import('./multivar.js'),
  field: () => import('./field.js'),
  region: () => import('./region.js'),
  solid: () => import('./solid.js'),
  space: () => import('./space.js'),
};
export const TOOLS = [
  {
    id: 'plot',
    name: 'Function plotter',
    text: 'Graph several functions, change parameters, find roots, intersections and asymptotes.',
    icon: 'graph',
    group: 'One variable',
  },
  {
    id: 'limit',
    name: 'Limit visualizer',
    text: 'Close in on a point from both sides and watch the values settle, jump or blow up.',
    icon: 'target',
    group: 'One variable',
  },
  {
    id: 'derivative',
    name: 'Derivative visualizer',
    text: 'Slide a tangent line, collapse a secant, compare a function with its derivatives.',
    icon: 'flag',
    group: 'One variable',
  },
  {
    id: 'integral',
    name: 'Integral visualizer',
    text: 'Fill signed area with rectangles and compare each rule with the true value.',
    icon: 'bars',
    group: 'One variable',
  },
  {
    id: 'series',
    name: 'Series visualizer',
    text: 'Add terms one at a time, and build Taylor polynomials with their error.',
    icon: 'sigma',
    group: 'One variable',
  },
  {
    id: 'curve',
    name: 'Parametric and polar curves',
    text: 'Trace a moving point with its tangent vector.',
    icon: 'play',
    group: 'One variable',
  },
  {
    id: 'circle',
    name: 'Unit circle',
    text: 'Turn an angle and see sine, cosine and tangent drawn as lengths.',
    icon: 'sun',
    group: 'One variable',
  },
  {
    id: 'solid',
    name: 'Solids of revolution',
    text: 'Spin a region into a solid, sliced as disks, washers or shells.',
    icon: 'flask',
    group: 'Three dimensions',
  },
  {
    id: 'space',
    name: 'Vectors and space curves',
    text: 'Dot and cross products, planes, and a moving TNB frame.',
    icon: 'web',
    group: 'Three dimensions',
  },
  {
    id: 'surface',
    name: '3D surface explorer',
    text: 'Rotate surfaces, slice them, and lay out their level curves.',
    icon: 'map',
    group: 'Three dimensions',
  },
  {
    id: 'multivar',
    name: 'Multivariable visualizer',
    text: 'Tangent planes, gradients, directional derivatives and critical points.',
    icon: 'star',
    group: 'Three dimensions',
  },
  {
    id: 'field',
    name: 'Vector field explorer',
    text: '2D and 3D fields with divergence, curl, drifting particles and line integrals.',
    icon: 'flame',
    group: 'Three dimensions',
  },
  {
    id: 'region',
    name: 'Multiple integral visualizer',
    text: 'Regions, slices, curved coordinate boxes and flux through surfaces.',
    icon: 'calc',
    group: 'Three dimensions',
  },
];
export function mountViz(el, viz, opts = {}) {
  let clean = null,
    dead = false;
  el.replaceChildren(h('.viz-wait', 'Setting up the graph…'));
  const start = () =>
    (load[viz.tool] ?? load.plot)()
      .then(m => {
        if (dead) return;
        el.replaceChildren();
        clean = m.default(el, viz.params ?? {}, opts);
        if (viz.caption && opts.compact) el.append(h('p.viz-cap', viz.caption));
      })
      .catch(e => {
        console.warn('viz', e);
        if (!dead)
          el.replaceChildren(
            h('p.viz-wait', 'This graph could not start. The lesson text covers the same idea.'),
          );
      });
  // Lessons hold several graphs, so each one starts only when it is about to be seen.
  let io = null;
  if (opts.compact && 'IntersectionObserver' in window) {
    io = new IntersectionObserver(
      es => {
        if (es.some(e => e.isIntersecting)) {
          io.disconnect();
          start();
        }
      },
      { rootMargin: '300px' },
    );
    io.observe(el);
  } else start();
  return () => {
    dead = true;
    io?.disconnect();
    try {
      clean?.();
    } catch {
      /* already gone */
    }
  };
}
