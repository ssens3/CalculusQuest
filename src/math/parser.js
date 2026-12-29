/**
 * Forgiving expression parser for what students actually type.
 *
 * Accepts plain text ("2x sin^2 x", "e^(3x)/|x|") and the LaTeX that MathLive
 * produces, and returns a small AST that the rest of the maths layer shares:
 *   {t:'num',v} {t:'sym',n} {t:'neg',a} {t:'op',o,a,b} {t:'fn',n,args}
 */
const FUNCS = [
  'arcsinh',
  'arccosh',
  'arctanh',
  'arcsin',
  'arccos',
  'arctan',
  'arccot',
  'arcsec',
  'arccsc',
  'asinh',
  'acosh',
  'atanh',
  'asin',
  'acos',
  'atan',
  'sinh',
  'cosh',
  'tanh',
  'sech',
  'csch',
  'coth',
  'sqrt',
  'cbrt',
  'sin',
  'cos',
  'tan',
  'cot',
  'sec',
  'csc',
  'exp',
  'log10',
  'log',
  'ln',
  'abs',
  'sgn',
  'sign',
  'floor',
  'ceil',
  'gamma',
];
const ALIAS = {
  arcsin: 'asin',
  arccos: 'acos',
  arctan: 'atan',
  arccot: 'acot',
  arcsec: 'asec',
  arccsc: 'acsc',
  arcsinh: 'asinh',
  arccosh: 'acosh',
  arctanh: 'atanh',
  log: 'log10',
  sgn: 'sign',
};
const GREEK = [
  'alpha',
  'beta',
  'gamma_',
  'delta',
  'epsilon',
  'theta',
  'lambda',
  'sigma',
  'omega',
  'kappa',
  'phi',
  'rho',
  'tau',
  'psi',
  'eta',
  'mu',
  'nu',
  'xi',
];
const CONSTS = { pi: Math.PI, e: Math.E, inf: Infinity };
const WORDS = [...FUNCS, ...GREEK, 'infinity', 'inf', 'pi'].sort((a, b) => b.length - a.length);
const INVERSE = {
  sin: 'asin',
  cos: 'acos',
  tan: 'atan',
  cot: 'acot',
  sec: 'asec',
  csc: 'acsc',
  sinh: 'asinh',
  cosh: 'acosh',
  tanh: 'atanh',
};

export class MathSyntaxError extends Error {}
const fail = m => {
  throw new MathSyntaxError(m);
};

/* ---------- LaTeX -> plain text ---------- */
function readGroup(s, i) {
  // returns [content, nextIndex]
  while (s[i] === ' ') i++;
  if (s[i] === '{') {
    let d = 0,
      j = i;
    for (; j < s.length; j++) {
      if (s[j] === '{') d++;
      else if (s[j] === '}' && --d === 0) break;
    }
    return [s.slice(i + 1, j), j + 1];
  }
  if (s[i] === '\\') {
    const m = /^\\[a-zA-Z]+/.exec(s.slice(i));
    if (m) return [m[0], i + m[0].length];
  }
  return [s[i] ?? '', i + 1];
}
export function latexToPlain(src) {
  let s = src
    .replace(/\\(left|right|mleft|mright|bigl?|bigr?|Bigl?|Bigr?|displaystyle|limits)(?![a-zA-Z])/g, '')
    .replace(/\\[,;:! ]|\\q?quad|~/g, ' ')
    .replace(/\\(lvert|rvert|vert)(?![a-zA-Z])/g, '|')
    .replace(/\\\{|\\lbrace/g, '\u27e6')
    .replace(/\\\}|\\rbrace/g, '\u27e7')
    .replace(/\\langle/g, '<')
    .replace(/\\rangle/g, '>');
  let out = '';
  for (let i = 0; i < s.length;) {
    if (s[i] === '\\') {
      const m = /^\\([a-zA-Z]+)/.exec(s.slice(i));
      if (!m) {
        i++;
        continue;
      }
      const cmd = m[1];
      i += m[0].length;
      if (/^[dt]?frac$/.test(cmd)) {
        let a, b;
        [a, i] = readGroup(s, i);
        [b, i] = readGroup(s, i);
        out += `((${latexToPlain(a)})/(${latexToPlain(b)}))`;
      } else if (cmd === 'sqrt') {
        while (s[i] === ' ') i++;
        let n = null;
        if (s[i] === '[') {
          const j = s.indexOf(']', i);
          n = s.slice(i + 1, j);
          i = j + 1;
        }
        let a;
        [a, i] = readGroup(s, i);
        out += n ? `((${latexToPlain(a)})^(1/(${latexToPlain(n)})))` : ` sqrt(${latexToPlain(a)})`;
      } else if (
        /^(mathrm|operatorname|text|mathit|mathbf|mathbb|vec|hat|boldsymbol|placeholder)$/.test(cmd)
      ) {
        let a;
        [a, i] = readGroup(s, i);
        out += ' ' + latexToPlain(a) + ' ';
      } else if (/^(cdot|times|ast)$/.test(cmd)) out += '*';
      else if (cmd === 'div') out += '/';
      else if (cmd === 'infty') out += ' inf ';
      else if (cmd === 'exponentialE') out += ' e ';
      else if (cmd === 'cup') out += ' U ';
      else if (cmd === 'varphi') out += ' phi ';
      else if (cmd === 'differentialD') out += 'd';
      else out += ' ' + cmd + ' ';
    } else if (s[i] === '{') {
      let a;
      [a, i] = readGroup(s, i);
      out += `(${latexToPlain(a)})`;
    } else if (s[i] === '_') {
      let a;
      [a, i] = readGroup(s, i + 1);
      out += '_' + latexToPlain(a).trim();
    } else out += s[i++];
  }
  return out.replace(/\u27e6/g, '{').replace(/\u27e7/g, '}');
}

