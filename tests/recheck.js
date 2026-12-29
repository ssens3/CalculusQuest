/**
 * Second opinion on generated questions that carry no `check` of their own.
 * Every function reads the finished prompt, exactly as a student sees it, and works the answer out again numerically.
 * It returns the expected value(s); tests/generators.test.js compares them with the generator's answer.
 */
import { parse, compile, latexToPlain } from '../src/math/parser.js';
import * as N from '../src/math/numeric.js';

const segs = q =>
  [...q.prompt.matchAll(/\$([^$]+)\$/g)].map(m => m[1].replace(/\\displaystyle|\\,|\\;|\\!/g, ' ').trim());
/** All numbers in the prompt outside and inside formulas, with their signs. */
const nums = s =>
  [...s.replace(/[−]/g, '-').matchAll(/(?<![\w}])-?\d+(?:\.\d+)?|(?<=[({,=\s])-?\d+(?:\.\d+)?/g)].map(
    m => +m[0],
  );
const fn = (tex, ...vars) => {
  const c = compile(parse(latexToPlain(tex)));
  return (...a) => c(Object.fromEntries(vars.map((v, i) => [v, a[i]])));
};
const vec = tex =>
  /\\langle(.*?)\\rangle/
    .exec(tex)[1]
    .replace(/\\,/g, '')
    .split(',')
    .map(s => fn(s.trim())());
const vecs = q => [...q.prompt.matchAll(/\\langle(.*?)\\rangle/g)].map(m => vec(m[0]));
const comps = (tex, ...v) =>
  /\\langle(.*?)\\rangle/
    .exec(tex)[1]
    .replace(/\\[, ]/g, ' ')
    .split(',')
    .map(s => fn(s.trim(), ...v));
const points = s => [...s.matchAll(/\((-?\d+(?:,\s*-?\d+)+)\)/g)].map(m => m[1].split(',').map(Number));
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const len = a => Math.sqrt(dot(a, a));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const rhs = s => s.split('=').slice(1).join('=');
const d = (f, x) => N.derivative(f, x);
const roots = f => N.roots(f, -40.0137, 40.0291, 4000).map(r => Math.round(r * 1e7) / 1e7);
const cases = tex => {
  // [[formula, condition], ...] from a \begin{cases} block
  const body = /\\begin\{cases\}(.*?)\\end\{cases\}/.exec(tex)[1];
  return body.split('\\\\').map(l => l.split('&').map(s => s.trim()));
};
const holds = tex => {
  const parts = tex.split(/(\\le(?![a-z])|\\ge(?![a-z])|<|>)/).map(s => s.trim());
  const cmp = {
    '\\le': (a, b) => a <= b,
    '\\ge': (a, b) => a >= b,
    '<': (a, b) => a < b,
    '>': (a, b) => a > b,
  };
  return x => {
    for (let i = 1; i < parts.length; i += 2)
      if (!cmp[parts[i]](fn(parts[i - 1], 'x')(x), fn(parts[i + 1], 'x')(x))) return false;
    return true;
  };
};
/** Compares an interval answer with an inequality at many points, including the end points. */
const interval = truth => ({
  interval: ans => {
    const parts = ans.split('U').map(p => /([[(])\s*([^,]+),\s*([^\])]+)([\])])/.exec(p).slice(1));
    const v = s => (s === 'inf' ? Infinity : s === '-inf' ? -Infinity : Number(s));
    const inside = x =>
      parts.some(([l, a, b, r]) => (l === '[' ? x >= v(a) : x > v(a)) && (r === ']' ? x <= v(b) : x < v(b)));
    for (let x = -20; x <= 20; x += 0.25) if (inside(x) !== truth(x)) return `differs at x = ${x}`;
    return null;
  },
});
const far = f => {
  const a = f(1e5),
    b = f(1e7);
  return Math.abs(b) > 1e4 && Math.abs(b) > 5 * Math.abs(a) ? (b > 0 ? Infinity : -Infinity) : f(1e9);
};
const eq = s => {
  const [l, r] = s.replace(/\.$/, '').split('=');
  return x => fn(l, 'x')(x) - fn(r, 'x')(x);
};
const F = (q, i = 0, v = 'x') => fn(rhs(segs(q)[i]), v);
const val = s => fn(rhs(s))();

