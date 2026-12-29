/**
 * Cosmetic clean-up of an expression tree before it is printed: 1x -> x, x^1 -> x, a-(-b) -> a+b, 6/(9pi) -> 2/(3pi).
 * It never changes the value (tests/generators.test.js compares both forms numerically).
 */
const num = v => (v < 0 ? { t: 'neg', a: { t: 'num', v: -v } } : { t: 'num', v });
const op = (o, a, b) => ({ t: 'op', o, a, b });
const value = n => (n.t === 'num' ? n.v : n.t === 'neg' && n.a.t === 'num' ? -n.a.v : null);
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
const isInt = v => v !== null && Number.isInteger(v) && Math.abs(v) < 1e9;

/** Pull a leading minus sign out of a product or quotient. Returns the positive part, or null. */
function unsigned(n) {
  if (n.t === 'neg') return n.a;
  if (n.t === 'op' && (n.o === '*' || n.o === '/')) {
    const a = unsigned(n.a);
    if (a) return clean(op(n.o, a, n.b));
  }
  return null;
}
/** Split off an integer factor at the front of a product: 6 pi -> [6, pi]. */
function factor(n) {
  const v = value(n);
  if (isInt(v)) return [v, null];
  if (n.t === 'op' && n.o === '*') {
    const [k, rest] = factor(n.a);
    return [k, rest ? op('*', rest, n.b) : n.b];
  }
  return [1, n];
}
const join = (k, rest) => (!rest ? num(k) : k === 1 ? rest : op('*', num(k), rest));

function clean(n) {
  if (n.t !== 'op') return n;
  const { o, a, b } = n,
    x = value(a),
    y = value(b);
  if (o === '^') {
    if (y === 1) return a;
    if (y === 0) return num(1);
    return n;
  }
  if (o === '*') {
    if (x === 0 || y === 0) return num(0);
    if (x === 1) return b;
    if (y === 1) return a;
    if (x === -1) return tidy({ t: 'neg', a: b });
    if (isInt(x) && isInt(y)) return num(x * y);
    const pb = unsigned(b),
      pa = unsigned(a);
    if (pb) return tidy({ t: 'neg', a: clean(op('*', a, pb)) });
    if (pa && a.t === 'neg') return tidy({ t: 'neg', a: clean(op('*', pa, b)) });
    if (isInt(x) && b.t === 'op' && b.o === '*') {
      const [k, rest] = factor(b);
      if (k !== 1 && rest) return join(x * k, rest);
    }
    return n;
  }
  if (o === '/') {
    if (y === 1) return a;
    if (x === 0) return num(0);
    const pa = unsigned(a),
      pb = unsigned(b);
    if (pa && pb) return clean(op('/', pa, pb));
    if (pa || pb) return { t: 'neg', a: clean(op('/', pa ?? a, pb ?? b)) };
    const [p, r] = factor(a),
      [q, s] = factor(b),
      g = gcd(p, q);
    if (g > 1) return clean(op('/', join(p / g, r), join(q / g, s)));
    return n;
  }
  // sums
  if (x === 0) return o === '+' ? b : tidy({ t: 'neg', a: b });
  if (y === 0) return a;
  const p = unsigned(b);
  if (p) return op(o === '+' ? '-' : '+', a, p);
  return n;
}
export function tidy(n) {
  if (n.t === 'neg') {
    const a = tidy(n.a);
    if (a.t === 'neg') return a.a;
    return value(a) === 0 ? num(0) : { t: 'neg', a };
  }
  if (n.t === 'fn') return { ...n, args: n.args.map(tidy) };
  if (n.t === 'op') return clean(op(n.o, tidy(n.a), tidy(n.b)));
  return n;
}
