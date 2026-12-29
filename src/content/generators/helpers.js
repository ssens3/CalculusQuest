/**
 * Building blocks for generated questions.
 * Every generator is (rng, difficulty) => question. Numbers are chosen so that the answers come out neatly,
 * and `check` holds an independent calculation that tests/generators.test.js evaluates over many seeds.
 */
import { tex } from '../../math/parser.js';

export const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const nz = (r, a, b) => {
  let x = 0;
  while (!x) x = int(r, a, b);
  return x;
};
export const of = (r, list) => list[Math.floor(r() * list.length)];
/** Two or more different values from the generator function f. */
export const distinct = (n, f) => {
  const out = [];
  while (out.length < n) {
    const x = f();
    if (!out.includes(x)) out.push(x);
  }
  return out;
};
export const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
/** Reduced fraction as plain text: frac(6, -8) = "-3/4". */
export const frac = (n, d = 1) => {
  if (d < 0) [n, d] = [-n, -d];
  const g = gcd(n, d) || 1;
  return d / g === 1 ? String(n / g) : `${n / g}/${d / g}`;
};
/** Fraction as a coefficient in front of something: coef(3,4) = "(3/4)", coef(1) = "", coef(-1) = "-". */
export const coef = (n, d = 1) => {
  const f = frac(n, d);
  return f === '1'
    ? ''
    : f === '-1'
      ? '-'
      : f.includes('/')
        ? f[0] === '-'
          ? `-(${f.slice(1)})`
          : `(${f})`
        : f;
};
/** Polynomial from coefficients, highest power first: poly([2, 0, -1]) = "2x^2-1". */
export const poly = (cs, v = 'x') => {
  const n = cs.length - 1;
  const out = cs
    .map((c, i) => [c, n - i])
    .filter(([c]) => c)
    .map(([c, p], i) => {
      const body = p === 0 ? '' : p === 1 ? v : `${v}^${p}`;
      const size = Math.abs(c) === 1 && p ? '' : Math.abs(c);
      return `${c < 0 ? '-' : i ? '+' : ''}${size}${body}`;
    });
  return out.join('') || '0';
};
export const at = (cs, x) => cs.reduce((a, c) => a * x + c, 0);
export const dpoly = cs => cs.slice(0, -1).map((c, i) => c * (cs.length - 1 - i));
/** "+ 3" or "- 3", for building sums. */
export const plus = c => (c < 0 ? `-${-c}` : `+${c}`);
export const T = s => tex(String(s));
export const M = s => `$${T(s)}$`;
/** Coefficient ready for LaTeX: cf(1) = "", cf(-1) = "-", cf(3) = "3". */
export const cf = c => (c === 1 ? '' : c === -1 ? '-' : String(c));
/** 1st, 2nd, 3rd, 11th … */
export const ord = n =>
  n + (n % 100 > 10 && n % 100 < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'));
export const vecTex = v => `\\langle ${v.map(T).join(',\\,')}\\rangle`;
export const vecStr = v => `<${v.join(',')}>`;

/** Signed coefficient inside a sum: pcf(1) = "+", pcf(-3) = "-3". */
export const pcf = c => (c < 0 ? '-' : '+') + (Math.abs(c) === 1 ? '' : Math.abs(c));

const list = x => (x === undefined ? undefined : Array.isArray(x) ? x : [x]);
const typed =
  type =>
  (prompt, answer, explain, { hint, check, opts, d, viz } = {}) => ({
    type,
    prompt,
    answers: [list(answer).map(String)],
    explain,
    hints: list(hint) ?? [],
    verify: list(check),
    opts: opts ?? {},
    ...(d && { d }),
    ...(viz && { viz }),
  });
export const num = typed('num');
export const expr = typed('expr');
/** Multiple choice. Wrong options that happen to equal the right one (or each other) are dropped. */
export const mc = (prompt, [right, why], wrongs, explain, { hint, d } = {}) => {
  const seen = new Set([String(right)]);
  const rest = wrongs.filter(([t]) => !seen.has(String(t)) && seen.add(String(t)));
  return {
    type: 'mc',
    prompt,
    choices: [
      { t: String(right), ok: true, why },
      ...rest.slice(0, 3).map(([t, w]) => ({ t: String(t), ok: false, why: w })),
    ],
    explain,
    hints: list(hint) ?? [],
    opts: {},
    ...(d && { d }),
  };
};
export const tf = (prompt, truth, explain, { d } = {}) => ({
  type: 'tf',
  prompt,
  answers: [[String(truth)]],
  explain,
  hints: [],
  opts: {},
  ...(d && { d }),
});
/** Limits a generator to some difficulties: G([1, 2], (r, d) => ...). */
export const G = (d, f) => Object.assign(f, { d });
export const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [6, 8, 10],
  [9, 12, 15],
];
export const QUADS = [
  [1, 2, 2, 3],
  [2, 3, 6, 7],
  [1, 4, 8, 9],
  [4, 4, 7, 9],
  [2, 6, 9, 11],
  [2, 4, 4, 6],
];
