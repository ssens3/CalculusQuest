import { Plot2D } from './plot2d.js';
import {
  frame,
  readout,
  formula,
  Params,
  slider,
  tabs,
  num,
  fmt,
  more,
  h,
  choose,
  toggle,
  animator,
  playButton,
} from './kit.js';
import { fnOf } from '../math/parser.js';
import * as N from '../math/numeric.js';
const PAR = [
    ['cos(t)|sin(t)|0|2pi', 'Circle'],
    ['t-sin(t)|1-cos(t)|0|4pi', 'Cycloid'],
    ['3cos(t)|2sin(t)|0|2pi', 'Ellipse'],
    ['sin(2t)|sin(3t)|0|2pi', 'Lissajous figure'],
    ['t^2|t^3-3t|-2|2', 'Loop'],
    ['cos(t)^3|sin(t)^3|0|2pi', 'Astroid'],
  ],
  POL = [
    ['1+cos(theta)', 'Cardioid'],
    ['2cos(3theta)', 'Three-petal rose'],
    ['2sin(2theta)', 'Four-petal rose'],
    ['1+2cos(theta)', 'Limaçon with loop'],
    ['theta/3', 'Archimedean spiral'],
    ['2cos(theta)', 'Circle through the pole'],
    ['sqrt(4cos(2theta))', 'Lemniscate'],
  ];