export const RECHECK = {
  'numbers[1]': q => interval(holds(segs(q)[1])),
  'numbers[2]': q => interval(holds(segs(q)[0].replace(/\|([^|]*)\|/, '\\left|$1\\right|'))),
  'algebra[0]': q => {
    const f = fn(segs(q)[0], 'x');
    return [(f(1) - f(-1)) / 2];
  },
  'algebra[1]': q => {
    const f = fn(segs(q)[0].split('=')[0], 'x');
    return roots(f).map(r => -r);
  },
  'equations[0]': q => roots(eq(segs(q)[0])),
  'equations[1]': q => roots(eq(segs(q)[0])),
  'equations[2]': q => interval(holds(segs(q)[0])),
  'coordinate-geometry[0]': q => {
    const [a, b] = points(q.prompt);
    return [(b[1] - a[1]) / (b[0] - a[0])];
  },
  'coordinate-geometry[1]': q => {
    const [a, b] = points(q.prompt);
    return [Math.hypot(b[0] - a[0], b[1] - a[1])];
  },
  'coordinate-geometry[2]': q => {
    const g = fn(segs(q)[0].split('=')[0], 'x', 'y'),
      h = -(g(1, 0) - g(-1, 0)) / 4,
      k = -(g(0, 1) - g(0, -1)) / 4;
    return [Math.sqrt(-g(h, k))];
  },
  'functions[1]': q => {
    const f = F(q);
    return interval(x => !Number.isNaN(f(x)));
  },
  'composition[0]': q => {
    const s = segs(q),
      k = +/g\((-?\d+)\)/.exec(s[2])[1];
    return [fn(rhs(s[0]), 'x')(fn(rhs(s[1]), 'x')(k))];
  },
  'piecewise-transform[0]': q => {
    const x = +/f\((-?\d+)\)/.exec(segs(q)[1])[1],
      [f] = cases(segs(q)[0]).find(([, c]) => holds(c)(x));
    return [fn(f, 'x')(x)];
  },
  'piecewise-transform[2]': q => {
    const [x0, y0] = points(q.prompt)[0],
      t = rhs(segs(q)[2]),
      inside = fn(/f\((.*?)\)/.exec(t)[1], 'x'),
      x = roots(z => inside(z) - x0)[0];
    return [x, fn(t.replace(/f\(.*?\)/, `(${y0})`))()];
  },
  'poly-rational[0]': q => {
    const s = segs(q);
    return [fn(s[0], 'x')(roots(fn(s[1], 'x'))[0])];
  },
  'poly-rational[1]': q => [far(F(q))],
  'poly-rational[2]': q => {
    const m = /\\dfrac\{(.*)\}\{(.*)\}$/.exec(rhs(segs(q)[0])),
      top = fn(m[1], 'x');
    return roots(fn(m[2], 'x')).filter(r => Math.abs(top(r)) > 1e-4);
  },
  'exponentials[0]': q => roots(eq(segs(q)[0])).slice(0, 1),
  'exponentials[2]': q => {
    const p = [...q.prompt.matchAll(/f\((\d+)\)=(\d+)/g)].map(m => [+m[1], +m[2]]),
      b = (p[1][1] / p[0][1]) ** (1 / (p[1][0] - p[0][0]));
    return x => (p[0][1] / b ** p[0][0]) * b ** x;
  },
  'logarithms[1]': q => {
    const s = segs(q),
      A = val(s[0]),
      B = val(s[1]),
      p = +/A\^\{(\d)\}/.exec(s[2])[1];
    return [p * A - B];
  },
  'exp-log-equations[1]': q => {
    const m = /\\log_\{(\d+)\}\((.*)\)=(\d+)/.exec(segs(q)[0]);
    return N.roots(x => fn(m[2], 'x')(x) - m[1] ** m[3], -20.01, 160.02);
  },
  'exp-log-equations[2]': q => {
    const n = nums(segs(q)[0].replace(/\\ln/g, ' '));
    return N.roots(x => Math.log(x) + Math.log(x + n[0]) - Math.log(n[1]), 1e-3, 40);
  },
  'trig-graphs[0]': q => [(2 * Math.PI) / +/\((\d+)x\)/.exec(segs(q)[0])[1]],
  'trig-graphs[1]': q => {
    const f = F(q),
      v = Array.from({ length: 2000 }, (_, i) => f((i * Math.PI) / 1000));
    return [/largest/.test(q.prompt) ? Math.max(...v) : Math.min(...v)];
  },
  'trig-identities[0]': q => {
    const s = val(segs(q)[0]);
    return [(/quadrant II/.test(q.prompt) ? -1 : 1) * Math.sqrt(1 - s * s)];
  },
  'sequences-sums[0]': q => {
    const n = nums(segs(q)[0].replace(/\\ /g, ' ')),
      k = +/its (\d+)/.exec(q.prompt)[1];
    let v = n[0];
    for (let i = 1; i < k; i++) v += n[2] - n[1];
    return [v];
  },
  'vectors-parametric[0]': q => [len(vecs(q)[0])],
  'vectors-parametric[1]': q => {
    const [u, v] = vecs(q),
      k = +/\\rangle([+-]\d)/.exec(q.prompt)[1];
    return u.map((x, i) => x + k * v[i]);
  },
  'limit-idea[1]': q => {
    const c = cases(segs(q)[0]),
      a = +/to\s*(-?\d+)/.exec(q.prompt)[1],
      L = fn(c[0][0], 'x')(a),
      R = fn(c[2][0], 'x')(a);
    return Math.abs(L - R) < 1e-9 ? [L] : 'DNE';
  },
  'limit-idea[2]': q => {
    const m = /\\lim_\{x\\to(-?\d+)\}\((.*)\)=/.exec(q.prompt);
    return [0.1 / Math.abs(d(fn(m[2], 'x'), +m[1]))];
  },
  'limits-infinity[0]': q => [far(fn(/\\infty\}(.*)/.exec(segs(q)[0])[1], 'x'))],
  'squeeze-trig[1]': q => {
    const m = /near (-?\d+)/.exec(q.prompt),
      lo = segs(q)[1].split('\\le')[0];
    return [fn(lo.replace(/^-\(/, '0-('), 'x')(+m[1])];
  },
  'continuity[0]': q => {
    const c = cases(segs(q)[1]),
      a = +/le\s*(-?\d+)/.exec(c[0][1])[1];
    return [fn(c[0][0], 'x')(a) - fn(c[1][0], 'x', 'k')(a, 0)];
  },
  'continuity[1]': q => {
    const f = F(q),
      a = +/ne\s*(-?\d+)/.exec(segs(q)[1])[1];
    return [N.limit(f, a)];
  },
  'discontinuities[1]': q => {
    const c = cases(segs(q)[0]),
      a = +/<\s*(-?\d+)/.exec(c[0][1])[1];
    return [fn(c[1][0], 'x')(a) - fn(c[0][0], 'x')(a)];
  },
  'rates-of-change[0]': q => {
    const f = F(q),
      [a, b] = nums(segs(q)[1].replace(/[[\]]/g, ' '));
    return [(f(b) - f(a)) / (b - a)];
  },
  'derivative-definition[1]': q => {
    const f = fn(/\\to0\}(.*)/.exec(segs(q)[0])[1], 'h');
    return [N.limit(f, 0)];
  },
  'differentiability[0]': q => {
    const c = cases(segs(q).find(s => s.includes('cases'))),
      a = +/le\s*(-?\d+)/.exec(c[0][1])[1],
      f = fn(c[0][0], 'x'),
      m = d(f, a);
    return [m, f(a) - m * a];
  },
  'basic-rules[2]': q => {
    const f = F(q, 1);
    return roots(x => d(f, x));
  },
  'product-quotient[0]': q => {
    const [f, df, g, dg] = segs(q)[0]
        .split('\\ ')
        .map(s => +rhs(s.replace(/,/g, ''))),
      P = h => (f + df * h) * (g + dg * h),
      Q = h => (f + df * h) / (g + dg * h);
    return [d(q.prompt.includes('\\frac fg') ? Q : P, 0)];
  },
  'chain-rule[1]': q => {
    const m = o => [...q.prompt.matchAll(o)].map(x => x.slice(1).map(Number)),
      [[, g]] = m(/\$g\((-?\d+)\)=(-?\d+)/g),
      [[, dg]] = m(/g'\((-?\d+)\)=(-?\d+)/g),
      df = m(/f'\((-?\d+)\)=(-?\d+)/g).find(x => x[0] === g);
    return [df[1] * dg];
  },
  'higher-derivs[1]': q => {
    const n = +/\^\{\((\d)\)\}/.exec(q.prompt)[1],
      e = /e\^\{(-?\d)x\}/.exec(q.prompt),
      s = /\\sin\((\d)x\)/.exec(q.prompt);
    return e
      ? [Array.from({ length: n }).reduce(v => v * +e[1], 1)]
      : [Math.sin((n * Math.PI) / 2) * (+s[1]) ** n];
  },
  'implicit[0]': q => slope(q),
  'implicit[1]': q => slope(q),
  'log-inverse-param[1]': q => {
    const s = segs(q)[0].split('\\ '),
      t = +/t=(-?\d+)/.exec(segs(q)[1])[1];
    return [d(fn(rhs(s[1]), 't'), t) / d(fn(rhs(s[0].replace(/,\s*$/, '')), 't'), t)];
  },
  'log-inverse-param[2]': q => {
    const f = F(q),
      y = +/\((\d+)\)\$?\.?$/.exec(q.prompt.trim().replace(/\$/g, ''))[1];
    return [d(z => N.bisect(x => f(x) - z, -20, 20), y)];
  },
  'related-rates[0]': q => {
    const [L, v, x] = nums(q.prompt.replace(/\$[^$]*\$/g, ''));
    return [d(t => Math.sqrt(L * L - (x + v * t) ** 2), 0)];
  },
  'related-rates[1]': q => {
    const [v, R] = nums(q.prompt);
    return /balloon/.test(q.prompt)
      ? [d(t => Math.cbrt((3 * ((4 / 3) * Math.PI * R ** 3 + v * t)) / (4 * Math.PI)), 0)]
      : [d(t => Math.PI * (R + v * t) ** 2, 0)];
  },
  'linear-approx[0]': q => {
    const a = +segs(q)[0],
      x = +/sqrt\{([\d.]+)\}/.exec(q.prompt)[1];
    return [Math.sqrt(a) + d(Math.sqrt, a) * (x - a)];
  },
  'concavity[0]': q => {
    const f = F(q, 1);
    return roots(x => f(x + 1) - 2 * f(x) + f(x - 1));
  },
  'concavity[1]': q => {
    const f = F(q),
      c = x => (-f(x + 0.2) + 16 * f(x + 0.1) - 30 * f(x) + 16 * f(x - 0.1) - f(x - 0.2)) / 0.12;
    return N.roots(c, -9.013, 9.017, 800).map(r => Math.round(r * 1e4) / 1e4);
  },
  'mvt[0]': q => {
    const f = F(q, 1),
      [a, b] = nums(segs(q)[2].replace(/[[\]]/g, ' '));
    return N.roots(x => d(f, x) - (f(b) - f(a)) / (b - a), a, b);
  },
  'mvt[1]': q => {
    const [[a, y]] = [...q.prompt.matchAll(/f\((-?\d+)\)=(-?\d+)/g)].map(m => [+m[1], +m[2]]),
      m = +/\\le(\d+)/.exec(q.prompt)[1],
      b = +/value of \$f\((\d+)\)/.exec(q.prompt)[1];
    return [y + m * (b - a)];
  },
  'motion[0]': q => {
    const s = F(q, 0, 't');
    return /at rest/.test(q.prompt)
      ? roots(t => d(s, t))
      : [N.nthDerivative(s, +/t=(\d+)/.exec(segs(q)[1])[1], 2)];
  },
  'diff-eq[1]': q => {
    const [H, t] = nums(q.prompt);
    return [Math.exp((-Math.LN2 * t) / H)];
  },
  'partial-fractions[0]': q => {
    const l = segs(q)[0].split('=')[0],
      f = fn(l, 'x'),
      [, p, r] = /\{\((x[+-]\d)\)\((x[+-]\d)\)\}/.exec(l),
      P = roots(fn(p, 'x'))[0],
      R = roots(fn(r, 'x'))[0];
    return [N.limit(x => f(x) * (x - P), P), N.limit(x => f(x) * (x - R), R)];
  },
  'numerical-integration[0]': q => {
    const rows = q.prompt
        .split('\n')
        .filter(l => l.startsWith('| $'))
        .map(l => l.split('|').slice(2, -1).map(Number)),
      h = rows[0][1] - rows[0][0],
      y = rows[1];
    return [
      /Simpson/.test(q.prompt)
        ? (h / 3) * (y[0] + 4 * y[1] + 2 * y[2] + 4 * y[3] + y[4])
        : (h * (y[0] + y[4])) / 2 + h * (y[1] + y[2] + y[3]),
    ];
  },
  'numerical-integration[1]': q => {
    const [L] = nums(q.prompt),
      K = +/\\le(\d+)/.exec(q.prompt)[1],
      n = +/n=(\d+)/.exec(q.prompt)[1];
    return [(K * L ** 3) / (12 * n * n)];
  },
  'arc-length[2]': q => {
    const m = d(F(q), 1),
      b = +/x=(\d+)\$\.$/.exec(q.prompt)[1];
    return [b * Math.sqrt(1 + m * m)];
  },
  'work-fluid[1]': q => {
    const [L, w, m = 0] = nums(q.prompt);
    return [N.integrate(x => w * x + m, 0, L)];
  },
  'center-of-mass[0]': q => {
    const m = nums(q.prompt.split('kg')[0]),
      x = segs(q)[0].replace(/x=|\\/g, '').split(',').map(Number);
    return [dot(m, x) / m.reduce((a, b) => a + b)];
  },
  'sequences[0]': q => [far(fn(/\\infty\}(.*)/.exec(segs(q)[0])[1], 'n'))],
  'sequences[1]': q => {
    const m = /1([+-])\\frac\{(\d)\}\{n\}\\right\)\^\{(\d?)n\}/.exec(q.prompt),
      a = +(m[1] + m[2]),
      k = +(m[3] || 1),
      g = n => Math.exp(k * n * Math.log1p(a / n));
    return { near: g(1e7), tol: 1e-4 };
  },
  'sequences[2]': q => {
    const one = /\\frac\{(\d)\^n\}/.exec(q.prompt);
    if (one) return [1];
    const m = /\((-?)\\frac\{(\d)\}\{(\d)\}/.exec(q.prompt),
      r = ((m[1] ? -1 : 1) * m[2]) / m[3];
    return Math.abs(r) < 1 ? [0] : r > 1 ? [Infinity] : 'DNE';
  },
  'monotone-bounded[0]': q => {
    const f = fn(/\\sqrt\{.*\}/.exec(q.prompt)[0].replace('a_n', 'x'), 'x');
    let a = 1;
    for (let i = 0; i < 400; i++) a = f(a);
    return { near: a, tol: 1e-6 };
  },
  'series-partial-sums[0]': q => {
    const f = fn(/\\infty(.*)/.exec(segs(q)[0])[1], 'n');
    let s = 0;
    for (let n = 1; n <= 4e4; n++) s += f(n);
    return { near: s, tol: 1e-3 };
  },
  'series-partial-sums[1]': q => {
    const S = fn(rhs(segs(q)[0]), 'n');
    return /a_2/.test(q.prompt) ? [S(2) - S(1)] : { near: S(1e9), tol: 1e-6 };
  },
  'geometric-harmonic[1]': q => [+/=(0\.\d+)/.exec(q.prompt)[1]].map(v => ({ near: v, tol: 1.1e-6 }))[0],
  'alternating-absolute[1]': q => {
    const p = +(/n\^\{(\d)\}/.exec(q.prompt)?.[1] ?? 1),
      N0 = +/\\frac1\{(\d+)\}\$\?/.exec(q.prompt)[1];
    let k = 0;
    while (1 / (k + 1) ** p > 1 / N0 + 1e-12) k++;
    return [k];
  },
  'ratio-root[0]': q => {
    const f = fn(/\\sum(?:_\{.*?\}\^\\infty)?(.*)/.exec(segs(q).find(s => s.includes('sum')))[1], 'n');
    return /n!/.test(q.prompt)
      ? { near: f(101) / f(100), tol: 0.011 }
      : { near: f(301) / f(300) + (f(301) / f(300) - f(151) / f(150)), tol: 2e-4 };
  },
  'power-series[0]': q => {
    const c = series(q);
    return { near: c.R, tol: 0.02 * c.R };
  },
  'power-series[1]': q => {
    const c = series(q);
    return {
      interval: ans => {
        const [, a, b] = /[[(](-?\d+),(-?\d+)[\])]/.exec(ans);
        return Math.abs(c.c - c.R - a) < 0.1 * c.R + 0.02 && Math.abs(c.c + c.R - b) < 0.1 * c.R + 0.02
          ? null
          : `radius ${c.R} about ${c.c}`;
      },
    };
  },
  'power-series-calculus[0]': q => {
    const n = +/x\^\{(\d+)\}/.exec(q.prompt)[1],
      m = /dfrac1\{(.*)\}/.exec(q.prompt)[1],
      k = /([+-]\d?)x(?:\^\{2\})?/.exec(m),
      p = /\^\{2\}/.test(m) ? 2 : 1,
      a = +(k[1].length === 1 ? k[1] + 1 : k[1]);
    const c = [1];
    for (let i = 1; i <= n; i++) c[i] = i >= p ? -a * c[i - p] : 0;
    return [c[n]];
  },
  'power-series-calculus[1]': q => {
    if (/arctan/.test(q.prompt)) {
      const n = +/x\^\{(\d+)\}/.exec(q.prompt)[1];
      let v = 0;
      for (let j = 0, s = 1; 2 * j + 1 <= n; j++, s = -s) if (2 * j + 1 === n) v = s / n;
      return [v];
    }
    return null;
  },
  'taylor-series[0]': q => {
    const b = +/\\cos (\d)x/.exec(q.prompt)[1],
      g = x => (Math.cos(b * x) - 1) / (x * x);
    return { near: g(1e-3), tol: 1e-3 };
  },
  'taylor-series[1]': q => {
    const c = [...q.prompt.matchAll(/f('*)\((-?\d+)\)=(-?\d+)/g)].map(m => [m[1].length, +m[2], +m[3]]);
    return x => c.reduce((s, [k, a, v]) => s + (v * (x - a) ** k) / [1, 1, 2, 6][k], 0);
  },
  'parametric-curves[0]': q => {
    const s = segs(q),
      t = +/t=(\d+)/.exec(s[1])[1],
      [x, y] = s[2].split('\\ ');
    return [d(fn(rhs(y), 't'), t) / d(fn(rhs(x.replace(/,\s*$/, '')), 't'), t)];
  },
  'parametric-length-area[1]': q => {
    const [x, y] = segs(q)[0]
        .split('\\ ')
        .map(s => fn(rhs(s.replace(/,\s*$/, '')), 't')),
      T = +/t=(\d+)\$\?/.exec(q.prompt)[1];
    return { near: N.integrate(t => Math.hypot(d(x, t), d(y, t)), 0, T, 1e-7), tol: 1e-3 };
  },
  'polar-coordinates[0]': q => {
    const [[x, y]] = points(q.prompt);
    return [Math.hypot(x, y), (Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI)];
  },
  'polar-coordinates[1]': q => {
    const r = F(q, 0, 'theta'),
      p = Array.from({ length: 360 }, (_, i) => (i * Math.PI) / 360).map(t => [
        r(t) * Math.cos(t),
        r(t) * Math.sin(t),
      ]);
    return [0, 1].map(
      k => Math.round(((Math.max(...p.map(v => v[k])) + Math.min(...p.map(v => v[k]))) / 2) * 1e3) / 1e3,
    );
  },
  'polar-coordinates[2]': q => {
    const r = F(q, 0, 'theta'),
      tips = new Set();
    let top = 0;
    for (let i = 0; i < 7200; i++) top = Math.max(top, Math.abs(r((i * Math.PI) / 3600)));
    for (let i = 0; i < 7200; i++) {
      const t = (i * Math.PI) / 3600,
        v = r(t);
      if (Math.abs(Math.abs(v) - top) < 1e-3 * top)
        tips.add((((Math.round((((v < 0 ? t + Math.PI : t) / Math.PI) * 180) / 2) * 2) % 360) + 360) % 360);
    }
    const s = [...tips].sort((a, b) => a - b);
    return [
      s.filter((v, i) => (v - s[(i + s.length - 1) % s.length] + 360) % 360 > 6 || s.length === 1).length,
    ];
  },
  'space-3d[0]': q => {
    const [a, b] = points(q.prompt);
    return [len(a.map((x, i) => x - b[i]))];
  },
  'space-3d[1]': q => {
    const g = fn(segs(q)[0].split('=')[0], 'x', 'y', 'z'),
      E = [
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ],
      c = E.map(e => -(g(...e) - g(...e.map(x => -x))) / 4);
    return /centre/.test(q.prompt) ? c : [Math.sqrt(-g(...c))];
  },
  'cyl-spherical[0]': q => {
    const [[x, y, z]] = points(q.prompt);
    return [Math.hypot(x, y), (Math.atan2(y, x) + 2 * Math.PI) % (2 * Math.PI), z];
  },
  'vectors[0]': q => {
    const [u, v] = vecs(q),
      m = /\$(\d?)\\mathbf u([+-]\d?)\\mathbf v/.exec(q.prompt),
      k = s => (s === '' ? 1 : s === '+' ? 1 : s === '-' ? -1 : +s);
    return u.map((x, i) => k(m[1]) * x + k(m[2]) * v[i]);
  },
  'vectors[1]': q => {
    const [v] = vecs(q),
      k = +/length (\d)/.exec(q.prompt)[1];
    return v.map(x => (k * x) / len(v));
  },
  'dot-product[1]': q => {
    const [a, b] = [...q.prompt.matchAll(/\\langle(.*?)\\rangle/g)].map(m => comps(m[0], 'k'));
    return roots(k =>
      dot(
        a.map(f => f(k)),
        b.map(f => f(k)),
      ),
    );
  },
  'lines-planes[0]': q => {
    const [p] = points(q.prompt),
      n = vecs(q)[0];
    return [dot(p, n)];
  },
  'lines-planes[1]': q => {
    const [p] = points(q.prompt),
      [l, r] = segs(q)[1].split('='),
      g = fn(l, 'x', 'y', 'z'),
      n = [g(1, 0, 0), g(0, 1, 0), g(0, 0, 1)];
    return [Math.abs(g(...p) - r) / len(n)];
  },
  'lines-planes[2]': q => {
    const [p, v] = vecs(q),
      [l, r] = segs(q)[1].split('='),
      g = fn(l, 'x', 'y', 'z'),
      at = t => p.map((x, i) => x + t * v[i]),
      t = roots(s => g(...at(s)) - r)[0];
    return at(t);
  },
  'vector-functions[1]': q => {
    const c = comps(segs(q)[0], 't'),
      t = +/\((\d)\)/.exec(segs(q)[1])[1],
      s = +/s=(\d)/.exec(q.prompt)[1];
    return c.map(f => f(t) + s * d(f, t));
  },
  'motion-space[0]': q => [len(comps(segs(q)[0], 't').map(f => d(f, 0.7)))],
  'motion-space[1]': q => {
    const [vx, , vz] = vecs(q)[0],
      T = vz / 5;
    return /How high/.test(q.prompt) ? [vz * (T / 2) - 5 * (T / 2) ** 2] : [vx * T];
  },
  'motion-space[2]': q => {
    const a = comps(segs(q)[0], 't'),
      v0 = vec(segs(q)[1]),
      T = +/r\((\d)\)/.exec(segs(q)[3])[1];
    return a.map((f, i) => N.integrate(t => v0[i] + N.integrate(f, 0, t), 0, T));
  },
  'curvature-tnb[0]': q => {
    const c = comps(q.prompt, 't'),
      v = c.map(f => d(f, 0.4)),
      a = c.map(f => N.nthDerivative(f, 0.4, 2));
    return {
      near: /length/.test(q.prompt) ? 2 * Math.PI * len(v) : len(cross(v, a)) / len(v) ** 3,
      tol: 1e-4,
    };
  },
  'curvature-tnb[1]': q => {
    if (/circle/.test(q.prompt)) return [1 / nums(q.prompt)[0]];
    const f = F(q);
    return { near: Math.abs(N.nthDerivative(f, 0, 2)), tol: 1e-4 };
  },
  'multivar-functions[0]': q => {
    const f = fn(rhs(segs(q)[0]), 'x', 'y'),
      [p] = points(segs(q)[1]);
    return [f(...p)];
  },
  'multivar-functions[1]': q => {
    const k = +rhs(segs(q)[0]),
      f = fn(rhs(segs(q)[1]), 'x', 'y');
    return N.roots(x => f(x, 0) - k, 0.01, 40);
  },
  'multivar-limits[0]': q => {
    const f = fn(segs(q)[0], 'x', 'y'),
      y = fn(rhs(segs(q)[2]), 'x');
    return [f(1e-3, y(1e-3))];
  },
  'multivar-limits[1]': q => {
    const f = fn(/\(0,0\)\}(.*)/.exec(segs(q)[0])[1], 'x', 'y');
    return { near: f(3e-4, 7e-4), tol: 1e-2 };
  },
  'tangent-planes[0]': q => {
    const f = fn(rhs(segs(q)[0]), 'x', 'y'),
      [[a, b]] = points(segs(q)[1]);
    return (x, y) => f(a, b) + d(t => f(t, b), a) * (x - a) + d(t => f(a, t), b) * (y - b);
  },
  'tangent-planes[1]': q => {
    const [[a, b]] = points(q.prompt),
      m = /sqrt\{([\d.]+)\^2\+([\d.]+)\^2\}/.exec(q.prompt),
      r = Math.hypot(a, b);
    return [r + (a / r) * (m[1] - a) + (b / r) * (m[2] - b)];
  },
  'multivar-chain[0]': q => {
    const v = segs(q)[0]
      .split('\\ ')
      .map(s => +rhs(s.replace(/,\s*$/, '')));
    return [v[0] * v[2] + v[1] * v[3]];
  },
  'multivar-chain[2]': q => {
    const l = segs(q)[0].split('=')[0],
      g = fn(l, 'x', 'y', 'z'),
      m = /x=(-?\d+),\\ y=(-?\d+)/.exec(q.prompt.replace(/\s/g, ' ')),
      x = +m[1],
      y = +m[2],
      k = g(x, y, 0);
    return [d(t => N.bisect(z => g(t, y, z) - k, -300, 300), x)];
  },
  'gradient[0]': q => {
    const [[x, y]] = points(segs(q)[0]),
      f = fn(rhs(segs(q)[1]), 'x', 'y');
    return [d(t => f(t, y), x), d(t => f(x, t), y)];
  },
  'gradient[1]': q => {
    const [g, u] = vecs(q);
    return [dot(g, u) / len(u)];
  },
  'gradient[2]': q => [len(vecs(q)[0])],
  'multivar-extrema[1]': q => {
    const f = fn(rhs(segs(q)[0]), 'x', 'y');
    let p = [0, 0];
    for (let i = 0; i < 60; i++)
      ((p = [N.bisect(x => d(t => f(t, p[1]), x), -60, 60), p[1]]),
        (p = [p[0], N.bisect(y => d(t => f(p[0], t), y), -60, 60)]));
    return p.map(v => Math.round(v * 1e5) / 1e5);
  },
  'vector-fields[0]': q => {
    const c = comps(segs(q)[0], 'x', 'y'),
      [p] = points(segs(q)[1]);
    return c.map(f => f(...p));
  },
  'conservative[0]': q => {
    const f = fn(rhs(segs(q)[1]), 'x', 'y'),
      p = points(q.prompt).slice(-2);
    return [f(...p[1]) - f(...p[0])];
  },
  'conservative[1]': q => {
    const c = comps(segs(q)[1], 'x', 'y', 'k');
    return [d(y => c[0](1, y, 0), 2) / d(x => c[1](x, 2, 1), 1)];
  },
  'greens[0]': q => {
    const m = /\\oint_C(.*)dx(.*)dy/.exec(segs(q)[0]),
      P = fn(m[1], 'x', 'y'),
      Q = fn(m[2], 'x', 'y'),
      curl = d(x => Q(x, 1), 1) - d(y => P(1, y), 1),
      A = /rectangle/.test(q.prompt)
        ? nums(q.prompt.split('rectangle')[1]).reduce((a, b) => a * b)
        : Math.PI * +/=(\d+)/.exec(segs(q)[1])[1];
    return [curl * A];
  },
  'param-surfaces[0]': q => {
    const g = fn(segs(q)[0].split('=')[0], 'x', 'y', 'z'),
      n = [g(1, 0, 0), g(0, 1, 0), g(0, 0, 1)],
      A = +/area (\d+)/.exec(q.prompt)[1];
    return [A * Math.sqrt(1 + (n[0] / n[2]) ** 2 + (n[1] / n[2]) ** 2)];
  },
  'flux-integrals[0]': q => [vecs(q)[0][2] * Math.PI * +/\\le(\d+)/.exec(q.prompt)[1]],
  'curl-div[0]': q => {
    const c = comps(segs(q)[0], 'x', 'y', 'z'),
      [p] = points(segs(q)[1]);
    return [c.reduce((s, f, i) => s + d(t => f(...p.map((v, j) => (j === i ? t : v))), p[i]), 0)];
  },
  'curl-div[1]': q => {
    const c = comps(segs(q)[0], 'x', 'y', 'z'),
      p = [0.3, 0.7, 1.1],
      D = (i, j) => d(t => c[i](...p.map((v, k) => (k === j ? t : v))), p[j]);
    return [D(2, 1) - D(1, 2), D(0, 2) - D(2, 0), D(1, 0) - D(0, 1)];
  },
  'stokes[0]': q => {
    const c = vecs(q)[0],
      R2 = +/x\^2\+y\^2=(\d+)/.exec(q.prompt)[1];
    return [(/anticlockwise/.test(q.prompt) ? 1 : -1) * c[2] * Math.PI * R2];
  },
  'divergence-theorem[0]': q => {
    const c = comps(segs(q)[0], 'x', 'y', 'z'),
      p = [0.3, 0.7, 1.1],
      div = c.reduce((s, f, i) => s + d(t => f(...p.map((v, j) => (j === i ? t : v))), p[i]), 0),
      n = nums(q.prompt.split('surface of')[1]);
    return [div * (/ball/.test(q.prompt) ? (4 / 3) * Math.PI * n[0] ** 3 : n[0] * n[1] * n[2])];
  },
};
function slope(q) {
  const s = segs(q),
    [[x, y]] = points(s[1]),
    g = fn(s[2].split('=')[0], 'x', 'y');
  return [-d(t => g(t, y), x) / d(t => g(x, t), y)];
}
/** Radius and centre of a power series, measured from the growth of its terms. */
function series(q) {
  const t = /\\infty\s*(.*)/.exec(segs(q).find(s => s.includes('sum')))[1],
    f = fn(t, 'x', 'n'),
    m = /\(x([+-]\d+)\)/.exec(t),
    c = m ? -+m[1] : 0;
  const ratio = n => Math.abs(f(c + 0.5, n + 1) / f(c + 0.5, n)) / 0.5,
    L = 2 * ratio(200) - ratio(100);
  return { c, R: 1 / L };
}