const SUP = {
  '⁰': 0,
  '¹': 1,
  '²': 2,
  '³': 3,
  '⁴': 4,
  '⁵': 5,
  '⁶': 6,
  '⁷': 7,
  '⁸': 8,
  '⁹': 9,
  '⁻': '-',
  'ⁿ': 'n',
};
export function normalize(src) {
  let s = String(src).trim();
  if (/\\/.test(s) || /\^\{/.test(s)) s = latexToPlain(s);
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻ⁿ]+/g, m => '^(' + [...m].map(c => SUP[c]).join('') + ')');
  return s
    .replace(/[−–—]/g, '-')
    .replace(/[×·⋅∙]/g, '*')
    .replace(/÷/g, '/')
    .replace(/∞/g, ' inf ')
    .replace(/π/g, ' pi ')
    .replace(/θ/g, ' theta ')
    .replace(/φ|ϕ/g, ' phi ')
    .replace(/ρ/g, ' rho ')
    .replace(/λ/g, ' lambda ')
    .replace(/μ/g, ' mu ')
    .replace(/σ/g, ' sigma ')
    .replace(/α/g, ' alpha ')
    .replace(/β/g, ' beta ')
    .replace(/ω/g, ' omega ')
    .replace(/√/g, ' sqrt ')
    .replace(/½/g, '(1/2)')
    .replace(/\*\*/g, '^')
    .replace(/⟨/g, '<')
    .replace(/⟩/g, '>')
    .trim();
}

/* ---------- Tokenizer ---------- */
function tokenize(s) {
  const out = [];
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    let m;
    if ((m = /^(\d+\.?\d*|\.\d+)(e[+-]?\d+(?![\w.]))?/.exec(s.slice(i)))) {
      out.push({ k: 'num', v: parseFloat(m[0]) });
      i += m[0].length;
      continue;
    }
    if (/[a-zA-Z]/.test(c)) {
      const rest = s.slice(i),
        low = rest.toLowerCase();
      const w = WORDS.find(w => low.startsWith(w.replace('_', '')));
      let name, len;
      if (w) {
        name = w;
        len = w.replace('_', '').length;
      } else {
        name = c;
        len = 1;
      }
      i += len;
      if (FUNCS.includes(name) && !(name === 'gamma' && s[i] !== '(')) {
        if (name === 'log' && s[i] === '_') {
          m = /^_(\(([^()]+)\)|\d+|[a-z])/.exec(s.slice(i));
          if (m) {
            i += m[0].length;
            out.push({ k: 'logb', base: m[2] ?? m[1] });
            continue;
          }
        }
        out.push({ k: 'fn', n: ALIAS[name] ?? name });
        continue;
      }
      if (name === 'infinity') name = 'inf';
      if (name === 'gamma_') name = 'gamma';
      if ((m = /^_(\(?([a-zA-Z0-9]+)\)?)/.exec(s.slice(i)))) {
        i += m[0].length;
        name += '_' + m[2];
      } else if (len === 1 && /\d/.test(s[i] ?? ''))
        fail(`"${c}${s[i]}" is ambiguous. Type ${c}^${s[i]} for a power or ${s[i]}${c} for a product.`);
      out.push({ k: 'sym', n: name });
      continue;
    }
    if ('+-*/^(),|!'.includes(c)) {
      out.push({ k: c });
      i++;
      continue;
    }
    if (c === '[') {
      out.push({ k: '(' });
      i++;
      continue;
    }
    if (c === ']') {
      out.push({ k: ')' });
      i++;
      continue;
    }
    fail(`I can't read the symbol "${c}" here.`);
  }
  return out;
}

