/**
 * Answer checking by mathematical equivalence, never by string comparison.
 * checkAnswer(input, expected, opts) -> {status, message}
 *   correct    established equal (exactly the same value, or equal at every sample point)
 *   close      a rounded decimal near the exact value; not counted as an attempt
 *   incorrect  a sample point shows the two differ
 *   unsure     not enough evidence either way; the learner is asked to compare by hand
 *   invalid    could not be read; not counted as an attempt
 */
import { parse, compile, symbols, normalize, MathSyntaxError, toTex } from './parser.js';
import { tidy } from './tidy.js';

const near = (a, b, tol) =>
  a === b ||
  (Number.isFinite(a) &&
    Number.isFinite(b) &&
    Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b)));
/** Split on separators that sit outside every bracket. */
export function splitTop(s, seps = ',;') {
  const out = [];
  let d = 0,
    cur = '';
  for (const c of s) {
    if ('([{<'.includes(c)) d++;
    if (')]}>'.includes(c)) d--;
    if (d === 0 && seps.includes(c)) {
      out.push(cur);
      cur = '';
    } else cur += c;
  }
  out.push(cur);
  return out.map(x => x.trim()).filter(Boolean);
}
const stripLhs = s => {
  const m = /^[^=<>]*=(.*)$/.exec(s);
  return m ? m[1].trim() : s;
};

export function classify(expected) {
  const s = normalize(expected);
  if (/^(dne|does not exist|undefined|none|no solution|diverges)$/i.test(s)) return 'word';
  if (/^<.*>$/.test(s)) return 'vector';
  if (/^\{.*\}$/.test(s)) return 'set';
  if (/^[[(][^()[\]]*,[^()[\]]*[\])](\s*U\s*[[(].*[\])])*$/.test(s)) return 'interval';
  return 'expr';
}
const samples = (vars, seed, lo, hi) => {
  // deterministic pseudo-random points, so results are reproducible
  let x = seed * 9301 + 49297;
  const r = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  const s = {};
  for (const v of vars) s[v] = /^[nkm]$/.test(v) ? 1 + Math.floor(r() * 7) : lo + (hi - lo) * r();
  return s;
};
/** Compare two ASTs. Returns {verdict:'equal'|'different'|'unsure', offset?, domain?} */
export function compare(a, b, { tol = 1e-7, constant = false, positive = false } = {}) {
  const vars = [...new Set([...symbols(a), ...symbols(b)])].filter(v => !(constant && v === 'C'));
  const fa = compile(a),
    fb = compile(b),
    zero = constant ? { C: 0 } : {};
  if (!vars.length) {
    const u = fa(zero),
      v = fb(zero);
    if (Number.isNaN(u) && Number.isNaN(v)) return { verdict: 'unsure' };
    return { verdict: near(u, v, tol) ? 'equal' : 'different', values: [u, v] };
  }
  let ok = 0,
    only = 0,
    offset = null;
  const ranges = positive
    ? [
        [0.2, 3],
        [0.05, 1],
        [1, 8],
      ]
    : [
        [0.2, 1],
        [-2.5, 2.5],
        [1, 5],
        [-1, 1],
        [2, 12],
      ];
  for (let i = 0; i < 60; i++) {
    const [lo, hi] = ranges[i % ranges.length],
      s = { ...samples(vars, i + 1, lo, hi), ...zero },
      u = fa(s),
      v = fb(s);
    const U = Number.isFinite(u),
      V = Number.isFinite(v);
    if (!U && !V) continue;
    if (U !== V) {
      only++;
      continue;
    }
    if (Math.abs(u) > 1e12 || Math.abs(v) > 1e12) continue;
    if (constant) {
      const d = u - v;
      if (offset === null) offset = d;
      else if (Math.abs(d - offset) > 1e-6 * Math.max(1, Math.abs(u), Math.abs(v)))
        return { verdict: 'different' };
    } else if (!near(u, v, Math.max(tol, 1e-7))) return { verdict: 'different', at: s, values: [u, v] };
    ok++;
  }
  if (ok < 6) return { verdict: 'unsure' };
  return { verdict: 'equal', domain: only > 0, offset };
}
const WORDS = {
  'dne': 'DNE',
  'does not exist': 'DNE',
  'undefined': 'DNE',
  'none': 'none',
  'no solution': 'none',
  'diverges': 'diverges',
  'diverge': 'diverges',
  'divergent': 'diverges',
};