export default function mount(el, P, { compact } = {}) {
  const { stage, panel, read } = frame(el, { compact });
  let mode = P.mode ?? (P.r ? 'polar' : 'param'),
    X = null,
    Y = null,
    R = null,
    t = num(P.t, 1),
    t0 = num(P.t0, 0),
    t1 = num(P.t1, 2 * Math.PI);
  const show = { tan: true, sweep: !!P.sweep };
  const params = new Params(panel, () => go(), P),
    W = num(P.size, 3.2),
    plot = new Plot2D(stage, {
      x: [num(P.xmin, -W), num(P.xmax, W)],
      y: P.ymin !== undefined ? [num(P.ymin), num(P.ymax)] : null,
      square: true,
      polar: mode === 'polar',
      label: 'Curve traced by a moving point',
      draw,
    }),
    go = () => plot.redraw(),
    A = h('div'),
    B = h('div');
  if (!compact)
    tabs(
      panel,
      [
        ['param', 'Parametric'],
        ['polar', 'Polar'],
      ],
      mode,
      v => {
        mode = v;
        plot.polar = v === 'polar';
        A.hidden = v !== 'param';
        B.hidden = v === 'param';
        go();
      },
    );
  const ts = slider(panel, {
      label: mode === 'polar' ? 'Angle $\\theta$' : 'Time $t$',
      min: t0,
      max: t1,
      step: 0.01,
      value: t,
      on: v => {
        t = v;
        go();
      },
    }),
    anim = animator(dt => {
      let v = t + (dt * (t1 - t0)) / 9;
      if (v > t1) v = t0;
      ts.set(v);
    });
  playButton(panel, anim, 'Trace the curve');
  toggle(panel, 'Tangent vector', true, v => {
    show.tan = v;
    go();
  });
  if (mode === 'polar' || !compact)
    toggle(panel, 'Swept area', show.sweep, v => {
      show.sweep = v;
      go();
    });
  panel.append(A, B);
  A.hidden = mode !== 'param';
  B.hidden = mode === 'param';
  const xy = () => (mode === 'param' ? [X, Y] : [s => R(s) * Math.cos(s), s => R(s) * Math.sin(s)]);
  let fx, fy, fr, r0, r1;
  const ends = () => {
    ts.range(t0, t1);
    if (t < t0 || t > t1) ts.set(t0);
    go();
  };
  if (!compact) {
    choose(A, 'Curve', PAR, PAR[0][0], v => {
      const [a, b, c, d] = v.split('|');
      fx.set(a);
      fy.set(b);
      r0.value = c;
      r1.value = d;
      t0 = num(c);
      t1 = num(d);
      ends();
    });
    choose(B, 'Curve', POL, POL[0][0], v => fr.set(v));
  }
  const a = compact ? more(A, 'Change the curve') : A,
    b = compact ? more(B, 'Change the curve') : B,
    use = (q, v) => {
      const k = fnOf(q, v);
      return s => k(s, params.scope);
    };
  fx = formula(a, {
    label: '$x(t)$',
    value: P.x ?? 'cos(t)',
    vars: ['t'],
    scope: params.scope,
    params,
    onok: q => {
      X = use(q, 't');
      go();
    },
  });
  fx.run();
  fy = formula(a, {
    label: '$y(t)$',
    value: P.y ?? 'sin(t)',
    vars: ['t'],
    scope: params.scope,
    params,
    onok: q => {
      Y = use(q, 't');
      go();
    },
  });
  fy.run();
  fr = formula(b, {
    label: '$r(\\theta)$',
    value: P.r ?? '1+cos(theta)',
    vars: ['theta'],
    scope: params.scope,
    params,
    onok: q => {
      R = use(q, 'theta');
      go();
    },
  });
  fr.run();
  const range = h(
    '.row.v-range',
    h(
      'label',
      'From ',
      (r0 = h('input', {
        'type': 'text',
        'value': P.t0 ?? '0',
        'aria-label': 'Start of range',
        'oninput': () => {
          t0 = num(r0.value, t0);
          ends();
        },
      })),
    ),
    h(
      'label',
      'to ',
      (r1 = h('input', {
        'type': 'text',
        'value': P.t1 ?? '2pi',
        'aria-label': 'End of range',
        'oninput': () => {
          t1 = num(r1.value, t1);
          ends();
        },
      })),
    ),
  );
  (compact ? (mode === 'param' ? a : b) : panel).append(range);
  function draw(p) {
    const [fX, fY] = xy();
    if (!X || !Y || !R || !(t1 > t0)) return;
    const all = [],
      done = [],
      n = 900;
    for (let i = 0; i <= n; i++) {
      const s = t0 + ((t1 - t0) * i) / n,
        q = [fX(s), fY(s)];
      all.push(q);
      if (s <= t) done.push(q);
    }
    done.push([fX(t), fY(t)]);
    p.path(all, p.c.c1, { width: 2, alpha: 0.35 });
    if (show.sweep) p.path([[0, 0], ...done], null, { fill: p.c.c2, alpha: 0.22 });
    p.path(done, p.c.c1, { width: 3.5 });
    const x = fX(t),
      y = fY(t),
      dx = N.derivative(fX, t),
      dy = N.derivative(fY, t),
      sp = Math.hypot(dx, dy);
    if (mode === 'polar') {
      p.seg(0, 0, x, y, p.c.c3, 2.5);
      p.text('r', x / 2, y / 2, p.c.c3, { dy: -6 });
    }
    if (show.tan && sp > 1e-9) {
      const k = Math.min(1, (W * 0.6) / sp);
      p.arrow(x, y, dx * k, dy * k, p.c.c2, 3.5);
    }
    p.dot(x, y, p.c.ink, { r: 6 });
    const speed = s => Math.hypot(N.derivative(fX, s), N.derivative(fY, s)),
      len = N.integrate(speed, t0, t1, 1e-4);
    readout(read, [
      ['Point', `(${fmt(x, 3)}, ${fmt(y, 3)})`],
      mode === 'polar' && ['$r$', fmt(R(t), 3)],
      ['Slope $dy/dx$', Math.abs(dx) < 1e-7 ? 'vertical or undefined' : dy / dx, 'key'],
      mode === 'param' && ['Speed', sp],
      ['Arc length, full range', len],
      mode === 'polar' && [
        'Area swept, $\\frac12\\int r^2d\\theta$',
        N.integrate(s => R(s) ** 2 / 2, t0, t1, 1e-5),
      ],
    ]);
  }
  return () => {
    anim.stop();
    plot.destroy();
  };
}
