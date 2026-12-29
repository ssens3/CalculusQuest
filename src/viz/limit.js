import { Plot2D } from './plot2d.js';
import { frame, readout, formula, Params, pieces, slider, toggle, num, fmt, more, tabs } from './kit.js';
import { fnOf } from '../math/parser.js';
import * as N from '../math/numeric.js';
export default function mount(el, P, { compact } = {}) {
  const { stage, panel, read } = frame(el, { compact });
  let a = num(P.a, 1),
    k = 0,
    f = null,
    eps = 0.5,
    mode = P.mode ?? 'approach',
    atInf = !Number.isFinite(a);
  const params = new Params(panel, () => go(), P);
  const plot = new Plot2D(stage, {
    x: [num(P.xmin, atInf ? -2 : a - 4), num(P.xmax, atInf ? 30 : a + 4)],
    y: P.ymin !== undefined ? [num(P.ymin), num(P.ymax)] : null,
    label: 'Limit of a function at a point',
    draw,
  });
  const go = () => plot.redraw();
  if (!atInf)
    tabs(
      panel,
      [
        ['approach', 'Approach'],
        ['epsilon', 'ε and δ'],
      ],
      mode,
      v => {
        mode = v;
        dist.el.hidden = v !== 'approach';
        band.el.hidden = v === 'approach';
        go();
      },
    );
  const dist = slider(panel, {
    label: atInf ? 'How far out $x$ is' : 'Distance from $a$',
    min: 0,
    max: 1,
    step: 0.005,
    value: 0.15,
    show: v => (atInf ? `x = ${fmt(5 * 10 ** (v * 4), 0)}` : fmt(2 * 10 ** (-v * 5), 5)),
    on: v => {
      k = v;
      go();
    },
  });
  k = 0.15;
  const band = slider(panel, {
    label: 'Tolerance $\\varepsilon$',
    min: 0.05,
    max: 1.5,
    step: 0.01,
    value: 0.5,
    on: v => {
      eps = v;
      go();
    },
  });
  band.el.hidden = mode === 'approach';
  dist.el.hidden = mode !== 'approach';
  const box = compact ? more(panel) : panel;
  if (!atInf)
    slider(box, {
      label: 'Target $a$',
      min: a - 4,
      max: a + 4,
      step: 0.1,
      value: a,
      on: v => {
        a = +v.toFixed(4);
        go();
      },
    });
  if (!String(P.f ?? '').includes('@'))
    formula(box, {
      label: '$f(x)$',
      value: P.f ?? '(x^2-1)/(x-1)',
      vars: ['x'],
      scope: params.scope,
      params,
      onok: q => {
        const g = fnOf(q, 'x');
        f = x => g(x, params.scope);
        go();
      },
    }).run();
  else f = pieces(P.f);
  function draw(p) {
    if (!f) return;
    if (f.pieces)
      f.pieces.forEach(q => q.lo !== q.hi && p.fn(x => q.f({ x }), p.c.c1, { from: q.lo, to: q.hi }));
    else p.fn(f, p.c.c1);
    if (atInf) {
      const x = 5 * 10 ** (k * 4),
        L = N.limit(f, a);
      if (Number.isFinite(L)) p.seg(p.v.x0, L, p.v.x1, L, p.c.c2, 2, [7, 6]);
      if (x < p.v.x1) p.dot(x, f(x), p.c.c2, { label: `(${fmt(x, 1)}, ${fmt(f(x), 4)})` });
      readout(read, [
        ['$x$', x],
        ['$f(x)$', f(x)],
        ['$\\displaystyle\\lim_{x\\to\\infty}f(x)$', Number.isNaN(L) ? 'does not exist' : fmt(L), 'key'],
      ]);
      return;
    }
    const l = N.limitSide(f, a, -1),
      r = N.limitSide(f, a, 1),
      L = N.limit(f, a),
      fa = f(a),
      has = Number.isFinite(fa),
      side = v => (Number.isNaN(v) ? 'does not settle' : fmt(v));
    p.seg(a, p.v.y0, a, p.v.y1, p.c.soft, 1.5, [4, 5]);
    if (mode === 'epsilon' && Number.isFinite(L)) {
      let d = 3;
      for (let i = 0; i < 40; i++) {
        let ok = true;
        for (let j = 1; j <= 60; j++) {
          const t = (d * j) / 60.01;
          if (!(Math.abs(f(a + t) - L) < eps) || !(Math.abs(f(a - t) - L) < eps)) {
            ok = false;
            break;
          }
        }
        if (ok) break;
        d *= 0.85;
      }
      const g = p.ctx;
      g.save();
      g.globalAlpha = 0.16;
      g.fillStyle = p.c.c2;
      g.fillRect(0, p.Y(L + eps), p.w, p.Y(L - eps) - p.Y(L + eps));
      g.fillStyle = p.c.c3;
      g.fillRect(p.X(a - d), 0, p.X(a + d) - p.X(a - d), p.h);
      g.restore();
      p.text(`L + ε`, p.v.x0, L + eps, p.c.c2, { dx: 34, dy: -5 });
      p.text(`a ± δ`, a + d, p.v.y0, p.c.c3, { dx: 5, dy: -8 });
      readout(read, [
        ['Limit $L$', L],
        ['You chose $\\varepsilon$', eps],
        ['A $\\delta$ that works', +d.toFixed(4), 'key'],
        ['Meaning', `within ${fmt(d, 3)} of $a$, $f$ stays within ${fmt(eps, 2)} of $L$`],
      ]);
    } else {
      const d = 2 * 10 ** (-k * 5),
        xl = a - d,
        xr = a + d;
      for (const [x, c] of [
        [xl, p.c.c3],
        [xr, p.c.c2],
      ]) {
        const y = f(x);
        if (Number.isFinite(y)) {
          p.seg(x, 0, x, y, c, 1.5, [3, 4]);
          p.seg(0, y, x, y, c, 1.5, [3, 4]);
          p.dot(x, y, c);
        }
      }
      readout(read, [
        [`From the left, $f(${fmt(xl, 5)})$`, f(xl)],
        [`From the right, $f(${fmt(xr, 5)})$`, f(xr)],
        ['Left limit', side(l)],
        ['Right limit', side(r)],
        ['Two-sided limit', Number.isNaN(L) ? 'does not exist' : fmt(L), 'key'],
        ['$f(a)$', has ? fa : 'undefined'],
        ['Continuous at $a$?', has && Number.isFinite(L) && Math.abs(L - fa) < 1e-4 ? 'yes' : 'no'],
      ]);
    }
    for (const v of new Set([l, r].filter(Number.isFinite).map(v => +v.toFixed(6))))
      if (!has || Math.abs(v - fa) > 1e-4) p.dot(a, v, p.c.c1, { open: true });
    if (has) p.dot(a, fa, p.c.c1);
  }
  return () => plot.destroy();
}
