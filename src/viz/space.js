import { Scene3D, equal, span } from './scene3d.js';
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
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len = a => Math.hypot(...a),
  mul = (a, k) => a.map(v => v * k),
  add = (a, b, k = 1) => a.map((v, i) => v + k * b[i]),
  O = [0, 0, 0],
  show = v => `⟨${v.map(x => fmt(Math.abs(x) < 1e-9 ? 0 : x, 2)).join(', ')}⟩`;
const CURVES = [
  ['cos(t)|sin(t)|t/4|-6|6', 'Helix'],
  ['t|t^2/2|t^3/6|-2|2', 'Twisted cubic'],
  ['2cos(t)|sin(t)|0|0|6.28', 'Ellipse'],
  ['(2+cos(3t))cos(2t)*0.8|(2+cos(3t))sin(2t)*0.8|sin(3t)*0.8|0|6.28', 'Trefoil knot'],
  ['t|2-t^2/2|0|-2|2', 'Projectile'],
];
export default function mount(el, P, { compact } = {}) {
  const { stage, panel, read } = frame(el, { compact, tall: true });
  let mode = P.mode ?? 'vectors',
    drop = null;
  const ctl = h('div'),
    hold = h('.v-layer'),
    vec = (s, d) =>
      s
        ? String(s)
            .split(',')
            .map(v => num(v, 0))
        : d;
  stage.append(hold);
  if (!compact)
    tabs(
      panel,
      [
        ['vectors', 'Two vectors'],
        ['plane', 'Lines and planes'],
        ['curve', 'Space curve'],
      ],
      mode,
      v => {
        mode = v;
        start();
      },
    );
  panel.append(ctl);
  const M = { vectors, plane, curve },
    start = () => {
      drop?.();
      hold.replaceChildren();
      ctl.replaceChildren();
      drop = M[mode]();
    };
  start();
  function trio(host, name, v, on, lim = 3) {
    ['x', 'y', 'z'].forEach((c, i) =>
      slider(host, {
        label: `$${name}_${c}$`,
        min: -lim,
        max: lim,
        step: 0.1,
        value: v[i],
        on: x => {
          v[i] = x;
          on();
        },
      }),
    );
  }
  function vectors() {
    const u = vec(P.u, [2, 0.5, 0.5]),
      v = vec(P.v, [0.5, 2, 1]);
    let op = P.op ?? 'cross';
    const sc = equal(new Scene3D(hold, { range: [-3, 3], label: 'Vectors in space', draw })),
      go = () => sc.rebuild();
    choose(
      ctl,
      'Show',
      [
        ['sum', 'Sum and difference'],
        ['dot', 'Dot product and projection'],
        ['cross', 'Cross product'],
      ],
      op,
      x => {
        op = x;
        go();
      },
    );
    trio(ctl, 'u', u, go);
    trio(ctl, 'v', v, go);
    function draw(s) {
      const d = dot(u, v),
        L = len(u),
        K = len(v),
        th = Math.acos(Math.max(-1, Math.min(1, d / (L * K || 1)))),
        W = cross(u, v),
        pr = mul(v, d / (K * K || 1));
      s.arrow(O, u, s.c.c1, 0.02);
      s.label('u', mul(u, 1.08), s.c.c1);
      s.arrow(O, v, s.c.c2, 0.02);
      s.label('v', mul(v, 1.08), s.c.c2);
      if (op === 'sum') {
        s.arrow(u, v, s.c.c2, 0.008);
        s.arrow(v, u, s.c.c1, 0.008);
        s.arrow(O, add(u, v), s.c.c3, 0.02);
        s.arrow(v, add(u, v, -1), s.c.c4, 0.014);
        s.label('u + v', mul(add(u, v), 1.06), s.c.c3);
      }
      if (op === 'dot') {
        s.arrow(O, pr, s.c.c3, 0.03);
        s.line([u, pr], s.c.soft);
        s.label('proj', mul(pr, 0.6), s.c.c3);
      }
      if (op === 'cross') {
        s.param((a, b) => add(mul(u, a), mul(v, b)), [0, 1], [0, 1], {
          n: 1,
          color: s.c.c4,
          opacity: 0.45,
          clip: false,
        });
        s.arrow(O, W, s.c.c3, 0.02);
        s.label('u × v', mul(W, 1.05), s.c.c3);
      }
      readout(read, [
        ['$|\\mathbf u|$', L],
        ['$|\\mathbf v|$', K],
        op === 'sum' && ['$\\mathbf u+\\mathbf v$', show(add(u, v)), 'key'],
        op === 'sum' && ['$\\mathbf u-\\mathbf v$', show(add(u, v, -1))],
        ['$\\mathbf u\\cdot\\mathbf v$', d, op === 'dot' ? 'key' : ''],
        ['Angle', fmt((th * 180) / Math.PI, 1) + '°'],
        op === 'dot' && ['$\\mathrm{proj}_{\\mathbf v}\\mathbf u$', show(pr)],
        op === 'cross' && ['$\\mathbf u\\times\\mathbf v$', show(W), 'key'],
        op === 'cross' && ['Parallelogram area', len(W)],
      ]);
    }
    return () => sc.destroy();
  }
  function plane() {
    const n = vec(P.n, [1, 1, 2]),
      q = vec(P.q, [2, 1, 2]),
      dir = vec(P.dir, [1, -0.5, 0.8]);
    let d = num(P.d, 2);
    const sc = equal(new Scene3D(hold, { range: [-3, 3], label: 'Plane, normal, line and distance', draw })),
      go = () => sc.rebuild();
    trio(ctl, 'n', n, go);
    slider(ctl, {
      label: '$d$ in $\\mathbf n\\cdot\\mathbf r=d$',
      min: -5,
      max: 5,
      step: 0.1,
      value: d,
      on: v => {
        d = v;
        go();
      },
    });
    const b = compact ? more(ctl, 'Move the point and line') : ctl;
    trio(b, 'Q', q, go);
    trio(b, 'v', dir, go);
    function draw(s) {
      const L = len(n);
      if (L < 1e-6) return;
      const u = mul(n, 1 / L),
        p0 = mul(n, d / (L * L)),
        a = Math.abs(u[2]) < 0.9 ? cross(u, [0, 0, 1]) : cross(u, [1, 0, 0]),
        e1 = mul(a, 1 / len(a)),
        e2 = cross(u, e1);
      s.param((x, y) => add(add(p0, mul(e1, x)), mul(e2, y)), [-2.4, 2.4], [-2.4, 2.4], {
        n: 6,
        color: s.c.c1,
        opacity: 0.5,
        wire: true,
        clip: false,
      });
      s.arrow(p0, u, s.c.c2, 0.018);
      s.label('n', add(p0, mul(u, 1.15)), s.c.c2);
      const D = (dot(n, q) - d) / L,
        foot = add(q, u, -D);
      s.dot(q, s.c.ink);
      s.label('Q', add(q, [0, 0, 0.25]), s.c.ink);
      s.tube([q, foot], s.c.c3);
      s.tube([add(q, dir, -2.5), add(q, dir, 2.5)], s.c.c4);
      const den = dot(n, dir),
        t = Math.abs(den) > 1e-6 ? (d - dot(n, q)) / den : null;
      if (t !== null) s.dot(add(q, dir, t), s.c.c4, 0.045);
      readout(read, [
        [
          'Plane',
          `${fmt(n[0], 1)}x + ${fmt(n[1], 1)}y + ${fmt(n[2], 1)}z = ${fmt(d, 1)}`.replaceAll('+ −', '− '),
        ],
        ['Distance from $Q$', Math.abs(D), 'key'],
        [
          'Line through $Q$ meets the plane at',
          t === null
            ? 'never, it is parallel'
            : show(add(q, dir, t))
                .replace('⟨', '(')
                .replace('⟩', ')'),
        ],
      ]);
    }
    return () => sc.destroy();
  }
  function curve() {
    let t = num(P.t, 1),
      t0 = num(P.t0, -6),
      t1 = num(P.t1, 6),
      R = [];
    const S = num(P.size, 2.5),
      sc = equal(new Scene3D(hold, { range: [-S, S], label: 'Space curve with moving frame', draw })),
      params = new Params(ctl, () => go(), P),
      go = () => sc.rebuild(),
      T = { frame: P.frame !== 'no', va: !!P.va, osc: !!P.osc };
    const st = slider(ctl, {
        label: 'Time $t$',
        min: t0,
        max: t1,
        step: 0.01,
        value: t,
        on: v => {
          t = v;
          go();
        },
      }),
      anim = animator(dt => st.set(t + (dt * (t1 - t0)) / 12 > t1 ? t0 : t + (dt * (t1 - t0)) / 12));
    playButton(ctl, anim, 'Travel');
    toggle(ctl, 'T, N, B frame', T.frame, v => {
      T.frame = v;
      go();
    });
    toggle(ctl, 'Velocity and acceleration', T.va, v => {
      T.va = v;
      go();
    });
    toggle(ctl, 'Circle that hugs the curve', T.osc, v => {
      T.osc = v;
      go();
    });
    if (!compact)
      choose(ctl, 'Curve', CURVES, CURVES[0][0], v => {
        const q = v.split('|');
        t0 = +q[3];
        t1 = +q[4];
        st.range(t0, t1);
        f.forEach((o, i) => o.set(q[i]));
        st.set(Math.min(t1, Math.max(t0, 1)));
      });
    const host = compact ? more(ctl, 'Change the curve') : ctl,
      f = ['x', 'y', 'z'].map((c, i) => {
        const o = formula(host, {
          label: `$${c}(t)$`,
          value: P[c] ?? ['cos(t)', 'sin(t)', 't/4'][i],
          vars: ['t'],
          scope: params.scope,
          params,
          onok: q => {
            const g = fnOf(q, 't');
            R[i] = s => g(s, params.scope);
            go();
          },
        });
        o.run();
        return o;
      });
    function draw(s) {
      if (R.length < 3) return;
      const pts = [...Array(260)]
        .map((_, i) => {
          const u = t0 + ((t1 - t0) * i) / 259;
          return R.map(g => g(u));
        })
        .filter(p => Math.max(...p.map(Math.abs)) < S * 1.4);
      s.tube(pts, s.c.c1, 0.014);
      const p = R.map(g => g(t)),
        v = R.map(g => N.derivative(g, t)),
        a = R.map(g => N.nthDerivative(g, t, 2)),
        sp = len(v),
        c = cross(v, a),
        k = len(c) / sp ** 3,
        Tn = mul(v, 1 / sp),
        B = len(c) > 1e-6 ? mul(c, 1 / len(c)) : null,
        Nn = B && cross(B, Tn);
      s.dot(p, s.c.ink, 0.04);
      if (T.frame && sp > 1e-6) {
        s.arrow(p, Tn, s.c.c2, 0.016);
        s.label('T', add(p, Tn, 1.12), s.c.c2, 0.9);
        if (B) {
          s.arrow(p, Nn, s.c.c3, 0.016);
          s.label('N', add(p, Nn, 1.12), s.c.c3, 0.9);
          s.arrow(p, B, s.c.c4, 0.016);
          s.label('B', add(p, B, 1.12), s.c.c4, 0.9);
        }
      }
      if (T.va) {
        s.arrow(p, mul(v, 0.6), s.c.c2, 0.02);
        s.arrow(p, mul(a, 0.6), s.c.c5, 0.02);
        s.label('v', add(p, v, 0.66), s.c.c2, 0.9);
        s.label('a', add(p, a, 0.66), s.c.c5, 0.9);
      }
      if (T.osc && B && k > 0.05) {
        const r = 1 / k,
          ctr = add(p, Nn, r);
        s.tube(
          [...Array(80)].map((_, i) => {
            const q = (i / 79) * 2 * Math.PI;
            return add(add(ctr, Nn, -r * Math.cos(q)), Tn, r * Math.sin(q));
          }),
          s.c.c5,
          0.008,
        );
      }
      readout(read, [
        ['Position', show(p)],
        ['Velocity', show(v)],
        ['Speed $|\\mathbf v|$', sp],
        ['Acceleration', show(a)],
        ['Curvature $\\kappa$', Math.abs(k) < 1e-6 ? 0 : k, 'key'],
        ['Arc length, full range', N.integrate(u => len(R.map(g => N.derivative(g, u))), t0, t1, 1e-4)],
      ]);
    }
    return () => {
      anim.stop();
      sc.destroy();
    };
  }
  return () => drop?.();
}
