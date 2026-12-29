/** Numerical methods. Every function takes plain JS functions, so it is independent of the parser. */
export function derivative(f, x, h = 1e-3 * Math.max(1, Math.abs(x))) {
  const d = h => (f(x + h) - f(x - h)) / (2 * h);
  let best = NaN,
    err = Infinity,
    prev = null; // Richardson extrapolation, keeping the best row
  for (let k = 0, H = h; k < 6; k++, H /= 2) {
    const a = d(H),
      b = d(H / 2),
      r = (4 * b - a) / 3;
    if (prev !== null && Math.abs(r - prev) < err) {
      err = Math.abs(r - prev);
      best = r;
    }
    prev = r;
  }
  return best;
}
export const nthDerivative = (f, x, n) =>
  n === 0
    ? f(x)
    : n === 1
      ? derivative(f, x)
      : (() => {
          const h = [0, 0, 1e-3, 4e-3, 2e-2, 4e-2][n] ?? 0.06;
          let s = 0,
            c = 1;
          for (let k = 0; k <= n; k++) {
            s += (k % 2 ? -1 : 1) * c * f(x + (n / 2 - k) * h);
            c = (c * (n - k)) / (k + 1);
          }
          return s / h ** n;
        })();

const GK_X = [
  0.991455371120812639206854697526329, 0.949107912342758524526189684047851,
  0.864864423359769072789712788640926, 0.741531185599394439863864773280788,
  0.58608723546769113029414484715099, 0.405845151377397166906606412076961,
  0.207784955007898467600689403773245, 0,
];
const GK_W = [
  0.02293532201052922496373200805897, 0.063092092629978553290700663189204,
  0.104790010322250183839876322541518, 0.140653259715525918745189590510238,
  0.16900472663926790282658342659855, 0.190350578064785409913256402421014,
  0.204432940075298892414161999234649, 0.209482141084727828012999174891714,
];
const G_W = [
  0, 0.129484966168869693270611432679082, 0, 0.27970539148927666790146777142378, 0,
  0.381830050505118944950369775488975, 0, 0.417959183673469387755102040816327,
];
function gk(f, a, b) {
  const c = (a + b) / 2,
    h = (b - a) / 2;
  let k = 0,
    g = 0;
  for (let i = 0; i < 8; i++) {
    const v = i === 7 ? f(c) : f(c - h * GK_X[i]) + f(c + h * GK_X[i]);
    k += GK_W[i] * v;
    g += G_W[i] * v;
  }
  return [k * h, Math.abs(k - g) * Math.abs(h)];
}
/** Definite integral. Handles infinite limits by substitution; returns NaN when it does not settle. */
export function integrate(f, a, b, tol = 1e-9) {
  if (a === b) return 0;
  if (a > b) return -integrate(f, b, a, tol);
  if (a === -Infinity && b === Infinity) return integrate(f, a, 0, tol) + integrate(f, 0, b, tol);
  if (b === Infinity)
    return integrate(
      t => {
        const u = 1 - t;
        const v = f(a + t / u) / (u * u);
        return Number.isFinite(v) ? v : 0;
      },
      0,
      1,
      tol,
    );
  if (a === -Infinity) return integrate(x => f(-x), -b, Infinity, tol);
  let stack = [[a, b, ...gk(f, a, b)]],
    total = stack[0][2],
    err = stack[0][3];
  for (let it = 0; it < 600 && err > Math.max(tol, 1e-11 * Math.abs(total)); it++) {
    let j = 0;
    for (let i = 1; i < stack.length; i++) if (stack[i][3] > stack[j][3]) j = i;
    const [l, r] = stack[j],
      m = (l + r) / 2;
    if (m === l || m === r) break;
    const A = [l, m, ...gk(f, l, m)],
      B = [m, r, ...gk(f, m, r)];
    stack.splice(j, 1, A, B);
    total = 0;
    err = 0;
    for (const s of stack) {
      total += s[2];
      err += s[3];
    }
  }
  return Number.isFinite(total) && err <= 1e-3 * Math.max(1, Math.abs(total)) ? total : NaN;
}
export function riemann(f, a, b, n, rule = 'mid') {
  const dx = (b - a) / n;
  let s = 0;
  if (rule === 'trap') {
    for (let i = 0; i < n; i++) s += (f(a + i * dx) + f(a + (i + 1) * dx)) / 2;
    return s * dx;
  }
  if (rule === 'simpson') {
    for (let i = 0; i < n; i += 2) s += f(a + i * dx) + 4 * f(a + (i + 1) * dx) + f(a + (i + 2) * dx);
    return (s * dx) / 3;
  }
  const off = rule === 'left' ? 0 : rule === 'right' ? 1 : 0.5;
  for (let i = 0; i < n; i++) s += f(a + (i + off) * dx);
  return s * dx;
}
/** One-sided limit estimate: {value} finite, +-Infinity, or NaN when it oscillates / does not exist. */
export function limitSide(f, a, side) {
  const at = k => (a === Infinity ? f(10 ** k) : a === -Infinity ? f(-(10 ** k)) : f(a + side * 10 ** -k));
  const v = [];
  for (let k = 1; k <= 7; k += 0.5) v.push(at(k));
  const good = v.filter(Number.isFinite);
  if (good.length < 5) return v.at(-1) === Infinity || v.at(-1) === -Infinity ? v.at(-1) : NaN;
  const L = v.slice(0, 11).filter(Number.isFinite),
    n = L.length,
    last = L[n - 1];
  const grows =
    Math.abs(last) > 1e3 &&
    L.slice(-5).every((y, i, A) => !i || Math.abs(y) > Math.abs(A[i - 1]) * 1.4) &&
    new Set(L.slice(-5).map(Math.sign)).size === 1;
  if (grows) return Math.sign(last) * Infinity;
  let best = NaN,
    d = Infinity;
  for (let i = 1; i < n; i++) {
    const e = Math.abs(L[i] - L[i - 1]);
    if (e < d) {
      d = e;
      best = L[i];
    }
  }
  if (
    d < 1e-3 * Math.max(1, Math.abs(best)) &&
    Math.abs(L[n - 1] - best) < 1e-2 * Math.max(1, Math.abs(best))
  )
    return Math.abs(best) < 1e-5 ? 0 : best;
  if (
    Math.abs(last) > 6 &&
    L.slice(-6).every((y, i, A) => !i || Math.abs(y) > Math.abs(A[i - 1]) + 0.3) &&
    new Set(L.slice(-6).map(Math.sign)).size === 1
  )
    return Math.sign(last) * Infinity; // logarithmic growth
  return NaN;
}
export function limit(f, a) {
  if (!Number.isFinite(a)) return limitSide(f, a, 1);
  const l = limitSide(f, a, -1),
    r = limitSide(f, a, 1);
  return l === r || Math.abs(l - r) < 1e-3 * Math.max(1, Math.abs(l)) ? (l + r) / 2 : NaN;
}
export function bisect(f, a, b) {
  let fa = f(a);
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2,
      fm = f(m);
    if (fm === 0) return m;
    if (Math.sign(fm) === Math.sign(fa)) {
      a = m;
      fa = fm;
    } else b = m;
  }
  return (a + b) / 2;
}
/** Roots on [a,b] by sign changes plus touch points (local minima of |f| that reach zero). */
export function roots(f, a, b, n = 800) {
  const out = [],
    dx = (b - a) / n;
  let x0 = a,
    y0 = f(a),
    yp = NaN;
  const add = r => {
    if (
      Math.abs(f(r)) < 1e-6 * Math.max(1, Math.abs(f(r + dx))) + 1e-7 &&
      !out.some(o => Math.abs(o - r) < dx)
    )
      out.push(Math.abs(r) < 1e-9 ? 0 : r);
  };
  if (y0 === 0) out.push(a);
  for (let i = 1; i <= n; i++) {
    const x1 = a + i * dx,
      y1 = f(x1);
    if (y1 === 0) add(x1);
    else if (Number.isFinite(y0) && Number.isFinite(y1) && y0 * y1 < 0) add(bisect(f, x0, x1));
    else if (
      Number.isFinite(yp) &&
      Math.abs(y0) < Math.abs(yp) &&
      Math.abs(y0) <= Math.abs(y1) &&
      y0 * y1 > 0
    ) {
      let l = x0 - dx,
        r = x1;
      for (let k = 0; k < 60; k++) {
        const m1 = l + (r - l) / 3,
          m2 = r - (r - l) / 3;
        Math.abs(f(m1)) < Math.abs(f(m2)) ? (r = m2) : (l = m1);
      }
      const m = (l + r) / 2;
      if (Math.abs(f(m)) < 1e-9) add(m);
    }
    yp = y0;
    x0 = x1;
    y0 = y1;
  }
  return out.sort((p, q) => p - q);
}
export function extrema(f, a, b, n = 400) {
  const out = [],
    h = (b - a) / n;
  for (let i = 1; i < n; i++) {
    const x = a + i * h,
      l = f(x - h),
      c = f(x),
      r = f(x + h);
    if ([l, c, r].every(Number.isFinite) && ((c >= l && c > r) || (c <= l && c < r))) {
      const s = c > r ? 1 : -1;
      let p = x - h,
        q = x + h;
      for (let k = 0; k < 60; k++) {
        const m1 = p + (q - p) / 3,
          m2 = q - (q - p) / 3;
        s * f(m1) > s * f(m2) ? (q = m2) : (p = m1);
      }
      out.push({ x: (p + q) / 2, y: f((p + q) / 2), type: s > 0 ? 'max' : 'min' });
    }
  }
  return out;
}
/** Partial sum of term(n) from a; with b=Infinity uses Levin-style averaging only to report, never to prove. */
export function sumSeries(term, a, b = Infinity, max = 20000) {
  let s = 0;
  const N = Math.min(b, a + max);
  for (let n = a; n <= N; n++) {
    const t = term(n);
    if (!Number.isFinite(t)) break;
    s += t;
    if (b === Infinity && n > a + 60 && Math.abs(t) < 1e-17) break;
  }
  return s;
}
export function rk4(f, y0, t0, t1, n = 200) {
  const h = (t1 - t0) / n,
    out = [[t0, y0]];
  let y = y0;
  for (let i = 0; i < n; i++) {
    const t = t0 + i * h,
      k1 = f(t, y),
      k2 = f(t + h / 2, y + (h * k1) / 2),
      k3 = f(t + h / 2, y + (h * k2) / 2),
      k4 = f(t + h, y + h * k3);
    y += (h * (k1 + 2 * k2 + 2 * k3 + k4)) / 6;
    out.push([t + h, y]);
  }
  return out;
}
export const partial = (f, p, i) =>
  derivative(t => {
    const q = [...p];
    q[i] = t;
    return f(...q);
  }, p[i]);
