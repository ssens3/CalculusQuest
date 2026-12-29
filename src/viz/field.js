import { Scene3D, span } from './scene3d.js';
import { Plot2D } from './plot2d.js';
import {
  frame,
  readout,
  formula,
  Params,
  slider,
  toggle,
  choose,
  num,
  fmt,
  h,
  more,
  tabs,
  animator,
  playButton,
} from './kit.js';
import { fnOf } from '../math/parser.js';
import * as N from '../math/numeric.js';
const F2 = [
    ['-y|x', 'Rotation'],
    ['x|y', 'Source'],
    ['-x|-y', 'Sink'],
    ['2x|-2y', 'Gradient of x² − y²'],
    ['y|0', 'Shear'],
    ['-y/(x^2+y^2)|x/(x^2+y^2)', 'Vortex with a hole'],
    ['1|cos(x)', 'Stream'],
    ['y|x', 'Gradient of xy'],
  ],
  F3 = [
    ['-y|x|0', 'Spin about z'],
    ['x|y|z', 'Source'],
    ['-x/(x^2+y^2+z^2)^(3/2)|-y/(x^2+y^2+z^2)^(3/2)|-z/(x^2+y^2+z^2)^(3/2)', 'Gravity'],
    ['y|z|x', 'Twisting'],
    ['-y|x|1', 'Helix flow'],
  ];
