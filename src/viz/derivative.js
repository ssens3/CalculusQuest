import { Plot2D } from './plot2d.js';
import { frame, readout, formula, Params, slider, toggle, num, fmt, more, tabs, h, asNote } from './kit.js';
import { fnOf, toLib, fromLib, toTex } from '../math/parser.js';
import * as N from '../math/numeric.js';
import { math } from './kit.js';
const lineText = (m, b) => {
  const flat = Math.abs(m) < 1e-9,
    rest = Math.abs(b) < 1e-9 ? '' : `${b < 0 ? '−' : flat ? '' : '+'} ${fmt(Math.abs(b), 3)}`;
  return `y = ${flat ? rest || '0' : `${fmt(m, 3)}x ${rest}`}`;
};
export default function mount(el, P, { compact } = {}) {
  const { stage, panel, read } = frame(el, { compact });
  let x0 = num(P.a, 1),
    dx = num(P.h, 1.5),
    f = null,
    ast = null,
    mode = P.mode ?? 'tangent',
    steps = 1;
  const show = { d1: !!P.d1, d2: !!P.d2, d3: false };
  const params = new Params(panel, () => go(), P),
    symbolic = h('.v-sym');
  const plot = new Plot2D(stage, {
    x: [num(P.xmin, -4), num(P.xmax, 4)],
    y: P.ymin !== undefined ? [num(P.ymin), num(P.ymax)] : null,
    label: 'Function with tangent line',
    draw,
  });
  const go = () => plot.redraw(),
    names = [
      ['tangent', 'Tangent'],
      ['secant', 'Secant'],
      ['linear', 'Linear approximation'],
      ['newton', "Newton's method"],
    ];
  tabs(
    panel,
    compact ? names.filter(n => n[0] === mode || ['tangent', 'secant'].includes(n[0])) : names,
    mode,
    v => {
      mode = v;
      sync();
    },
  );
  const px = slider(panel, {
      label: mode === 'newton' ? 'First guess $x_0$' : 'Point $a$',
      min: num(P.xmin, -4),
      max: num(P.xmax, 4),
      step: 0.01,
      value: x0,
      on: v => {
        x0 = v;
        go();
      },
    }),
    ph = slider(panel, {
      label: 'Gap $h$',
      min: -2,
      max: 2,
      step: 0.01,
      value: dx,
      on: v => {
        dx = Math.abs(v) < 0.005 ? 0.001 : v;
        go();
      },
    }),
    st = slider(panel, {
      label: 'Steps',
      min: 0,
      max: 8,
      step: 1,
      value: steps,
      on: v => {
        steps = v;
        go();
      },
    });
  const box = h('.v-toggles');
  panel.append(box);
  toggle(box, "Show $f'$", show.d1, v => {
    show.d1 = v;
    go();
  });
  toggle(box, "Show $f''$", show.d2, v => {
    show.d2 = v;
    go();
  });
  if (!compact)
    toggle(box, "Show $f'''$", false, v => {
      show.d3 = v;
      go();
    });
  formula(compact ? more(panel) : panel, {
    label: '$f(x)$',
    value: P.f ?? 'x^3/3 - x',
    vars: ['x'],
    scope: params.scope,
    params,
    onok: a => {
      ast = a;
      const g = fnOf(a, 'x');
      f = x => g(x, params.scope);
      go();
      sym();
    },
  }).run();
  panel.append(symbolic);
  async function sym() {
    try {
      const { derivative, simplify } = await import('mathjs'),
        mine = ast,
        d = derivative(toLib(mine), 'x');
      if (mine === ast) symbolic.innerHTML = math(`f'(x)=${toTex(fromLib(simplify(d).toString()))}`);
    } catch {
      symbolic.textContent = '';
    }
  }
  function sync() {
    ph.el.hidden = mode !== 'secant' && mode !== 'linear';
    st.el.hidden = mode !== 'newton';
    go();
  }
  sync();
  plot.handle({
    at: () => [x0, f ? f(x0) : 0],
    move: x => {
      px.set(+Math.max(plot.v.x0, Math.min(plot.v.x1, x)).toFixed(3));
    },
  });
  function draw(p) {
    if (!f) return;
    p.fn(f, p.c.c1);
    const D = x => N.derivative(f, x),
      m = D(x0),
      y0 = f(x0);
    if (show.d1) {
      p.fn(D, p.c.c3, { width: 2.5, dash: [9, 5] });
      p.dot(x0, m, p.c.c3, { label: "f'", r: 4 });
    }
    if (show.d2) p.fn(x => N.nthDerivative(f, x, 2), p.c.c4, { width: 2.5, dash: [4, 4] });
    if (show.d3) p.fn(x => N.nthDerivative(f, x, 3), p.c.c5, { width: 2, dash: [2, 4] });
    const line = (s, c, d) =>
      p.seg(p.v.x0, y0 + s * (p.v.x0 - x0), p.v.x1, y0 + s * (p.v.x1 - x0), c, 2.5, d);
    if (mode === 'newton') {
      const xs = [x0];
      for (let i = 0; i < steps; i++) {
        const x = xs.at(-1),
          y = f(x),
          s = D(x),
          n = x - y / s;
        if (!Number.isFinite(n) || Math.abs(n) > 1e6) break;
        p.seg(x, 0, x, y, p.c.soft, 1.5, [3, 4]);
        p.seg(x, y, n, 0, p.c.c2, 2.5);
        p.dot(x, y, p.c.c1, { r: 4 });
        p.dot(n, 0, p.c.c2, { r: 4, label: `x${'₀₁₂₃₄₅₆₇₈'[i + 1]}` });
        xs.push(n);
      }
      readout(
        read,
        xs.map((x, i) => [`$x_${i}$`, fmt(x, 8), i === xs.length - 1 ? 'key' : '']),
      );
      return;
    }
    if (Number.isFinite(m)) line(m, p.c.c2, mode === 'secant' ? [6, 6] : []);
    if (mode === 'secant') {
      const x1 = x0 + dx,
        y1 = f(x1),
        s = (y1 - y0) / dx;
      line(s, p.c.c3);
      p.seg(x0, y0, x1, y0, p.c.soft, 2, [4, 4]);
      p.seg(x1, y0, x1, y1, p.c.soft, 2, [4, 4]);
      p.text('Δx', (x0 + x1) / 2, y0, p.c.soft, { dy: 18 });
      p.text('Δy', x1, (y0 + y1) / 2, p.c.soft, { dx: 8 });
      p.dot(x1, y1, p.c.c3);
      readout(read, [
        ['Secant slope $\\frac{f(a+h)-f(a)}{h}$', s],
        ["Tangent slope $f'(a)$", m, 'key'],
        ['Difference', Math.abs(s - m)],
      ]);
    } else if (mode === 'linear') {
      const x1 = x0 + dx,
        L = y0 + m * dx,
        y1 = f(x1);
      p.seg(x1, L, x1, y1, p.c.c4, 4);
      p.dot(x1, y1, p.c.c1);
      p.dot(x1, L, p.c.c2);
      readout(read, [
        ['True $f(a+h)$', fmt(y1, 6)],
        ["Estimate $f(a)+f'(a)h$", fmt(L, 6), 'key'],
        ['Error', fmt(Math.abs(y1 - L), 6)],
        ["$dy=f'(a)\\,dx$", m * dx],
        ['$\\Delta y$', y1 - y0],
      ]);
    } else
      readout(read, [
        ['$f(a)$', y0],
        ["Slope $f'(a)$", Number.isFinite(m) ? m : 'does not exist', 'key'],
        ["$f''(a)$", N.nthDerivative(f, x0, 2)],
        ['Tangent line', lineText(m, y0 - m * x0)],
      ]);
  }
  return () => plot.destroy();
}
