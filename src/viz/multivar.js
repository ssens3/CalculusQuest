import { Scene3D, span, zspan } from './scene3d.js';
import { Plot2D } from './plot2d.js';
import { frame, readout, formula, Params, slider, toggle, choose, num, fmt, h, more, tabs } from './kit.js';
import { fnOf } from '../math/parser.js';
import * as N from '../math/numeric.js';
/** Critical points: Newton on the gradient from a grid of starts, classified with D = fxx fyy - fxy^2. */
export function criticalPoints(f, [a, b]) {
  const out = [],
    g = (x, y) => N.gradient(f, [x, y]),
    e = 1e-3,
    H = (x, y) => {
      const p = g(x + e, y),
        q = g(x - e, y),
        r = g(x, y + e),
        s = g(x, y - e);
      return [(p[0] - q[0]) / (2 * e), (p[1] - q[1] + r[0] - s[0]) / (4 * e), (r[1] - s[1]) / (2 * e)];
    };
  for (let i = 0; i <= 8; i++)
    for (let j = 0; j <= 8; j++) {
      let x = a + ((b - a) * (i + 0.13)) / 8.3,
        y = a + ((b - a) * (j + 0.21)) / 8.3;
      for (let k = 0; k < 25; k++) {
        const [u, v] = g(x, y),
          [A, B, C] = H(x, y),
          D = A * C - B * B;
        if (!(Math.abs(D) > 1e-9)) break;
        const dx = (u * C - v * B) / D,
          dy = (v * A - u * B) / D;
        x -= dx;
        y -= dy;
        if (Math.hypot(dx, dy) < 1e-9) break;
      }
      const G = g(x, y);
      if (
        x < a ||
        x > b ||
        y < a ||
        y > b ||
        !(Math.hypot(...G) < 1e-6) ||
        out.some(p => Math.hypot(p.x - x, p.y - y) < 1e-3)
      )
        continue;
      const [A, B, C] = H(x, y),
        D = A * C - B * B;
      if (Math.abs(D) < 1e-4) continue;
      out.push({
        x: Math.abs(x) < 1e-7 ? 0 : x,
        y: Math.abs(y) < 1e-7 ? 0 : y,
        z: f(x, y),
        D,
        type: D < 0 ? 'saddle' : A > 0 ? 'min' : 'max',
      });
    }
  return out;
}
export default function mount(el, P, { compact } = {}) {
  const { stage, panel, read } = frame(el, { compact, tall: true }),
    r = span(P, 2.5),
    zr = zspan(P, [-3, 5]);
  let f = null,
    con = null,
    a = num(P.a, 1),
    b = num(P.b, 0.5),
    th = num(P.theta, 0),
    k = num(P.k, 1),
    view = P.view ?? 'both';
  const has = s => (P.show ?? 'plane').split(' ').includes(s),
    show = {
      partials: has('partials'),
      plane: has('plane'),
      grad: has('grad'),
      dir: has('dir'),
      crit: has('crit'),
      con: has('con'),
    };
  const params = new Params(panel, () => go(), P),
    sc = new Scene3D(stage, { range: r, zrange: zr, label: 'Surface with tangent plane and gradient', draw }),
    flat = h('.v-flat');
  stage.append(flat);
  const map = new Plot2D(flat, { x: r, y: r, square: true, label: 'Contour map', draw: contour }),
    go = () => {
      sc.rebuild();
      map.redraw();
    };
  const sa = slider(panel, {
      label: 'Point $x$',
      min: r[0],
      max: r[1],
      step: 0.05,
      value: a,
      on: v => {
        a = v;
        go();
      },
    }),
    sb = slider(panel, {
      label: 'Point $y$',
      min: r[0],
      max: r[1],
      step: 0.05,
      value: b,
      on: v => {
        b = v;
        go();
      },
    });
  map.handle({
    at: () => [a, b],
    move: (x, y) => {
      const c = v => +Math.max(r[0], Math.min(r[1], v)).toFixed(2);
      sa.set(c(x), true);
      a = c(x);
      sb.set(c(y));
    },
  });
  const box = h('.v-toggles');
  panel.append(box);
  const sth = slider(panel, {
      label: 'Direction angle',
      min: 0,
      max: 360,
      step: 1,
      value: th,
      show: v => v + '°',
      on: v => {
        th = v;
        go();
      },
    }),
    sk = slider(panel, {
      label: 'Constraint level $k$',
      min: -4,
      max: 6,
      step: 0.05,
      value: k,
      on: v => {
        k = v;
        go();
      },
    });
  for (const [n, l] of [
    ['partials', 'Partial slices'],
    ['plane', 'Tangent plane'],
    ['grad', 'Gradient'],
    ['dir', 'Directional derivative'],
    ['crit', 'Critical points'],
    ['con', 'Constraint'],
  ])
    if (!compact || has(n) || ['plane', 'grad'].includes(n))
      toggle(box, l, show[n], v => {
        show[n] = v;
        sync();
      });
  const sync = () => {
    sth.el.hidden = !show.dir;
    sk.el.hidden = !show.con;
    go();
  };
  if (!compact)
    choose(
      panel,
      'Surface',
      [
        ['x^2 - y^2', 'Saddle'],
        ['4 - x^2 - y^2', 'Dome'],
        ['x^2 + y^2 - 2', 'Bowl'],
        ['x^3/3 - x + y^2/2', 'Hill, bowl and pass'],
        ['sin(x)cos(y)', 'Waves'],
        ['x*y', 'Twisted'],
        ['2e^(-(x^2+y^2))', 'Bell'],
      ],
      'x^2 - y^2',
      v => fi.set(v),
    );
  const host = compact ? more(panel) : panel,
    use = q => {
      const g = fnOf(q, 'x', 'y');
      return (x, y) => g(x, y, params.scope);
    },
    fi = formula(host, {
      label: '$f(x,y)$',
      value: P.f ?? 'x^2 - y^2',
      vars: ['x', 'y'],
      scope: params.scope,
      params,
      onok: q => {
        f = use(q);
        crit = null;
        go();
      },
    });
  let crit = null;
  fi.run();
  formula(host, {
    label: 'Constraint $g(x,y)=k$',
    value: P.g ?? 'x^2 + y^2',
    vars: ['x', 'y'],
    scope: params.scope,
    params,
    onok: q => {
      con = use(q);
      go();
    },
  }).run();
  sync();
  const best = () => {
    const S = Plot2D.contour(con, k, r, r, 160);
    let hi = null,
      lo = null;
    for (const s of S) {
      const x = s[0],
        y = s[1],
        v = f(x, y);
      if (!hi || v > hi[2]) hi = [x, y, v];
      if (!lo || v < lo[2]) lo = [x, y, v];
    }
    return { S, hi, lo };
  };
  function draw(s) {
    if (!f) return;
    s.graph(f, { opacity: 0.88 });
    const z = f(a, b),
      [fx, fy] = N.gradient(f, [a, b]),
      R = 0.9,
      [lo, hi] = r,
      fl = zr[0],
      line = (dx, dy, m, c) =>
        s.tube(
          [
            [a - dx * R, b - dy * R, z - m * R],
            [a, b, z],
            [a + dx * R, b + dy * R, z + m * R],
          ],
          c,
          0.014,
        );
    if (show.partials) {
      const n = 60,
        A = [],
        B = [];
      for (let i = 0; i <= n; i++) {
        const t = lo + ((hi - lo) * i) / n;
        const u = f(t, b),
          v = f(a, t);
        if (u >= zr[0] && u <= zr[1]) A.push([t, b, u]);
        if (v >= zr[0] && v <= zr[1]) B.push([a, t, v]);
      }
      s.tube(A, s.c.c2, 0.01);
      s.tube(B, s.c.c3, 0.01);
      line(1, 0, fx, s.c.c2);
      line(0, 1, fy, s.c.c3);
    }
    if (show.plane)
      s.param((u, v) => [a + u, b + v, z + fx * u + fy * v], [-R, R], [-R, R], {
        n: 2,
        color: s.c.c4,
        opacity: 0.55,
      });
    if (show.grad) {
      s.arrow([a, b, fl], [fx * 0.4, fy * 0.4, 0], s.c.c2, 0.016);
      s.line(
        [
          [a, b, fl],
          [a, b, z],
        ],
        s.c.soft,
        0.7,
      );
    }
    if (show.dir) {
      const u = [Math.cos((th * Math.PI) / 180), Math.sin((th * Math.PI) / 180)],
        m = fx * u[0] + fy * u[1];
      line(u[0], u[1], m, s.c.c5);
      s.arrow([a, b, fl], [u[0], u[1], 0], s.c.c5, 0.012);
    }
    if (show.crit)
      (crit ??= criticalPoints(f, r)).forEach(c => {
        s.dot([c.x, c.y, c.z], { min: s.c.c3, max: s.c.c2, saddle: s.c.sun }[c.type], 0.045);
        s.label(c.type, [c.x, c.y, c.z + (zr[1] - zr[0]) * 0.07], s.c.ink, 0.8);
      });
    if (show.con) {
      const { S, hi: H, lo: L } = best();
      s.lines(
        S.map(q => [q[0], q[1], fl, q[2], q[3], fl]),
        s.c.c5,
      );
      s.lines(
        S.map(q => [q[0], q[1], f(q[0], q[1]) + 0.02, q[2], q[3], f(q[2], q[3]) + 0.02]),
        s.c.c5,
      );
      if (H) {
        s.dot(H, s.c.c2, 0.05);
        s.dot(L, s.c.c3, 0.05);
      }
    }
    s.dot([a, b, z], s.c.ink);
  }
  function contour(p) {
    if (!f) return;
    const v = p.v,
      X = [v.x0, v.x1],
      Y = [v.y0, v.y1];
    for (let i = 0; i <= 14; i++) {
      const c = zr[0] + ((zr[1] - zr[0]) * i) / 14;
      p.segs(Plot2D.contour(f, c, X, Y, 56), p.c.c1, 1.5, 0.35 + (0.5 * i) / 14);
    }
    const [fx, fy] = N.gradient(f, [a, b]),
      g = Math.hypot(fx, fy);
    if (show.grad) p.arrow(a, b, fx * 0.4, fy * 0.4, p.c.c2, 3);
    if (show.dir)
      p.arrow(a, b, Math.cos((th * Math.PI) / 180) * 0.8, Math.sin((th * Math.PI) / 180) * 0.8, p.c.c5, 3);
    if (show.crit)
      (crit ??= criticalPoints(f, r)).forEach(c =>
        p.dot(c.x, c.y, { min: p.c.c3, max: p.c.c2, saddle: p.c.sun }[c.type], { label: c.type }),
      );
    let ex = [];
    if (show.con) {
      const { S, hi, lo } = best();
      p.segs(S, p.c.c5, 3);
      if (hi) {
        p.dot(hi[0], hi[1], p.c.c2, { label: 'max' });
        p.dot(lo[0], lo[1], p.c.c3, { label: 'min' });
        ex = [
          ['Largest on the constraint', `${fmt(hi[2], 3)} at (${fmt(hi[0], 2)}, ${fmt(hi[1], 2)})`],
          ['Smallest on the constraint', `${fmt(lo[2], 3)} at (${fmt(lo[0], 2)}, ${fmt(lo[1], 2)})`],
        ];
      }
    }
    const u = [Math.cos((th * Math.PI) / 180), Math.sin((th * Math.PI) / 180)];
    readout(read, [
      ['$f(x,y)$', f(a, b)],
      ['$f_x$', fx],
      ['$f_y$', fy],
      show.grad && ['Steepest slope $|\\nabla f|$', g, 'key'],
      show.dir && ['$D_{\\mathbf u}f$', fx * u[0] + fy * u[1], 'key'],
      ...ex,
      show.crit && ['Critical points in view', String(crit?.length ?? 0)],
    ]);
  }
  return () => {
    sc.destroy();
    map.destroy();
  };
}
