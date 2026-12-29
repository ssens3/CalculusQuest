import { Plot2D } from './plot2d.js';
import { frame, readout, formula, Params, pieces, slider, toggle, choose, num, fmt, more, h } from './kit.js';
import { fnOf } from '../math/parser.js';
import * as N from '../math/numeric.js';
export default function mount(el, P, { compact } = {}) {
  const { stage, panel, read } = frame(el, { compact });
  let a = num(P.a, 0),
    b = num(P.b, 3),
    n = num(P.n, 6),
    rule = P.rule ?? 'left',
    f = null,
    g = null,
    acc = !!P.acc,
    bars = P.bars !== 'no',
    avg = !!P.avg;
  const lo = num(P.xmin, a - 1.5),
    hi = num(P.xmax, b + 1.5);
  const params = new Params(panel, () => go(), P),
    plot = new Plot2D(stage, {
      x: [lo, hi],
      y: P.ymin !== undefined ? [num(P.ymin), num(P.ymax)] : null,
      label: 'Area under a curve',
      draw,
    }),
    go = () => plot.redraw();
  if (bars) {
    choose(
      panel,
      'Rule',
      [
        ['left', 'Left endpoints'],
        ['right', 'Right endpoints'],
        ['mid', 'Midpoints'],
        ['trap', 'Trapezoids'],
        ['simpson', "Simpson's rule"],
      ],
      rule,
      v => {
        rule = v;
        go();
      },
    );
    slider(panel, {
      label: 'Pieces $n$',
      min: 1,
      max: 100,
      step: 1,
      value: n,
      show: v => String(v),
      on: v => {
        n = v;
        go();
      },
    });
  }
  const sa = slider(panel, {
      label: 'From $a$',
      min: lo,
      max: hi,
      step: 0.05,
      value: a,
      on: v => {
        a = v;
        go();
      },
    }),
    sb = slider(panel, {
      label: 'To $b$',
      min: lo,
      max: hi,
      step: 0.05,
      value: b,
      on: v => {
        b = v;
        go();
      },
    });
  plot.handle({ at: () => [a, 0], move: x => sa.set(+Math.max(lo, Math.min(hi, x)).toFixed(2)) });
  plot.handle({ at: () => [b, 0], move: x => sb.set(+Math.max(lo, Math.min(hi, x)).toFixed(2)) });
  const box = h('.v-toggles');
  panel.append(box);
  toggle(box, 'Rectangles', bars, v => {
    bars = v;
    go();
  });
  toggle(box, 'Accumulation $\\int_a^x f$', acc, v => {
    acc = v;
    go();
  });
  toggle(box, 'Average value', avg, v => {
    avg = v;
    go();
  });
  const fx = compact ? more(panel) : panel;
  if (!String(P.f ?? '').includes('@'))
    formula(fx, {
      label: '$f(x)$',
      value: P.f ?? 'x^2/2 - 1',
      vars: ['x'],
      scope: params.scope,
      params,
      onok: q => {
        const k = fnOf(q, 'x');
        f = x => k(x, params.scope);
        go();
      },
    }).run();
  else f = pieces(P.f);
  if (P.g || !compact)
    formula(fx, {
      label: 'Lower curve $g(x)$, optional',
      value: P.g ?? '',
      vars: ['x'],
      allowEmpty: true,
      scope: params.scope,
      params,
      onok: q => {
        const k = q && fnOf(q, 'x');
        g = q ? x => k(x, params.scope) : null;
        go();
      },
    }).run();
  function draw(p) {
    if (!f) return;
    const F = g ? x => f(x) - g(x) : f,
      base = g ?? (() => 0),
      exact = N.integrate(F, a, b, 1e-8),
      L = Math.min(a, b),
      R = Math.max(a, b),
      sgn = a <= b ? 1 : -1;
    let est = NaN;
    const pos = x => Math.max(f(x), base(x)),
      neg = x => Math.min(f(x), base(x));
    if (R > L && bars) {
      const w = (R - L) / n,
        m = rule === 'simpson' ? n + (n % 2) : n;
      est = sgn * N.riemann(F, L, R, m, rule);
      if (rule === 'trap' || rule === 'simpson') {
        const k = rule === 'trap' ? n : m;
        for (let i = 0; i < k; i++) {
          const x = L + ((R - L) * i) / k,
            x2 = L + ((R - L) * (i + 1)) / k;
          if (rule === 'trap')
            p.path(
              [
                [x, base(x)],
                [x, f(x)],
                [x2, f(x2)],
                [x2, base(x2)],
              ],
              p.c[f(x) + f(x2) >= base(x) + base(x2) ? 'c1' : 'c2'],
              {
                width: 1,
                close: true,
                fill: p.c[f(x) + f(x2) >= base(x) + base(x2) ? 'c1' : 'c2'],
                alpha: 0.32,
              },
            );
        }
        if (rule === 'simpson')
          for (let i = 0; i < m; i += 2) {
            const q = (R - L) / m,
              u = L + i * q,
              y = [f(u), f(u + q), f(u + 2 * q)],
              par = x => {
                const t = (x - u) / q;
                return (y[0] * (t - 1) * (t - 2)) / 2 - y[1] * t * (t - 2) + (y[2] * t * (t - 1)) / 2;
              };
            p.area(par, u, u + 2 * q, p.c[i % 4 ? 'c3' : 'c1'], { g: base, alpha: 0.3, n: 30 });
            p.fn(par, p.c.c2, { from: u, to: u + 2 * q, width: 2, dash: [5, 4] });
          }
      } else {
        const o = rule === 'left' ? 0 : rule === 'right' ? 1 : 0.5;
        for (let i = 0; i < n; i++) {
          const x = L + i * w,
            s = x + o * w,
            y = f(s),
            z = base(s);
          if (Number.isFinite(y + z)) {
            p.rect(x, w, z, y, p.c[y >= z ? 'c1' : 'c2']);
            if (n <= 24) p.dot(s, y, p.c.ink, { r: 2.5 });
          }
        }
      }
    } else if (R > L) {
      p.area(x => pos(x), L, R, p.c.c1, { g: base });
      p.area(x => neg(x), L, R, p.c.c2, { g: base });
    }
    p.fn(f, p.c.c1);
    if (g) p.fn(g, p.c.c3);
    if (acc) p.fn(x => N.integrate(F, a, x, 1e-6), p.c.c4, { width: 2.5, dash: [8, 5] });
    if (avg && R > L) {
      const m = exact / (b - a);
      p.seg(L, m, R, m, p.c.c4, 3, [9, 5]);
      p.text('average', R, m, p.c.c4, { dx: 6, dy: 4 });
    }
    p.text('a', a, 0, p.c.ink, { dy: 28, align: 'center' });
    p.text('b', b, 0, p.c.ink, { dy: 28, align: 'center' });
    readout(read, [
      bars && ['Estimate', est],
      [
        g ? '$\\int_a^b (f-g)\\,dx$' : '$\\int_a^b f(x)\\,dx$',
        Number.isNaN(exact) ? 'does not converge' : exact,
        'key',
      ],
      bars && ['Error', Math.abs(est - exact)],
      ['Total area, sign ignored', N.integrate(x => Math.abs(F(x)), L, R, 1e-6)],
      avg && ['Average value', exact / (b - a)],
    ]);
  }
  return () => plot.destroy();
}
