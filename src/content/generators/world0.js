/** Generated practice for the Foundation Realm (Pre-calculus). */
import {
  G,
  M,
  T,
  TRIPLES,
  at,
  cf,
  coef,
  distinct,
  expr,
  frac,
  int,
  mc,
  num,
  nz,
  of,
  ord,
  plus,
  poly,
  vecStr,
  vecTex,
} from './helpers.js';

const SPECIAL = [
  // degrees, radians, sin, cos, tan
  [0, '0', '0', '1', '0'],
  [30, 'pi/6', '1/2', 'sqrt(3)/2', 'sqrt(3)/3'],
  [45, 'pi/4', 'sqrt(2)/2', 'sqrt(2)/2', '1'],
  [60, 'pi/3', 'sqrt(3)/2', '1/2', 'sqrt(3)'],
];
const neg = s => (s === '0' ? s : `-${s}`);
/** An angle in any quadrant with its exact values. */
const angle = r => {
  const [deg, , s, c, t] = of(r, SPECIAL.slice(1)),
    q = int(r, 1, 4);
  const full = [deg, 180 - deg, 180 + deg, 360 - deg][q - 1];
  return {
    q,
    ref: deg,
    deg: full,
    rad: frac(full, 180).replace(/^(-?\d+)/, (m, n) => (n === '1' ? 'pi' : `${n}pi`)),
    sin: q > 2 ? neg(s) : s,
    cos: q === 2 || q === 3 ? neg(c) : c,
    tan: q % 2 ? t : neg(t),
  };
};

