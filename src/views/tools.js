import { h, btn, link, put, fill } from '../ui/dom.js';
import { math, inline } from '../ui/markdown.js';
import { MathInput } from '../ui/mathinput.js';
import { evaluate, parse, toTex, fnOf, normalize } from '../math/parser.js';
import * as N from '../math/numeric.js';
import { mountViz } from '../viz/index.js';
const T = {
  sci: 'Scientific',
  deriv: 'Derivative',
  integral: 'Integral',
  limit: 'Limit',
  series: 'Series',
  solve: 'Equation solver',
  vector: 'Vectors',
  matrix: 'Matrices',
  unit: 'Units',
  graph: 'Graph',
};
const LESSON = {
  deriv: ['basic-rules', 'how the rules work'],
  integral: ['antiderivatives', 'how integration works'],
  limit: ['limit-idea', 'what a limit is'],
  series: ['series-partial-sums', 'what convergence means'],
  solve: ['equations', 'solving equations by hand'],
  vector: ['dot-product', 'what these products mean'],
  matrix: ['jacobians', 'where matrices meet calculus'],
};
const UNITS = {
  Length: { m: 1, km: 1e3, cm: 0.01, mm: 0.001, inch: 0.0254, foot: 0.3048, yard: 0.9144, mile: 1609.344 },
  Mass: { kg: 1, g: 0.001, mg: 1e-6, pound: 0.45359237, ounce: 0.028349523125 },
  Time: { second: 1, minute: 60, hour: 3600, day: 86400 },
  Speed: { 'm/s': 1, 'km/h': 1 / 3.6, 'mph': 0.44704, 'knot': 0.514444 },
  Area: { 'm²': 1, 'cm²': 1e-4, 'hectare': 1e4, 'acre': 4046.8564224, 'ft²': 0.09290304 },
  Volume: { 'm³': 1, 'litre': 0.001, 'mL': 1e-6, 'gallon (US)': 0.003785411784, 'ft³': 0.028316846592 },
  Force: { 'N': 1, 'kN': 1e3, 'pound-force': 4.4482216152605 },
  Energy: { 'J': 1, 'kJ': 1e3, 'calorie': 4.184, 'kWh': 3.6e6, 'ft·lb': 1.3558179483 },
  Pressure: { Pa: 1, kPa: 1e3, atm: 101325, psi: 6894.757293 },
  Angle: { radian: 1, degree: Math.PI / 180, turn: 2 * Math.PI },
  Temperature: null,
};
export default function tools(el, which = 'sci') {
  if (!T[which]) which = 'sci';
  const body = h('.sheet.stack.tool-body');
  let stop = null;
  put(
    el,
    h('h1', 'Calculators'),
    h(
      'p.lead',
      'These compute answers. They do not teach the method, so each one links to the lesson that does.',
    ),
    h(
      '.chips',
      Object.entries(T).map(([k, t]) =>
        h('a', { 'href': `#tools--${k}`, 'aria-pressed': String(k === which) }, t),
      ),
    ),
    body,
  );
  if (LESSON[which])
    put(
      body,
      h(
        'p.soft',
        'To learn ',
        h('a', { href: `#lesson--${LESSON[which][0]}` }, LESSON[which][1]),
        ', open the lesson.',
      ),
    );
  const out = h('.t-out', { 'aria-live': 'polite' }),
    show = html => {
      out.innerHTML = html;
    },
    bad = e => show(`<p class="err">${inline(e.message ?? String(e))}</p>`),
    D = t => `<div>${math(t, true)}</div>`,
    P = t => `<p>${inline(t)}</p>`,
    field = (label, value, run, ph) => {
      const m = MathInput({ label, value, placeholder: ph ?? '', onenter: run });
      return {
        el: h('label.field', h('span', label), m.el),
        get v() {
          return m.value;
        },
      };
    },
    txt = (label, value, cls = '') => {
      const i = h('input', { 'type': 'text', value, 'aria-label': label });
      return {
        el: h('label.field', { class: cls }, h('span', label), i),
        get v() {
          return i.value;
        },
        i,
      };
    },
    go = (l, f) =>
      btn(l, async () => {
        try {
          out.innerHTML = '<p class="soft">Working…</p>';
          await f();
        } catch (e) {
          bad(e);
        }
      });
  const R = {
    sci() {
      let deg = false;
      const hist = h('ol.hist'),
        f = field('Expression', 'sqrt(2) sin(pi/3)', () => run()),
        run = () => {
          try {
            const a = parse(f.v),
              conv = n =>
                n.t === 'fn' && deg && /^(sin|cos|tan|sec|csc|cot)$/.test(n.n)
                  ? {
                      ...n,
                      args: [{ t: 'op', o: '*', a: conv(n.args[0]), b: { t: 'num', v: Math.PI / 180 } }],
                    }
                  : n.t === 'fn' && deg && /^a(sin|cos|tan)$/.test(n.n)
                    ? {
                        t: 'op',
                        o: '*',
                        a: { ...n, args: n.args.map(conv) },
                        b: { t: 'num', v: 180 / Math.PI },
                      }
                    : {
                        ...n,
                        ...(n.a && { a: conv(n.a) }),
                        ...(n.b && { b: conv(n.b) }),
                        ...(n.args && { args: n.args.map(conv) }),
                      },
              v = evaluate(conv(a));
            if (Number.isNaN(v)) throw new Error('That has no real value.');
            const nice = N.niceTex(v);
            show(
              D(`${toTex(a)} ${nice.startsWith('\\approx') ? '' : '='} ${nice}`) +
                `<p class="big">${Number.isFinite(v) ? +v.toPrecision(12) : v}</p>`,
            );
            hist.prepend(h('li', `${f.v} = ${+v.toPrecision(8)}`));
          } catch (e) {
            bad(e);
          }
        };
      put(
        body,
        f.el,
        h(
          '.row',
          btn('Calculate', run),
          h(
            'label.v-toggle',
            h('input', {
              type: 'checkbox',
              onchange: e => {
                deg = e.target.checked;
              },
            }),
            'Angles in degrees',
          ),
        ),
        out,
        h('details', h('summary', 'History'), hist),
      );
      run();
    },
    deriv() {
      const f = field('f(x)', 'x^2 sin(x)'),
        n = txt('Order', '1', 'short'),
        x = txt('Evaluate at x = (optional)', '', 'short'),
        run = async () => {
          const { differentiate } = await import('../math/cas.js'),
            k = Math.min(6, Math.max(1, parseInt(n.v) || 1)),
            r = await differentiate(f.v, k);
          if (r.error) throw new Error(r.error);
          show(
            r.steps
              .map((t, i) => D(`f^{${i < 3 ? '\\prime'.repeat(i + 1) : `(${i + 1})`}}(x)=${t}`))
              .join('') +
              (x.v.trim()
                ? D(
                    `f^{${k < 4 ? '\\prime'.repeat(k) : `(${k})`}}\\left(${toTex(parse(x.v))}\\right) = ${N.niceTex(r.d(evaluate(x.v)))}`,
                  )
                : '') +
              P('Checked against a numerical derivative at several points.'),
          );
        };
      put(body, f.el, h('.row', n.el, x.el), go('Differentiate', run), out);
    },
    integral() {
      const f = field('f(x)', 'x e^x'),
        a = txt('From (optional)', '0', 'short'),
        b = txt('To (optional)', '1', 'short'),
        run = async () => {
          const { antiderivative } = await import('../math/cas.js'),
            r = await antiderivative(f.v);
          if (r.error) throw new Error(r.error);
          let s = r.tex
            ? D(`\\int ${toTex(parse(f.v))}\\,dx = ${r.tex} + C`) + P('Checked by differentiating it back.')
            : P(
                'No antiderivative was found that passes the check, so only numerical values are given. Many functions have no elementary antiderivative.',
              );
          if (a.v.trim() && b.v.trim()) {
            const A = evaluate(a.v),
              B = evaluate(b.v),
              v = N.integrate(r.f, A, B);
            s += Number.isNaN(v)
              ? P('The definite integral does not settle to a number. It may diverge.')
              : D(
                  `\\int_{${toTex(parse(a.v))}}^{${toTex(parse(b.v))}} ${toTex(parse(f.v))}\\,dx ${N.niceTex(v).startsWith('\\approx') ? '' : '='} ${N.niceTex(v)}`,
                ) + P(`Numerical value ${+v.toPrecision(10)}`);
          }
          show(s);
        };
      put(body, f.el, h('.row', a.el, b.el), go('Integrate', run), out);
    },
    limit() {
      const f = field('f(x)', '(1-cos(x))/x^2'),
        a = txt('x approaches (use inf for infinity)', '0', 'short'),
        run = () => {
          const g = fnOf(f.v, 'x'),
            A = evaluate(a.v),
            fin = Number.isFinite(A),
            l = fin ? N.limitSide(g, A, -1) : null,
            r = fin ? N.limitSide(g, A, 1) : null,
            L = N.limit(g, A),
            t = v => (Number.isNaN(v) ? '\\text{does not settle}' : N.niceTex(+v.toPrecision(7)));
          const head = `\\lim_{x\\to ${toTex(parse(a.v))}} ${toTex(parse(f.v))}`;
          show(
            D(
              Number.isNaN(L)
                ? `${head}\\ \\text{does not exist}`
                : `${head} ${t(L).startsWith('\\approx') ? '' : '='} ${t(L)}`,
            ) +
              (fin ? P(`From the left: $${t(l)}$. From the right: $${t(r)}$.`) : '') +
              P('Found by evaluating closer and closer to the target. That is strong evidence, not a proof.'),
          );
        };
      put(body, f.el, a.el, go('Find the limit', run), out);
    },
    series() {
      const f = field('Term, using n', '(-1)^n/sqrt(n)'),
        a = txt('Start at n =', '1', 'short'),
        run = async () => {
          const { convergence } = await import('../math/cas.js'),
            r = convergence(f.v, Math.round(evaluate(a.v)));
          if (r.error) throw new Error(r.error);
          show(
            `<p class="big">${r.verdict}</p>` +
              P(`**${r.test}.** ${r.why}`) +
              P(
                `Partial sums: 100 terms ${N.fmt(r.rows.S100, 5)}, 1000 terms ${N.fmt(r.rows.S1000, 5)}, 10 000 terms ${N.fmt(r.rows.S10000, 5)}.`,
              ) +
              P(
                `The verdict reads the trend in the numbers and names the test that would prove it. [[l:${r.lesson}|Learn that test]].`,
              ),
          );
        };
      put(body, f.el, a.el, go('Check convergence', run), out);
    },
    solve() {
      const f = field('Equation in x', 'x^3 - 6x^2 + 11x - 6 = 0'),
        lo = txt('Search from', '-20', 'short'),
        hi = txt('to', '20', 'short'),
        run = async () => {
          const { solve } = await import('../math/cas.js'),
            r = await solve(normalize(f.v), evaluate(lo.v), evaluate(hi.v));
          if (r.error) throw new Error(r.error);
          show(
            (r.exact.length
              ? r.exact
                  .map(e =>
                    D(`x = ${e.tex}${/^-?[\d]+$/.test(e.tex) ? '' : `\\approx ${+e.v.toPrecision(8)}`}`),
                  )
                  .join('')
              : '') +
              (r.num.length
                ? r.num
                    .slice(0, 30)
                    .map(v => D(`x ${N.niceTex(v).startsWith('\\approx') ? '' : '='} ${N.niceTex(v)}`))
                    .join('')
                : '') +
              (!r.exact.length && !r.num.length
                ? P(`No real solution between ${r.lo} and ${r.hi}.`)
                : P(`Every value was substituted back in. Numerical solutions cover ${r.lo} to ${r.hi}.`)),
          );
        };
      put(body, f.el, h('.row', lo.el, hi.el), go('Solve', run), out);
    },
    vector() {
      const u = txt('u', '1, 2, 3'),
        v = txt('v', '4, -1, 2'),
        run = () => {
          const p = s =>
              s
                .replace(/[<>()⟨⟩]/g, '')
                .split(',')
                .map(x => evaluate(x)),
            a = p(u.v),
            b = p(v.v);
          if (a.length !== b.length || a.length < 2 || a.length > 3)
            throw new Error('Give both vectors two or three components, separated by commas.');
          const d = a.reduce((s, x, i) => s + x * b[i], 0),
            L = q => Math.hypot(...q),
            V = q => `\\langle ${q.map(x => N.niceTex(x).replace('\\approx ', '')).join(', ')}\\rangle`,
            A = [...a, 0].slice(0, 3),
            B = [...b, 0].slice(0, 3),
            c = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]],
            E = (l, t) => D(`${l} = ${t}`.replace('= \\approx', '\\approx'));
          show(
            E('\\mathbf u+\\mathbf v', V(a.map((x, i) => x + b[i]))) +
              E('\\mathbf u-\\mathbf v', V(a.map((x, i) => x - b[i]))) +
              E('|\\mathbf u|', N.niceTex(L(a))) +
              E('|\\mathbf v|', N.niceTex(L(b))) +
              E('\\mathbf u\\cdot\\mathbf v', N.niceTex(d)) +
              E(
                '\\theta',
                `\\approx ${((Math.acos(Math.max(-1, Math.min(1, d / L(a) / L(b)))) * 180) / Math.PI).toFixed(3)}^\\circ`,
              ) +
              E('\\mathbf u\\times\\mathbf v', V(c)) +
              E('\\mathrm{proj}_{\\mathbf v}\\mathbf u', V(b.map(x => (x * d) / L(b) ** 2))),
          );
        };
      put(body, u.el, v.el, go('Calculate', run), out);
    },
    matrix() {
      const A = h('textarea', { 'rows': 4, 'aria-label': 'Matrix A' }, '2, 1\n1, 3'),
        B = h('textarea', { 'rows': 4, 'aria-label': 'Matrix B' }, '1, 0\n4, -1'),
        run = async () => {
          const { det, inv, multiply, add, transpose, eigs, matrix } = await import('mathjs'),
            p = t =>
              t.value
                .trim()
                .split('\n')
                .map(r =>
                  r
                    .split(/[,\s]+/)
                    .filter(Boolean)
                    .map(x => evaluate(x)),
                ),
            a = p(A),
            b = p(B),
            M = m =>
              `\\begin{bmatrix}${m.map(r => r.map(x => N.niceTex(Math.abs(x) < 1e-12 ? 0 : x).replace('\\approx ', '')).join('&')).join('\\\\')}\\end{bmatrix}`,
            sq = a.length === a[0].length,
            s = [D(`A=${M(a)}\\quad B=${M(b)}`)];
          if (a.some(r => r.length !== a[0].length) || b.some(r => r.length !== b[0].length))
            throw new Error('Every row of a matrix needs the same number of entries.');
          if (a[0].length === b.length) s.push(D(`AB=${M(multiply(a, b))}`));
          else s.push(P('AB is not defined: columns of A must equal rows of B.'));
          if (a.length === b.length && a[0].length === b[0].length) s.push(D(`A+B=${M(add(a, b))}`));
          s.push(D(`A^T=${M(transpose(a))}`));
          if (sq) {
            const d = det(a);
            s.push(D(`\\det A=${N.niceTex(+d.toPrecision(12))}`.replace('=\\approx', '\\approx')));
            s.push(
              Math.abs(d) > 1e-12
                ? D(`A^{-1}=${M(inv(a))}`)
                : P('A has no inverse because its determinant is 0.'),
            );
            try {
              const e = eigs(a).values;
              s.push(
                D(
                  `\\lambda = ${e.map(v => (typeof v === 'number' ? N.niceTex(+v.toPrecision(10)).replace('\\approx ', '') : `${+v.re.toFixed(4)}${v.im < 0 ? '-' : '+'}${Math.abs(v.im).toFixed(4)}i`)).join(',\\ ')}`,
                ),
              );
            } catch {
              /* no eigenvalues found */
            }
          }
          show(s.join(''));
        };
      put(
        body,
        h(
          '.row.nowrap',
          h('label.field', h('span', 'Matrix A, one row per line'), A),
          h('label.field', h('span', 'Matrix B'), B),
        ),
        go('Calculate', run),
        out,
      );
    },
    unit() {
      const kind = h(
          'select',
          { 'aria-label': 'Quantity' },
          Object.keys(UNITS).map(k => h('option', k)),
        ),
        v = h('input', { 'type': 'text', 'value': '1', 'aria-label': 'Amount' }),
        a = h('select', { 'aria-label': 'From unit' }),
        b = h('select', { 'aria-label': 'To unit' }),
        TT = {
          '°C': [x => x, x => x],
          '°F': [x => ((x - 32) * 5) / 9, x => (x * 9) / 5 + 32],
          'K': [x => x - 273.15, x => x + 273.15],
        },
        loadUnits = () => {
          const L = Object.keys(UNITS[kind.value] ?? TT);
          fill(a, ...L.map(u => h('option', u)));
          fill(b, ...L.map(u => h('option', u)));
          b.selectedIndex = 1;
          run();
        },
        run = () => {
          try {
            const x = evaluate(v.value),
              U = UNITS[kind.value],
              y = U ? (x * U[a.value]) / U[b.value] : TT[b.value][1](TT[a.value][0](x));
            show(`<p class="big">${+y.toPrecision(10)} ${b.value}</p>`);
          } catch (e) {
            bad(e);
          }
        };
      kind.onchange = loadUnits;
      a.onchange = b.onchange = v.oninput = run;
      put(body, kind, h('.row.nowrap', v, a, h('span', 'to'), b), out);
      loadUnits();
    },
    graph() {
      const v = h('.viz-slot');
      put(body, v);
      stop = mountViz(v, { tool: 'plot', params: { f: 'x^2 - 2', g: 'sin(3x)' } }, {});
    },
  };
  R[which]();
  return () => stop?.();
}