function checkOne(inp, exp, o) {
  const kind = classify(exp),
    e = normalize(exp),
    raw = normalize(inp),
    w = WORDS[raw.toLowerCase()];
  if (kind === 'word')
    return w
      ? w === WORDS[e.toLowerCase()]
        ? { status: 'correct' }
        : { status: 'incorrect' }
      : { status: 'incorrect' };
  if (w) return { status: 'incorrect', message: 'A definite answer exists here.' };
  if (kind === 'vector' || kind === 'set') {
    const body = s => s.replace(/^[<{([]|[>})\]]$/g, '');
    let I = splitTop(/^[<{([].*[>})\]]$/.test(raw) ? body(raw) : raw).map(stripLhs);
    const X = splitTop(body(e));
    if (I.length !== X.length)
      return {
        status: 'incorrect',
        message:
          kind === 'vector'
            ? `The answer has ${X.length} components.`
            : `Check how many values there are: you gave ${I.length}.`,
      };
    if (kind === 'vector') {
      const r = I.map((c, i) => checkOne(c, X[i], o));
      const bad = r.findIndex(q => q.status !== 'correct');
      return bad < 0
        ? { status: 'correct' }
        : r[bad].status === 'incorrect'
          ? { status: 'incorrect', message: `Check component ${bad + 1}.` }
          : r[bad];
    }
    const left = [...X];
    let worst = null;
    for (const c of I) {
      const j = left.findIndex(x => checkOne(c, x, o).status === 'correct');
      if (j < 0) worst = c;
      else left.splice(j, 1);
    }
    return left.length
      ? { status: 'incorrect', message: `${worst ?? 'One value'} is not one of the values.` }
      : { status: 'correct' };
  }
  if (kind === 'interval') {
    const parts = s =>
      s.split(/\s*U\s*/).map(q => {
        const m = /^([[(])(.*)([\])])$/.exec(q.trim());
        return m ? { l: m[1], r: m[3], v: splitTop(m[2]) } : null;
      });
    const A = parts(raw),
      B = parts(e);
    if (A.some(q => !q || q.v.length !== 2))
      return { status: 'invalid', message: 'Write an interval such as (-1, 3] or [0, inf).' };
    if (A.length !== B.length) return { status: 'incorrect' };
    for (let i = 0; i < A.length; i++) {
      for (const j of [0, 1])
        if (checkOne(A[i].v[j], B[i].v[j], o).status !== 'correct')
          return { status: 'incorrect', message: `Check the ${j ? 'right' : 'left'} endpoint.` };
      if (A[i].l !== B[i].l || A[i].r !== B[i].r)
        return {
          status: 'incorrect',
          message:
            'The endpoints are right, but check which ones are included (square bracket) and which are not (round bracket).',
        };
    }
    return { status: 'correct' };
  }
  // plain expression or number
  let str = raw;
  if (/=/.test(str) && !/=/.test(e)) str = str.split('=').pop().trim();
  const a = parse(str),
    b = parse(e);
  const hasC = symbols(a).has('C'),
    wantC = o.constant;
  const bv = symbols(b),
    av = symbols(a);
  const stray = [...av].filter(v => !bv.has(v) && v !== 'C');
  const r = compare(a, b, { constant: wantC, positive: o.positive });
  if (r.verdict === 'equal') {
    if (wantC && !hasC)
      return { status: 'correct', message: 'Right antiderivative. Remember the constant: write + C.' };
    return {
      status: 'correct',
      message: r.domain ? 'Equivalent wherever both forms are defined.' : undefined,
    };
  }
  if (r.verdict === 'unsure')
    return {
      status: 'unsure',
      message: 'I could not confirm this by calculation. Compare it with the worked answer and decide.',
    };
  if (r.values && !bv.size && !av.size) {
    const [u, v] = r.values,
      t = o.tol ?? 0;
    if (t && near(u, v, t)) return { status: 'correct' };
    if (/\d*\.\d+/.test(raw) && Math.abs(u - v) <= 5e-4 * Math.max(1, Math.abs(v)))
      return { status: 'correct', message: 'Accepted as a rounded decimal.' };
    if (/\d*\.\d+/.test(raw) && v !== 0 && Math.abs(u - v) <= 0.015 * Math.abs(v))
      return {
        status: 'close',
        message: 'Very close. Give the exact value, or at least 4 significant figures.',
      };
    if (near(u, -v, 1e-7) && v !== 0) return { status: 'incorrect', message: 'Right size, wrong sign.' };
    if (v !== 0 && near(u * v, 1, 1e-7))
      return { status: 'incorrect', message: 'That is the reciprocal of the answer.' };
  }
  if (stray.length)
    return { status: 'incorrect', message: `Your answer uses ${stray.join(', ')}, which should not appear.` };
  if (!wantC) {
    const c = compare(a, b, { constant: true });
    if (c.verdict === 'equal' && bv.size)
      return { status: 'incorrect', message: 'Your answer differs from the correct one only by a constant.' };
  }
  if (bv.size && compare({ t: 'neg', a }, b).verdict === 'equal')
    return { status: 'incorrect', message: 'Everything matches except the sign.' };
  return { status: 'incorrect' };
}
export function checkAnswer(input, expected, opts = {}) {
  const list = Array.isArray(expected) ? expected : [expected];
  try {
    if (!String(input ?? '').trim()) return { status: 'invalid', message: 'Type an answer first.' };
    let best = null;
    const rank = { correct: 5, close: 4, unsure: 3, incorrect: 2, invalid: 1 };
    for (const e of list) {
      const r = checkOne(input, e, opts);
      if (!best || rank[r.status] > rank[best.status]) best = r;
      if (r.status === 'correct') break;
    }
    return best;
  } catch (err) {
    if (err instanceof MathSyntaxError) return { status: 'invalid', message: err.message };
    return { status: 'invalid', message: 'I could not read that expression.' };
  }
}
/** LaTeX for typed input. With clean = true (used for answer keys) harmless leftovers such as 1x or +(-3) are removed. */
export function previewTex(input, clean = false) {
  const show = s => {
    const n = parse(s);
    return toTex(clean ? tidy(n) : n);
  };
  try {
    const s = normalize(input);
    if (!s) return '';
    const body = s.replace(/^[<{([]|[>})\]]$/g, '');
    if (classify(s) === 'interval' && /\sU\s/.test(` ${s} `.replace(/U/g, ' U ')))
      return s
        .split(/\s*U\s*/)
        .map(p => previewTex(p, clean))
        .join('\\cup ');
    if (/^<.*>$/.test(s))
      return `\\left\\langle ${splitTop(body)
        .map(c => show(c))
        .join(',\\ ')}\\right\\rangle`;
    if (/^\{.*\}$/.test(s))
      return `\\left\\{${splitTop(body)
        .map(c => show(c))
        .join(',\\ ')}\\right\\}`;
    if (splitTop(s).length > 1 || /^[[(].*,.*[\])]$/.test(s)) {
      const one = /^[[(].*[\])]$/.test(s);
      return (
        (one ? s[0] : '') +
        splitTop(one ? body : s)
          .map(c => show(stripLhs(c)))
          .join(',\\ ') +
        (one ? s.at(-1) : '')
      );
    }
    if (WORDS[s.toLowerCase()]) return `\\text{${WORDS[s.toLowerCase()]}}`;
    return s.split('=').map(show).join('=');
  } catch {
    return null;
  }
}