export default function mount(el, P, { compact } = {}) {
  const { stage, panel, read } = frame(el, { compact, tall: true });
  let mode = P.mode ?? '2d',
    p2 = null,
    q2 = null,
    F = [],
    sl = null,
    cx = null,
    cy = null,
    a = num(P.a, 1),
    b = num(P.b, 1),
    c = num(P.c, 0.5),
    t1 = num(P.t1, 2 * Math.PI),
    t0 = num(P.t0, 0),
    dots = [],
    tail = [];
  const S = num(P.size, 3),
    show = { heat: P.heat ?? 'none', path: !!P.x, pot: !!P.pot };
  const params = new Params(panel, () => go(), P),
    A = h('.v-layer'),
    B = h('.v-layer');
  stage.append(A, B);
  const plot = new Plot2D(A, { x: [-S, S], square: true, label: 'Vector field', draw });
  let sc = null;
  const go = () => {
      plot.redraw();
      sc?.rebuild();
    },
    G2 = h('div'),
    G3 = h('div'),
    GS = h('div'),
    GP = h('div');
  const sync = () => {
    A.hidden = mode === '3d';
    B.hidden = mode !== '3d';
    G2.hidden = mode !== '2d';
    G3.hidden = mode !== '3d';
    GS.hidden = mode !== 'slope';
    sz.el.hidden = mode !== '3d';
    dots = [];
    if (mode === '3d' && !sc) sc = new Scene3D(B, { range: [-2, 2], label: '3D vector field', draw: draw3 });
    go();
  };
  if (!compact)
    tabs(
      panel,
      [
        ['2d', '2D field'],
        ['3d', '3D field'],
        ['slope', 'Slope field'],
      ],
      mode,
      v => {
        mode = v;
        sync();
      },
    );
  const sx = slider(panel, {
      label: 'Probe $x$',
      min: -S,
      max: S,
      step: 0.05,
      value: a,
      on: v => {
        a = v;
        go();
      },
    }),
    sy = slider(panel, {
      label: 'Probe $y$',
      min: -S,
      max: S,
      step: 0.05,
      value: b,
      on: v => {
        b = v;
        go();
      },
    }),
    sz = slider(panel, {
      label: 'Probe $z$',
      min: -2,
      max: 2,
      step: 0.05,
      value: c,
      on: v => {
        c = v;
        go();
      },
    });
  plot.handle({
    at: () => [a, b],
    move: (x, y) => {
      a = +x.toFixed(2);
      sx.set(a, true);
      b = +y.toFixed(2);
      sy.set(b);
    },
  });
  panel.append(G2, G3, GS);
  const spawn = () => ({
      x: (Math.random() * 2 - 1) * S,
      y: (Math.random() * 2 - 1) * S,
      z: (Math.random() * 2 - 1) * 2,
      life: 1 + Math.random() * 3,
      tr: [],
    }),
    anim = animator(dt => {
      if (!dots.length) dots = [...Array(mode === '3d' ? 40 : 90)].map(spawn);
      const lim = mode === '3d' ? 2.2 : S * 1.15;
      for (const d of dots) {
        const f =
            mode === '3d'
              ? F.map(q => q(d.x, d.y, d.z))
              : mode === '2d'
                ? [p2(d.x, d.y), q2(d.x, d.y), 0]
                : [1, sl(d.x, d.y), 0],
          m = Math.hypot(...f),
          k = m > 4 ? 4 / m : 1;
        d.tr.push([d.x, d.y, d.z]);
        if (d.tr.length > 14) d.tr.shift();
        d.x += f[0] * dt * k;
        d.y += f[1] * dt * k;
        d.z += f[2] * dt * k;
        d.life -= dt;
        if (d.life < 0 || !(Math.max(Math.abs(d.x), Math.abs(d.y), Math.abs(d.z)) < lim))
          Object.assign(d, spawn());
      }
      go();
    });
  playButton(panel, anim, 'Release particles');
  if (!compact)
    choose(G2, 'Field', F2, F2[0][0], v => {
      const [x, y] = v.split('|');
      fp.set(x);
      fq.set(y);
    });
  const g2 = compact ? more(G2, 'Change the field') : G2,
    g3 = compact ? more(G3, 'Change the field') : G3,
    two = q => {
      const g = fnOf(q, 'x', 'y');
      return (x, y) => g(x, y, params.scope);
    },
    three = q => {
      const g = fnOf(q, 'x', 'y', 'z');
      return (x, y, z) => g(x, y, z, params.scope);
    };
  const fp = formula(g2, {
      label: '$P(x,y)$',
      value: mode === '2d' ? (P.p ?? '-y') : '-y',
      vars: ['x', 'y'],
      scope: params.scope,
      params,
      onok: q => {
        p2 = two(q);
        go();
      },
    }),
    fq = formula(g2, {
      label: '$Q(x,y)$',
      value: mode === '2d' ? (P.q ?? 'x') : 'x',
      vars: ['x', 'y'],
      scope: params.scope,
      params,
      onok: q => {
        q2 = two(q);
        go();
      },
    });
  fp.run();
  fq.run();
  choose(
    G2,
    'Colour by',
    [
      ['none', 'Nothing'],
      ['div', 'Divergence'],
      ['curl', 'Curl'],
    ],
    show.heat,
    v => {
      show.heat = v;
      go();
    },
  );
  toggle(G2, 'Path and line integral', show.path, v => {
    show.path = v;
    GP.hidden = !v;
    go();
  });
  G2.append(GP);
  GP.hidden = !show.path;
  slider(GP, {
    label: 'Travel to $t$',
    min: t0,
    max: t1,
    step: 0.01,
    value: t1,
    on: v => {
      tt = v;
      go();
    },
  });
  let tt = t1;
  const gp = compact ? more(GP, 'Change the path') : GP;
  const one = q => {
    const g = fnOf(q, 't');
    return t => g(t, params.scope);
  };
  formula(gp, {
    label: '$x(t)$',
    value: P.x ?? 'cos(t)',
    vars: ['t'],
    scope: params.scope,
    params,
    onok: q => {
      cx = one(q);
      go();
    },
  }).run();
  formula(gp, {
    label: '$y(t)$',
    value: P.y ?? 'sin(t)',
    vars: ['t'],
    scope: params.scope,
    params,
    onok: q => {
      cy = one(q);
      go();
    },
  }).run();
  if (!compact) choose(G3, 'Field', F3, F3[0][0], v => v.split('|').forEach((s, i) => f3[i].set(s)));
  const f3 = ['p', 'q', 'r'].map((n, i) => {
    const o = formula(g3, {
      label: `$${n.toUpperCase()}(x,y,z)$`,
      value: mode === '3d' ? (P[n] ?? '0') : ['-y', 'x', '0'][i],
      vars: ['x', 'y', 'z'],
      scope: params.scope,
      params,
      onok: q => {
        F[i] = three(q);
        go();
      },
    });
    o.run();
    return o;
  });
  formula(compact ? more(GS, 'Change the equation') : GS, {
    label: "$y'=f(x,y)$",
    value: mode === 'slope' ? (P.f ?? 'y') : 'y',
    vars: ['x', 'y'],
    scope: params.scope,
    params,
    onok: q => {
      sl = two(q);
      go();
    },
  }).run();
  sync();
  const div = (x, y) => N.partial(p2, [x, y], 0) + N.partial(q2, [x, y], 1),
    curl = (x, y) => N.partial(q2, [x, y], 0) - N.partial(p2, [x, y], 1);
  function draw(p) {
    if (mode === '3d') return;
    const v = p.v,
      n = Math.max(9, Math.round(p.w / 38)),
      st = (v.x1 - v.x0) / n;
    if (mode === 'slope') {
      for (let x = v.x0 + st / 2; x < v.x1; x += st)
        for (let y = v.y0 + st / 2; y < v.y1; y += st) {
          const m = sl(x, y);
          if (!Number.isFinite(m)) {
            p.seg(x, y - st * 0.35, x, y + st * 0.35, p.c.soft, 1.5);
            continue;
          }
          const k = (st * 0.36) / Math.hypot(1, m);
          p.seg(x - k, y - m * k, x + k, y + m * k, p.c.c1, 2);
        }
      for (const e of [v.x1, v.x0])
        p.path(
          N.rk4(sl, b, a, e, 400).map(q => (Math.abs(q[1]) > 50 ? [NaN, NaN] : q)),
          p.c.c2,
          { width: 3.5 },
        );
      readout(read, [
        ['Through', `(${fmt(a, 2)}, ${fmt(b, 2)})`],
        ["Slope there, $y'$", sl(a, b), 'key'],
        ['Curve', 'the solution with that starting point'],
      ]);
    } else {
      if (show.heat !== 'none') {
        const q = show.heat === 'div' ? div : curl,
          m = 26,
          w = (v.x1 - v.x0) / m,
          hh = (v.y1 - v.y0) / m,
          g = p.ctx;
        for (let i = 0; i < m; i++)
          for (let j = 0; j < m; j++) {
            const x = v.x0 + (i + 0.5) * w,
              y = v.y0 + (j + 0.5) * hh,
              d = q(x, y);
            if (Math.abs(d) < 1e-3 || !Number.isFinite(d)) continue;
            g.globalAlpha = Math.min(0.45, Math.abs(d) * 0.14);
            g.fillStyle = d > 0 ? p.c.c2 : p.c.c3;
            g.fillRect(
              p.X(x - w / 2),
              p.Y(y + hh / 2),
              (w / (v.x1 - v.x0)) * p.w + 1,
              (hh / (v.y1 - v.y0)) * p.h + 1,
            );
          }
        g.globalAlpha = 1;
      }
      for (let x = v.x0 + st / 2; x < v.x1; x += st)
        for (let y = v.y0 + st / 2; y < v.y1; y += st) {
          const u = p2(x, y),
            w = q2(x, y),
            m = Math.hypot(u, w);
          if (!(m > 1e-6)) continue;
          const k = (st * 0.85 * Math.min(1, 0.25 + m / 4)) / m;
          p.arrow(x - (u * k) / 2, y - (w * k) / 2, u * k, w * k, p.c.c1, 1.7);
        }
      let line = null;
      if (show.path && cx && cy) {
        const pts = [],
          m = 200;
        for (let i = 0; i <= m; i++) {
          const t = t0 + ((t1 - t0) * i) / m;
          pts.push([cx(t), cy(t)]);
        }
        p.path(pts, p.c.c4, { width: 3 });
        const X = cx(tt),
          Y = cy(tt),
          dx = N.derivative(cx, tt),
          dy = N.derivative(cy, tt),
          s = Math.hypot(dx, dy) || 1;
        p.arrow(X, Y, (dx / s) * 0.6, (dy / s) * 0.6, p.c.c4, 3);
        p.dot(X, Y, p.c.ink);
        line = N.integrate(
          t => p2(cx(t), cy(t)) * N.derivative(cx, t) + q2(cx(t), cy(t)) * N.derivative(cy, t),
          t0,
          tt,
          1e-6,
        );
      }
      p.arrow(a, b, p2(a, b) * 0.5, q2(a, b) * 0.5, p.c.c2, 4);
      let flat = true;
      for (let i = 0; i < 40 && flat; i++) {
        const x = -S + 2 * S * ((i * 0.618) % 1),
          y = -S + 2 * S * ((i * 0.414) % 1),
          k = curl(x, y);
        if (Number.isFinite(k) && Math.abs(k) > 1e-4) flat = false;
      }
      const C = curl(a, b),
        D = div(a, b);
      readout(read, [
        ['Field at the probe', `⟨${fmt(p2(a, b), 3)}, ${fmt(q2(a, b), 3)}⟩`],
        ['Divergence', D, D > 1e-4 ? 'out' : ''],
        ['Curl, $Q_x-P_y$', C],
        line !== null && ['$\\int_C \\mathbf F\\cdot d\\mathbf r$ so far', line, 'key'],
        ['Curl zero everywhere sampled?', flat ? 'yes' : 'no'],
      ]);
    }
    if (anim.on)
      for (const d of dots) {
        p.path([...d.tr, [d.x, d.y]], p.c.c2, { width: 2, alpha: 0.55 });
        p.dot(d.x, d.y, p.c.c2, { r: 2 });
      }
  }
  function draw3(s) {
    if (F.length < 3) return;
    const n = 5;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        for (let k = 0; k < n; k++) {
          const q = [i, j, k].map(m => -1.8 + (3.6 * m) / (n - 1)),
            f = F.map(g => g(...q)),
            m = Math.hypot(...f);
          if (!(m > 1e-6)) continue;
          const e = (0.62 * Math.min(1, 0.3 + m / 4)) / m;
          s.arrow(
            q.map((v, i) => v - (f[i] * e) / 2),
            f.map(v => v * e),
            s.c.c1,
            0.007,
          );
        }
    const q = [a, b, c].map(v => Math.max(-2, Math.min(2, v))),
      f = F.map(g => g(...q)),
      d = (i, j) => N.partial(F[i], q, j),
      C = [d(2, 1) - d(1, 2), d(0, 2) - d(2, 0), d(1, 0) - d(0, 1)],
      D = d(0, 0) + d(1, 1) + d(2, 2),
      m = Math.hypot(...f) || 1,
      cm = Math.hypot(...C);
    s.dot(q, s.c.ink, 0.045);
    s.arrow(
      q,
      f.map(v => (v / m) * 0.9),
      s.c.c2,
      0.018,
    );
    if (cm > 1e-5)
      s.arrow(
        q,
        C.map(v => (v / cm) * 0.9),
        s.c.c3,
        0.018,
      );
    if (anim.on) for (const o of dots) s.dot([o.x, o.y, o.z], s.c.c2, 0.02);
    readout(read, [
      ['Field $\\mathbf F$ at the probe', `⟨${f.map(v => fmt(v, 2)).join(', ')}⟩`],
      [
        'Curl $\\nabla\\times\\mathbf F$',
        `⟨${C.map(v => fmt(Math.abs(v) < 1e-7 ? 0 : v, 2)).join(', ')}⟩`,
        'key',
      ],
      ['Divergence $\\nabla\\cdot\\mathbf F$', Math.abs(D) < 1e-7 ? 0 : D],
    ]);
  }
  return () => {
    anim.stop();
    plot.destroy();
    sc?.destroy();
  };
}
