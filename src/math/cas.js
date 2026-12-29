/**
 * Symbolic work for the calculators. Libraries propose, numerics check: a symbolic result is only
 * returned as verified when it agrees with independent numerical differentiation or substitution.
 */
import { parse, toLib, fromLib, toTex, fnOf, compile, symbols } from './parser.js';
import * as N from './numeric.js';
const PTS = [0.37, 0.83, 1.31, 1.9, 2.7, -0.41, -1.13, 3.3, 0.12, 5.2];
const agree = (f, g) => {
  let ok = 0;
  for (const x of PTS) {
    const a = f(x),
      b = g(x);
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue;
    if (Math.abs(a - b) > 1e-4 * Math.max(1, Math.abs(a))) return false;
    ok++;
  }
  return ok >= 3;
};
export async function differentiate(src, n = 1, v = 'x') {
  const { derivative, simplify } = await import('mathjs');
  let ast = parse(src),
    steps = [];
  const f = fnOf(ast, v);
  if ([...symbols(ast)].some(s => s !== v)) return { error: `Use only the variable ${v}.` };
  for (let i = 0; i < n; i++) {
    const d = simplify(derivative(toLib(ast), v));
    const next = fromLib(d.toString()),
      a = fnOf(ast, v);
    if (!agree(fnOf(next, v), x => N.derivative(a, x)))
      return { error: 'I could not verify a symbolic derivative for this one.' };
    ast = next;
    steps.push(toTex(ast));
  }
  return { tex: steps.at(-1), steps, f, d: fnOf(ast, v), ast };
}
let nd;
const nerd = async () => (nd ??= (m => m.default?.default ?? m.default ?? m)(await import('nerdamer')));
export async function antiderivative(src) {
  const ast = parse(src),
    f = fnOf(ast, 'x');
  if ([...symbols(ast)].some(s => s !== 'x')) return { error: 'Use only the variable x.' };
  try {
    const n = await nerd(),
      out = n(`integrate(${toLib(ast, 'nerdamer')},x)`).toString();
    if (/integrate|erf|Si\(|Ci\(|Ei\(|\bi\b/.test(out)) return { f };
    const F = fromLib(out),
      g = fnOf(F, 'x');
    return agree(f, x => N.derivative(g, x)) ? { f, tex: toTex(F), F: g } : { f };
  } catch {
    return { f };
  }
}
export async function solve(src, lo = -20, hi = 20) {
  const [l, r = '0'] = src.split('='),
    a = parse(l),
    b = parse(r),
    eq = { t: 'op', o: '-', a, b };
  if ([...symbols(eq)].some(s => s !== 'x')) return { error: 'Write an equation in x.' };
  const f = fnOf(eq, 'x');
  let exact = [];
  try {
    const n = await nerd(),
      s = n
        .solve(toLib(eq, 'nerdamer'), 'x')
        .toString()
        .replace(/^[[{]|[\]}]$/g, '');
    let d = 0,
      cur = '';
    for (const c of s + ',') {
      if (c === '(') d++;
      if (c === ')') d--;
      if (c === ',' && !d) {
        if (cur && !/\bi\b/.test(cur)) {
          try {
            const q = fromLib(cur),
              v = compile(q)({});
            if (Math.abs(f(v)) < 1e-7) exact.push({ v, tex: toTex(q) });
          } catch {
            /* unreadable root */
          }
        }
        cur = '';
      } else cur += c;
    }
  } catch {
    /* fall back to numbers */
  }
  const num = N.roots(f, lo, hi, 4000).filter(x => !exact.some(e => Math.abs(e.v - x) < 1e-6));
  exact = exact
    .filter((e, i) => exact.findIndex(q => Math.abs(q.v - e.v) < 1e-9) === i)
    .sort((p, q) => p.v - q.v);
  return { exact, num, lo, hi };
}
/** Evidence-based convergence report. It names the test that would prove it, and says when the numbers cannot decide. */
export function convergence(src, start = 1) {
  const ast = parse(src);
  if ([...symbols(ast)].some(s => s !== 'n')) return { error: 'Write the term using n.' };
  const a = fnOf(ast, 'n'),
    at = n => a(n),
    out = [];
  let N1 = 400;
  while (N1 > 20 && (!Number.isFinite(at(2 * N1)) || at(2 * N1) === 0)) N1 = Math.floor(N1 / 1.5);
  const big = [1e3, 1e4, 1e5, 1e6].map(at).filter(Number.isFinite),
    t1 = Math.abs(at(N1)),
    t2 = Math.abs(at(2 * N1)),
    ratio = Math.abs(at(N1 + 1) / at(N1)),
    r2 = Math.abs(at(Math.floor(N1 / 2) + 1) / at(Math.floor(N1 / 2))),
    signs = [...Array(12)].map((_, i) => Math.sign(at(N1 + i))),
    alt = signs.every((s, i) => !i || s === -signs[i - 1]),
    pos = signs.every(s => s === signs[0]),
    S = k => {
      let s = 0;
      for (let n = start; n < start + k; n++) {
        const v = at(n);
        if (!Number.isFinite(v)) return NaN;
        s += v;
      }
      return s;
    };
  const lim = big.length > 2 ? big.at(-1) : t2;
  const rows = { S100: S(100), S1000: S(1000), S10000: S(10000) };
  if (Math.abs(lim) > 1e-2 && Math.abs(big.at(-1) ?? t2) >= 0.5 * Math.abs(big.at(-2) ?? t1))
    return {
      verdict: 'Diverges',
      test: 'Divergence test',
      lesson: 'geometric-harmonic',
      why: `The terms do not approach 0. Far out they are near ${N.fmt(lim)}.`,
      rows,
    };
  const L = ratio + (ratio - r2);
  if (L < 0.985)
    return {
      verdict: 'Converges absolutely',
      test: 'Ratio test',
      lesson: 'ratio-root',
      why: `Successive terms shrink by a factor near ${N.fmt(ratio, 3)}, which is below 1.`,
      rows,
    };
  if (L > 1.015 && ratio > 1.004)
    return {
      verdict: 'Diverges',
      test: 'Ratio test',
      lesson: 'ratio-root',
      why: `Successive terms grow by a factor near ${N.fmt(ratio, 3)}, which is above 1.`,
      rows,
    };
  const p = -Math.log(Math.abs(at(1e6)) / Math.abs(at(1e5))) / Math.log(10);
  if (p > 1.12)
    return {
      verdict: 'Converges absolutely',
      test: 'Limit comparison test',
      lesson: 'integral-comparison',
      why: `The terms behave like 1/n^${N.fmt(p, 2)}, and a p-series converges when p > 1.`,
      rows,
    };
  if (alt) {
    return {
      verdict: p < 0.97 || Math.abs(p - 1) < 0.01 ? 'Converges conditionally' : 'Converges',
      test: 'Alternating series test',
      lesson: 'alternating-absolute',
      why: `The signs alternate and the sizes decrease to 0, so it converges. The sizes alone behave like 1/n^${N.fmt(p, 2)}, whose sum ${p < 1.01 ? 'diverges' : 'is a borderline case'}.`,
      rows,
    };
  }
  if (pos && (p < 0.9 || Math.abs(p - 1) < 1e-3))
    return {
      verdict: 'Diverges',
      test: 'Limit comparison test',
      lesson: 'integral-comparison',
      why: `The terms behave like 1/n^${N.fmt(p, 2)}, and a p-series diverges when p ≤ 1.`,
      rows,
    };
  return {
    verdict: 'The numbers cannot decide',
    test: 'Integral test',
    lesson: 'integral-comparison',
    why: 'This sits close to the border, as 1/(n ln n) does. Try the integral test or a comparison by hand.',
    rows,
  };
}
