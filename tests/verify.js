/** Independent checking of answer keys. `% ...` lines in content are evaluated here with mathjs plus numerical calculus. */
import { create, all } from 'mathjs';
import { parse, compile, normalize } from '../src/math/parser.js';
import { splitTop, classify } from '../src/math/evaluator.js';
import * as N from '../src/math/numeric.js';
const math = create(all);
const FREE = [
  'x',
  'y',
  'z',
  't',
  'u',
  'v',
  'r',
  'a',
  'b',
  'c',
  's',
  'k',
  'h',
  'w',
  'theta',
  'phi',
  'rho',
  'C',
  'm',
  'p',
  'q',
];
const SCOPES = [0.37, 0.81, 1.23, 1.71].map((base, i) =>
  Object.fromEntries(FREE.map((v, j) => [v, +(base + ((j * 7 + i * 3) % 11) * 0.043).toFixed(4)])),
);
const f1 = (node, v, scope) => {
  const c = node.compile();
  return x => {
    try {
      const r = c.evaluate(new Map([...Object.entries(scope), [v, x]]));
      return typeof r === 'number'
        ? r
        : r?.im !== undefined && Math.abs(r.im) > 1e-12
          ? NaN
          : Number(r?.re ?? r);
    } catch {
      return NaN;
    }
  };
};
const val = (node, scope) => Number(node.compile().evaluate(new Map(Object.entries(scope))));
const sc = s => {
  // mathjs hands raw functions a Map-like scope whose keys() may be a bare iterator
  if (!s?.keys || !s.get) return { ...s };
  const out = {},
    it = s.keys();
  for (let n = it.next(); !n.done; n = it.next()) out[n.value] = s.get(n.value);
  return out;
};
const raw = f => {
  const g = (args, m, scope) => f(args, sc(scope));
  g.rawArgs = true;
  return g;
};
const lim = side =>
  raw(([f, v, a], s) => {
    const g = f1(f, v.name, s),
      A = val(a, s);
    return side ? N.limitSide(g, A, side) : N.limit(g, A);
  });
const nested = depth =>
  raw((args, s) => {
    // int2(f, y, lo, hi, x, a, b): innermost variable first, like the notation
    const f = args[0],
      levels = [];
    for (let i = 0; i < depth; i++) levels.push(args.slice(1 + 3 * i, 4 + 3 * i));
    const go = (k, scope) => {
      const [v, lo, hi] = levels[k],
        A = val(lo, scope),
        B = val(hi, scope);
      if (k === 0) return N.integrate(f1(f, v.name, scope), A, B, 1e-8);
      return N.integrate(q => go(k - 1, { ...scope, [v.name]: q }), A, B, depth === 3 ? 1e-5 : 1e-7);
    };
    return go(depth - 1, s);
  });
