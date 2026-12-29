/** Taylor coefficients by power-series arithmetic on the AST, so they are exact to rounding rather than finite differences. */
export function taylorCoeffs(ast, v, c, N, scope = {}) {
  const M = N + 1,
    zero = () => new Array(M).fill(0),
    K = k => {
      const a = zero();
      a[0] = k;
      return a;
    };
  const add = (a, b, s = 1) => a.map((x, i) => x + s * b[i]);
  const mul = (a, b) => {
    const r = zero();
    for (let i = 0; i < M; i++) for (let j = 0; j + i < M; j++) r[i + j] += a[i] * b[j];
    return r;
  };
  const div = (a, b) => {
    let p = 0;
    while (p < M && Math.abs(b[p]) < 1e-14) p++;
    if (p) {
      if (a.slice(0, p).some(x => Math.abs(x) > 1e-12)) return zero().map(() => NaN);
      a = [...a.slice(p), ...new Array(p).fill(NaN)];
      b = [...b.slice(p), ...new Array(p).fill(0)];
    }
    const r = zero();
    for (let n = 0; n < M; n++) {
      let s = a[n];
      for (let k = 1; k <= n; k++) s -= b[k] * r[n - k];
      r[n] = s / b[0];
    }
    return r;
  };
  const exp = a => {
    const r = zero();
    r[0] = Math.exp(a[0]);
    for (let n = 1; n < M; n++) {
      let s = 0;
      for (let k = 1; k <= n; k++) s += k * a[k] * r[n - k];
      r[n] = s / n;
    }
    return r;
  };
  const ln = a => {
    const r = zero();
    r[0] = Math.log(a[0]);
    for (let n = 1; n < M; n++) {
      let s = 0;
      for (let k = 1; k < n; k++) s += k * r[k] * a[n - k];
      r[n] = (a[n] - s / n) / a[0];
    }
    return r;
  };
  const sc = (a, hyp) => {
    const s = zero(),
      k = zero(),
      g = hyp ? 1 : -1;
    s[0] = hyp ? Math.sinh(a[0]) : Math.sin(a[0]);
    k[0] = hyp ? Math.cosh(a[0]) : Math.cos(a[0]);
    for (let n = 1; n < M; n++) {
      let p = 0,
        q = 0;
      for (let j = 1; j <= n; j++) {
        p += j * a[j] * k[n - j];
        q += j * a[j] * s[n - j];
      }
      s[n] = p / n;
      k[n] = (g * q) / n;
    }
    return [s, k];
  };
  const powr = (a, p) => {
    if (Number.isInteger(p) && p >= 0) {
      let r = K(1);
      for (let i = 0; i < p; i++) r = mul(r, a);
      return r;
    }
    const r = zero();
    r[0] = Math.pow(a[0], p);
    for (let n = 1; n < M; n++) {
      let s = 0;
      for (let k = 1; k <= n; k++) s += (p * k - (n - k)) * a[k] * r[n - k];
      r[n] = s / (n * a[0]);
    }
    return r;
  };
  const anti = (d, c0) => {
      const r = zero();
      r[0] = c0;
      for (let n = 1; n < M; n++) r[n] = d[n - 1] / n;
      return r;
    },
    der = a => {
      const r = zero();
      for (let n = 0; n + 1 < M; n++) r[n] = (n + 1) * a[n + 1];
      return r;
    };
  const go = n => {
    switch (n.t) {
      case 'num':
        return K(n.v);
      case 'sym':
        if (n.n === v) {
          const a = K(c);
          if (M > 1) a[1] = 1;
          return a;
        }
        return K(n.n === 'pi' ? Math.PI : n.n === 'e' ? Math.E : (scope[n.n] ?? NaN));
      case 'neg':
        return go(n.a).map(x => -x);
      case 'op': {
        const a = go(n.a),
          b = go(n.b);
        if (n.o === '+') return add(a, b);
        if (n.o === '-') return add(a, b, -1);
        if (n.o === '*') return mul(a, b);
        if (n.o === '/') return div(a, b);
        return b.slice(1).every(x => x === 0) ? powr(a, b[0]) : exp(mul(b, ln(a)));
      }
      case 'fn': {
        const a = go(n.args[0]),
          [s, k] = ['sin', 'cos', 'tan', 'sec', 'csc', 'cot'].includes(n.n) ? sc(a) : [],
          [S, C] = ['sinh', 'cosh', 'tanh'].includes(n.n) ? sc(a, true) : [];
        switch (n.n) {
          case 'sin':
            return s;
          case 'cos':
            return k;
          case 'tan':
            return div(s, k);
          case 'sec':
            return div(K(1), k);
          case 'csc':
            return div(K(1), s);
          case 'cot':
            return div(k, s);
          case 'sinh':
            return S;
          case 'cosh':
            return C;
          case 'tanh':
            return div(S, C);
          case 'exp':
            return exp(a);
          case 'ln':
            return ln(a);
          case 'sqrt':
            return powr(a, 0.5);
          case 'cbrt':
            return powr(a, 1 / 3);
          case 'atan':
            return anti(div(der(a), add(K(1), mul(a, a))), Math.atan(a[0]));
          case 'asin':
            return anti(div(der(a), powr(add(K(1), mul(a, a), -1), 0.5)), Math.asin(a[0]));
        }
        return zero().map(() => NaN);
      }
    }
  };
  return go(ast);
}