/* ---------- Recursive-descent parser ---------- */
const num = v => ({ t: 'num', v }),
  op = (o, a, b) => ({ t: 'op', o, a, b }),
  fn = (n, ...args) => ({ t: 'fn', n, args });
export function parse(src) {
  const text = normalize(src);
  if (!text) fail('Type an answer first.');
  const T = tokenize(text);
  let p = 0,
    bars = 0;
  const peek = k => T[p]?.k === k,
    take = k => (peek(k) ? T[p++] : null);
  const startsFactor = () => {
    const k = T[p]?.k;
    return k === 'num' || k === 'sym' || k === 'fn' || k === 'logb' || k === '(' || (k === '|' && !bars);
  };
  function expr() {
    let a = term();
    while (peek('+') || peek('-')) {
      const o = T[p++].k;
      a = op(o, a, term());
    }
    return a;
  }
  function term() {
    let a = unary();
    for (;;) {
      if (peek('*') || peek('/')) {
        const o = T[p++].k;
        a = op(o, a, unary());
      } else if (startsFactor()) a = op('*', a, power());
      else return a;
    }
  }
  function unary() {
    if (take('-')) return { t: 'neg', a: unary() };
    if (take('+')) return unary();
    return power();
  }
  function power() {
    let a = postfix(primary());
    if (take('^')) a = op('^', a, exponent());
    return a;
  }
  function exponent() {
    if (take('-')) return { t: 'neg', a: exponent() };
    if (take('+')) return exponent();
    return power();
  }
  function postfix(a) {
    while (take('!')) a = fn('factorial', a);
    return a;
  }
  function closeParen() {
    if (!take(')')) fail('A closing bracket is missing.');
  }
  function bareArg() {
    // "sin 2x" -> sin(2x), stops at operators and functions
    if (take('-')) return { t: 'neg', a: bareArg() };
    let a = null;
    while (peek('num') || peek('sym') || (!a && startsFactor())) {
      const f = power();
      a = a ? op('*', a, f) : f;
    }
    return a ?? fail('A function is missing its input, for example sin(x).');
  }
  function callArgs() {
    if (take('(')) {
      const args = [expr()];
      while (take(',')) args.push(expr());
      closeParen();
      return args;
    }
    return [bareArg()];
  }
  function primary() {
    const t = T[p++];
    if (!t) fail('The expression ends too early.');
    if (t.k === 'num') return num(t.v);
    if (t.k === 'sym') return { t: 'sym', n: t.n };
    if (t.k === '(') {
      const a = expr();
      closeParen();
      return a;
    }
    if (t.k === '|') {
      bars++;
      const a = expr();
      if (!take('|')) fail('An absolute value bar is missing.');
      bars--;
      return fn('abs', a);
    }
    if (t.k === 'logb') {
      const args = callArgs();
      return op('/', fn('ln', args[0]), fn('ln', parse(t.base)));
    }
    if (t.k === 'fn') {
      let pow = null,
        name = t.n;
      if (peek('^')) {
        p++;
        pow = exponent();
      }
      if (pow && pow.t === 'neg' && pow.a.v === 1 && INVERSE[name]) {
        name = INVERSE[name];
        pow = null;
      }
      const args = callArgs();
      const node =
        name === 'log10' && args.length === 2
          ? op('/', fn('ln', args[0]), fn('ln', args[1]))
          : fn(name, ...args);
      return pow ? op('^', node, pow) : node;
    }
    fail(t.k === ')' ? 'There is an extra closing bracket.' : `Something is missing next to "${t.k}".`);
  }
  const ast = expr();
  if (p < T.length)
    fail(
      T[p].k === ')' ? 'There is an extra closing bracket.' : 'I could not read the end of that expression.',
    );
  return ast;
}

/* ---------- Evaluation ---------- */
const G = 7,
  LC = [
    0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059,
    12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
  ];