math.import(
  {
    ln: x => math.log(x),
    arctan: math.atan,
    arcsin: math.asin,
    arccos: math.acos,
    inf: Infinity,
    int: nested(1),
    int2: nested(2),
    int3: nested(3),
    lim: lim(0),
    limr: lim(1),
    liml: lim(-1),
    deriv: raw(([f, v, at], s) => N.derivative(f1(f, v.name, s), at ? val(at, s) : s[v.name])),
    nderiv: raw(([f, v, n, at], s) =>
      N.nthDerivative(f1(f, v.name, s), at ? val(at, s) : s[v.name], val(n, s)),
    ),
    mixed: raw(([f, a, b], s) =>
      N.derivative(x => N.derivative(f1(f, b.name, { ...s, [a.name]: x }), s[b.name]), s[a.name]),
    ),
    series: raw(([f, v, a, b], s) => {
      const B = val(b, s),
        g = f1(f, v.name, s),
        A = val(a, s);
      if (B !== Infinity) return N.sumSeries(g, A, B);
      const S = [1, 2, 4, 8].map(k => {
        let t = 0;
        for (let n = A; n < A + 500 * k; n++) {
          const q = g(n);
          if (Number.isFinite(q)) t += q;
        }
        return t;
      });
      const R = S.slice(1).map((x, i) => 2 * x - S[i]);
      return Math.abs(S[3] - S[2]) < 1e-12 ? S[3] : (4 * R[2] - R[1]) / 3;
    }),
    root: raw(([f, v, a, b], s) => N.roots(f1(f, v.name, s), val(a, s), val(b, s))[0]),
    maxof: raw(([f, v, a, b], s) => {
      const g = f1(f, v.name, s),
        A = val(a, s),
        B = val(b, s);
      return Math.max(g(A), g(B), ...N.extrema(g, A, B).map(e => e.y));
    }),
    minof: raw(([f, v, a, b], s) => {
      const g = f1(f, v.name, s),
        A = val(a, s),
        B = val(b, s);
      return Math.min(g(A), g(B), ...N.extrema(g, A, B).map(e => e.y));
    }),
    argmax: raw(([f, v, a, b], s) => {
      const g = f1(f, v.name, s),
        e = N.extrema(g, val(a, s), val(b, s)).filter(q => q.type === 'max');
      return e.sort((p, q) => q.y - p.y)[0].x;
    }),
    argmin: raw(([f, v, a, b], s) => {
      const g = f1(f, v.name, s),
        e = N.extrema(g, val(a, s), val(b, s)).filter(q => q.type === 'min');
      return e.sort((p, q) => p.y - q.y)[0].x;
    }),
  },
  { override: true },
);
const flat = v => {
  if (v?.toArray) v = v.toArray();
  if (typeof v === 'boolean') return [v ? 1 : 0];
  return Array.isArray(v)
    ? v.flat(3).map(Number)
    : [v?.im !== undefined ? (Math.abs(v.im) < 1e-9 ? v.re : NaN) : Number(v)];
};
const near = (a, b, tol) => a === b || Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
/** Value of an answer key (student notation) as a list of numbers. */
export function answerValue(ans, scope) {
  const s = normalize(ans),
    k = classify(s),
    one = t => compile(parse(t.includes('=') ? t.split('=').pop() : t))({ ...scope, C: 0 });
  if (k === 'word') return [NaN];
  if (k === 'vector' || k === 'set') return splitTop(s.slice(1, -1)).map(one);
  if (k === 'interval') return s.split(/\s*U\s*/).flatMap(p => splitTop(p.trim().slice(1, -1)).map(one));
  return [one(s)];
}
/** Returns null when the check holds, or a message. */
export function verifyLine(line, answer) {
  const tolM = /\s@(\S+)$/.exec(line),
    tol = tolM ? +tolM[1] : 2e-5,
    src = line.replace(/\s@\S+$/, '');
  const [L, R] = src.split(' == ');
  let tested = 0;
  if (R === undefined && answer === undefined) return `nothing to compare in "${line}"`;
  for (const scope of SCOPES) {
    let l, r;
    try {
      l = flat(math.evaluate(L, { ...scope }));
      r = R !== undefined ? flat(math.evaluate(R, { ...scope })) : answerValue(answer, scope);
    } catch (e) {
      return `cannot evaluate "${line}": ${e.message}`;
    }
    if (l.length !== r.length) return `"${line}" has ${l.length} values, the answer has ${r.length}`;
    if (R === undefined && classify(answer) === 'set') {
      l.sort((a, b) => a - b);
      r.sort((a, b) => a - b);
    }
    for (let i = 0; i < l.length; i++) {
      if (Number.isNaN(l[i]) && Number.isNaN(r[i])) {
        if (R === undefined && classify(answer) === 'word') {
          tested++;
        }
        continue;
      }
      if (!near(l[i], r[i], tol)) return `"${line}": computed ${l[i]}, key says ${r[i]}`;
      tested++;
    }
  }
  return tested ? null : `"${line}" gave no usable values`;
}
