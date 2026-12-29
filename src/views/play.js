import { h, icon, link, put } from '../ui/dom.js';
import { TOOLS, mountViz } from '../viz/index.js';
const TRY = {
  plot: 'Graph sin(x) and x/3 together. How many times do they meet?',
  limit: 'Set f to sin(1/x) and close in on 0. The two sides never settle.',
  derivative: 'Turn on f′ and find where it crosses zero. What is the curve doing there?',
  integral: 'Use one midpoint rectangle on x². How far off is it compared with the left endpoint?',
  series: 'Compare 1/n with 1/n². One settles and one does not.',
  curve: 'Set r to cos(2θ), then cos(3θ). Count the petals.',
  circle: 'Find every angle whose sine and cosine are equal.',
  solid: 'Spin the region between √x and x². Watch the hole appear.',
  space: 'Make the dot product zero and look at the angle.',
  surface: 'Slice the saddle at z = 0. The cut is two straight lines.',
  multivar: 'Walk to a saddle point. The tangent plane is level, yet it is no peak.',
  field: 'Colour the shear field by curl. Nothing seems to turn, but the curl is not zero.',
  region: 'Halve the radius in the polar view. The same Δr and Δθ now cover half the area.',
};
export default function play(el, id) {
  const t = TOOLS.find(x => x.id === id);
  if (!t) {
    put(el, h('h1', 'Playground'), h('p.lead', 'No quests here, just graphs you can push around.'));
    for (const g of [...new Set(TOOLS.map(x => x.group))])
      put(
        el,
        h('h2', g),
        h(
          '.grid',
          TOOLS.filter(x => x.group === g).map(x =>
            h(
              'a.sheet.mini.tool',
              { href: `#play--${x.id}` },
              icon(x.icon),
              h('b', x.name),
              h('span', x.text),
            ),
          ),
        ),
      );
    return;
  }
  const v = h('.viz-slot.sheet.full');
  put(
    el,
    h('.row.between', h('h1', t.name), link('All tools', '#play', 'alt small')),
    h('p', t.text, ' ', h('b', 'Try this: '), TRY[id]),
    v,
  );
  return mountViz(v, { tool: id, params: {} }, {});
}