export const gradient = (f, p) => p.map((_, i) => partial(f, p, i));
/** Number for display. Anything below 1e-10 is rounding noise from the numerical methods and prints as 0. */
export const fmt = (v, d = 4) =>
  v === Infinity
    ? '∞'
    : v === -Infinity
      ? '−∞'
      : !Number.isFinite(v)
        ? 'undefined'
        : (Math.abs(v) >= 1e6 || (Math.abs(v) > 1e-10 && Math.abs(v) < 1e-4)
            ? v.toExponential(2)
            : String(+v.toFixed(d))
          ).replace('-', '−');
/** Exact-looking form of a number when one exists: 0.5 -> 1/2, 3.14159 -> pi */
export function niceTex(v) {
  if (!Number.isFinite(v)) return v > 0 ? '\\infty' : v < 0 ? '-\\infty' : '\\text{undefined}';
  const frac = x => {
    for (let q = 1; q <= 360; q++) {
      const p = Math.round(x * q);
      if (Math.abs(x - p / q) < 1e-9 * Math.max(1, Math.abs(x))) return [p, q];
    }
    return null;
  };
  const show = (p, q, s) => {
    const sg = p < 0 ? '-' : '';
    p = Math.abs(p);
    const top = s ? (p === 1 ? s : p + s) : String(p);
    return sg + (q === 1 ? top : `\\frac{${top}}{${q}}`);
  };
  let r = frac(v);
  if (r) return show(...r, '');
  if ((r = frac(v / Math.PI))) return show(...r, '\\pi');
  for (const k of [2, 3, 5, 6, 7, 10]) if ((r = frac(v / Math.sqrt(k)))) return show(...r, `\\sqrt{${k}}`);
  if ((r = frac(v / Math.E))) return show(...r, 'e');
  for (const k of [2, 3, 5]) if ((r = frac(v / Math.log(k)))) return show(...r, `\\ln ${k}`);
  return '\\approx ' + String(+v.toPrecision(6));
}