export function gammaFn(z) {
  if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gammaFn(1 - z));
  z -= 1;
  let x = LC[0];
  for (let i = 1; i < G + 2; i++) x += LC[i] / (z + i);
  const t = z + G + 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
}
function factorial(n) {
  if (Number.isInteger(n) && n >= 0) {
    if (n > 170) return Infinity;
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }
  return gammaFn(n + 1);
}
export const FN = {
  sin: Math.sin,
  cos: Math.cos,
  tan: Math.tan,
  cot: x => 1 / Math.tan(x),
  sec: x => 1 / Math.cos(x),
  csc: x => 1 / Math.sin(x),
  asin: Math.asin,
  acos: Math.acos,
  atan: Math.atan,
  acot: x => Math.PI / 2 - Math.atan(x),
  asec: x => Math.acos(1 / x),
  acsc: x => Math.asin(1 / x),
  sinh: Math.sinh,
  cosh: Math.cosh,
  tanh: Math.tanh,
  sech: x => 1 / Math.cosh(x),
  csch: x => 1 / Math.sinh(x),
  coth: x => 1 / Math.tanh(x),
  asinh: Math.asinh,
  acosh: Math.acosh,
  atanh: Math.atanh,
  sqrt: Math.sqrt,
  cbrt: Math.cbrt,
  exp: Math.exp,
  ln: Math.log,
  log10: Math.log10,
  abs: Math.abs,
  sign: Math.sign,
  floor: Math.floor,
  ceil: Math.ceil,
  gamma: gammaFn,
  factorial,
};
const isOddRoot = b =>
  b.t === 'op' &&
  b.o === '/' &&
  b.a.t === 'num' &&
  b.b.t === 'num' &&
  Number.isInteger(b.a.v) &&
  Number.isInteger(b.b.v) &&
  b.b.v % 2 === 1;
/** Compile an AST to a closure: compile(parse('a x^2'))({a:2,x:3}) === 18 */
export function compile(n) {
  switch (n.t) {
    case 'num': {
      const v = n.v;
      return () => v;
    }
    case 'sym': {
      const k = n.n;
      if (k in CONSTS) {
        const v = CONSTS[k];
        return s => (s && k in s ? s[k] : v);
      }
      return s => {
        const v = s?.[k];
        return v === undefined ? NaN : v;
      };
    }
    case 'neg': {
      const a = compile(n.a);
      return s => -a(s);
    }
    case 'fn': {
      const f = FN[n.n],
        a = compile(n.args[0]);
      if (!f) fail(`Unknown function ${n.n}`);
      return s => f(a(s));
    }
    case 'op': {
      const a = compile(n.a),
        b = compile(n.b);
      switch (n.o) {
        case '+':
          return s => a(s) + b(s);
        case '-':
          return s => a(s) - b(s);
        case '*':
          return s => a(s) * b(s);
        case '/':
          return s => a(s) / b(s);
        case '^': {
          const e = n.b.t === 'neg' && isOddRoot(n.b.a) ? n.b.a : isOddRoot(n.b) ? n.b : null;
          if (e) {
            const sgn = n.b.t === 'neg' ? -1 : 1,
              p = e.a.v,
              q = e.b.v;
            return s => {
              const x = a(s);
              return x >= 0 ? Math.pow(x, (sgn * p) / q) : (p % 2 ? -1 : 1) * Math.pow(-x, (sgn * p) / q);
            };
          }
          return s => Math.pow(a(s), b(s));
        }
      }
    }
  }
  fail('Cannot evaluate this expression.');
}
export const evaluate = (src, scope = {}) => compile(typeof src === 'string' ? parse(src) : src)(scope);
/** Function of named variables, never throws at call time: fnOf('x^2+y', 'x','y')(1,2) */
export function fnOf(src, ...vars) {
  const f = compile(typeof src === 'string' ? parse(src) : src);
  return (...v) => {
    const s = {};
    for (let i = 0; i < vars.length; i++) s[vars[i]] = v[i];
    const extra = v[vars.length];
    return f(extra ? { ...extra, ...s } : s);
  };
}
export function symbols(n, set = new Set()) {
  if (n.t === 'sym' && !(n.n in CONSTS)) set.add(n.n);
  if (n.a) symbols(n.a, set);
  if (n.b) symbols(n.b, set);
  n.args?.forEach(a => symbols(a, set));
  return set;
}

/* ---------- Printers ---------- */
const PREC = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 4 };
/** True when a product or quotient starts with a minus sign, which is then printed in front of the whole term. */
const leadsNeg = n => n.t === 'neg' || (n.t === 'op' && (n.o === '*' || n.o === '/') && leadsNeg(n.a));
const dropNeg = n => (n.t === 'neg' ? n.a : { ...n, a: dropNeg(n.a) });
const prec = n =>
  leadsNeg(n) ? 1.5 : n.t === 'op' ? PREC[n.o] : n.t === 'neg' ? 1.5 : n.t === 'num' && n.v < 0 ? 1.5 : 9;