export default {
  'numbers': [
    G([1], r => {
      const [b, d] = distinct(2, () => int(r, 2, 9)),
        a = int(r, 1, 8),
        c = nz(r, -7, 7);
      return num(
        `Calculate exactly: $\\dfrac{${a}}{${b}}${c < 0 ? '-' : '+'}\\dfrac{${Math.abs(c)}}{${d}}$`,
        frac(a * d + c * b, b * d),
        `Use the common denominator ${b * d}: $\\frac{${a * d}${plus(c * b)}}{${b * d}}$, then simplify.`,
        { hint: 'Find a common denominator first.', check: `${a}/${b}+(${c})/${d}` },
      );
    }),
    G([1, 2], r => {
      const a = int(r, -8, 4),
        b = a + int(r, 3, 9),
        [l, rr] = [of(r, ['(', '[']), of(r, [')', ']'])];
      return num(
        `Write the set of all $x$ with $${a}${l === '(' ? '<' : '\\le'} x${rr === ')' ? '<' : '\\le'} ${b}$ as an interval.`,
        `${l}${a},${b}${rr}`,
        `Square brackets include an endpoint, round brackets leave it out.`,
        { hint: 'Look at each inequality sign: does it allow equality?' },
      );
    }),
    G([2, 3], r => {
      const a = int(r, -6, 6),
        c = int(r, 1, 6);
      return num(
        `Solve $|x${a ? plus(-a) : ''}|<${c}$. Give an interval.`,
        `(${a - c},${a + c})`,
        `$x$ lies within ${c} of ${a}: from ${a - c} to ${a + c}, endpoints not included.`,
        { hint: `Read it as "the distance from $x$ to ${a} is less than ${c}".` },
      );
    }),
  ],
  'exponents-radicals': [
    G([1], r => {
      const [a, b, c] = [int(r, 2, 8), int(r, 2, 8), int(r, 2, 9)];
      return expr(
        `Write as a single power of $x$: $\\dfrac{x^{${a}}\\cdot x^{${b}}}{x^{${c}}}$`,
        `x^(${a + b - c})`,
        `Add exponents when multiplying, subtract when dividing: $${a}+${b}-${c}=${a + b - c}$.`,
        { check: `x^${a}*x^${b}/x^${c}` },
      );
    }),
    G([2], r => {
      const b = of(r, [2, 3, 4, 5]),
        n = b > 3 ? 2 : of(r, [2, 3]),
        m = nz(r, -2, 3),
        base = b ** n,
        p = Math.abs(m);
      return num(
        `Evaluate $${base}^{${frac(m, n)}}$ exactly.`,
        m < 0 ? frac(1, b ** p) : b ** p,
        `$${n === 2 ? '\\sqrt' : `\\sqrt[${n}]`}{${base}}=${b}$, then raise to the power ${m}.`,
        { hint: 'Take the root first, then the power.', check: `${base}^(${m}/${n})` },
      );
    }),
    G([3], r => {
      const a = int(r, 2, 6),
        b = int(r, 1, 3),
        c = int(r, 1, 4),
        m = int(r, 2, 3);
      return expr(
        `Simplify to a single power: $\\dfrac{\\left(x^{${a}}\\right)^{${m}}}{\\sqrt{x^{${2 * b + 1}}}\\cdot x^{${c}}}$ for $x>0$.`,
        `x^(${frac(2 * (a * m - c) - (2 * b + 1), 2)})`,
        `The exponent is $${a * m}-\\frac{${2 * b + 1}}2-${c}$.`,
        {
          hint: 'Write the root as a fractional exponent.',
          check: `(x^${a})^${m}/(sqrt(x^${2 * b + 1})*x^${c})`,
          opts: { positive: true },
        },
      );
    }),
  ],
  'algebra': [
    G([1], r => {
      const [a, b, c, d] = [int(r, 1, 4), nz(r, -7, 7), int(r, 1, 4), nz(r, -7, 7)];
      return num(
        `Expand $(${poly([a, b])})(${poly([c, d])})$. What is the coefficient of $x$?`,
        a * d + b * c,
        `The $x$ terms are $${cf(a * d)}x$ and $${cf(b * c)}x$. In full: $${T(poly([a * c, a * d + b * c, b * d]))}$.`,
        { hint: 'Two of the four products contain a single $x$.' },
      );
    }),
    G([1, 2], r => {
      const [p, q] = distinct(2, () => nz(r, -8, 8));
      return num(
        `Factor $${T(poly([1, p + q, p * q]))}=(x+p)(x+q)$. Give $p$ and $q$ as a set.`,
        `{${p},${q}}`,
        `You need two numbers with product ${p * q} and sum ${p + q}.`,
        { hint: 'Look for two numbers from their product and their sum.' },
      );
    }),
    G([3], r => {
      const a = int(r, 2, 7),
        b = nz(r, -6, 6);
      const top = poly([1, 0, -a * a]),
        bottom = poly([1, b - a, -a * b]);
      if (b === a || b === -a)
        return num(
          `Simplify $\\dfrac{${T(top)}}{x-${a}}$ and evaluate the result at $x=${a}$.`,
          2 * a,
          `The factor $x-${a}$ cancels and leaves $x+${a}$.`,
          { check: `lim((x^2-${a * a})/(x-${a}), x, ${a})` },
        );
      return expr(
        `Simplify $\\dfrac{${T(top)}}{${T(bottom)}}$ for $x\\ne${a}$, by cancelling a common factor.`,
        `(x+${a})/(${poly([1, b])})`,
        `$\\frac{(x-${a})(x+${a})}{(x-${a})(${T(poly([1, b]))})}$.`,
        { hint: 'The top is a difference of squares.', check: `(x^2-${a * a})/(${bottom})` },
      );
    }),
  ],
  'equations': [
    G([1], r => {
      const x = nz(r, -8, 8),
        a = int(r, 3, 8),
        c = int(r, 1, a - 1),
        b = int(r, -9, 9),
        d = a * x + b - c * x;
      return num(
        `Solve $${T(poly([a, b]))}=${T(poly([c, d]))}$.`,
        x,
        `Collect the terms: $${cf(a - c)}x=${d - b}$, so $x=${x}$.`,
        { hint: 'Bring the $x$ terms to one side and the numbers to the other.' },
      );
    }),
    G([2], r => {
      const [p, q] = distinct(2, () => int(r, -7, 7));
      return num(
        `Find all solutions of $${T(poly([1, -(p + q), p * q]))}=0$. Write them as a set.`,
        `{${p},${q}}`,
        `It factors as $${p ? `(x${plus(-p)})` : 'x'}${q ? `(x${plus(-q)})` : 'x'}=0$.`,
        { hint: 'Factor, then set each factor equal to 0.' },
      );
    }),
    G([3], r => {
      const [p, q] = distinct(2, () => int(r, -6, 6)).sort((a, b) => a - b),
        inside = r() < 0.5;
      return num(
        `Solve $${T(poly([1, -(p + q), p * q]))}${inside ? '<' : '\\ge'}0$ in interval notation.`,
        inside ? `(${p},${q})` : `(-inf,${p}] U [${q},inf)`,
        `The parabola opens upwards with zeros ${p} and ${q}, so it is negative exactly between them.`,
        { hint: 'Find the zeros and sketch the parabola.' },
      );
    }),
  ],
  'coordinate-geometry': [
    G([1], r => {
      const x1 = int(r, -5, 5),
        y1 = int(r, -5, 5),
        dx = nz(r, -6, 6),
        dy = int(r, -8, 8);
      return num(
        `Find the slope of the line through $(${x1},${y1})$ and $(${x1 + dx},${y1 + dy})$.`,
        frac(dy, dx),
        `$\\frac{${y1 + dy}-(${y1})}{${x1 + dx}-(${x1})}=\\frac{${dy}}{${dx}}$.`,
        { hint: 'Rise over run.' },
      );
    }),
    G([1, 2], r => {
      const [a, b, c] = of(r, TRIPLES),
        x = int(r, -5, 5),
        y = int(r, -5, 5),
        s = of(r, [1, -1]);
      return num(
        `How far is $(${x},${y})$ from $(${x + a},${y + s * b})$?`,
        c,
        `$\\sqrt{${a}^2+${b}^2}=${c}$.`,
        { hint: 'The differences in $x$ and $y$ are the legs of a right triangle.' },
      );
    }),
    G([2, 3], r => {
      const h = nz(r, -6, 6),
        k = nz(r, -6, 6),
        R = int(r, 2, 7),
        c = h * h + k * k - R * R;
      return num(
        `Find the radius of the circle $x^2+y^2${plus(-2 * h)}x${plus(-2 * k)}y${c ? plus(c) : ''}=0$.`,
        R,
        `Completing the squares gives $(x${plus(-h)})^2+(y${plus(-k)})^2=${R * R}$.`,
        { hint: 'Complete the square in $x$ and in $y$.' },
      );
    }),
  ],
  'functions': [
    G([1], r => {
      const cs = [nz(r, -3, 3), int(r, -5, 5), int(r, -6, 6)],
        x = int(r, -4, 4);
      return num(
        `If $f(x)=${T(poly(cs))}$, find $f(${x})$.`,
        at(cs, x),
        `Replace every $x$ by $(${x})$: $${cs[0]}\\cdot${x * x}${plus(cs[1] * x)}${plus(cs[2])}$.`,
        {
          hint: 'Put the input in brackets, especially when it is negative.',
          check: `${cs[0]}*(${x})^2+(${cs[1]})*(${x})+(${cs[2]})`,
        },
      );
    }),
    G([2], r => {
      const a = int(r, 1, 5),
        k = int(r, -6, 6),
        flip = r() < 0.5;
      return num(
        `Find the domain of $f(x)=\\sqrt{${T(poly(flip ? [-a, a * k] : [a, -a * k]))}}$ as an interval.`,
        flip ? `(-inf,${k}]` : `[${k},inf)`,
        `The inside must not be negative: ${flip ? `$x\\le${k}$` : `$x\\ge${k}$`}.`,
        { hint: 'Under an even root the inside must be at least 0.' },
      );
    }),
    G([3], r => {
      const a = int(r, 1, 4),
        b = int(r, -5, 5);
      return expr(
        `For $f(x)=${T(poly([a, b, 0]))}$, simplify $\\dfrac{f(x+h)-f(x)}h$ for $h\\neq0$.`,
        `${poly([2 * a, b])}+${a === 1 ? '' : a}h`,
        `$f(x+h)-f(x)=${2 * a}xh+${cf(a)}h^2${b ? plus(b).replace(/1$/, m => (Math.abs(b) === 1 ? '' : m)) + 'h' : ''}$. Divide by $h$.`,
        {
          hint: 'Expand $f(x+h)$ carefully. Every term without $h$ cancels.',
          check: `(${a}*(x+h)^2+(${b})*(x+h)-(${a}*x^2+(${b})*x))/h`,
        },
      );
    }),
  ],
  'composition': [
    G([1], r => {
      const [a, b, c, k] = [nz(r, -4, 4), int(r, -5, 5), int(r, -5, 5), int(r, -3, 3)],
        g = k * k + c;
      return num(
        `Let $f(x)=${T(poly([a, b]))}$ and $g(x)=${T(poly([1, 0, c]))}$. Find $f(g(${k}))$.`,
        a * g + b,
        `First $g(${k})=${g}$, then $f(${g})=${a * g + b}$.`,
        { hint: 'Work from the inside out.' },
      );
    }),
    G([2], r => {
      const a = int(r, 2, 6),
        b = nz(r, -9, 9);
      return expr(
        `Find $f^{-1}(x)$ for $f(x)=${T(poly([a, b]))}$.`,
        `(x${plus(-b)})/${a}`,
        `Solve $y=${T(poly([a, b]))}$ for $x$: ${b < 0 ? 'add' : 'subtract'} ${Math.abs(b)}, then divide by ${a}.`,
        { hint: 'Undo the steps in the opposite order.', check: `(x-(${b}))/${a}` },
      );
    }),
    G([3], r => {
      const [a, b, c] = [nz(r, -3, 3), nz(r, -4, 4), int(r, -5, 5)];
      return expr(
        `Let $f(x)=${T(poly([1, 0, c]))}$ and $g(x)=${T(poly([a, b]))}$. Write $f(g(x))-g(f(x))$ in terms of $x$.`,
        poly([a * a - a, 2 * a * b, b * b + c - a * c - b]),
        `$f(g(x))=(${T(poly([a, b]))})^2${c ? plus(c) : ''}$ and $g(f(x))=${a}(${T(poly([1, 0, c]))})${plus(b)}$.`,
        { check: `(${a}*x+(${b}))^2+(${c})-(${a}*(x^2+(${c}))+(${b}))` },
      );
    }),
  ],
  'piecewise-transform': [
    G([1], r => {
      const c = int(r, -2, 3),
        a = nz(r, -3, 3),
        b = int(r, -4, 4),
        x = c + int(r, -2, 2),
        low = x < c;
      return num(
        `Let $f(x)=\\begin{cases}x^2&x<${c}\\\\ ${T(poly([a, b]))}&x\\ge${c}\\end{cases}$. Find $f(${x})$.`,
        low ? x * x : a * x + b,
        `${x} ${low ? 'is less than' : 'is not less than'} ${c}, so use the ${low ? 'first' : 'second'} line.`,
        { hint: 'Decide which line applies before you calculate.' },
      );
    }),
    G([1, 2], r => {
      const h = nz(r, -6, 6),
        k = nz(r, -6, 6),
        v = (a, b) => `$(${a},${b})$`;
      return mc(
        `Where is the vertex of $y=(x${plus(-h)})^2${plus(k)}$?`,
        [
          v(h, k),
          `The graph of $x^2$ moves ${Math.abs(h)} ${h > 0 ? 'right' : 'left'} and ${Math.abs(k)} ${k > 0 ? 'up' : 'down'}.`,
        ],
        [
          [v(-h, k), 'Inside changes act the other way round: the bracket is 0 at the vertex.'],
          [v(h, -k), 'The outside number moves the graph exactly as its sign says.'],
          [v(-h, -k), 'Both signs are reversed.'],
          [v(k, h), 'Horizontal and vertical are swapped.'],
        ],
        `The square is smallest when $x=${h}$.`,
      );
    }),
    G([3], r => {
      const [a, x0, y0] = [of(r, [2, 3, -2]), int(r, 1, 6), int(r, 1, 8)],
        h = nz(r, -4, 4),
        k = nz(r, -5, 5);
      return num(
        `The point $(${x0},${y0})$ is on the graph of $y=f(x)$. Which point is then on the graph of $y=${a}f(x${plus(-h)})${plus(k)}$? Write <x,y>.`,
        vecStr([x0 + h, a * y0 + k]),
        `The input must satisfy $x${plus(-h)}=${x0}$, so $x=${x0 + h}$. The output is $${a}\\cdot${y0}${plus(k)}$.`,
        { hint: 'Which $x$ makes the inside equal to the old input?' },
      );
    }),
  ],
  'poly-rational': [
    G([1, 2], r => {
      const cs = [int(r, 1, 3), int(r, -4, 4), int(r, -4, 4), int(r, -5, 5)],
        c = nz(r, -2, 2);
      return num(
        `What is the remainder when $${T(poly(cs))}$ is divided by $x${plus(-c)}$?`,
        at(cs, c),
        `By the remainder theorem it is the value at $x=${c}$.`,
        { hint: 'You do not need long division.' },
      );
    }),
    G([1, 2], r => {
      const a = nz(r, -8, 8),
        b = int(r, 2, 5),
        n = int(r, 1, 3),
        m = n + int(r, 0, 1);
      return num(
        `Find the horizontal asymptote of $f(x)=\\dfrac{${T(poly([a, ...Array(n - 1).fill(0), int(r, 1, 9)]))}}{${T(poly([b, ...Array(m - 1).fill(0), -int(r, 1, 9)]))}}$. Give the value of $y$.`,
        m > n ? 0 : frac(a, b),
        m > n
          ? 'The bottom has the higher degree, so the fraction tends to 0.'
          : `Equal degrees: compare the leading coefficients.`,
        { hint: 'Compare the degrees of top and bottom.' },
      );
    }),
    G([3], r => {
      const [p, q, s] = distinct(3, () => int(r, -5, 5));
      return num(
        `The function $f(x)=\\dfrac{${T(poly([1, -(p + s), p * s]))}}{${T(poly([1, -(p + q), p * q]))}}$ has one vertical asymptote $x=a$ and one hole. Find $a$.`,
        q,
        `Factor: $\\frac{(x${plus(-p)})(x${plus(-s)})}{(x${plus(-p)})(x${plus(-q)})}$. The factor with ${p} cancels and leaves a hole there.`,
        { hint: 'Factor top and bottom and cancel.' },
      );
    }),
  ],
  'exponentials': [
    G([1], r => {
      const b = of(r, [2, 3, 5]),
        x = int(r, -3, 4),
        a = int(r, -4, 4);
      return num(
        `Solve $${b}^{${T(poly([1, a]))}}=${b ** Math.abs(x + a) === 1 ? 1 : x + a < 0 ? `\\frac1{${b ** -(x + a)}}` : b ** (x + a)}$.`,
        x,
        `The right side is $${b}^{${x + a}}$, so $${T(poly([1, a]))}=${x + a}$.`,
        { hint: `Write the right side as a power of ${b}.` },
      );
    }),
    G([2], r => {
      const P = 100 * int(r, 1, 9),
        D = int(r, 2, 6),
        n = int(r, 2, 5);
      return num(
        `A colony of ${P} cells doubles every ${D} hours. How many cells are there after ${D * n} hours?`,
        P * 2 ** n,
        `${n} doublings: $${P}\\cdot2^{${n}}$.`,
        { hint: 'How many doubling times have passed?', check: `${P}*2^(${D * n}/${D})` },
      );
    }),
    G([3], r => {
      const a = int(r, 2, 9),
        b = of(r, [2, 3, 4]),
        x1 = int(r, 1, 2),
        x2 = x1 + int(r, 1, 2);
      return expr(
        `An exponential function $f(x)=a\\,b^x$ (with $b>0$) satisfies $f(${x1})=${a * b ** x1}$ and $f(${x2})=${a * b ** x2}$. Find $f(x)$.`,
        `${a}*${b}^x`,
        `Dividing gives $b^{${x2 - x1}}=${b ** (x2 - x1)}$, so $b=${b}$ and $a=${a}$.`,
        { hint: 'Divide one equation by the other.' },
      );
    }),
  ],
  'logarithms': [
    G([1], r => {
      const b = of(r, [2, 3, 4, 5, 10]),
        k = nz(r, -3, 4),
        x = b ** Math.abs(k);
      return num(
        `Evaluate $\\log_{${b}}${k < 0 ? `\\frac1{${x}}` : x}$.`,
        k,
        `$${b}^{${k}}=${k < 0 ? `\\frac1{${x}}` : x}$.`,
        { hint: `Which power of ${b} gives this number?`, check: `log(${k < 0 ? `1/${x}` : x}, ${b})` },
      );
    }),
    G([2], r => {
      const [p, q, s] = [int(r, -3, 5), int(r, -3, 5), int(r, 2, 4)];
      return num(
        `Suppose $\\ln A=${p}$ and $\\ln B=${q}$. Find $\\ln\\dfrac{A^{${s}}}B$.`,
        s * p - q,
        `$${s}\\ln A-\\ln B=${s * p}-(${q})$.`,
        { hint: 'Powers come out as factors, division becomes subtraction.' },
      );
    }),
    G([3], r => {
      const a = int(r, 2, 5),
        b = int(r, 2, 4);
      return expr(
        `Write as a single logarithm $\\ln(\\dots)$ for $x>0$ and give what goes in the brackets: $${a}\\ln x-\\ln(x+${b})+\\ln ${b}$`,
        `${b}x^${a}/(x+${b})`,
        `Factors in front become exponents, minus becomes division, plus becomes multiplication.`,
        { check: `exp(${a}*ln(x)-ln(x+${b})+ln(${b}))`, opts: { positive: true } },
      );
    }),
  ],
  'exp-log-equations': [
    G([1], r => {
      const k = int(r, 2, 6),
        c = int(r, 2, 12);
      return num(
        `Solve $e^{${k}x}=${c}$. Give the exact answer.`,
        `ln(${c})/${k}`,
        `Take $\\ln$ of both sides: $${k}x=\\ln${c}$.`,
        { hint: 'Apply the inverse of the exponential.', check: `root(exp(${k}*x)-${c}, x, -5, 5)` },
      );
    }),
    G([2], r => {
      const b = of(r, [2, 3, 5]),
        k = int(r, 1, 3),
        a = int(r, -8, 8);
      return num(
        `Solve $\\log_{${b}}(x${a ? plus(a) : ''})=${k}$.`,
        b ** k - a,
        `$x${a ? plus(a) : ''}=${b}^{${k}}=${b ** k}$.`,
        { hint: 'Rewrite the equation in exponential form.' },
      );
    }),
    G([3], r => {
      const s = int(r, 1, 6),
        k = int(r, 1, 7),
        big = s + k;
      return num(
        `Solve $\\ln x+\\ln(x+${k})=\\ln${s * big}$. Check your solutions.`,
        s,
        `$x(x+${k})=${s * big}$ has the roots ${s} and ${-big}. Only ${s} is in the domain, since $\\ln x$ needs $x>0$.`,
        { hint: 'Combine the logarithms, solve, then test each root in the original equation.' },
      );
    }),
  ],
  'unit-circle': [
    G([1], r => {
      const d = 15 * int(r, 1, 23),
        p = frac(d, 180);
      return num(
        `Convert $${d}^\\circ$ to radians. Give the exact value.`,
        p.includes('/') ? p.replace('/', 'pi/') : `${p}pi`,
        `Multiply by $\\frac{\\pi}{180}$ and simplify.`,
        { hint: '$180^\\circ=\\pi$.', check: `${d}*pi/180` },
      );
    }),
    G([2], r => {
      const a = angle(r),
        f = of(r, ['sin', 'cos']);
      return num(
        `Find the exact value of $\\${f}\\left(${T(a.rad)}\\right)$.`,
        a[f],
        `The angle is in quadrant ${a.q} with reference angle ${a.ref}°, so the value is ${a[f][0] === '-' ? 'negative' : 'positive'}.`,
        { hint: 'Find the quadrant and the reference angle.', check: `${f}(${a.deg}*pi/180)` },
      );
    }),
    G([3], r => {
      const a = angle(r),
        k = int(r, 1, 2) * (r() < 0.5 ? -1 : 1),
        deg = a.deg + 360 * k,
        p = frac(deg, 180),
        rad = p.includes('/') ? p.replace('/', 'pi/') : `${p}pi`;
      return num(
        `Find the exact value of $\\tan\\left(${T(rad)}\\right)$.`,
        a.tan,
        `Remove full turns: the angle ends at ${a.deg}°, in quadrant ${a.q}.`,
        { hint: 'Add or subtract full turns of $2\\pi$ first.', check: `tan(${deg}*pi/180)` },
      );
    }),
  ],
  'trig-graphs': [
    G([1], r => {
      const A = int(r, 2, 6),
        B = int(r, 2, 6),
        f = of(r, ['sin', 'cos']);
      return num(
        `What is the period of $y=${A}\\${f}(${B}x)$?`,
        `2pi/${B}`,
        `One cycle is complete when $${B}x=2\\pi$.`,
        { hint: 'The factor inside speeds the wave up.' },
      );
    }),
    G([1, 2], r => {
      const A = nz(r, -5, 5),
        D = int(r, -5, 5),
        B = int(r, 1, 4),
        max = r() < 0.5;
      return num(
        `What is the ${max ? 'largest' : 'smallest'} value of $y=${cf(A)}\\sin(${cf(B)}x)${D ? plus(D) : ''}$?`,
        D + (max ? 1 : -1) * Math.abs(A),
        `The sine term swings between $-${Math.abs(A)}$ and $${Math.abs(A)}$ around the midline ${D}.`,
        { hint: 'Midline plus or minus the amplitude.' },
      );
    }),
    G([3], r => {
      const max = int(r, 3, 12),
        min = max - 2 * int(r, 1, 5),
        P = of(r, [4, 6, 8, 12]);
      return expr(
        `A tide is highest (${max} m) at $t=0$, lowest (${min} m) at $t=${P / 2}$ hours. Write a cosine model for the depth in terms of $t$.`,
        `${(max - min) / 2}cos(${coef(2, P)}pi*t)+(${(max + min) / 2})`,
        `Amplitude ${(max - min) / 2}, midline ${(max + min) / 2}, period ${P}.`,
        {
          hint: 'Find the amplitude, the midline and the period one after the other.',
          check: `${(max - min) / 2}*cos(2*pi*t/${P})+(${(max + min) / 2})`,
        },
      );
    }),
  ],
  'trig-identities': [
    G([1, 2], r => {
      const [a, b, c] = of(r, TRIPLES.slice(0, 4)),
        q2 = r() < 0.5;
      return num(
        `$\\sin x=\\frac{${a}}{${c}}$ and $x$ is in quadrant ${q2 ? 'II' : 'I'}. Find $\\cos x$.`,
        frac(q2 ? -b : b, c),
        `$\\cos^2x=1-\\frac{${a * a}}{${c * c}}=\\frac{${b * b}}{${c * c}}$, and cosine is ${q2 ? 'negative' : 'positive'} there.`,
        { hint: 'Use $\\sin^2x+\\cos^2x=1$, then choose the sign from the quadrant.' },
      );
    }),
    G([2, 3], r => {
      const [a, b, c] = of(r, TRIPLES.slice(0, 4)),
        s = r() < 0.5;
      return num(
        `$x$ is an acute angle with $\\sin x=\\frac{${a}}{${c}}$. Find $\\${s ? 'sin' : 'cos'}2x$.`,
        s ? frac(2 * a * b, c * c) : frac(b * b - a * a, c * c),
        s
          ? `$2\\sin x\\cos x=2\\cdot\\frac{${a}}{${c}}\\cdot\\frac{${b}}{${c}}$.`
          : `$\\cos^2x-\\sin^2x=\\frac{${b * b}-${a * a}}{${c * c}}$.`,
        {
          hint: 'Find $\\cos x$ first, then use a double-angle formula.',
          check: `${s ? 'sin' : 'cos'}(2*asin(${a}/${c}))`,
        },
      );
    }),
  ],
  'inverse-trig': [
    G([1, 2], r => {
      const [f, v, ans] = of(r, [
        ['arcsin', '1/2', 'pi/6'],
        ['arcsin', '-1/2', '-pi/6'],
        ['arcsin', 'sqrt(3)/2', 'pi/3'],
        ['arcsin', '-1', '-pi/2'],
        ['arcsin', '-sqrt(2)/2', '-pi/4'],
        ['arccos', '1/2', 'pi/3'],
        ['arccos', '-1/2', '2pi/3'],
        ['arccos', '-sqrt(3)/2', '5pi/6'],
        ['arccos', '0', 'pi/2'],
        ['arccos', '-1', 'pi'],
        ['arccos', '-sqrt(2)/2', '3pi/4'],
        ['arctan', '1', 'pi/4'],
        ['arctan', '-1', '-pi/4'],
        ['arctan', 'sqrt(3)', 'pi/3'],
        ['arctan', '-sqrt(3)', '-pi/3'],
        ['arctan', '0', '0'],
      ]);
      return num(
        `Find the exact value of $\\${f}\\left(${T(v)}\\right)$.`,
        ans,
        `It is the angle in the allowed range (${f === 'arccos' ? '$0$ to $\\pi$' : '$-\\frac\\pi2$ to $\\frac\\pi2$'}) whose ${{ arcsin: 'sine', arccos: 'cosine', arctan: 'tangent' }[f]} is $${T(v)}$.`,
        { hint: 'Remember the range of the inverse function.', check: `a${f.slice(3)}(${v})` },
      );
    }),
    G([3], r => {
      const [a, b, c] = of(r, TRIPLES.slice(0, 4)),
        s = r() < 0.5;
      return num(
        `Find $\\${s ? 'sin' : 'cos'}\\left(\\arctan\\frac{${a}}{${b}}\\right)$ exactly.`,
        frac(s ? a : b, c),
        `Draw a right triangle with legs ${a} and ${b}. Its hypotenuse is ${c}.`,
        { hint: 'Draw a right triangle with this angle.', check: `${s ? 'sin' : 'cos'}(atan(${a}/${b}))` },
      );
    }),
  ],
  'sequences-sums': [
    G([1], r => {
      const a = int(r, -5, 8),
        d = nz(r, -4, 6),
        n = int(r, 10, 40);
      return num(
        `An arithmetic sequence starts $${a},\\ ${a + d},\\ ${a + 2 * d},\\dots$ Find its ${ord(n)} term.`,
        a + (n - 1) * d,
        `$${a}+${n - 1}\\cdot(${d})$.`,
        { hint: 'How many steps are there from the first term?' },
      );
    }),
    G([2], r => {
      const a = int(r, 1, 6),
        d = int(r, 1, 5),
        n = int(r, 8, 20);
      return num(
        `Evaluate $\\displaystyle\\sum_{k=1}^{${n}}(${T(poly([d, a - d], 'k'))})$.`,
        (n * (2 * a + (n - 1) * d)) / 2,
        `First term ${a}, last term ${a + (n - 1) * d}, ${n} terms: $\\frac{${n}(${a}+${a + (n - 1) * d})}2$.`,
        {
          hint: 'Number of terms times the average of the first and last.',
          check: `series(${d}*n+(${a - d}), n, 1, ${n})`,
        },
      );
    }),
    G([2, 3], r => {
      const a = int(r, 1, 6),
        q = of(r, [2, 3, -2]),
        n = int(r, 4, 7),
        s = (a * (1 - q ** n)) / (1 - q);
      return num(
        `Evaluate $\\displaystyle\\sum_{k=0}^{${n - 1}}${a === 1 ? '' : a + '\\cdot'}(${q})^k$.`,
        s,
        `Geometric with ${n} terms: $${a}\\cdot\\frac{1-(${q})^{${n}}}{1-(${q})}$.`,
        {
          hint: 'Count the terms carefully: the sum starts at 0.',
          check: `series(${a}*(${q})^n, n, 0, ${n - 1})`,
        },
      );
    }),
  ],
  'vectors-parametric': [
    G([1], r => {
      const [a, b, c] = of(r, TRIPLES),
        s = of(r, [1, -1]),
        t = of(r, [1, -1]);
      return num(`Find the length of $${vecTex([s * a, t * b])}$.`, c, `$\\sqrt{${a * a}+${b * b}}$.`, {
        hint: 'Pythagoras.',
      });
    }),
    G([1, 2], r => {
      const u = [int(r, -5, 5), int(r, -5, 5)],
        v = [int(r, -5, 5), nz(r, -5, 5)],
        k = of(r, [2, 3, -2]);
      return num(
        `Compute $${vecTex(u)}${k < 0 ? '-' : '+'}${Math.abs(k)}${vecTex(v)}$. Write <a,b>.`,
        vecStr(u.map((x, i) => x + k * v[i])),
        'Scale the second vector, then add component by component.',
      );
    }),
    G([2, 3], r => {
      const a = int(r, 2, 4),
        b = int(r, -4, 4),
        c = int(r, -4, 4);
      return expr(
        `Eliminate $t$ from $x=${T(poly([1, b], 't'))},\\ y=${T(poly([a, 0, c], 't'))}$. Write $y$ in terms of $x$.`,
        `${a}(x${b ? plus(-b) : ''})^2${c ? plus(c) : ''}`,
        `$t=x${b ? plus(-b) : ''}$.`,
        { hint: 'Solve the first equation for $t$.', check: `${a}*(x-(${b}))^2+(${c})` },
      );
    }),
  ],
};
