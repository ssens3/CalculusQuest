import { Scene3D, equal } from './scene3d.js';
import { frame, readout, formula, Params, slider, toggle, choose, num, fmt, h, more, tabs } from './kit.js';
import { fnOf } from '../math/parser.js';
import * as N from '../math/numeric.js';
export default function mount(el, P, { compact } = {}) {
  const { stage, panel, read } = frame(el, { compact, tall: true });
  let a = num(P.a, 0),
    b = num(P.b, 2),
    n = num(P.n, 6),
    meth = P.method ?? 'washer',
    f = null,
    g = null,
    turn = num(P.turn, 360),
    solid = P.solid !== 'no';
  const S = num(P.size, 2.6),
    params = new Params(panel, () => go(), P),
    sc = equal(
      new Scene3D(stage, { range: [-S, S], label: 'Solid of revolution', eye: [0.7, -1.9, 0.8], draw }),
    ),
    go = () => sc.rebuild();
  tabs(
    panel,
    [
      ['washer', 'Disks and washers, about the x-axis'],
      ['shell', 'Shells, about the y-axis'],
    ],
    meth,
    v => {
      meth = v;
      go();
    },
  );
  slider(panel, {
    label: 'Slices',
    min: 1,
    max: 40,
    step: 1,
    value: n,
    show: String,
    on: v => {
      n = v;
      go();
    },
  });
  slider(panel, {
    label: 'Swing around',
    min: 20,
    max: 360,
    step: 5,
    value: turn,
    show: v => v + '°',
    on: v => {
      turn = v;
      go();
    },
  });
  toggle(panel, 'Smooth solid', solid, v => {
    solid = v;
    go();
  });
  const box = compact ? more(panel, 'Change the region') : panel,
    one = q => {
      const k = fnOf(q, 'x');
      return x => k(x, params.scope);
    };
  formula(box, {
    label: 'Top $f(x)$',
    value: P.f ?? 'sqrt(x)',
    vars: ['x'],
    scope: params.scope,
    params,
    onok: q => {
      f = one(q);
      go();
    },
  }).run();
  formula(box, {
    label: 'Bottom $g(x)$',
    value: P.g ?? '0',
    vars: ['x'],
    scope: params.scope,
    params,
    onok: q => {
      g = one(q);
      go();
    },
  }).run();
  slider(box, {
    label: 'From $a$',
    min: 0,
    max: S,
    step: 0.05,
    value: a,
    on: v => {
      a = v;
      go();
    },
  });
  slider(box, {
    label: 'To $b$',
    min: 0,
    max: S,
    step: 0.05,
    value: b,
    on: v => {
      b = v;
      go();
    },
  });
  function draw(s) {
    if (!f || !g) return;
    const T = (turn * Math.PI) / 180,
      w = (b - a) / n,
      X = (x, r, t) => [x, -r * Math.sin(t), r * Math.cos(t)],
      Y = (r, y, t) => [r * Math.cos(t), r * Math.sin(t), y],
      o = { n: 36, clip: false };
    let est = 0;
    const flat = [];
    for (let i = 0; i <= 60; i++) {
      const x = a + ((b - a) * i) / 60;
      flat.push([x, 0, f(x)]);
    }
    s.tube(flat, s.c.c2, 0.016);
    s.param((u, v) => [u, 0, g(u) + (f(u) - g(u)) * v], [a, b], [0, 1], {
      n: 30,
      color: s.c.c2,
      opacity: 0.5,
      clip: false,
    });
    for (let i = 0; i < n; i++) {
      const x = a + i * w,
        m = x + w / 2,
        R = f(m),
        r = g(m),
        c = i % 2 ? s.c.c1 : s.c.c3;
      if (meth === 'washer') {
        est += Math.PI * (R * R - r * r) * w;
        if (!solid) {
          s.param((t, u) => X(u, R, t), [0, T], [x, x + w], { ...o, m: 1, color: c });
          if (Math.abs(r) > 1e-4) s.param((t, u) => X(u, r, t), [0, T], [x, x + w], { ...o, m: 1, color: c });
          for (const e of [x, x + w]) s.param((t, u) => X(e, u, t), [0, T], [r, R], { ...o, m: 1, color: c });
        }
      } else {
        est += 2 * Math.PI * m * (R - r) * w;
        if (!solid) {
          for (const e of [x, x + w])
            s.param((t, u) => Y(e, u, t), [0, T], [r, R], { ...o, m: 1, color: c, opacity: 0.75 });
          s.param((t, u) => Y(u, R, t), [0, T], [x, x + w], { ...o, m: 1, color: c });
        }
      }
    }
    if (solid) {
      if (meth === 'washer') {
        s.param((t, u) => X(u, f(u), t), [0, T], [a, b], {
          n: 60,
          color: s.c.c1,
          opacity: 0.75,
          wire: true,
          clip: false,
        });
        s.param((t, u) => X(u, g(u), t), [0, T], [a, b], { n: 60, color: s.c.c3, opacity: 0.8, clip: false });
      } else {
        s.param((t, u) => Y(u, f(u), t), [0, T], [a, b], {
          n: 60,
          color: s.c.c1,
          opacity: 0.75,
          wire: true,
          clip: false,
        });
        s.param((t, u) => Y(u, g(u), t), [0, T], [a, b], { n: 60, color: s.c.c3, opacity: 0.5, clip: false });
        s.param((t, u) => Y(b, g(b) + (f(b) - g(b)) * u, t), [0, T], [0, 1], {
          ...o,
          m: 1,
          color: s.c.c1,
          opacity: 0.75,
        });
      }
    }
    const V =
      meth === 'washer'
        ? N.integrate(x => Math.PI * (f(x) ** 2 - g(x) ** 2), a, b)
        : N.integrate(x => 2 * Math.PI * x * (f(x) - g(x)), a, b);
    readout(read, [
      ['Method', meth === 'washer' ? '$V=\\int_a^b \\pi(f^2-g^2)\\,dx$' : '$V=\\int_a^b 2\\pi x(f-g)\\,dx$'],
      [`Sum of ${n} slices`, est],
      ['Exact volume', V, 'key'],
      ['As a multiple of $\\pi$', fmt(V / Math.PI, 5) + 'π'],
    ]);
  }
  return () => sc.destroy();
}