const fmtNum = v => (Number.isInteger(v) ? String(v) : String(+v.toPrecision(10)));
const TEXFN = {
  ln: '\\ln',
  log10: '\\log_{10}',
  asin: '\\arcsin',
  acos: '\\arccos',
  atan: '\\arctan',
  sin: '\\sin',
  cos: '\\cos',
  tan: '\\tan',
  cot: '\\cot',
  sec: '\\sec',
  csc: '\\csc',
  sinh: '\\sinh',
  cosh: '\\cosh',
  tanh: '\\tanh',
};
export function toTex(n) {
  const w = (c, min) => (prec(c) < min ? `\\left(${toTex(c)}\\right)` : toTex(c));
  switch (n.t) {
    case 'num':
      return fmtNum(n.v).replace(/e([+-]?)(\d+)/, (_, s, d) => `\\times10^{${s === '-' ? '-' : ''}${d}}`);
    case 'sym': {
      if (n.n === 'inf') return '\\infty';
      const [b, sub] = n.n.split('_');
      const g = b.length > 1 ? '\\' + b : b;
      return sub ? `${g}_{${sub}}` : g;
    }
    case 'neg':
      return '-' + w(n.a, 2);
    case 'fn':
      if (n.n === 'sqrt') return `\\sqrt{${toTex(n.args[0])}}`;
      if (n.n === 'cbrt') return `\\sqrt[3]{${toTex(n.args[0])}}`;
      if (n.n === 'abs') return `\\left|${toTex(n.args[0])}\\right|`;
      if (n.n === 'exp') return `e^{${toTex(n.args[0])}}`;
      if (n.n === 'factorial') return w(n.args[0], 9) + '!';
      return fnTex(n);
    case 'op':
      if (n.t === 'op' && leadsNeg(n)) return '-' + toTex(dropNeg(n));
      if (n.o === '^' && n.a.t === 'fn' && TEXFN[n.a.n] && !/^(ln|log10|a)/.test(n.a.n) && n.b.t === 'num')
        return fnTex(n.a, `^{${toTex(n.b)}}`);
      if (n.o === '/') return `\\frac{${toTex(n.a)}}{${toTex(n.b)}}`;
      if (n.o === '^')
        return `${n.a.t === 'fn' && !['abs', 'factorial'].includes(n.a.n) ? `\\left(${toTex(n.a)}\\right)` : w(n.a, 9)}^{${toTex(n.b)}}`;
      if (n.o === '*') {
        const r = w(n.b, 2),
          l = w(n.a, 2);
        return /^[\d.]/.test(r) || (n.b.t === 'op' && n.b.o === '/')
          ? `${l}\\cdot ${r}`
          : `${l}\\,${r}`.replace(/^([\d.]+)\\,/, '$1');
      }
      if (n.o === '-') return `${toTex(n.a)}-${w(n.b, 1.6)}`;
      return `${toTex(n.a)}+${w(n.b, 1.4)}`;
  }
}
const fnTex = (n, power = '') => {
  const a = n.args[0],
    plain = a.t === 'sym' || (a.t === 'num' && a.v >= 0);
  return `${TEXFN[n.n] ?? `\\operatorname{${n.n}}`}${power}${plain ? ' ' + toTex(a) : `\\left(${toTex(a)}\\right)`}`;
};
/** Print for mathjs ('mathjs') or nerdamer ('nerdamer'); both call the natural log "log". */
export function toLib(n, lib = 'mathjs') {
  const r = m => toLib(m, lib);
  switch (n.t) {
    case 'num':
      return n.v < 0 ? `(${n.v})` : String(n.v);
    case 'sym':
      return n.n === 'inf' ? 'Infinity' : n.n;
    case 'neg':
      return `(-${r(n.a)})`;
    case 'op':
      return `(${r(n.a)}${n.o}${r(n.b)})`;
    case 'fn': {
      const a = r(n.args[0]);
      if (n.n === 'ln') return `log(${a})`;
      if (n.n === 'log10') return `(log(${a})/log(10))`;
      if (n.n === 'cbrt') return `((${a})^(1/3))`;
      if (n.n === 'exp') return `(e^(${a}))`;
      return `${n.n}(${a})`;
    }
  }
}
/** Parse text produced by mathjs/nerdamer, where log means ln. */
export const fromLib = str =>
  parse(
    String(str)
      .replace(/\blog\(/g, 'ln(')
      .replace(/\babs\(/g, 'abs('),
  );
export const tex = src => toTex(typeof src === 'string' ? parse(src) : src);
