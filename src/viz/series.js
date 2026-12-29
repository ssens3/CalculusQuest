import { Plot2D } from './plot2d.js';
import { frame, readout, formula, Params, slider, tabs, num, fmt, more, h, choose } from './kit.js';
import { fnOf, compile, parse } from '../math/parser.js';
import { taylorCoeffs } from '../math/taylor.js';
const TERMS = [
  ['1/2^n', 'Geometric, r = 1/2'],
  ['1/n', 'Harmonic'],
  ['1/n^2', 'p-series, p = 2'],
  ['(-1)^(n+1)/n', 'Alternating harmonic'],
  ['1/(n(n+1))', 'Telescoping'],
  ['n/(n+1)', 'Terms that do not vanish'],
  ['1/n!', 'Factorial'],
  ['(-1)^n', 'Oscillating'],
];
const FUN = [
  'sin(x)',
  'cos(x)',
  'e^x',
  'ln(1+x)',
  '1/(1-x)',
  'arctan(x)',
  'sqrt(1+x)',
  '1/(1+x^2)',
  'e^(-x^2)',
];
export default function mount(el, P, { compact } = {}) {
  const { stage, panel, read } = frame(el, { compact });
  let mode = P.mode ?? 'sum',
    N = num(P.n, mode === 'taylor' ? 3 : 10),
    c = num(P.c, 0),
    term = null,
    other = null,
    ast = null,
    f = null,
    xe = num(P.x, 1);
  const start = num(P.start, 1);
  const params = new Params(panel, () => go(), P),
    plot = new Plot2D(stage, {
      x: mode === 'taylor' ? [num(P.xmin, -6), num(P.xmax, 6)] : [-1, 32],
      y: mode === 'taylor' ? [num(P.ymin, -3), num(P.ymax, 3)] : [num(P.ymin, -0.5), num(P.ymax, 3)],
      label: 'Series',
      draw,
    }),
    go = () => plot.redraw();
  const A = h('div'),
    B = h('div');
  if (!compact)
    tabs(
      panel,
      [
        ['sum', 'Partial sums'],
        ['taylor', 'Taylor polynomials'],
      ],
      mode,
      v => {
        mode = v;
        A.hidden = v !== 'sum';
        B.hidden = v === 'sum';
        plot.setHome(v === 'sum' ? [-1, 32] : [-6, 6], v === 'sum' ? [-0.5, 3] : [-3, 3]);
      },
    );
  panel.append(A, B);
  A.hidden = mode !== 'sum';
  B.hidden = mode === 'sum';
  const nA = slider(A, {
    label: 'Terms added',
    min: 1,
    max: 200,
    step: 1,
    value: mode === 'sum' ? N : 10,
    show: String,
    on: go,
  });
  A.append(
    h(
      '.row',
      h(
        'button.btn.small.alt',
        { type: 'button', onclick: () => nA.set(Math.min(200, nA.value + 1)) },
        'Add one term',
      ),
    ),
  );
  if (!compact)
    choose(
      A,
      'Series',
      [...TERMS, ['', 'My own']],
      TERMS.some(t => t[0] === P.f) ? P.f : '1/2^n',
      v => v && ta.set(v),
    );
  const box = compact ? more(A, 'Change the series') : A,
    ta = formula(box, {
      label: 'Term $a_n$',
      value: mode === 'sum' ? (P.f ?? '1/2^n') : '1/2^n',
      vars: ['n'],
      scope: params.scope,
      params,
      onok: a => {
        const g = fnOf(a, 'n');
        term = n => g(n, params.scope);
        go();
      },
    });
  ta.run();
  formula(box, {
    label: 'Compare with $b_n$, optional',
    value: mode === 'sum' ? (P.g ?? '') : '',
    vars: ['n'],
    allowEmpty: true,
    scope: params.scope,
    params,
    onok: a => {
      const g = a && fnOf(a, 'n');
      other = a ? n => g(n, params.scope) : null;
      go();
    },
  }).run();
  const nB = slider(B, {
      label: 'Degree',
      min: 0,
      max: 20,
      step: 1,
      value: mode === 'taylor' ? N : 3,
      show: String,
      on: go,
    }),
    cB = slider(B, {
      label: 'Center $c$',
      min: -3,
      max: 3,
      step: 0.1,
      value: c,
      on: v => {
        c = v;
        go();
      },
    }),
    xB = slider(B, {
      label: 'Test point $x$',
      min: -6,
      max: 6,
      step: 0.05,
      value: xe,
      on: v => {
        xe = v;
        go();
      },
    });
  if (!compact) choose(B, 'Function', FUN, FUN.includes(P.f) ? P.f : 'sin(x)', v => tf.set(v));
  const tf = formula(compact ? more(B) : B, {
    label: '$f(x)$',
    value: mode === 'taylor' ? (P.f ?? 'sin(x)') : 'sin(x)',
    vars: ['x'],
    scope: params.scope,
    params,
    onok: a => {
      ast = a;
      const g = fnOf(a, 'x');
      f = x => g(x, params.scope);
      go();
    },
  });
  tf.run();
  function draw(p) {
    if (mode === 'taylor') {
      const n = nB.value,
        co = taylorCoeffs(ast, 'x', c, n, params.scope),
        T = x => {
          let s = 0;
          for (let i = n; i >= 0; i--) s = s * (x - c) + co[i];
          return s;
        };
      p.area(T, p.v.x0, p.v.x1, p.c.c4, { g: f, alpha: 0.12, n: 200 });
      p.fn(f, p.c.c1);
      p.fn(T, p.c.c2, { width: 3, dash: [9, 5] });
      p.dot(c, f(c), p.c.ink);
      p.dot(xe, f(xe), p.c.c1);
      p.dot(xe, T(xe), p.c.c2);
      p.seg(xe, f(xe), xe, T(xe), p.c.c4, 3);
      const next = taylorCoeffs(ast, 'x', c, n + 4, params.scope)
        .slice(n + 1)
        .find(v => Math.abs(v) > 1e-14);
      readout(read, [
        [`$f(${fmt(xe, 2)})$`, fmt(f(xe), 8)],
        [`$T_{${n}}(${fmt(xe, 2)})$`, fmt(T(xe), 8), 'key'],
        ['Error', fmt(Math.abs(f(xe) - T(xe)), 8)],
        [
          'Coefficients',
          co
            .slice(0, 6)
            .map(v => fmt(v, 4))
            .join(', ') + (n > 5 ? ', …' : ''),
        ],
      ]);
      return;
    }
    const n = nA.value;
    let s = 0,
      t = 0;
    const S = [],
      O = [];
    for (let k = start; k < start + n; k++) {
      s += term(k);
      S.push([k, s]);
      if (other) {
        t += other(k);
        O.push([k, t]);
      }
    }
    for (let k = start; k < start + n; k++) {
      const y = term(k);
      p.seg(k, 0, k, y, p.c.c3, 4);
      p.dot(k, y, p.c.c3, { r: 3 });
    }
    p.path(S, p.c.c1, { width: 2 });
    S.forEach(q => p.dot(...q, p.c.c1, { r: 3.5 }));
    if (other) {
      p.path(O, p.c.c2, { width: 2 });
      O.forEach(q => p.dot(...q, p.c.c2, { r: 3 }));
    }
    p.text('partial sums', S.at(-1)[0], s, p.c.c1, { dy: -12 });
    if (other) p.text('sums of b', O.at(-1)[0], t, p.c.c2, { dy: 18 });
    let far = 0;
    for (let k = start; k < start + 20000; k++) far += term(k);
    let mid = 0;
    for (let k = start; k < start + 10000; k++) mid += term(k);
    const moving = Math.abs(far - mid);
    readout(read, [
      ['Last term $a_n$', fmt(term(start + n - 1), 6)],
      [`Sum of ${n} terms $S_n$`, fmt(s, 6), 'key'],
      other && ['Sum of $b_n$', fmt(t, 6)],
      ['After 10 000 terms', fmt(mid, 6)],
      ['After 20 000 terms', fmt(far, 6)],
      ['Change between them', Number.isFinite(moving) ? fmt(moving, 6) : 'unbounded'],
    ]);
  }
  return () => plot.destroy();
}
