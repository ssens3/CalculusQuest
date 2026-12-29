import { Scene3D, span, zspan } from './scene3d.js';
import { Plot2D } from './plot2d.js';
import { frame, readout, formula, Params, slider, toggle, choose, num, fmt, h, more, tabs } from './kit.js';
import { fnOf, parse, normalize } from '../math/parser.js';
export const QUADRICS = [
  ['x^2/a^2 + y^2/b^2 + z^2/c^2 = 1', 'Ellipsoid'],
  ['x^2/a^2 + y^2/b^2 - z^2/c^2 = 1', 'Hyperboloid, one sheet'],
  ['z^2/c^2 - x^2/a^2 - y^2/b^2 = 1', 'Hyperboloid, two sheets'],
  ['x^2/a^2 + y^2/b^2 = z^2/c^2', 'Cone'],
  ['z = x^2/a^2 + y^2/b^2', 'Elliptic paraboloid'],
  ['z = x^2/a^2 - y^2/b^2', 'Hyperbolic paraboloid (saddle)'],
  ['x^2 + y^2 = 4', 'Cylinder'],
  ['x^2 + y^2 + z^2 = 9', 'Sphere'],
  ['z = sin(x)cos(y)', 'Egg box'],
  ['z = x*y', 'Twisted saddle'],
  ['z = 2e^(-(x^2+y^2)/2)', 'Bell'],
  ['x + 2y + 2z = 4', 'Plane'],
];
export default function mount(el, P, { compact } = {}) {
  const { stage, panel, read } = frame(el, { compact, tall: true });
  let F = null,
    g = null,
    src = P.f ?? 'z = x^2/a^2 - y^2/b^2';
  const cut = { axis: P.cut ?? 'z', at: num(P.at, 1), on: P.slice !== 'no' },
    show = { levels: !!P.levels, solid: 0.82 },
    r = span(P),
    zr = zspan(P, r);
  const params = new Params(panel, () => go(), { a: '1:0.4:3', b: '1:0.4:3', c: '1:0.4:3', ...P }),
    sc = new Scene3D(stage, { range: r, zrange: zr, label: 'Surface ' + src, draw }),
    go = () => {
      sc.rebuild();
      side?.redraw();
    };
  const flat = h('.v-flat');
  stage.append(flat);
  const side = new Plot2D(flat, { x: r, y: r, square: true, label: 'Cross-section', draw: trace });
  if (!compact)
    choose(panel, 'Surface', QUADRICS, QUADRICS.some(q => q[0] === src) ? src : QUADRICS[5][0], v =>
      fm.set(v),
    );
  toggle(panel, 'Slice with a plane', cut.on, v => {
    cut.on = v;
    flat.hidden = !v;
    go();
  });
  flat.hidden = !cut.on;
  tabs(
    panel,
    [
      ['x', 'x = k'],
      ['y', 'y = k'],
      ['z', 'z = k'],
    ],
    cut.axis,
    v => {
      cut.axis = v;
      go();
    },
  );
  slider(panel, {
    label: 'Plane at $k$',
    min: r[0],
    max: r[1],
    step: 0.05,
    value: cut.at,
    on: v => {
      cut.at = v;
      go();
    },
  });
  toggle(panel, 'Level curves', show.levels, v => {
    show.levels = v;
    go();
  });
  const host = compact ? more(panel, 'Change the equation') : panel,
    inp = h('input', {
      'type': 'text',
      'value': src,
      'spellcheck': 'false',
      'aria-label': 'Equation of the surface',
    }),
    msg = h('.v-tex');
  const fm = {
    set(v) {
      inp.value = v;
      run();
    },
  };
  function run() {
    const s = normalize(inp.value);
    try {
      const [L, R] = s.includes('=') ? s.split('=') : ['z', s];
      const A = parse(L),
        B = parse(R),
        sy = { t: 'op', o: '-', a: A, b: B };
      const need = new Set(),
        walk = n => {
          if (n.t === 'sym' && !['pi', 'e'].includes(n.n)) need.add(n.n);
          n.a && walk(n.a);
          n.b && walk(n.b);
          n.args?.forEach(walk);
        };
      walk(sy);
      params.prune(need);
      params.need(need, ['x', 'y', 'z']);
      const f = fnOf(sy, 'x', 'y', 'z');
      F = (x, y, z) => f(x, y, z, params.scope);
      if (L.trim() === 'z' && !/z/.test(R)) {
        const k = fnOf(B, 'x', 'y');
        g = (x, y) => k(x, y, params.scope);
      } else g = null;
      msg.textContent = '';
      src = s;
      go();
    } catch (e) {
      msg.textContent = e.message;
    }
  }
  inp.addEventListener('input', run);
  host.append(h('label.v-formula', h('span', 'Equation in x, y, z'), inp, msg));
  run();
  const slice = () =>
      ({ x: (u, v) => F(cut.at, u, v), y: (u, v) => F(u, cut.at, v), z: (u, v) => F(u, v, cut.at) })[
        cut.axis
      ],
    lift = ([a, b, c, d]) =>
      cut.axis === 'x'
        ? [cut.at, a, b, cut.at, c, d]
        : cut.axis === 'y'
          ? [a, cut.at, b, c, cut.at, d]
          : [a, b, cut.at, c, d, cut.at];
  function draw(s) {
    if (!F) return;
    if (g) s.graph(g, { opacity: cut.on ? 0.85 : 1 });
    else s.implicit(F, { opacity: cut.on ? 0.85 : 1 });
    if (cut.on) {
      const [a, b] = r,
        [c, d] = zr,
        q = { x: (u, v) => [cut.at, u, v], y: (u, v) => [u, cut.at, v], z: (u, v) => [u, v, cut.at] }[
          cut.axis
        ];
      s.param(q, [a, b], cut.axis === 'z' ? [a, b] : [c, d], { n: 1, color: s.c.c2, opacity: 0.2 });
      s.lines(Plot2D.contour(slice(), 0, r, cut.axis === 'z' ? r : zr, 90).map(lift), s.c.c2);
      s.lines(
        Plot2D.contour(slice(), 0, r, cut.axis === 'z' ? r : zr, 90)
          .map(lift)
          .map(q => q.map(v => v * 1.002)),
        s.c.c2,
      );
    }
    if (show.levels)
      for (let i = 1; i < 10; i++) {
        const k = zr[0] + ((zr[1] - zr[0]) * i) / 10,
          L = Plot2D.contour((x, y) => F(x, y, k), 0, r, r, 60);
        s.lines(
          L.map(q => [q[0], q[1], zr[0], q[2], q[3], zr[0]]),
          s.c.c3,
        );
        s.lines(
          L.map(q => [q[0], q[1], k, q[2], q[3], k]),
          s.c.ink,
          0.7,
        );
      }
  }
  function trace(p) {
    if (!F || !cut.on) return;
    const v = p.v;
    p.segs(Plot2D.contour(slice(), 0, [v.x0, v.x1], [v.y0, v.y1], 90), p.c.c2, 3);
    const [u, w] = { x: ['y', 'z'], y: ['x', 'z'], z: ['x', 'y'] }[cut.axis];
    p.text(u, v.x1, 0, p.c.ink, { dx: -14, dy: -8 });
    p.text(w, 0, v.y1, p.c.ink, { dx: 8, dy: 16 });
    readout(read, [
      ['Slice', `${cut.axis} = ${fmt(cut.at, 2)}`],
      ['Inset', `the curve that plane cuts, in ${u} and ${w}`],
    ]);
  }
  return () => {
    sc.destroy();
    side.destroy();
  };
}
