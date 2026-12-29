/** Generated practice for the Infinite Expanse (Calculus II). */
import {
  G,
  T,
  TRIPLES,
  cf,
  distinct,
  expr,
  frac,
  int,
  mc,
  num,
  nz,
  of,
  pcf,
  plus,
  poly,
  tf,
  vecStr,
} from './helpers.js';

const shift = (v, a) => (a ? `${v}${plus(-a)}` : v);
const fact = n => (n < 2 ? 1 : n * fact(n - 1));
/** p/q times pi as plain text. */
const piFrac = (n, d = 1) => {
  const f = frac(n, d),
    [a, b] = f.split('/');
  return `${a === '1' ? '' : a === '-1' ? '-' : a}pi${b ? `/${b}` : ''}`;
};
const pw = (x, n) => (n === 1 ? x : `${x}^{${n}}`);
const CONV = 'It converges',
  DIV = 'It diverges';

export default {
  'by-parts': [
    G([1, 2], r => {
      const a = nz(r, -5, 5),
        v = int(r, 0, 2),
        k = Math.abs(a) + 1;
      const [f, F, chk, why] = [
        [
          `xe^{${cf(a)}x}`,
          `x e^(${a}x)/(${a})-e^(${a}x)/${a * a}`,
          `x*exp(${a}*x)`,
          `$u=x$, $dv=e^{${cf(a)}x}dx$.`,
        ],
        [
          `x\\cos(${k}x)`,
          `x sin(${k}x)/${k}+cos(${k}x)/${k * k}`,
          `x*cos(${k}*x)`,
          `$u=x$, $dv=\\cos(${k}x)\\,dx$.`,
        ],
        [
          `x\\sin(${k}x)`,
          `-x cos(${k}x)/${k}+sin(${k}x)/${k * k}`,
          `x*sin(${k}*x)`,
          `$u=x$, $dv=\\sin(${k}x)\\,dx$.`,
        ],
      ][v];
      const lib = F.replace(/x (e|sin|cos)/g, 'x*$1').replace(/(\d)x\)/g, '$1*x)');
      return expr(`Find $\\displaystyle\\int ${f}\\,dx$.`, `${F}+C`, why, {
        hint: 'Let $u=x$, because its derivative is simpler.',
        opts: { constant: true },
        check: `deriv(${lib}, x) == ${chk}`,
      });
    }),
    G([2, 3], r => {
      const n = int(r, 1, 5);
      return expr(
        `Find $\\displaystyle\\int ${pw('x', n)}\\ln x\\,dx$ for $x>0$.`,
        `x^${n + 1}ln(x)/${n + 1}-x^${n + 1}/${(n + 1) ** 2}+C`,
        `$u=\\ln x$, $dv=${pw('x', n)}\\,dx$. Then $\\int v\\,du=\\int\\frac{x^{${n}}}{${n + 1}}dx$.`.replace(
          'x^{1}',
          'x',
        ),
        {
          hint: 'The logarithm is $u$: you can differentiate it but not easily integrate it.',
          opts: { constant: true, positive: true },
          check: `deriv(x^${n + 1}*ln(x)/${n + 1}-x^${n + 1}/${(n + 1) ** 2}, x) == x^${n}*ln(x)`,
        },
      );
    }),
    G([3], r => {
      const a = int(r, 1, 4),
        b = int(r, 1, 3);
      return num(
        `Evaluate $\\displaystyle\\int_0^{${b}}${cf(a)}xe^{-x}\\,dx$ exactly.`,
        `${a}-${a * (b + 1)}e^(-${b})`,
        `$\\big[-${cf(a)}(x+1)e^{-x}\\big]_0^{${b}}$.`,
        { hint: 'Integrate by parts with $u=x$.', check: `int(${a}*x*exp(-x), x, 0, ${b})` },
      );
    }),
  ],
  'trig-integrals': [
    G([1, 2], r => {
      const m = int(r, 2, 6),
        sin = r() < 0.5;
      return expr(
        `Find $\\displaystyle\\int\\${sin ? 'sin' : 'cos'}^{${m}}x\\,\\${sin ? 'cos' : 'sin'} x\\,dx$.`,
        `${sin ? '' : '-'}${sin ? 'sin' : 'cos'}(x)^${m + 1}/${m + 1}+C`,
        `$u=\\${sin ? 'sin' : 'cos'} x$, $du=${sin ? '' : '-'}\\${sin ? 'cos' : 'sin'} x\\,dx$.`,
        {
          hint: 'One factor is the derivative of the other function.',
          opts: { constant: true },
          check: `deriv(${sin ? '' : '-'}${sin ? 'sin' : 'cos'}(x)^${m + 1}/${m + 1}, x) == ${sin ? 'sin' : 'cos'}(x)^${m}*${sin ? 'cos' : 'sin'}(x)`,
        },
      );
    }),
    G([2, 3], r => {
      const m = int(r, 0, 4),
        n = of(r, [3, 5]);
      const ans = n === 3 ? frac(2, (m + 1) * (m + 3)) : frac(8, (m + 1) * (m + 3) * (m + 5));
      return num(
        `Evaluate $\\displaystyle\\int_0^{\\pi/2}${m ? `\\sin^{${m}}x\\,`.replace('^{1}x', ' x') : ''}\\cos^{${n}}x\\,dx$.`,
        ans,
        `Save one cosine and write $\\cos^{${n - 1}}x=(1-\\sin^2x)${n === 5 ? '^2' : ''}$. With $u=\\sin x$: $\\int_0^1${m ? pw('u', m) : ''}(1-u^2)${n === 5 ? '^2' : ''}du$.`,
        {
          hint: 'The power of cosine is odd: save one factor.',
          check: `int(sin(x)^${m}*cos(x)^${n}, x, 0, pi/2)`,
        },
      );
    }),
    G([2], r => {
      const k = int(r, 1, 5),
        sin = r() < 0.5;
      return num(
        `Evaluate $\\displaystyle\\int_0^{\\pi}\\${sin ? 'sin' : 'cos'}^2(${cf(k)}x)\\,dx$.`,
        'pi/2',
        `$\\frac{1${sin ? '-' : '+'}\\cos(${2 * k}x)}2$ has average $\\frac12$ over this interval.`,
        {
          hint: 'Use the power-reducing identity.',
          check: `int(${sin ? 'sin' : 'cos'}(${k}*x)^2, x, 0, pi)`,
        },
      );
    }),
  ],
  'trig-sub': [
    G([1, 2], r => {
      const a = int(r, 2, 9),
        v = int(r, 0, 2);
      const forms = [
        [`\\sqrt{${a * a}-x^2}`, `x=${a}\\sin\\theta`],
        [`\\sqrt{${a * a}+x^2}`, `x=${a}\\tan\\theta`],
        [`\\sqrt{x^2-${a * a}}`, `x=${a}\\sec\\theta`],
      ];
      const reason = [
        '$1-\\sin^2\\theta=\\cos^2\\theta$',
        '$1+\\tan^2\\theta=\\sec^2\\theta$',
        '$\\sec^2\\theta-1=\\tan^2\\theta$',
      ];
      return mc(
        `Which substitution removes the root $${forms[v][0]}$?`,
        [`$${forms[v][1]}$`, `Because ${reason[v]}.`],
        [
          ...forms.map((f, i) => [`$${f[1]}$`, `That one is made for $${forms[i][0]}$.`]),
          [
            `$x=${a * a}${['\\sin', '\\tan', '\\sec'][v]}\\theta$`,
            `The factor must be the root of ${a * a}.`,
          ],
        ],
        'Choose the identity that turns the inside into a perfect square.',
      );
    }),
    G([2], r => {
      const a = int(r, 2, 8);
      return r() < 0.5
        ? expr(
            `Find $\\displaystyle\\int\\frac{dx}{x^2+${a * a}}$.`,
            `arctan(x/${a})/${a}+C`,
            `$x=${a}\\tan\\theta$, or factor out ${a * a} and substitute $u=\\frac x{${a}}$.`,
            {
              opts: { constant: true },
              hint: 'This is an arctangent.',
              check: `deriv(atan(x/${a})/${a}, x) == 1/(x^2+${a * a})`,
            },
          )
        : num(
            `Evaluate $\\displaystyle\\int_0^{${a}}\\sqrt{${a * a}-x^2}\\,dx$ exactly.`,
            piFrac(a * a, 4),
            `It is the area of a quarter disc of radius ${a}.`,
            {
              hint: 'Which shape lies under this graph?',
              check: `int(sqrt(${a * a}-x^2), x, 0, ${a}) @1e-3`,
            },
          );
    }),
    G([3], r => {
      const [a, b, c] = of(r, TRIPLES);
      return num(
        `Evaluate $\\displaystyle\\int_0^{${a}}\\frac{dx}{(x^2+${b * b})^{3/2}}$ exactly.`,
        frac(a, b * b * c),
        `$x=${b}\\tan\\theta$ gives $\\frac1{${b * b}}\\int\\cos\\theta\\,d\\theta=\\frac{\\sin\\theta}{${b * b}}$, and $\\sin\\theta=\\frac{${a}}{${c}}$ at the upper end.`,
        {
          hint: 'Substitute $x=a\\tan\\theta$ and draw the triangle.',
          check: `int(1/(x^2+${b * b})^1.5, x, 0, ${a})`,
        },
      );
    }),
  ],
  'partial-fractions': [
    G([1, 2], r => {
      const [p, q] = distinct(2, () => nz(r, -5, 5)),
        A = nz(r, -5, 5),
        B = nz(r, -5, 5);
      return num(
        `$\\dfrac{${T(poly([A + B, -(A * q + B * p)]))}}{(${shift('x', p)})(${shift('x', q)})}=\\dfrac A{${shift('x', p)}}+\\dfrac B{${shift('x', q)}}$. Find $A$ and $B$. Write <A,B>.`,
        vecStr([A, B]),
        `Cover-up method: put $x=${p}$ for $A$ and $x=${q}$ for $B$.`,
        { hint: 'Multiply out, then choose the values of $x$ that make one term vanish.' },
      );
    }),
    G([2, 3], r => {
      const p = int(r, 1, 5),
        q = p + int(r, 1, 4),
        k = q - p;
      return expr(
        `Find $\\displaystyle\\int\\frac{${k}}{(x+${p})(x+${q})}\\,dx$ for $x>0$.`,
        `ln((x+${p})/(x+${q}))+C`,
        `$\\frac{${k}}{(x+${p})(x+${q})}=\\frac1{x+${p}}-\\frac1{x+${q}}$.`,
        {
          hint: 'Split the fraction first.',
          opts: { constant: true, positive: true },
          check: `deriv(ln((x+${p})/(x+${q})), x) == ${k}/((x+${p})*(x+${q}))`,
        },
      );
    }),
  ],
  'improper': [
    G([1, 2], r => {
      const k = int(r, 1, 6),
        v = int(r, 0, 2),
        p = int(r, 2, 5),
        a = int(r, 1, 3),
        c = int(r, 1, 6);
      return [
        () =>
          num(
            `Evaluate $\\displaystyle\\int_0^\\infty ${cf(c)}e^{-${cf(k)}x}\\,dx$.`,
            frac(c, k),
            `$\\lim_{b\\to\\infty}\\left[-\\frac{${c}}{${k}}e^{-${cf(k)}x}\\right]_0^b=\\frac{${c}}{${k}}$.`,
            {
              hint: 'Integrate up to $b$, then let $b\\to\\infty$.',
              check: `int(${c}*exp(-${k}*x), x, 0, inf)`,
            },
          ),
        () =>
          num(
            `Evaluate $\\displaystyle\\int_{${a}}^\\infty\\frac{${c}}{x^{${p}}}\\,dx$.`,
            frac(c, (p - 1) * a ** (p - 1)),
            `$\\left[-\\frac{${c}}{${cf(p - 1)}${pw('x', p - 1)}}\\right]_{${a}}^\\infty$.`,
            {
              hint: 'Integrate up to $b$, then let $b\\to\\infty$.',
              check: `int(${c}/x^${p}, x, ${a}, inf)`,
            },
          ),
        () =>
          num(
            `Evaluate $\\displaystyle\\int_0^\\infty\\frac{dx}{x^2+${k * k}}$ exactly.`,
            piFrac(1, 2 * k),
            `$\\left[\\frac1{${k}}\\arctan\\frac x{${k}}\\right]_0^\\infty=\\frac1{${k}}\\cdot\\frac\\pi2$.`,
            { hint: 'What does the arctangent approach?', check: `int(1/(x^2+${k * k}), x, 0, inf)` },
          ),
      ][v]();
    }),
    G([2, 3], r => {
      const n = int(r, 1, 7),
        d = of(r, [2, 3, 4, 5]),
        at0 = r() < 0.5,
        conv = at0 ? n < d : n > d,
        p = frac(n, d);
      return mc(
        `Does $\\displaystyle\\int_{${at0 ? 0 : 1}}^{${at0 ? 1 : '\\infty'}}\\frac{dx}{x^{${p}}}$ converge?`,
        [conv ? CONV : DIV, `$p=${p}$ ${at0 ? 'at 0 needs $p<1$' : 'at infinity needs $p>1$'}.`],
        [
          [
            conv ? DIV : CONV,
            `Check the exponent against 1: near 0 the integral converges for $p<1$, at infinity for $p>1$.`,
          ],
          [
            'It depends on the constant of integration',
            'Definite integrals have no constant of integration.',
          ],
        ],
        `The borderline is $p=1$, which diverges at both ends.`,
        { hint: 'Compare $p$ with 1. Which end is the problem?' },
      );
    }),
  ],
  'numerical-integration': [
    G([1, 2], r => {
      const y = Array.from({ length: 5 }, () => int(r, 1, 12)),
        h = of(r, [1, 2, 3]),
        simp = r() < 0.5;
      const s = simp
        ? frac(h * (y[0] + 4 * y[1] + 2 * y[2] + 4 * y[3] + y[4]), 3)
        : frac(h * (y[0] + 2 * y[1] + 2 * y[2] + 2 * y[3] + y[4]), 2);
      return num(
        `A sensor gives these values.\n\n| $x$ | ${[0, 1, 2, 3, 4].map(i => i * h).join(' | ')} |\n|---|---|---|---|---|---|\n| $f(x)$ | ${y.join(' | ')} |\n\nEstimate $\\int_0^{${4 * h}}f(x)\\,dx$ with ${simp ? "Simpson's rule" : 'the trapezoidal rule'} (4 pieces).`,
        s,
        simp
          ? `$\\frac{${h}}3\\,[${y[0]}+4\\cdot${y[1]}+2\\cdot${y[2]}+4\\cdot${y[3]}+${y[4]}]$.`
          : `$\\frac{${h}}2\\,[${y[0]}+2\\cdot${y[1]}+2\\cdot${y[2]}+2\\cdot${y[3]}+${y[4]}]$.`,
        {
          hint: simp
            ? 'Weights 1, 4, 2, 4, 1 and a third of the step.'
            : 'Weights 1, 2, 2, 2, 1 and half of the step.',
        },
      );
    }),
    G([2, 3], r => {
      const K = 12 * int(r, 1, 3),
        L = int(r, 1, 3),
        n = of(r, [2, 5, 10]);
      return num(
        `On an interval of length ${L}, $|f''(x)|\\le${K}$. What error bound does the trapezoidal rule with $n=${n}$ guarantee?`,
        frac(K * L ** 3, 12 * n * n),
        `$\\frac{K(b-a)^3}{12n^2}=\\frac{${K}\\cdot${L ** 3}}{12\\cdot${n * n}}$.`,
        { hint: '$|E_T|\\le\\frac{K(b-a)^3}{12n^2}$' },
      );
    }),
  ],
  'choosing-technique': [
    G([1, 2, 3], r => {
      const a = int(r, 2, 6),
        b = int(r, 1, 9),
        n = int(r, 2, 5);
      const all = {
        sub: ['Substitution', 'the derivative of an inside function is present as a factor'],
        parts: [
          'Integration by parts',
          'it is a product of unlike functions, and one becomes simpler when differentiated',
        ],
        trig: ['Trigonometric identities', 'it consists of powers of sine and cosine'],
        tsub: [
          'Trigonometric substitution',
          'a root of a sum or difference of squares is left and no simple substitution works',
        ],
        frac: ['Partial fractions', 'it is a rational function whose denominator factors'],
      };
      const bank = [
        ['sub', `xe^{x^2+${b}}`],
        ['sub', `\\frac{x}{x^2+${b}}`],
        ['sub', `\\frac{\\ln^{${n}}x}{x}`],
        ['sub', `x\\sqrt{x^2+${b}}`],
        ['sub', `\\frac{e^x}{e^x+${b}}`],
        ['parts', `x^${n}\\ln x`],
        ['parts', `x\\sin(${a}x)`],
        ['parts', `x^2e^{${a}x}`],
        ['parts', `\\arctan(${a}x)`],
        ['parts', `(x+${b})e^{-x}`],
        ['trig', `\\sin^2x\\cos^2x`],
        ['trig', `\\sin^{${2 * n}}x`],
        ['trig', `\\cos^2(${a}x)`],
        ['tsub', `\\frac{1}{x^2\\sqrt{x^2+${a * a}}}`],
        ['tsub', `\\frac{\\sqrt{${a * a}-x^2}}{x^2}`],
        ['tsub', `x^2\\sqrt{${a * a}-x^2}`],
        ['frac', `\\frac{${b}}{x^2-${a * a}}`],
        ['frac', `\\frac{x+${b + 10}}{(x-1)(x+${a})}`],
        ['frac', `\\frac{${b}}{x(x+${a})^2}`],
      ];
      const [k, f] = of(r, bank);
      return mc(
        `Which technique should you try first for $\\displaystyle\\int ${f}\\,dx$?`,
        [all[k][0], `Here ${all[k][1]}.`],
        distinct(4, () =>
          of(
            r,
            Object.keys(all).filter(x => x !== k),
          ),
        ).map(x => [all[x][0], `That is the first choice when ${all[x][1]}.`]),
        'Look for a substitution first. Then ask what kind of expression is left.',
      );
    }),
  ],
  'disks-washers': [
    G([1, 2], r => {
      const a = int(r, 1, 3),
        n = int(r, 1, 3),
        b = int(r, 1, 3);
      return num(
        `The region under $y=${T(poly([a, ...Array(n).fill(0)]))}$ for $0\\le x\\le${b}$ is rotated about the $x$-axis. Find the exact volume.`,
        piFrac(a * a * b ** (2 * n + 1), 2 * n + 1),
        `$\\int_0^{${b}}\\pi\\left(${T(poly([a, ...Array(n).fill(0)]))}\\right)^2dx$.`,
        { hint: 'Each slice is a disk with radius $y$.', check: `pi*int((${a}*x^${n})^2, x, 0, ${b})` },
      );
    }),
    G([2, 3], r => {
      const k = int(r, 1, 4),
        c = int(r, 1, 3);
      return num(
        `The region between $y=${cf(k)}x$ and $y=x^2$ is rotated about the line $y=-${c}$. Find the exact volume.`,
        piFrac(k ** 5 * 2 * 1 + 5 * c * k ** 3, 15),
        `$\\pi\\int_0^{${k}}\\left[(${cf(k)}x+${c})^2-(x^2+${c})^2\\right]dx$.`,
        {
          hint: 'Both radii are distances to the axis.',
          check: `pi*int((${k}*x+${c})^2-(x^2+${c})^2, x, 0, ${k})`,
        },
      );
    }),
  ],
  'shells': [
    G([1, 2], r => {
      const a = int(r, 1, 4),
        n = int(r, 1, 4),
        b = int(r, 1, 3);
      return num(
        `The region under $y=${T(poly([a, ...Array(n).fill(0)]))}$ for $0\\le x\\le${b}$ is rotated about the $y$-axis. Find the exact volume.`,
        piFrac(2 * a * b ** (n + 2), n + 2),
        `$\\int_0^{${b}}2\\pi x\\cdot ${T(poly([a, ...Array(n).fill(0)]))}\\,dx$.`,
        { hint: 'Radius $x$, height $y$.', check: `2*pi*int(x*${a}*x^${n}, x, 0, ${b})` },
      );
    }),
    G([2, 3], r => {
      const b = int(r, 1, 3),
        k = b + int(r, 0, 3);
      return num(
        `The region under $y=x^2$ for $0\\le x\\le${b}$ is rotated about the line $x=${k}$. Find the exact volume.`,
        piFrac(b ** 3 * (4 * k - 3 * b), 6),
        `$\\int_0^{${b}}2\\pi(${k}-x)x^2\\,dx$.`,
        { hint: `The radius is the distance from $x$ to ${k}.`, check: `2*pi*int((${k}-x)*x^2, x, 0, ${b})` },
      );
    }),
  ],
  'arc-length': [
    G([2], r => {
      const k = int(r, 2, 6);
      return num(
        `Find the length of $y=\\frac23x^{3/2}$ from $x=0$ to $x=${k * k - 1}$.`,
        frac(2 * (k ** 3 - 1), 3),
        `$y'=\\sqrt x$, so $L=\\int_0^{${k * k - 1}}\\sqrt{1+x}\\,dx=\\frac23(${k ** 3}-1)$.`,
        { hint: "$1+(y')^2$ is very simple here.", check: `int(sqrt(1+x), x, 0, ${k * k - 1})` },
      );
    }),
    G([2, 3], r => {
      const b = int(r, 2, 5);
      return num(
        `Find the length of $y=\\dfrac{x^3}6+\\dfrac1{2x}$ from $x=1$ to $x=${b}$.`,
        frac(b ** 4 + 2 * b - 3, 6 * b),
        `$1+(y')^2=\\left(\\frac{x^2}2+\\frac1{2x^2}\\right)^2$ is a perfect square.`,
        {
          hint: "Expand $1+(y')^2$ and look for a perfect square.",
          check: `int(sqrt(1+(x^2/2-1/(2*x^2))^2), x, 1, ${b})`,
        },
      );
    }),
    G([1], r => {
      const [a, b, c] = of(r, TRIPLES),
        k = int(r, 1, 4);
      return num(
        `Use the arc length integral for the line $y=\\frac{${b}}{${a}}x$ from $x=0$ to $x=${a * k}$.`,
        c * k,
        `$\\int_0^{${a * k}}\\sqrt{1+\\frac{${b * b}}{${a * a}}}\\,dx=${a * k}\\cdot\\frac{${c}}{${a}}$. Pythagoras agrees.`,
        { hint: 'The slope is constant, so the integrand is too.' },
      );
    }),
  ],
  'work-fluid': [
    G([1], r => {
      const k = 20 * int(r, 1, 10),
        a = int(r, 0, 2) / 10,
        b = a + int(r, 1, 4) / 10,
        W = (k * (Math.round(b * 10) ** 2 - Math.round(a * 10) ** 2)) / 200;
      return num(
        `A spring has $k=${k}$ N/m. How much work, in joules, stretches it from ${a} m to ${+b.toFixed(1)} m beyond its natural length?`,
        +W.toFixed(4),
        `$\\int_{${a}}^{${+b.toFixed(1)}}${k}x\\,dx=${k / 2}\\,(${+(b * b).toFixed(2)}-${+(a * a).toFixed(2)})$.`,
        { hint: 'The force $kx$ changes along the way.', check: `int(${k}*x, x, ${a}, ${b})` },
      );
    }),
    G([2], r => {
      const L = 10 * int(r, 1, 6),
        w = int(r, 2, 9),
        m = 50 * int(r, 0, 6);
      return num(
        `A ${L} m cable weighing ${w} N per metre hangs down a shaft${m ? ` with a ${m} N load at its end` : ''}. How much work, in joules, pulls everything to the top?`,
        (w * L * L) / 2 + m * L,
        `Cable: $\\int_0^{${L}}${w}x\\,dx=${(w * L * L) / 2}$.${m ? ` Load: $${m}\\cdot${L}=${m * L}$.` : ''}`,
        { hint: 'When $x$ metres are still hanging, what is the weight?' },
      );
    }),
    G([3], r => {
      const w = int(r, 2, 8),
        a = int(r, 0, 3),
        b = a + int(r, 1, 4);
      return num(
        `A vertical gate ${w} m wide reaches from depth ${a} m to depth ${b} m in water ($\\rho g=9800$ N/m³). Find the force on it in newtons.`,
        4900 * w * (b * b - a * a),
        `$\\int_{${a}}^{${b}}9800\\,h\\cdot${w}\\,dh=${4900 * w}\\,(${b * b}-${a * a})$.`,
        {
          hint: 'Pressure depends on the depth. Integrate over horizontal strips.',
          check: `int(9800*${w}*x, x, ${a}, ${b})`,
        },
      );
    }),
  ],
  'center-of-mass': [
    G([1], r => {
      const m = [int(r, 1, 6), int(r, 1, 6), int(r, 1, 6)],
        x = distinct(3, () => int(r, -6, 8));
      return num(
        `Masses of ${m.join(', ')} kg sit at $x=${x.join(',\\ ')}$. Find their center of mass.`,
        frac(m[0] * x[0] + m[1] * x[1] + m[2] * x[2], m[0] + m[1] + m[2]),
        `Sum of mass times position over total mass ${m[0] + m[1] + m[2]}.`,
        { hint: '$\\frac{\\sum m_ix_i}{\\sum m_i}$' },
      );
    }),
    G([2, 3], r => {
      const n = int(r, 1, 4),
        b = int(r, 1, 4),
        y = r() < 0.5;
      return num(
        `Find the ${y ? '$y$' : '$x$'}-coordinate of the centroid of the region under $y=${pw('x', n)}$ for $0\\le x\\le${b}$.`,
        y ? frac((n + 1) * b ** n, 2 * (2 * n + 1)) : frac(b * (n + 1), n + 2),
        y
          ? `$\\bar y=\\frac1A\\int_0^{${b}}\\frac12(${pw('x', n)})^2dx$ with $A=\\frac{${b ** (n + 1)}}{${n + 1}}$.`
          : `$\\bar x=\\frac1A\\int_0^{${b}}x\\cdot ${pw('x', n)}\\,dx$ with $A=\\frac{${b ** (n + 1)}}{${n + 1}}$.`,
        {
          hint: 'Find the area first.',
          check: y
            ? `int(x^${2 * n}/2, x, 0, ${b})/int(x^${n}, x, 0, ${b})`
            : `int(x^${n + 1}, x, 0, ${b})/int(x^${n}, x, 0, ${b})`,
        },
      );
    }),
  ],
  'probability': [
    G([1, 2], r => {
      const n = int(r, 1, 3),
        b = int(r, 1, 4);
      return num(
        `For which $k$ is $f(x)=${cf(1)}k${pw('x', n)}$ on $[0,${b}]$ (and 0 elsewhere) a probability density?`,
        frac(n + 1, b ** (n + 1)),
        `$k\\cdot\\frac{${b}^{${n + 1}}}{${n + 1}}=1$.`,
        { hint: 'The total area must be 1.', check: `1/int(x^${n}, x, 0, ${b})` },
      );
    }),
    G([2, 3], r => {
      const m = int(r, 2, 10),
        t = m * int(r, 1, 3),
        v = r() < 0.5;
      return v
        ? num(
            `A waiting time is exponentially distributed with mean ${m} minutes. Find the exact probability of waiting longer than ${t} minutes.`,
            `e^(-${t / m})`,
            `$\\int_{${t}}^\\infty\\frac1{${m}}e^{-t/${m}}dt=e^{-${t}/${m}}$.`,
            {
              hint: 'The density is $\\frac1\\mu e^{-t/\\mu}$.',
              check: `int(1/${m}*exp(-x/${m}), x, ${t}, inf)`,
            },
          )
        : num(
            `$X$ has density $f(x)=\\frac{2x}{${m * m}}$ on $[0,${m}]$. Find its mean.`,
            frac(2 * m, 3),
            `$\\int_0^{${m}}x\\cdot\\frac{2x}{${m * m}}dx$.`,
            { hint: 'Integrate $x$ times the density.', check: `int(2*x^2/${m * m}, x, 0, ${m})` },
          );
    }),
  ],
  'sequences': [
    G([1], r => {
      const a = nz(r, -7, 7),
        c = int(r, 1, 6),
        b = nz(r, -5, 5),
        d = int(r, 1, 7),
        n = int(r, 1, 2);
      return num(
        `Find $\\displaystyle\\lim_{n\\to\\infty}\\frac{${T(poly(n === 1 ? [a, b] : [a, b, 0], 'n'))}}{${T(poly(n === 1 ? [c, d] : [c, 0, d], 'n'))}}$.`,
        frac(a, c),
        'Divide top and bottom by the highest power of $n$.',
        { hint: 'Only the highest powers matter.' },
      );
    }),
    G([2], r => {
      const a = nz(r, -5, 5),
        k = int(r, 1, 3);
      return num(
        `Find $\\displaystyle\\lim_{n\\to\\infty}\\left(1${a < 0 ? '-' : '+'}\\frac{${Math.abs(a)}}{n}\\right)^{${cf(k)}n}$ exactly.`,
        `e^(${a * k})`,
        `$\\left(1+\\frac an\\right)^n\\to e^a$ with $a=${a}$${k > 1 ? `, then raise to the power ${k}` : ''}.`,
        { hint: 'Compare with the limit that defines $e$.' },
      );
    }),
    G([1, 2, 3], r => {
      const p = int(r, 1, 7),
        q = int(r, 2, 7),
        s = of(r, [1, -1]),
        v = (s * p) / q,
        conv = Math.abs(v) < 1;
      if (p === q)
        return num(
          `Find $\\displaystyle\\lim_{n\\to\\infty}\\frac{${p}^n}{${p}^n+${q}}$.`,
          1,
          'Divide top and bottom by the power.',
        );
      return num(
        `Find $\\displaystyle\\lim_{n\\to\\infty}\\left(${s < 0 ? '-' : ''}\\frac{${p}}{${q}}\\right)^n$. Write inf or DNE if that applies.`,
        conv ? 0 : v > 1 ? 'inf' : 'DNE',
        conv
          ? 'The ratio is smaller than 1 in size, so the powers shrink to 0.'
          : v > 1
            ? 'The ratio is greater than 1, so the powers grow without bound.'
            : 'The size grows and the sign keeps changing.',
        { hint: 'Compare the size of the ratio with 1.' },
      );
    }),
  ],
  'monotone-bounded': [
    G([2, 3], r => {
      const L = int(r, 2, 7),
        b = int(r, 1, L - 1),
        c = L * L - b * L;
      return num(
        `The sequence $a_1=1,\\ a_{n+1}=\\sqrt{${c}+${cf(b)}a_n}$ is increasing and bounded. Find its limit.`,
        L,
        `$L=\\sqrt{${c}+${cf(b)}L}$ gives $L^2-${cf(b)}L-${c}=0$, so $L=${L}$ (the other root, ${-(L - b)}, is negative).`,
        { hint: 'In the limit $a_{n+1}$ and $a_n$ are the same number $L$.' },
      );
    }),
    G([1, 2], r => {
      const a = int(r, 1, 5),
        b = int(r, 1, 5),
        v = int(r, 0, 3);
      const [f, right, why] = [
        [
          `\\frac{${cf(a)}n}{n+${b}}`,
          'Increasing and bounded',
          `The derivative of $\\frac{${cf(a)}x}{x+${b}}$ is positive, and the values stay below ${a}.`,
        ],
        [
          `${a}+\\frac{${b}}{n}`,
          'Decreasing and bounded',
          `The fraction shrinks, and the values stay above ${a}.`,
        ],
        [`(-1)^n+${b}`, 'Bounded but not monotonic', 'It jumps between two values.'],
        [`n^2+${b}n`, 'Increasing but not bounded', 'It grows beyond every limit.'],
      ][v];
      const names = [
        'Increasing and bounded',
        'Decreasing and bounded',
        'Bounded but not monotonic',
        'Increasing but not bounded',
      ];
      return mc(
        `Describe the sequence $a_n=${f}$ for $n\\ge1$.`,
        [right, why],
        names.map(x => [x, 'Write out the first few terms and check the direction and the size.']),
        'Bounded and monotonic together guarantee convergence.',
        { hint: 'Write out the first four terms.' },
      );
    }),
  ],
  'series-partial-sums': [
    G([2, 3], r => {
      const a = int(r, 0, 5),
        k = int(r, 1, 6);
      return num(
        `Find the sum $\\displaystyle\\sum_{n=1}^\\infty\\frac{${k}}{${a ? `(n+${a})` : 'n'}(n+${a + 1})}$.`,
        frac(k, a + 1),
        `$\\frac1{n+${a}}-\\frac1{n+${a + 1}}$ telescopes. Only the first piece $\\frac1{${a + 1}}$ is left.`.replace(
          'n+0',
          'n',
        ),
        { hint: 'Split the term into a difference of two fractions.' },
      );
    }),
    G([1, 2], r => {
      const a = int(r, 2, 9),
        b = int(r, 1, 7);
      return r() < 0.5
        ? num(
            `The partial sums of a series are $S_n=\\dfrac{${cf(a)}n}{n+${b}}$. What is the sum of the series?`,
            a,
            'The sum is the limit of the partial sums.',
            { hint: 'What is the definition of the sum of a series?' },
          )
        : num(
            `The partial sums of a series are $S_n=${a}-\\dfrac{${b}}{n}$. Find the term $a_2$.`,
            frac(b, 2),
            `$a_2=S_2-S_1=${b}-\\frac{${b}}2$.`,
            { hint: '$a_n=S_n-S_{n-1}$' },
          );
    }),
  ],
  'geometric-harmonic': [
    G([1, 2], r => {
      const q = int(r, 2, 6),
        p = int(r, 1, q - 1),
        s = of(r, [1, 1, -1]),
        a = int(r, 1, 9),
        start = int(r, 0, 2);
      const first = [a * (s * p) ** start, q ** start];
      return num(
        `Find the sum $\\displaystyle\\sum_{n=${start}}^\\infty ${a === 1 ? '' : a}\\left(${s < 0 ? '-' : ''}\\frac{${p}}{${q}}\\right)^n$.`,
        frac(first[0] * q, first[1] * (q - s * p)),
        `First term $${T(frac(...first))}$, ratio $${T(frac(s * p, q))}$.`,
        {
          hint: 'First term divided by one minus the ratio. Check where the sum starts.',
          check: `series(${a}*(${s * p}/${q})^n, n, ${start}, inf)`,
        },
      );
    }),
    G([2], r => {
      const d = int(r, 1, 98),
        g = String(d).padStart(2, '0');
      return num(
        `Write $0.\\overline{${g}}=0.${g}${g}${g}\\dots$ as a fraction.`,
        frac(d, 99),
        `$\\frac{${d}}{100}+\\frac{${d}}{100^2}+\\dots=\\frac{${d}/100}{1-1/100}$.`,
        { hint: 'It is a geometric series with ratio $\\frac1{100}$.' },
      );
    }),
  ],
  'integral-comparison': [
    G([1, 2], r => {
      const n = int(r, 1, 9),
        d = of(r, [2, 3, 4, 5]),
        c = int(r, 1, 9),
        conv = n > d;
      return mc(
        `Does $\\displaystyle\\sum_{n=1}^\\infty\\frac{${c}}{n^{${frac(n, d)}}}$ converge?`,
        [conv ? CONV : DIV, `It is a $p$-series with $p=${frac(n, d)}${conv ? '>' : '\\le'}1$.`],
        [
          [conv ? DIV : CONV, 'A $p$-series converges exactly when $p>1$.'],
          ['The test gives no conclusion', 'For $p$-series the answer is always known.'],
        ],
        'Constant factors never change convergence.',
      );
    }),
    G([2, 3], r => {
      const a = int(r, 1, 5),
        b = int(r, 1, 7),
        m = int(r, 0, 2),
        k = m + int(r, 1, 3),
        conv = k - m > 1;
      const top = poly([a, ...Array(m).fill(0)], 'n') + (m ? `+${b}` : ''),
        bottom = `${poly([1, ...Array(k).fill(0)], 'n')}+${b}`;
      return mc(
        `Use limit comparison: does $\\displaystyle\\sum_{n=1}^\\infty\\frac{${T(top)}}{${T(bottom)}}$ converge?`,
        [conv ? CONV : DIV, `The terms behave like $\\frac{${a}}{${pw('n', k - m)}}$.`],
        [
          [conv ? DIV : CONV, `Compare with $\\frac1{${pw('n', k - m)}}$: here $p=${k - m}$.`],
          [
            'Undecided, because the terms tend to 0',
            'That only means the divergence test is silent. Comparison does decide.',
          ],
        ],
        'Keep only the highest power on top and bottom.',
        { hint: 'Which terms dominate for large $n$?' },
      );
    }),
  ],
  'alternating-absolute': [
    G([1, 2], r => {
      const v = int(r, 0, 2),
        p = v === 0 ? int(r, 2, 5) : frac(1, int(r, 1, 4)),
        k = int(r, 1, 6);
      const f =
        v === 2
          ? `\\frac{(-1)^n${cf(k)}n}{n+${k}}`
          : `\\frac{(-1)^n${k === 1 ? '' : `\\cdot${k}`}}{${p === '1' ? 'n' : `n^{${p}}`}}`;
      const names = ['Absolutely convergent', 'Conditionally convergent', 'Divergent'];
      const why = [
        `$\\sum\\frac1{n^{${p}}}$ converges because $p=${p}>1$.`,
        `The sizes decrease to 0, but $\\sum\\frac1{n^{${p}}}$ diverges because $p=${p}\\le1$.`,
        `The sizes tend to ${k}, not to 0.`,
      ][v];
      return mc(
        `Classify $\\displaystyle\\sum_{n=1}^\\infty${f}$.`,
        [names[v], why],
        names.map((x, i) => [
          x,
          [
            'The series of sizes would have to converge.',
            'The series would have to converge while the series of sizes diverges.',
            'The terms would have to stay away from 0, or the tests would have to fail.',
          ][i],
        ]),
        'First look at the terms, then at the series of absolute values.',
      );
    }),
    G([2, 3], r => {
      const p = int(r, 1, 3),
        m = int(r, 2, 9),
        N = m ** p;
      return num(
        `How many terms of $\\displaystyle\\sum_{n=1}^\\infty\\frac{(-1)^{n+1}}{${pw('n', p)}}$ guarantee, by the alternating series estimate, an error of at most $\\frac1{${N}}$?`,
        m - 1,
        `The error is at most the first omitted term $\\frac1{(k+1)^{${p}}}$. You need $k+1\\ge${m}$.`.replace(
          '^{1}',
          '',
        ),
        { hint: 'The error is at most the size of the first term you leave out.' },
      );
    }),
  ],
  'ratio-root': [
    G([1, 2], r => {
      const p = int(r, 1, 7),
        q = int(r, 2, 7),
        k = int(r, 0, 3);
      if (p === q)
        return num(
          'Find the ratio test limit $L$ for $\\displaystyle\\sum\\frac{1}{n!}$.',
          0,
          `$\\frac{n!}{(n+1)!}=\\frac1{n+1}\\to0$.`,
        );
      return num(
        `Find the limit $L$ of the ratio test for $\\displaystyle\\sum_{n=1}^\\infty\\frac{${k ? pw('n', k) + '\\cdot' : ''}${p}^n}{${q}^n}$. (Then decide: does the series converge?)`,
        frac(p, q),
        `$\\left(\\frac{n+1}n\\right)^{${k}}\\cdot\\frac{${p}}{${q}}\\to\\frac{${p}}{${q}}$, so it ${p < q ? 'converges' : 'diverges'}.`,
        { hint: 'Powers of $n$ do not affect the ratio in the limit.' },
      );
    }),
    G([2, 3], r => {
      const a = int(r, 1, 6),
        b = int(r, 1, 6),
        c = int(r, 1, 9),
        d = int(r, 1, 9),
        conv = a < b;
      if (a === b)
        return tf(
          `The ratio test proves that $\\sum\\frac1{n^{${a + 1}}}$ converges.`,
          false,
          'The ratio tends to 1, so the test is silent. (The series does converge, as a $p$-series.)',
        );
      return mc(
        `Apply the root test to $\\displaystyle\\sum_{n=1}^\\infty\\left(\\frac{${T(poly([a, c], 'n'))}}{${T(poly([b, d], 'n'))}}\\right)^n$.`,
        [conv ? CONV : DIV, `The $n$th root tends to $\\frac{${a}}{${b}}${conv ? '<' : '>'}1$.`],
        [
          [conv ? DIV : CONV, `The limit of the $n$th root is $\\frac{${a}}{${b}}$. Compare it with 1.`],
          ['The test gives no conclusion', 'That happens only if the limit is exactly 1.'],
        ],
        'The $n$th root removes the outer power.',
      );
    }),
  ],
  'power-series': [
    G([1, 2], r => {
      const c = int(r, -4, 4),
        a = int(r, 1, 6),
        k = int(r, 0, 2);
      return num(
        `Find the radius of convergence of $\\displaystyle\\sum_{n=1}^\\infty\\frac{${k ? pw('n', k) : ''}${c ? `(${shift('x', c)})` : 'x'}^n}{${a === 1 ? (k ? 'n+1' : 'n') : `${a}^n`}}$.`,
        a,
        `The ratio tends to $\\frac{|${shift('x', c)}|}{${a}}$, which must be less than 1.`,
        { hint: 'Apply the ratio test and solve $L<1$ for the distance from the centre.' },
      );
    }),
    G([2, 3], r => {
      const c = int(r, -4, 4),
        a = int(r, 1, 5),
        v = int(r, 0, 2);
      const den = [`n\\cdot${a}^n`, `n^2\\cdot${a}^n`, `${a}^n`][v]
        .replace('\\cdot1^n', '')
        .replace(/^1\^n$/, '1');
      const iv = [`[${c - a},${c + a})`, `[${c - a},${c + a}]`, `(${c - a},${c + a})`][v];
      return num(
        `Find the interval of convergence of $\\displaystyle\\sum_{n=1}^\\infty ${den === '1' ? `${c ? `(${shift('x', c)})` : 'x'}^n` : `\\frac{${c ? `(${shift('x', c)})` : 'x'}^n}{${den}}`}$.`,
        iv,
        `$R=${a}$ around ${c}. ${['At the right end it is the harmonic series (diverges), at the left end the alternating one (converges).', 'At both ends the sizes are $\\frac1{n^2}$, so both converge.', 'At both ends the terms do not tend to 0, so both diverge.'][v]}`,
        { hint: 'Find the radius, then test both endpoints separately.' },
      );
    }),
  ],
  'power-series-calculus': [
    G([1, 2], r => {
      const a = nz(r, -4, 4),
        k = int(r, 2, 4),
        m = int(r, 1, 2),
        n = k * m;
      return num(
        `What is the coefficient of $x^{${n}}$ in the Maclaurin series of $\\dfrac1{1${pcf(-a)}${pw('x', m)}}$?`,
        a ** k,
        `Put $u=${cf(a)}${pw('x', m)}$ into $1+u+u^2+\\dots$ The term $u^{${k}}$ is $(${a})^{${k}}x^{${n}}$.`,
        { hint: 'Compare with $\\frac1{1-u}$.' },
      );
    }),
    G([2, 3], r => {
      const k = int(r, 2, 6),
        v = r() < 0.5,
        s = of(r, [1, -1]);
      return v
        ? num(
            `Differentiate the series of $\\dfrac1{1${s > 0 ? '-' : '+'}x}$ to find the coefficient of $x^{${k}}$ in $\\dfrac1{(1${s > 0 ? '-' : '+'}x)^2}$.`,
            (k + 1) * s ** k,
            s > 0
              ? `$\\sum nx^{n-1}$: the power $x^{${k}}$ comes from $n=${k + 1}$.`
              : `$-\\left(\\sum(-1)^nx^n\\right)'$: the power $x^{${k}}$ comes from $n=${k + 1}$.`,
            {
              hint: 'What is the derivative of the geometric series?',
              check: `nderiv(1/(1-(${s})*x)^2, x, ${Math.min(k, 4)}, 0)/${fact(Math.min(k, 4))} == ${(Math.min(k, 4) + 1) * s ** Math.min(k, 4)} @1e-2`,
            },
          )
        : num(
            `Integrate a geometric series to find the coefficient of $x^{${2 * k + 1}}$ in the Maclaurin series of $\\arctan x$.`,
            frac((-1) ** k, 2 * k + 1),
            `$\\frac1{1+x^2}=\\sum(-1)^nx^{2n}$. Integrating the term $n=${k}$ divides it by ${2 * k + 1}.`,
            { hint: '$\\arctan x=\\int\\frac{dx}{1+x^2}$' },
          );
    }),
  ],
  'taylor-series': [
    G([1, 2], r => {
      const v = int(r, 0, 2),
        a = nz(r, -3, 3),
        k = int(r, 2, 4),
        b = Math.abs(a) + 1;
      return [
        () =>
          num(
            `What is the coefficient of $x^{${k}}$ in the Maclaurin series of $e^{${cf(a)}x}$?`,
            frac(a ** k, fact(k)),
            `$\\frac{(${a})^{${k}}}{${k}!}$.`,
            {
              hint: 'Substitute into $\\sum\\frac{u^n}{n!}$.',
              check: `nderiv(exp(${a}*x), x, ${k}, 0)/${fact(k)} @1e-3`,
            },
          ),
        () =>
          num(
            `What is the coefficient of $x^3$ in the Maclaurin series of $\\sin ${b}x$?`,
            frac(-(b ** 3), 6),
            `$-\\frac{(${b}x)^3}{3!}$.`,
            { hint: 'Substitute into the sine series.', check: `nderiv(sin(${b}*x), x, 3, 0)/6 @1e-3` },
          ),
        () =>
          num(
            `What is the coefficient of $x^4$ in the Maclaurin series of $x^2\\cos ${b}x$?`,
            frac(-b * b, 2),
            `The $x^2$ term of $\\cos ${b}x$ is $-\\frac{${b * b}x^2}2$. Multiply by $x^2$.`,
            { hint: 'Which term of the cosine series is needed?' },
          ),
      ][v]();
    }),
    G([2, 3], r => {
      const f0 = int(r, -5, 5),
        d = [nz(r, -6, 6), nz(r, -6, 6) * 2, nz(r, -3, 3) * 6],
        c = nz(r, -3, 3);
      return expr(
        `$f(${c})=${f0},\\ f'(${c})=${d[0]},\\ f''(${c})=${d[1]},\\ f'''(${c})=${d[2]}$. Write the Taylor polynomial of degree 3 at $x=${c}$.`,
        `${f0}+(${d[0]})(${shift('x', c)})+(${d[1] / 2})(${shift('x', c)})^2+(${d[2] / 6})(${shift('x', c)})^3`,
        'Divide the $n$th derivative by $n!$.',
        { hint: "Remember the factorials: $\\frac{f''}{2!}$, $\\frac{f'''}{3!}$." },
      );
    }),
    G([3], r => {
      const a = int(r, 1, 5),
        v = r() < 0.5;
      return v
        ? num(
            `Use series to find $\\displaystyle\\lim_{x\\to0}\\frac{\\sin(${cf(a)}x)-${cf(a)}x}{x^3}$.`,
            frac(-(a ** 3), 6),
            `$\\sin u-u=-\\frac{u^3}6+\\dots$ with $u=${cf(a)}x$.`,
            {
              hint: 'Write out the first two terms of the series.',
              check: `lim((sin(${a}*x)-${a}*x)/x^3, x, 0) @1e-3`,
            },
          )
        : num(
            `Find the exact sum $\\displaystyle\\sum_{n=0}^\\infty\\frac{(-1)^n${a}^n}{n!}$.`,
            `e^(-${a})`,
            `It is the series of $e^x$ at $x=-${a}$.`,
            {
              hint: 'Which standard series has $n!$ in the denominator and all powers?',
              check: `series((-${a})^n/gamma(n+1), n, 0, 60)`,
            },
          );
    }),
  ],
  'taylor-error': [
    G([2, 3], r => {
      const n = int(r, 2, 4),
        k = of(r, [1, 2, 5]),
        x = k / 10;
      return num(
        `$\\${of(r, ['sin', 'cos'])} x$ is approximated by a Taylor polynomial of degree ${n} at 0. Use $M=1$ to bound the error at $x=${x}$. Exact fraction or 3 significant figures.`,
        frac(k ** (n + 1), 10 ** (n + 1) * fact(n + 1)),
        `$\\frac{M}{${n + 1}!}|x|^{${n + 1}}=\\frac{${x}^{${n + 1}}}{${fact(n + 1)}}$.`,
        { hint: '$\\frac{M}{(n+1)!}|x-c|^{n+1}$', check: `${x}^${n + 1}/${fact(n + 1)}` },
      );
    }),
    G([2, 3], r => {
      const n = int(r, 2, 5),
        k = of(r, [1, 2, 3]);
      const s = Array.from({ length: n + 1 }, (_, i) => fact(n) / fact(i));
      const top = s.reduce((a, c, i) => a + c * k ** i * 10 ** (n - i), 0);
      return num(
        `Approximate $e^{${k / 10}}$ with the Maclaurin polynomial of degree ${n}. Give at least 6 decimals or an exact fraction.`,
        frac(top, fact(n) * 10 ** n),
        `$${s.map((_, i) => (i ? `\\frac{${k / 10}${i > 1 ? `^{${i}}` : ''}}{${i}!}` : '1')).join('+')}$.`,
        {
          hint: 'Add the terms $\\frac{x^k}{k!}$ from 0 up to the degree.',
          opts: { tol: 2e-6 },
          check: `series((${k / 10})^n/gamma(n+1), n, 0, ${n})`,
        },
      );
    }),
  ],
  'parametric-curves': [
    G([1, 2], r => {
      const a = int(r, 1, 4),
        b = nz(r, -5, 5),
        t = int(r, 1, 3),
        c = nz(r, -4, 4);
      return num(
        `Find $\\dfrac{dy}{dx}$ at $t=${t}$ for $x=${T(poly([a, 0, b], 't'))},\\ y=${T(poly([1, 0, c, 0], 't'))}$.`,
        frac(3 * t * t + c, 2 * a * t),
        `$\\frac{3t^2${plus(c)}}{${2 * a}t}$ at $t=${t}$.`,
        { hint: 'Divide $\\frac{dy}{dt}$ by $\\frac{dx}{dt}$.' },
      );
    }),
    G([2, 3], r => {
      const a = int(r, 1, 3),
        b = int(r, 1, 4);
      return expr(
        `Find $\\dfrac{d^2y}{dx^2}$ in terms of $t$ for $x=${T(poly([a, 0, 0], 't'))},\\ y=${T(poly([b, 0, 0, 0], 't'))}$ with $t>0$.`,
        `${frac(3 * b, 4 * a * a).includes('/') ? `${frac(3 * b, 4 * a * a).split('/')[0]}/(${frac(3 * b, 4 * a * a).split('/')[1]}t)` : `${frac(3 * b, 4 * a * a)}/t`}`,
        `$\\frac{dy}{dx}=${T(frac(3 * b, 2 * a))}t$. Its derivative $${T(frac(3 * b, 2 * a))}$ divided by $\\frac{dx}{dt}=${2 * a}t$.`,
        {
          hint: 'Differentiate the slope with respect to $t$ and divide by $\\frac{dx}{dt}$ again.',
          check: `deriv(${3 * b}*t^2/(${2 * a}*t), t)/(${2 * a}*t)`,
          opts: { positive: true },
        },
      );
    }),
    G([1], r => {
      const a = int(r, 2, 6),
        b = int(r, 2, 6),
        eq = `$\\frac{x^2}{${a * a}}+\\frac{y^2}{${b * b}}=1$`;
      return mc(
        `Which curve is traced by $x=${a}\\cos t,\\ y=${b}\\sin t$?`,
        [eq, '$\\cos^2t+\\sin^2t=1$ with $\\cos t=\\frac xa$ and $\\sin t=\\frac yb$.'],
        [
          [`$\\frac{x^2}{${a}}+\\frac{y^2}{${b}}=1$`, 'The half-axes must be squared.'],
          [
            `$\\frac{x^2}{${a * a}}-\\frac{y^2}{${b * b}}=1$`,
            'That is a hyperbola. It needs $\\sec$ and $\\tan$.',
          ],
          [`$y=${a === b ? '' : T(frac(b, a))}x$`, 'Then $y/x$ would be constant, but it changes with $t$.'],
        ],
        a === b ? 'It is a circle.' : 'It is an ellipse.',
      );
    }),
  ],
  'parametric-length-area': [
    G([2, 3], r => {
      const k = int(r, 1, 3),
        [a, , c] = of(r, [
          [3, 4, 5],
          [4, 3, 5],
        ]);
      return num(
        `Find the length of $x=${3 * k}t^2,\\ y=${2 * k}t^3$ for $0\\le t\\le\\frac{${a}}{${c === 5 && a === 3 ? 4 : 3}}$.`,
        a === 3 ? frac(2 * k * (125 - 64), 64) : frac(2 * k * (125 - 27), 27),
        `Speed $=${6 * k}t\\sqrt{1+t^2}$. An antiderivative is $${2 * k}(1+t^2)^{3/2}$.`,
        {
          hint: 'Factor $t^2$ out of the root.',
          check: `int(sqrt((${6 * k}*t)^2+(${6 * k}*t^2)^2), t, 0, ${a}/${a === 3 ? 4 : 3})`,
        },
      );
    }),
    G([1, 2], r => {
      const R = int(r, 1, 8),
        w = int(r, 1, 5),
        t = int(r, 1, 6);
      return num(
        `A point moves along $x=${cf(R)}\\cos ${cf(w)}t,\\ y=${cf(R)}\\sin ${cf(w)}t$. How far does it travel between $t=0$ and $t=${t}$?`,
        R * w * t,
        `Its speed is constantly $${R}\\cdot${w}=${R * w}$.`,
        { hint: 'Calculate the speed first.' },
      );
    }),
    G([2, 3], r => {
      const a = int(r, 1, 7),
        b = int(r, 1, 7);
      return num(
        `Find the exact area enclosed by $x=${cf(a)}\\cos t,\\ y=${cf(b)}\\sin t$, $0\\le t\\le2\\pi$.`,
        `${a * b === 1 ? '' : a * b}pi`,
        `$\\int y\\,|x'|\\,dt=\\int_0^{2\\pi}${cf(a * b)}\\sin^2t\\,dt$.`,
        {
          hint: "Use $\\int y\\,x'(t)\\,dt$ and take its size.",
          check: `int(${a * b}*sin(t)^2, t, 0, 2*pi)`,
        },
      );
    }),
  ],
  'polar-coordinates': [
    G([1, 2], r => {
      const [n, d, sx, sy] = of(r, [
          [1, 4, 1, 1],
          [3, 4, -1, 1],
          [5, 4, -1, -1],
          [7, 4, 1, -1],
        ]),
        a = int(r, 1, 6);
      return num(
        `Write the point $(${sx * a},${sy * a})$ in polar form <r,theta> with $r>0$ and $0\\le\\theta<2\\pi$.`,
        `<${a === 1 ? '' : a}sqrt(2),${piFrac(n, d)}>`,
        `$r=\\sqrt{${a * a}+${a * a}}$. The point is in quadrant ${n === 1 ? 'I' : n === 3 ? 'II' : n === 5 ? 'III' : 'IV'}.`,
        { hint: 'Find the quadrant before you choose the angle.' },
      );
    }),
    G([2], r => {
      const a = 2 * int(r, 1, 8),
        cos = r() < 0.5;
      return num(
        `The curve $r=${a}\\${cos ? 'cos' : 'sin'}\\theta$ is a circle. Find its centre in Cartesian coordinates. Write <x,y>.`,
        cos ? `<${a / 2},0>` : `<0,${a / 2}>`,
        `Multiply by $r$: $x^2+y^2=${a}${cos ? 'x' : 'y'}$, then complete the square.`,
        { hint: 'Multiply both sides by $r$.' },
      );
    }),
    G([1, 2], r => {
      const n = int(r, 2, 7),
        a = int(r, 1, 6);
      return num(
        `How many petals does the rose $r=${cf(a)}\\${of(r, ['cos', 'sin'])}(${n}\\theta)$ have?`,
        n % 2 ? n : 2 * n,
        n % 2
          ? 'For odd $n$ every petal is traced twice, so there are $n$.'
          : 'For even $n$ there are $2n$ petals.',
        { hint: 'Is the factor even or odd?' },
      );
    }),
  ],
  'polar-calculus': [
    G([2], r => {
      const a = int(r, 1, 6),
        n = int(r, 2, 5);
      return r() < 0.5
        ? num(
            `Find the exact area of **one** petal of $r=${cf(a)}\\cos(${n}\\theta)$.`,
            piFrac(a * a, 4 * n),
            `$\\int_{-\\pi/${2 * n}}^{\\pi/${2 * n}}\\frac12\\cdot${cf(a * a)}\\cos^2(${n}\\theta)\\,d\\theta$.`.replace(
              '\\cdot\\cos',
              '\\cos',
            ),
            {
              hint: 'A petal starts and ends where $r=0$.',
              check: `int(${a * a}*cos(${n}*x)^2/2, x, -pi/${2 * n}, pi/${2 * n})`,
            },
          )
        : num(
            `Find the exact area enclosed by the cardioid $r=${a === 1 ? '1+\\cos\\theta' : `${a}(1+\\cos\\theta)`}$.`,
            piFrac(3 * a * a, 2),
            `$\\frac12\\int_0^{2\\pi}${cf(a * a)}(1+\\cos\\theta)^2d\\theta$.`,
            {
              hint: '$\\frac12\\int r^2\\,d\\theta$ over a full turn.',
              check: `int(${a * a}*(1+cos(x))^2/2, x, 0, 2*pi)`,
            },
          );
    }),
    G([3], r => {
      const b = int(r, 1, 4),
        a = b + int(r, 1, 4);
      return num(
        `Find the exact area enclosed by $r=${a}+${cf(b)}\\sin\\theta$.`,
        piFrac(2 * a * a + b * b, 2),
        `$\\frac12\\int_0^{2\\pi}(${a * a}+${2 * a * b}\\sin\\theta+${cf(b * b)}\\sin^2\\theta)\\,d\\theta$.`,
        {
          hint: 'Square first. The sine term integrates to 0 over a full turn.',
          check: `int((${a}+${b}*sin(x))^2/2, x, 0, 2*pi)`,
        },
      );
    }),
  ],
};
