/** Generated practice for the Derivative Kingdom (Calculus I). */
import {
  G,
  T,
  TRIPLES,
  at,
  cf,
  distinct,
  dpoly,
  expr,
  frac,
  gcd,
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

const shift = (v, a) => (a ? `${v}${plus(-a)}` : v); // x-a without "x-0"
/** Greatest and least value of a polynomial on [a, b] when the critical points are known. */
const extremes = (cs, pts) => {
  const v = pts.map(x => [at(cs, x), x]).sort((p, q) => p[0] - q[0]);
  return { min: v[0], max: v[v.length - 1] };
};
const integral = (cs, a, b) => {
  // exact definite integral of a polynomial with integer coefficients
  const n = cs.length;
  let top = 0;
  const den = 60;
  cs.forEach((c, i) => {
    const p = n - i;
    top += (c * (b ** p - a ** p) * den) / p;
  });
  return frac(Math.round(top), den);
};

export default {
  'limit-idea': [
    G([1], r => {
      const [a, b] = distinct(2, () => int(r, -6, 6));
      return num(
        `Find $\\displaystyle\\lim_{x\\to${a}}\\frac{${T(poly([1, -(a + b), a * b]))}}{${shift('x', a)}}$.`,
        a - b,
        `For $x\\neq${a}$ the fraction equals $${shift('x', b)}$, which tends to $${a - b}$.`,
        {
          hint: `What happens to values of $x$ very near ${a}? Try factoring.`,
          check: `lim((${poly([1, -(a + b), a * b])})/(x-(${a})), x, ${a})`,
        },
      );
    }),
    G([2], r => {
      const c = int(r, -3, 4),
        m = nz(r, -3, 3),
        k = int(r, -4, 4),
        same = r() < 0.4,
        gap = same ? 0 : nz(r, -4, 4),
        L = m * c + k,
        v = L + nz(r, -5, 5);
      return num(
        `$f(x)=\\begin{cases}${T(poly([m, k]))}&x<${c}\\\\ ${v}&x=${c}\\\\ ${T(poly([1, L + gap - c]))}&x>${c}\\end{cases}$\n\nFind $\\displaystyle\\lim_{x\\to${c}}f(x)$, or write DNE.`,
        same ? L : 'DNE',
        `From the left the values approach ${L}, from the right ${L + gap}. ${same ? `They agree. The value $f(${c})=${v}$ does not matter.` : 'They differ, so there is no limit.'}`,
        { hint: 'Compare the two one-sided limits. Ignore the value at the point itself.' },
      );
    }),
    G([3], r => {
      const m = int(r, 2, 6),
        b = int(r, -5, 5),
        a = int(r, -3, 4);
      return num(
        `To prove $\\displaystyle\\lim_{x\\to${a}}(${T(poly([m, b]))})=${m * a + b}$ with $\\varepsilon=0.1$, what is the largest $\\delta$ that works?`,
        frac(1, 10 * m),
        `$|(${T(poly([m, b]))})${plus(-(m * a + b))}|=${m}|${shift('x', a)}|<0.1$ exactly when $|${shift('x', a)}|<\\frac{0.1}{${m}}$.`,
        { hint: 'Write the output error as a multiple of the input error.' },
      );
    }),
  ],
  'limit-algebra': [
    G([1, 2], r => {
      const [a, b, c] = distinct(3, () => int(r, -5, 5));
      return num(
        `Evaluate $\\displaystyle\\lim_{x\\to${a}}\\frac{${T(poly([1, -(a + b), a * b]))}}{${T(poly([1, -(a + c), a * c]))}}$.`,
        frac(a - b, a - c),
        `Cancel $${shift('x', a)}$: the limit is that of $\\frac{${shift('x', b)}}{${shift('x', c)}}$ at $x=${a}$.`,
        {
          hint: 'Direct substitution gives $\\frac00$. Factor and cancel.',
          check: `lim((${poly([1, -(a + b), a * b])})/(${poly([1, -(a + c), a * c])}), x, ${a})`,
        },
      );
    }),
    G([2, 3], r => {
      const a = int(r, 1, 9),
        k = int(r, 1, 4);
      return num(
        `Evaluate $\\displaystyle\\lim_{x\\to0}\\frac{\\sqrt{${T(poly([k, a * a]))}}-${a}}{x}$.`,
        frac(k, 2 * a),
        `Multiply top and bottom by the conjugate: $\\frac{${k}}{\\sqrt{${T(poly([k, a * a]))}}+${a}}\\to\\frac{${k}}{${2 * a}}$.`,
        { hint: 'Multiply by the conjugate.', check: `lim((sqrt(${k}*x+${a * a})-${a})/x, x, 0)` },
      );
    }),
    G([3], r => {
      const a = nz(r, -5, 5);
      return num(
        `Evaluate $\\displaystyle\\lim_{x\\to${a}}\\frac{\\frac1x${a > 0 ? '-' : '+'}\\frac1{${Math.abs(a)}}}{${shift('x', a)}}$.`,
        frac(-1, a * a),
        `Combine the small fractions: $\\frac{${a}-x}{${a === 1 ? '' : a === -1 ? '-' : a}x}$. Then $${shift('x', a)}$ cancels with a minus sign.`,
        { hint: 'Put the top over one denominator.', check: `lim((1/x-1/(${a}))/(x-(${a})), x, ${a})` },
      );
    }),
  ],
  'limits-infinity': [
    G([1, 2], r => {
      const n = int(r, 1, 3),
        m = int(r, 1, 3),
        a = nz(r, -7, 7),
        b = int(r, 1, 6),
        p = poly([a, ...Array(n - 1).fill(0), nz(r, -9, 9)]),
        q = poly([b, ...Array(m - 1).fill(0), nz(r, -9, 9)]);
      return num(
        `Evaluate $\\displaystyle\\lim_{x\\to\\infty}\\frac{${T(p)}}{${T(q)}}$. Write inf or -inf if it is infinite.`,
        n < m ? 0 : n === m ? frac(a, b) : a > 0 ? 'inf' : '-inf',
        n < m
          ? 'The bottom has the higher power, so the fraction tends to 0.'
          : n === m
            ? 'Equal powers: only the leading coefficients matter.'
            : 'The top has the higher power. The sign comes from the leading coefficients.',
        { hint: 'Divide top and bottom by the highest power in the bottom.' },
      );
    }),
    G([3], r => {
      const a = int(r, 1, 6),
        b = int(r, 1, 9),
        c = int(r, 1, 5),
        minus = r() < 0.5;
      return num(
        `Evaluate $\\displaystyle\\lim_{x\\to${minus ? '-' : ''}\\infty}\\frac{\\sqrt{${T(poly([a * a, b, 0]))}}}{${T(poly([c, 1]))}}$.`,
        frac(minus ? -a : a, c),
        `$\\sqrt{x^2}=|x|$, which is ${minus ? '$-x$ for negative $x$' : '$x$ for positive $x$'}. The leading behaviour is $\\frac{${a}|x|}{${cf(c)}x}$.`,
        {
          hint: 'What is $\\sqrt{x^2}$ when $x$ is negative?',
          check: `limr(sqrt(${a * a}${plus(minus ? -b : b)}*x)/(${minus ? -c : c}+x), x, 0)`,
        },
      );
    }),
  ],
  'squeeze-trig': [
    G([1, 2], r => {
      const [a, b] = distinct(2, () => int(r, 2, 9)),
        v = int(r, 0, 2);
      return [
        () =>
          num(
            `Evaluate $\\displaystyle\\lim_{x\\to0}\\frac{\\sin ${a}x}{${b}x}$.`,
            frac(a, b),
            `$\\frac{\\sin ${a}x}{${b}x}=\\frac{${a}}{${b}}\\cdot\\frac{\\sin ${a}x}{${a}x}$ and the last factor tends to 1.`,
            { hint: 'Make the denominator match the angle.', check: `lim(sin(${a}*x)/(${b}*x), x, 0)` },
          ),
        () =>
          num(
            `Evaluate $\\displaystyle\\lim_{x\\to0}\\frac{\\tan ${a}x}{\\sin ${b}x}$.`,
            frac(a, b),
            `Near 0, $\\tan ${a}x\\approx ${a}x$ and $\\sin ${b}x\\approx ${b}x$.`,
            { hint: 'Divide top and bottom by $x$.', check: `lim(tan(${a}*x)/sin(${b}*x), x, 0)` },
          ),
        () =>
          num(
            `Evaluate $\\displaystyle\\lim_{x\\to0}\\frac{1-\\cos ${a}x}{x^2}$.`,
            frac(a * a, 2),
            `With $u=${a}x$: $\\frac{1-\\cos u}{u^2}\\cdot${a * a}\\to\\frac12\\cdot${a * a}$.`,
            { hint: 'Use $\\frac{1-\\cos u}{u^2}\\to\\frac12$.', check: `lim((1-cos(${a}*x))/x^2, x, 0)` },
          ),
      ][v]();
    }),
    G([2, 3], r => {
      const a = nz(r, -5, 5),
        k = int(r, -6, 6);
      return num(
        `For all $x$ near ${a}, $\\;${k ? `${k}` : ''}-(${shift('x', a)})^2\\le f(x)\\le ${k ? `${k}+` : ''}(${shift('x', a)})^2$. Find $\\displaystyle\\lim_{x\\to${a}}f(x)$.`,
        k,
        `Both bounds tend to ${k}, so $f$ is squeezed to ${k}.`,
        { hint: 'What do the two outer functions approach?' },
      );
    }),
  ],
  'continuity': [
    G([1, 2], r => {
      const a = nz(r, -3, 4),
        m = nz(r, -4, 4),
        b = int(r, -5, 5);
      const need = a * a + b; // m... c*a + ... = need
      const k = need - m * a;
      return num(
        `For which $k$ is $f(x)=\\begin{cases}${T(poly([1, 0, b]))}&x\\le${a}\\\\ ${cf(m)}x+k&x>${a}\\end{cases}$ continuous everywhere?`,
        k,
        `At $x=${a}$ the pieces give ${need} and $${m * a}+k$. They must be equal.`,
        { hint: `Both pieces must meet at $x=${a}$.` },
      );
    }),
    G([2, 3], r => {
      const [a, b] = distinct(2, () => int(r, -6, 6)),
        c = int(r, 1, 3);
      return num(
        `$f(x)=\\dfrac{${T(poly([c, -c * (a + b), c * a * b]))}}{${shift('x', a)}}$ for $x\\ne${a}$. Which value of $f(${a})$ makes $f$ continuous there?`,
        c * (a - b),
        `For $x\\ne${a}$, $f(x)=${c === 1 ? '' : c}${c === 1 ? shift('x', b) : `(${shift('x', b)})`}$, which tends to ${c * (a - b)}.`,
        { hint: 'The value must equal the limit.' },
      );
    }),
  ],
  'discontinuities': [
    G([1, 2], r => {
      const [a, b, c] = distinct(3, () => int(r, -5, 5)),
        hole = r() < 0.5,
        p = hole ? a : c;
      const R = ['Removable', 'The factor cancels, so the limit exists although the value does not.'],
        I = ['Infinite', 'The factor stays in the denominator while the top is not 0.'];
      return mc(
        `What kind of discontinuity does $f(x)=\\dfrac{${T(poly([1, -(a + b), a * b]))}}{${T(poly([1, -(a + c), a * c]))}}$ have at $x=${p}$?`,
        hole ? R : I,
        [
          hole
            ? [I[0], 'The problem factor also appears in the top and cancels.']
            : [R[0], 'The factor does not cancel, so the values grow without bound.'],
          ['Jump', 'A jump needs two different finite one-sided limits. Rational functions have none.'],
          ['None, it is continuous there', 'The denominator is 0 at this point.'],
        ],
        `Factor: $\\frac{${[a, b].map(z => (z ? `(${shift('x', z)})` : 'x')).join('')}}{${[a, c].map(z => (z ? `(${shift('x', z)})` : 'x')).join('')}}$.`,
        { hint: 'Factor first.' },
      );
    }),
    G([2, 3], r => {
      const c = int(r, -3, 3),
        [L, R] = distinct(2, () => int(r, -6, 6)),
        m = nz(r, -3, 3),
        n = nz(r, -3, 3);
      return num(
        `How large is the jump of $f(x)=\\begin{cases}${T(poly([m, L - m * c]))}&x<${c}\\\\ ${T(poly([n, R - n * c]))}&x\\ge${c}\\end{cases}$ at $x=${c}$? Give the right limit minus the left limit.`,
        R - L,
        `Left limit ${L}, right limit ${R}.`,
        { hint: 'Substitute the point into each piece.' },
      );
    }),
  ],
  'ivt-evt': [
    G([1, 2], r => {
      for (;;) {
        const p = int(r, -6, 6),
          q = nz(r, -9, 9),
          f = x => x ** 3 + p * x + q,
          k = [-3, -2, -1, 0, 1, 2].filter(x => f(x) * f(x + 1) < 0);
        if (k.length !== 1 || [-3, -2, -1, 0, 1, 2, 3].some(x => f(x) === 0)) continue;
        const iv = x => `$(${x},${x + 1})$`,
          others = [-3, -2, -1, 0, 1, 2].filter(x => x !== k[0]);
        return mc(
          `The Intermediate Value Theorem guarantees a zero of $f(x)=${T(poly([1, 0, p, q]))}$ in which interval?`,
          [iv(k[0]), `$f(${k[0]})=${f(k[0])}$ and $f(${k[0] + 1})=${f(k[0] + 1)}$ have different signs.`],
          distinct(3, () => of(r, others)).map(x => [
            iv(x),
            `$f(${x})=${f(x)}$ and $f(${x + 1})=${f(x + 1)}$ have the same sign, so nothing is guaranteed.`,
          ]),
          'A continuous function must pass 0 on its way from a negative to a positive value.',
          { hint: 'Calculate the values at the whole numbers and look for a change of sign.' },
        );
      }
    }),
    G([1, 2], r => {
      const a = int(r, -4, 2),
        b = a + int(r, 2, 5),
        v = int(r, 0, 3),
        c = a + 1;
      const [f, iv, ok, why] = [
        [
          `x^2${pcf(nz(r, -5, 5))}x`,
          `[${a},${b}]`,
          true,
          'A polynomial is continuous and the interval is closed and bounded.',
        ],
        [
          `x^2${pcf(nz(r, -5, 5))}x`,
          `(${a},${b}]`,
          false,
          'The interval is not closed, so the theorem does not apply (an extremum may still happen to exist).',
        ],
        [
          `\\frac1{${shift('x', c)}}`,
          `[${a},${b}]`,
          false,
          `The function is not continuous at ${c}, which lies inside the interval.`,
        ],
        ['e^{-x}', `[${a},\\infty)`, false, 'The interval is not bounded.'],
      ][v];
      return tf(
        `The Extreme Value Theorem guarantees that $f(x)=${f}$ has a maximum and a minimum on $${iv}$.`,
        ok,
        why,
      );
    }),
  ],
  'rates-of-change': [
    G([1], r => {
      const cs = [nz(r, -3, 3), int(r, -5, 5), int(r, -6, 6)],
        a = int(r, -3, 3),
        b = a + int(r, 1, 4);
      return num(
        `Find the average rate of change of $f(x)=${T(poly(cs))}$ on $[${a},${b}]$.`,
        (at(cs, b) - at(cs, a)) / (b - a),
        `$\\frac{f(${b})-f(${a})}{${b}-(${a})}=\\frac{${at(cs, b)}-(${at(cs, a)})}{${b - a}}$.`,
        { hint: 'Change in output divided by change in input.' },
      );
    }),
    G([2, 3], r => {
      const a = int(r, 2, 6),
        v = int(r, 0, 20),
        t = int(r, 1, 5);
      return num(
        `An object has moved $s(t)=${T(poly([a, v, 0], 't'))}$ metres after $t$ seconds. Find its instantaneous velocity at $t=${t}$ in m/s.`,
        2 * a * t + v,
        `The average velocity over $[${t},${t}+h]$ is $${2 * a * t + v}+${a}h$, which tends to ${2 * a * t + v} as $h\\to0$.`,
        {
          hint: `Write the average velocity from $${t}$ to $${t}+h$ and let $h$ shrink.`,
          check: `deriv(${a}*t^2+${v}*t, t, ${t})`,
        },
      );
    }),
  ],
  'derivative-definition': [
    G([1, 2], r => {
      const a = nz(r, -4, 4),
        b = int(r, -6, 6),
        c = int(r, -6, 6);
      return expr(
        `For $f(x)=${T(poly([a, b, c]))}$, simplify the difference quotient $\\dfrac{f(x+h)-f(x)}h$ ($h\\ne0$).`,
        `${poly([2 * a, b])}${a < 0 ? '-' : '+'}${Math.abs(a) === 1 ? '' : Math.abs(a)}h`,
        `Letting $h\\to0$ then gives $f'(x)=${T(poly([2 * a, b]))}$.`,
        {
          hint: 'Expand, cancel everything without $h$, then divide by $h$.',
          check: `(${a}*(x+h)^2+(${b})*(x+h)-(${a}*x^2+(${b})*x))/h`,
        },
      );
    }),
    G([2, 3], r => {
      const v = int(r, 0, 3),
        a = int(r, 1, 5),
        n = int(r, 3, 5);
      const [f, at0, d] = [
        [`\\sqrt{${a * a}+h}-${a}`, `$f(x)=\\sqrt x$ at $x=${a * a}$`, frac(1, 2 * a)],
        [`(${a}+h)^{${n}}-${a ** n}`, `$f(x)=x^{${n}}$ at $x=${a}$`, n * a ** (n - 1)],
        [`\\frac1{${a}+h}-${a === 1 ? 1 : `\\frac1{${a}}`}`, `$f(x)=\\frac1x$ at $x=${a}$`, frac(-1, a * a)],
        [`e^{${a}+h}-e${a === 1 ? '' : `^{${a}}`}`, `$f(x)=e^x$ at $x=${a}$`, `e^${a}`],
      ][v];
      return num(
        `Recognise the derivative and evaluate $\\displaystyle\\lim_{h\\to0}\\frac{${f}}{h}$.`,
        d,
        `It is the derivative of ${at0}.`,
        { hint: 'Compare with $\\frac{f(a+h)-f(a)}h$. What are $f$ and $a$?' },
      );
    }),
  ],
  'differentiability': [
    G([2, 3], r => {
      const c = nz(r, -4, 4),
        k = int(r, 1, 3);
      return num(
        `Find $a$ and $b$ so that $f(x)=\\begin{cases}${T(poly([k, 0, 0]))}&x\\le${c}\\\\ ax+b&x>${c}\\end{cases}$ is differentiable at $x=${c}$. Write <a,b>.`,
        vecStr([2 * k * c, -k * c * c]),
        `Slopes: $a=${2 * k}\\cdot(${c})=${2 * k * c}$. Values: $${k * c * c}=${2 * k * c}\\cdot(${c})+b$.`,
        { hint: 'The slopes must match and so must the values.' },
      );
    }),
    G([1, 2], r => {
      const a = nz(r, -6, 6),
        v = int(r, 0, 3),
        s = `${shift('x', a)}`;
      const [f, right] = [
        [`|${s}|`, 0],
        [`\\sqrt[3]{${s}}`, 1],
        [`(${s})^{2/3}`, 2],
        [`\\frac1{${s}}`, 3],
      ][v];
      const opts = [
        [
          'It has a corner there',
          'The slopes from the left and right are $-1$ and $1$.',
          'The one-sided slopes are not two different finite numbers here.',
        ],
        [
          'It has a vertical tangent there',
          'The slope tends to $+\\infty$ from both sides.',
          'The slopes do not grow to the same infinity from both sides.',
        ],
        [
          'It has a cusp there',
          'The slopes tend to $-\\infty$ and $+\\infty$.',
          'A cusp needs slopes tending to opposite infinities at a point of the graph.',
        ],
        [
          'It is not continuous there',
          'The function is not even defined there.',
          'The function is continuous at this point.',
        ],
      ];
      return mc(
        `Why is $f(x)=${f}$ not differentiable at $x=${a}$?`,
        [opts[right][0], opts[right][1]],
        opts.filter((_, i) => i !== right).map(o => [o[0], o[2]]),
        'Look at the slopes just left and right of the point.',
      );
    }),
  ],
  'basic-rules': [
    G([1], r => {
      const cs = [nz(r, -6, 6), nz(r, -7, 7), int(r, -9, 9), int(r, -9, 9)];
      return expr(
        `Differentiate $f(x)=${T(poly(cs))}$.`,
        poly(dpoly(cs)),
        'Bring each exponent down as a factor and reduce it by one. The constant disappears.',
        { hint: 'Work term by term.', check: `deriv(${poly(cs)}, x)` },
      );
    }),
    G([2], r => {
      const a = int(r, 1, 8),
        b = nz(r, -6, 6),
        n = int(r, 1, 4);
      return expr(
        `Differentiate $f(x)=${2 * a}\\sqrt x${b < 0 ? '-' : '+'}\\dfrac{${Math.abs(b)}}{x${n === 1 ? '' : `^{${n}}`}}$ for $x>0$.`,
        `${a}/sqrt(x)${plus(-b * n)}/x^${n + 1}`,
        `Rewrite as $${2 * a}x^{1/2}${pcf(b)}x^{-${n}}$ and use the power rule.`,
        {
          hint: 'Write roots and fractions as powers of $x$ first.',
          check: `deriv(${2 * a}*sqrt(x)+(${b})/x^${n}, x)`,
          opts: { positive: true },
        },
      );
    }),
    G([2, 3], r => {
      const [p, q] = distinct(2, () => int(r, -4, 4)).sort((a, b) => a - b),
        k = int(r, -5, 5),
        even = (p + q) % 2 === 0,
        m = even ? 1 : 2;
      const cs = [2 * m, -3 * m * (p + q), 6 * m * p * q, k];
      return num(
        `At which $x$ does $f(x)=${T(poly(cs))}$ have a horizontal tangent? Write a set.`,
        `{${p},${q}}`,
        `$f'(x)=${6 * m}(${shift('x', p)})(${shift('x', q)})$.`,
        { hint: 'Set the derivative equal to 0.' },
      );
    }),
  ],
  'product-quotient': [
    G([1, 2], r => {
      const [f, df, g, dg] = [nz(r, -5, 5), nz(r, -5, 5), nz(r, -4, 4), nz(r, -5, 5)],
        a = int(r, 1, 5),
        q = r() < 0.5;
      return num(
        `$f(${a})=${f},\\ f'(${a})=${df},\\ g(${a})=${g},\\ g'(${a})=${dg}$. Find $${q ? `\\left(\\frac fg\\right)'` : "(fg)'"}(${a})$.`,
        q ? frac(df * g - f * dg, g * g) : df * g + f * dg,
        q
          ? `$\\frac{f'g-fg'}{g^2}=\\frac{(${df})(${g})-(${f})(${dg})}{${g * g}}$.`
          : `$f'g+fg'=(${df})(${g})+(${f})(${dg})$.`,
        { hint: 'Write the rule first, then insert the numbers.' },
      );
    }),
    G([2, 3], r => {
      let a, b, c, d;
      do [a, b, c, d] = [nz(r, -5, 5), nz(r, -6, 6), int(r, 1, 4), nz(r, -6, 6)];
      while (a * d === b * c);
      return expr(
        `Differentiate $f(x)=\\dfrac{${T(poly([a, b]))}}{${T(poly([c, d]))}}$.`,
        `${a * d - b * c}/(${poly([c, d])})^2`,
        `The numerator is $${a}(${T(poly([c, d]))})${plus(-c)}(${T(poly([a, b]))})=${a * d - b * c}$. The $x$ terms cancel.`
          .replace(/\$1\(/, '$(')
          .replace(/([+-])1\(/g, '$1('),
        {
          hint: 'Bottom times derivative of top, minus top times derivative of bottom.',
          check: `deriv((${poly([a, b])})/(${poly([c, d])}), x)`,
        },
      );
    }),
  ],
  'chain-rule': [
    G([1, 2], r => {
      const a = int(r, 1, 5),
        b = nz(r, -7, 7),
        p = int(r, 1, 3),
        n = int(r, 3, 7),
        inner = poly([a, ...Array(p - 1).fill(0), b]);
      return expr(
        `Differentiate $y=(${T(inner)})^{${n}}$.`,
        `${n * a * p}${p > 1 ? (p === 2 ? 'x' : `x^${p - 1}`) : ''}(${inner})^${n - 1}`,
        `$${n}(${T(inner)})^{${n - 1}}$ times the inside derivative $${T(poly([a * p, ...Array(p - 1).fill(0)]))}$.`,
        {
          hint: 'Differentiate the outside, then multiply by the derivative of the inside.',
          check: `deriv((${inner})^${n}, x)`,
        },
      );
    }),
    G([2], r => {
      const [g, dg, df, other] = [int(r, 1, 6), nz(r, -5, 5), nz(r, -6, 6), nz(r, -6, 6)],
        a = int(r, 1, 6);
      return num(
        `$g(${a})=${g}$, $g'(${a})=${dg}$, $f'(${g})=${df}$${a !== g ? `, $f'(${a})=${other}$` : ''}. Find the derivative of $f(g(x))$ at $x=${a}$.`,
        df * dg,
        `$f'(g(${a}))\\,g'(${a})=f'(${g})\\cdot(${dg})$.`,
        { hint: `At which input is $f'$ needed: ${a} or $g(${a})$?` },
      );
    }),
    G([3], r => {
      const a = int(r, 1, 4),
        b = int(r, 1, 9);
      return expr(
        `Differentiate $y=x\\sqrt{${T(poly([a, 0, b]))}}$.`,
        `(${2 * a}x^2+${b})/sqrt(${poly([a, 0, b])})`,
        `Product rule and chain rule: $\\sqrt{${T(poly([a, 0, b]))}}+x\\cdot\\frac{${cf(a)}x}{\\sqrt{${T(poly([a, 0, b]))}}}$.`,
        {
          hint: 'This is a product. One factor needs the chain rule.',
          check: `deriv(x*sqrt(${a}*x^2+${b}), x)`,
        },
      );
    }),
  ],
  'exp-log-derivs': [
    G([1], r => {
      const a = nz(r, -6, 6),
        b = nz(r, -5, 5);
      return expr(
        `Differentiate $f(x)=${cf(a)}e^{${cf(b)}x}$.`,
        `${a * b}e^(${b}x)`,
        `The derivative of the exponent, ${b}, comes down as a factor.`,
        {
          hint: 'Chain rule: multiply by the derivative of the exponent.',
          check: `deriv(${a}*exp(${b}*x), x)`,
        },
      );
    }),
    G([2], r => {
      const a = int(r, 1, 4),
        b = int(r, 1, 9),
        n = int(r, 2, 4),
        inner = poly([a, ...Array(n - 1).fill(0), b]);
      return expr(
        `Differentiate $f(x)=\\ln(${T(inner)})$ for $x>0$.`,
        `${a * n}x^${n - 1}/(${inner})`,
        'Derivative of the inside over the inside.',
        { hint: "$\\frac{u'}u$", check: `deriv(ln(${a}*x^${n}+${b}), x)`, opts: { positive: true } },
      );
    }),
    G([2, 3], r => {
      const n = int(r, 2, 5),
        log = r() < 0.5,
        b = nz(r, -4, 4);
      return log
        ? expr(
            `Differentiate $f(x)=x^{${n}}\\ln x$ for $x>0$.`,
            `x^${n - 1}(${n}ln(x)+1)`,
            `$${n}x^{${n - 1}}\\ln x+x^{${n}}\\cdot\\frac1x$.`,
            { hint: 'Product rule.', check: `deriv(x^${n}*ln(x), x)`, opts: { positive: true } },
          )
        : expr(
            `Differentiate $f(x)=x^{${n}}e^{${cf(b)}x}$.`,
            `x^${n - 1}(${poly([b, n])})e^(${b}x)`,
            `$${n}x^{${n - 1}}e^{${cf(b)}x}${b < 0 ? '-' : '+'}${Math.abs(b) === 1 ? '' : Math.abs(b)}x^{${n}}e^{${cf(b)}x}$.`,
            { hint: 'Product rule and chain rule.', check: `deriv(x^${n}*exp(${b}*x), x)` },
          );
    }),
  ],
  'trig-derivs': [
    G([1, 2], r => {
      const a = nz(r, -6, 6),
        b = int(r, 2, 6),
        v = int(r, 0, 2);
      const [f, ans] = [
        ['sin', `${a * b}cos(${b}x)`],
        ['cos', `${-a * b}sin(${b}x)`],
        ['tan', `${a * b}sec(${b}x)^2`],
      ][v];
      return expr(`Differentiate $f(x)=${cf(a)}\\${f}(${b}x)$.`, ans, `The inside derivative is ${b}.`, {
        hint: 'Derivative of the outside, times the derivative of the inside.',
        check: `deriv(${a}*${f}(${b}*x), x)`,
      });
    }),
    G([2, 3], r => {
      const n = int(r, 2, 5),
        s = r() < 0.5,
        b = int(r, 1, 3);
      return expr(
        `Differentiate $f(x)=\\${s ? 'sin' : 'cos'}^{${n}}${b === 1 ? ' x' : `(${b}x)`}$.`,
        s ? `${n * b}sin(${b}x)^${n - 1}cos(${b}x)` : `${-n * b}cos(${b}x)^${n - 1}sin(${b}x)`,
        `The outside is $u^{${n}}$, and the inside is $\\${s ? 'sin' : 'cos'}${b === 1 ? ' x' : `(${b}x)`}$.`,
        {
          hint: 'Read it as a power of a trigonometric function.',
          check: `deriv(${s ? 'sin' : 'cos'}(${b}*x)^${n}, x)`,
        },
      );
    }),
  ],
  'higher-derivs': [
    G([1, 2], r => {
      const cs = [nz(r, -3, 3), nz(r, -5, 5), nz(r, -6, 6), int(r, -9, 9), int(r, -9, 9)],
        d2 = dpoly(dpoly(cs));
      return expr(
        `Find $f''(x)$ for $f(x)=${T(poly(cs))}$.`,
        poly(d2),
        `$f'(x)=${T(poly(dpoly(cs)))}$. Differentiate again.`,
        { hint: 'Differentiate twice.', check: `nderiv(${poly(cs)}, x, 2) @1e-3` },
      );
    }),
    G([2, 3], r => {
      const b = of(r, [2, 3, -2]),
        n = int(r, 3, 6),
        t = r() < 0.5;
      return t
        ? num(
            `Let $f(x)=e^{${b}x}$. Find $f^{(${n})}(0)$.`,
            b ** n,
            `Every derivative brings down another factor ${b}: $f^{(n)}(x)=(${b})^ne^{${b}x}$.`,
            { hint: 'Find a pattern in the first three derivatives.' },
          )
        : num(
            `Let $f(x)=\\sin(${Math.abs(b)}x)$. Find $f^{(${n})}(0)$.`,
            [0, 1, 0, -1][n % 4] * Math.abs(b) ** n || 0,
            `Each derivative adds a factor ${Math.abs(b)} and moves one step along $\\sin\\to\\cos\\to-\\sin\\to-\\cos$.`,
            { hint: 'The derivatives of sine repeat after four steps.' },
          );
    }),
  ],
  'implicit': [
    G([1, 2], r => {
      const [a, b, c] = of(r, TRIPLES),
        s = of(r, [1, -1]),
        t = of(r, [1, -1]);
      return num(
        `Find $\\dfrac{dy}{dx}$ at $(${s * a},${t * b})$ on $x^2+y^2=${c * c}$.`,
        frac(-s * a, t * b),
        `$2x+2yy'=0$ gives $y'=-\\frac xy$.`,
        { hint: "Differentiate both sides. Every $y$ brings a factor $y'$." },
      );
    }),
    G([2, 3], r => {
      const x = nz(r, -3, 3),
        y = nz(r, -3, 3),
        a = int(r, 1, 3),
        F = [2 * x + a * y, a * x + 2 * y];
      if (!F[1])
        return num(`Find $\\dfrac{dy}{dx}$ at $(1,${y})$ on $xy=${y}$.`, -y, "$y+xy'=0$.", {
          hint: 'Product rule on the left.',
        });
      return num(
        `Find $\\dfrac{dy}{dx}$ at $(${x},${y})$ on $x^2+${cf(a)}xy+y^2=${x * x + a * x * y + y * y}$.`,
        frac(-F[0], F[1]),
        `$2x+${cf(a)}(y+xy')+2yy'=0$. Insert the point: $${F[0]}${pcf(F[1])}y'=0$.`,
        { hint: 'The middle term needs the product rule.' },
      );
    }),
  ],
  'log-inverse-param': [
    G([1, 2], r => {
      const a = int(r, 2, 6),
        s = r() < 0.5;
      return expr(
        `Differentiate $f(x)=\\${s ? 'arctan' : 'arcsin'}(${s ? `${a}x` : `\\frac x{${a}}`})$.`,
        s ? `${a}/(1+${a * a}x^2)` : `1/sqrt(${a * a}-x^2)`,
        s
          ? `$\\frac1{1+(${a}x)^2}\\cdot${a}$.`
          : `$\\frac1{\\sqrt{1-x^2/${a * a}}}\\cdot\\frac1{${a}}$, simplified.`,
        {
          hint: 'Chain rule with the inverse trigonometric derivative.',
          check: s ? `deriv(atan(${a}*x), x)` : `deriv(asin(x/${a}), x)`,
        },
      );
    }),
    G([2], r => {
      const a = int(r, 1, 4),
        b = nz(r, -4, 4),
        t = nz(r, -3, 3),
        n = int(r, 2, 3),
        dy = n * t ** (n - 1) + b;
      return num(
        `A curve is given by $x=${T(poly([a, 0, 0], 't'))},\\ y=t^{${n}}${pcf(b)}t$. Find its slope at $t=${t}$.`,
        frac(dy, 2 * a * t),
        `$\\frac{dy/dt}{dx/dt}=\\frac{${n}t^{${n - 1}}${plus(b)}}{${2 * a}t}$ at $t=${t}$.`.replace(
          't^{1}',
          't',
        ),
        { hint: 'Divide the two derivatives with respect to $t$.' },
      );
    }),
    G([3], r => {
      const a = int(r, 1, 3),
        b = int(r, 1, 6),
        x = int(r, 0, 2),
        y = x ** 3 + a * x + b;
      return num(
        `$f(x)=${T(poly([1, 0, a, b]))}$ is one-to-one and $f(${x})=${y}$. Find $(f^{-1})'(${y})$.`,
        frac(1, 3 * x * x + a),
        `$\\frac1{f'(${x})}=\\frac1{3\\cdot${x * x}+${a}}$.`,
        { hint: 'It is the reciprocal of the slope of $f$ at the matching input.' },
      );
    }),
  ],
  'related-rates': [
    G([2], r => {
      const [a, b, c] = of(r, TRIPLES),
        v = int(r, 1, 6);
      return num(
        `The foot of a ${c} m ladder slides away from a wall at ${v} m/s. How fast does the top move when the foot is ${a} m from the wall? Give $\\frac{dy}{dt}$, negative for downwards.`,
        frac(-a * v, b),
        `$x^2+y^2=${c * c}$, so $2xx'+2yy'=0$. With $x=${a},\\ y=${b}$: $y'=-\\frac{${a}\\cdot${v}}{${b}}$.`,
        { hint: 'Use Pythagoras and differentiate with respect to time. Then insert the numbers.' },
      );
    }),
    G([1, 2], r => {
      const k = int(r, 1, 9),
        R = int(r, 2, 9),
        ball = r() < 0.5;
      return ball
        ? num(
            `A spherical balloon is filled at ${4 * k} cm³/s. How fast does its radius grow when it is ${R} cm? Exact value in cm/s.`,
            `${k / gcd(k, R * R)}/(${(R * R) / gcd(k, R * R)}pi)`,
            `$V'=4\\pi r^2r'$, so $r'=\\frac{${4 * k}}{4\\pi\\cdot${R * R}}$.`,
            { hint: '$V=\\frac43\\pi r^3$.', check: `${4 * k}/(4*pi*${R}^2)` },
          )
        : num(
            `A circular oil slick's radius grows at ${k} m/min. How fast does its area grow when the radius is ${R} m? Exact value in m²/min.`,
            `${2 * R * k}pi`,
            `$A'=2\\pi rr'=2\\pi\\cdot${R}\\cdot${k}$.`,
            { hint: '$A=\\pi r^2$.' },
          );
    }),
    G([3], r => {
      const H = int(r, 4, 12),
        k = of(r, [2, 3, 4]),
        h = int(r, 1, 3) * k,
        q = int(r, 1, 6); // r = h/k
      return num(
        `Water runs into a cone (point down, height ${H * k} cm, top radius ${H} cm) at ${q} cm³/s. How fast does the level rise when the water is ${h} cm deep? Exact value in cm/s.`,
        `${q}/(${(h / k) ** 2}pi)`,
        `$r=\\frac h{${k}}$, so $V=\\frac{\\pi h^3}{${3 * k * k}}$ and $V'=\\frac{\\pi h^2}{${k * k}}h'$.`,
        {
          hint: 'Use similar triangles to remove $r$ before you differentiate.',
          check: `${q}/(pi*(${h}/${k})^2)`,
        },
      );
    }),
  ],
  'linear-approx': [
    G([1, 2], r => {
      const a = int(r, 2, 10),
        e = of(r, [-3, -2, -1, 1, 2, 3]);
      const x = (a * a * 10 + e) / 10;
      return num(
        `Use the tangent line at $${a * a}$ to estimate $\\sqrt{${x}}$. Give at least 5 decimals or an exact fraction.`,
        frac(a * 20 * a + e, 20 * a),
        `$${a}+\\frac1{${2 * a}}\\cdot(${e / 10})$.`,
        { hint: `$f(a)+f'(a)(x-a)$ with $a=${a * a}$.`, opts: { tol: 2e-6 } },
      );
    }),
    G([2, 3], r => {
      const n = nz(r, 2, 9),
        x = Math.round(Math.sqrt(n)) || 1,
        y = x + 1;
      return num(
        `Apply one step of Newton's method to $f(x)=x^2-${n}$, starting from $x_0=${y}$. Give an exact fraction or 5 decimals.`,
        frac(y * y + n, 2 * y),
        `$x_1=${y}-\\frac{${y * y - n}}{${2 * y}}$.`,
        { hint: "$x_1=x_0-\\frac{f(x_0)}{f'(x_0)}$", check: `${y}-(${y}^2-${n})/(2*${y})` },
      );
    }),
  ],
  'extrema': [
    G([1, 2], r => {
      const p = int(r, 1, 3),
        k = int(r, -5, 5),
        cs = [1, 0, -3 * p * p, k],
        a = -p - int(r, 0, 1),
        b = p + int(r, 1, 2),
        max = r() < 0.5;
      const e = extremes(cs, [a, b, -p, p]);
      return num(
        `Find the absolute ${max ? 'maximum' : 'minimum'} value of $f(x)=${T(poly(cs))}$ on $[${a},${b}]$.`,
        max ? e.max[0] : e.min[0],
        `Critical points $\\pm${p}$. Values: ${[...new Set([a, -p, p, b])].map(x => `$f(${x})=${at(cs, x)}$`).join(', ')}.`,
        {
          hint: 'Compare the values at the critical points and at both ends.',
          check: `${max ? 'maxof' : 'minof'}(${poly(cs)}, x, ${a}, ${b})`,
        },
      );
    }),
    G([2, 3], r => {
      const [p, q] = distinct(2, () => int(r, -4, 4)).sort((a, b) => a - b),
        m = (p + q) % 2 ? 2 : 1,
        cs = [2 * m, -3 * m * (p + q), 6 * m * p * q, 0],
        max = r() < 0.5;
      return num(
        `At which $x$ does $f(x)=${T(poly(cs))}$ have a local ${max ? 'maximum' : 'minimum'}?`,
        max ? p : q,
        `$f'(x)=${6 * m}(${shift('x', p)})(${shift('x', q)})$ changes from $+$ to $-$ at ${p} and from $-$ to $+$ at ${q}.`,
        {
          hint: "Factor $f'$ and make a sign chart.",
          check: `${max ? 'argmax' : 'argmin'}(${poly(cs)}, x, ${p - 1}, ${q + 1})`,
        },
      );
    }),
  ],
  'concavity': [
    G([1, 2], r => {
      const x = nz(r, -4, 4),
        a = of(r, [1, 2, -1]),
        c = int(r, -6, 6),
        cs = [a, -3 * a * x, c, int(r, -5, 5)];
      return num(
        `Find the $x$-coordinate of the inflection point of $f(x)=${T(poly(cs))}$.`,
        x,
        `$f''(x)=${T(poly([6 * a, -6 * a * x]))}$ changes sign at $x=${x}$.`,
        { hint: "Where does $f''$ change sign?" },
      );
    }),
    G([2, 3], r => {
      const [p, q] = distinct(2, () => int(r, -4, 4)).sort((a, b) => a - b),
        cs = [1, -2 * (p + q), 6 * p * q, int(r, -4, 4), 0];
      return num(
        `On which open interval is $f(x)=${T(poly(cs))}$ concave down?`,
        `(${p},${q})`,
        `$f''(x)=12(${shift('x', p)})(${shift('x', q)})$ is negative between its zeros.`,
        { hint: "Solve $f''(x)<0$." },
      );
    }),
  ],
  'optimization': [
    G([1, 2], r => {
      const L = 4 * int(r, 5, 50),
        river = r() < 0.5;
      return river
        ? num(
            `You have ${L} m of fence for a rectangular field along a straight river. The river side needs no fence. What is the largest area in m²?`,
            (L * L) / 8,
            `$A=x(${L}-2x)$ is largest at $x=${L / 4}$, with length ${L / 2}.`,
            {
              hint: 'Let $x$ be the two equal sides. What is left for the third?',
              check: `maxof(x*(${L}-2*x), x, 0, ${L / 2})`,
            },
          )
        : num(
            `A rectangle has perimeter ${L} m. What is its largest possible area in m²?`,
            (L / 4) ** 2,
            `$A=x(${L / 2}-x)$ is largest at $x=${L / 4}$: a square.`,
            { hint: 'Write the area in terms of one side.', check: `maxof(x*(${L / 2}-x), x, 0, ${L / 2})` },
          );
    }),
    G([2, 3], r => {
      const k = int(r, 1, 6),
        a = 6 * k;
      return num(
        `Squares of side $x$ are cut from the corners of a ${a} cm square sheet, and the sides are folded up to make an open box. Which $x$ gives the largest volume?`,
        k,
        `$V'=(${a}-2x)(${a}-6x)$. The zero $x=${3 * k}$ gives no box, so $x=${k}$.`,
        {
          hint: `$V=x(${a}-2x)^2$ for $0<x<${3 * k}$.`,
          check: `argmax(x*(${a}-2*x)^2, x, 0, ${3 * k - 0.01})`,
        },
      );
    }),
    G([3], r => {
      const s = int(r, 1, 4),
        V = 4 * s ** 3;
      return num(
        `An open box with a square base must hold ${V} dm³. Which base side (in dm) uses the least material?`,
        2 * s,
        `$S=x^2+\\frac{${4 * V}}x$, so $S'=2x-\\frac{${4 * V}}{x^2}=0$ gives $x^3=${2 * V}$.`,
        {
          hint: 'Express the height with the volume, then write the surface in terms of $x$.',
          check: `argmin(x^2+${4 * V}/x, x, 0.2, ${8 * s})`,
        },
      );
    }),
  ],
  'mvt': [
    G([1, 2], r => {
      const a = int(r, -4, 3),
        b = a + 2 * int(r, 1, 4),
        p = nz(r, -4, 4),
        q = int(r, -6, 6);
      return num(
        `Find the number $c$ promised by the Mean Value Theorem for $f(x)=${T(poly([p, q, 0]))}$ on $[${a},${b}]$.`,
        (a + b) / 2,
        `The secant slope is ${p * (a + b) + q}. Solve $${2 * p}c${q ? plus(q) : ''}=${p * (a + b) + q}$.`,
        { hint: 'Set the derivative equal to the slope of the secant.' },
      );
    }),
    G([2, 3], r => {
      const f0 = int(r, -5, 10),
        m = int(r, 1, 6),
        a = int(r, 0, 3),
        L = int(r, 2, 6);
      return num(
        `$f$ is differentiable, $f(${a})=${f0}$ and $f'(x)\\le${m}$ for all $x$. What is the largest possible value of $f(${a + L})$?`,
        f0 + m * L,
        `$f(${a + L})-f(${a})=f'(c)\\cdot${L}\\le${m * L}$.`,
        { hint: 'Apply the Mean Value Theorem on the interval.' },
      );
    }),
  ],
  'lhopital': [
    G([1, 2], r => {
      const [a, b] = distinct(2, () => int(r, 1, 7)),
        v = int(r, 0, 2);
      return [
        () =>
          num(
            `Evaluate $\\displaystyle\\lim_{x\\to0}\\frac{e^{${cf(a)}x}-1}{\\sin ${cf(b)}x}$.`,
            frac(a, b),
            `$\\frac00$. Derivatives: $\\frac{${cf(a)}e^{${cf(a)}x}}{${cf(b)}\\cos ${cf(b)}x}\\to\\frac{${a}}{${b}}$.`,
            {
              hint: 'Check the form, then differentiate top and bottom separately.',
              check: `lim((exp(${a}*x)-1)/sin(${b}*x), x, 0)`,
            },
          ),
        () =>
          num(
            `Evaluate $\\displaystyle\\lim_{x\\to1}\\frac{x^{${a + 2}}-1}{x^{${b + 2}}-1}$.`,
            frac(a + 2, b + 2),
            `$\\frac00$. Derivatives: $\\frac{${a + 2}x^{${a + 1}}}{${b + 2}x^{${b + 1}}}$ at 1.`,
            { hint: 'Check the form first.', check: `lim((x^${a + 2}-1)/(x^${b + 2}-1), x, 1)` },
          ),
        () =>
          num(
            `Evaluate $\\displaystyle\\lim_{x\\to0}\\frac{\\ln(1+${cf(a)}x)}{${cf(b)}x}$.`,
            frac(a, b),
            `$\\frac00$. Derivatives: $\\frac{${a}/(1+${cf(a)}x)}{${b}}$.`,
            { hint: 'Check the form first.', check: `lim(ln(1+${a}*x)/(${b}*x), x, 0)` },
          ),
      ][v]();
    }),
    G([3], r => {
      const a = int(r, 1, 6),
        v = r() < 0.5;
      return v
        ? num(
            `Evaluate $\\displaystyle\\lim_{x\\to0}\\frac{e^{${cf(a)}x}-1-${cf(a)}x}{x^2}$.`,
            frac(a * a, 2),
            'Use the rule twice. Each time the form is $\\frac00$.',
            {
              hint: 'After one step the form is still $\\frac00$.',
              check: `lim((exp(${a}*x)-1-${a}*x)/x^2, x, 0) @1e-4`,
            },
          )
        : num(
            `Evaluate $\\displaystyle\\lim_{x\\to\\infty}\\left(1+\\frac{${a}}x\\right)^{x}$ exactly.`,
            `e^${a}`,
            `The logarithm is $x\\ln(1+\\frac{${a}}x)\\to${a}$.`,
            { hint: 'Take the logarithm, then write it as a fraction.', check: `(1+${a}/1e7)^1e7 @1e-4` },
          );
    }),
  ],
  'motion': [
    G([1, 2], r => {
      const [p, q] = distinct(2, () => int(r, 1, 7)).sort((a, b) => a - b),
        m = (p + q) % 2 ? 2 : 1,
        cs = [m, (-3 * m * (p + q)) / 2, 3 * m * p * q, 0],
        v = r() < 0.5;
      return v
        ? num(
            `A particle has position $s(t)=${T(poly(cs, 't'))}$ for $t\\ge0$. At which times is it at rest? Write a set.`,
            `{${p},${q}}`,
            `$v(t)=${3 * m}(t-${p})(t-${q})$.`,
            { hint: 'At rest means $v=0$.' },
          )
        : num(
            `A particle has position $s(t)=${T(poly(cs, 't'))}$. Find its acceleration at $t=${q}$.`,
            6 * m * q - 3 * m * (p + q),
            `$a(t)=s''(t)=${T(poly([6 * m, -3 * m * (p + q)], 't'))}$.`,
            { hint: 'Differentiate twice.' },
          );
    }),
    G([2, 3], r => {
      const h = 5 * int(r, 1, 8),
        v = 10 * int(r, 1, 5);
      return num(
        `A ball is thrown upwards from ${h} m with ${v} m/s. Use $g=10$ m/s². What is its greatest height in metres?`,
        h + (v * v) / 20,
        `$v(t)=${v}-10t=0$ at $t=${v / 10}$, and $s=${h}+${v}t-5t^2$ there.`,
        { hint: 'At the top the velocity is 0.', check: `maxof(${h}+${v}*x-5*x^2, x, 0, ${v / 5})` },
      );
    }),
  ],
  'antiderivatives': [
    G([1], r => {
      const [a, b, c] = [nz(r, -4, 4), nz(r, -5, 5), int(r, -9, 9)];
      return expr(
        `Find $\\displaystyle\\int(${T(poly([3 * a, 2 * b, c]))})\\,dx$.`,
        `${poly([a, b, c, 0])}+C`,
        'Raise each power by one and divide by the new power.',
        {
          hint: 'Check your answer by differentiating it.',
          opts: { constant: true },
          check: `deriv(${poly([a, b, c, 0])}, x) == ${poly([3 * a, 2 * b, c])}`,
        },
      );
    }),
    G([2], r => {
      const a = nz(r, -5, 5),
        b = nz(r, -5, 5),
        k = int(r, 2, 5);
      return expr(
        `Find $\\displaystyle\\int\\left(${cf(a)}e^x${pcf(b * k)}\\cos ${k}x\\right)dx$.`,
        `${a}e^x${plus(b)}sin(${k}x)+C`,
        `$\\int\\cos ${k}x\\,dx=\\frac{\\sin ${k}x}{${k}}$.`,
        {
          hint: 'Which functions have these derivatives?',
          opts: { constant: true },
          check: `deriv(${a}*e^x+(${b})*sin(${k}*x), x) == ${a}*e^x+(${b * k})*cos(${k}*x)`,
        },
      );
    }),
    G([2, 3], r => {
      const a = nz(r, -4, 4),
        b = int(r, -6, 6),
        x = int(r, 1, 3),
        y = int(r, -6, 9),
        k = y - a * x * x - b * x;
      return expr(
        `Find $f(x)$ if $f'(x)=${T(poly([2 * a, b]))}$ and $f(${x})=${y}$.`,
        poly([a, b, k]),
        `$f(x)=${T(poly([a, b, 0]))}+C$ and the condition gives $C=${k}$.`,
        {
          hint: 'Find the general antiderivative, then use the condition to fix the constant.',
          check: `[${a}*x^2+(${b})*x+(${y - a * x * x - b * x})]`,
        },
      );
    }),
  ],
  'riemann-sums': [
    G([1, 2], r => {
      const n = of(r, [2, 4]),
        w = of(r, [1, 2]),
        a = int(r, 0, 2),
        k = int(r, 0, 4),
        rule = of(r, ['left', 'right', 'midpoint']),
        b = a + n * w;
      const xs = Array.from(
        { length: n },
        (_, i) => a + w * (i + { left: 0, right: 1, midpoint: 0.5 }[rule]),
      );
      return num(
        `Estimate $\\displaystyle\\int_{${a}}^{${b}}(x^2${k ? plus(k) : ''})\\,dx$ with ${n} rectangles and **${rule}** ${rule === 'midpoint' ? 'heights' : 'endpoints'}.`,
        w * xs.reduce((s, x) => s + x * x + k, 0),
        `$\\Delta x=${w}$, sample points ${xs.join(', ')}.`,
        {
          hint: 'Find the width of one rectangle, then the sample points.',
          check: `${w}*(${xs.map(x => `(${x})^2+${k}`).join('+')})`,
        },
      );
    }),
    G([3], r => {
      const a = int(r, 1, 5),
        b = int(r, 1, 4),
        p = int(r, 1, 3);
      return num(
        `Evaluate by recognising an integral: $\\displaystyle\\lim_{n\\to\\infty}\\sum_{i=1}^n${cf(a)}\\left(\\frac{${b === 1 ? '' : b}i}n\\right)${p === 1 ? '' : `^{${p}}`}\\frac{${b}}n$`,
        frac(a * b ** (p + 1), p + 1),
        `$\\Delta x=\\frac{${b}}n$ and $x_i=i\\,\\Delta x$, so it is $\\int_0^{${b}}${T(poly([a, ...Array(p).fill(0)]))}\\,dx$.`,
        { hint: 'Which part is $\\Delta x$? Which part is $x_i$?', check: `int(${a}*x^${p}, x, 0, ${b})` },
      );
    }),
  ],
  'ftc': [
    G([1, 2], r => {
      const cs = [3 * nz(r, -2, 2), 2 * int(r, -4, 4), int(r, -5, 5)],
        a = int(r, -2, 1),
        b = a + int(r, 1, 3);
      return num(
        `Evaluate $\\displaystyle\\int_{${a}}^{${b}}(${T(poly(cs))})\\,dx$.`,
        integral(cs, a, b),
        `$\\big[${T(poly([cs[0] / 3, cs[1] / 2, cs[2], 0]))}\\big]_{${a}}^{${b}}$.`,
        {
          hint: 'Find an antiderivative, then upper value minus lower value.',
          check: `int(${poly(cs)}, x, ${a}, ${b})`,
        },
      );
    }),
    G([2, 3], r => {
      const n = int(r, 1, 3),
        k = int(r, 1, 5),
        v = r() < 0.5;
      return v
        ? expr(
            `Find $\\displaystyle\\frac{d}{dx}\\int_{${k}}^{x}\\sqrt{t^2+${k}}\\,dt$.`,
            `sqrt(x^2+${k})`,
            'Part 1 of the Fundamental Theorem: put $x$ into the integrand.',
            {
              hint: 'No integration is needed.',
              d: 2,
              check: `deriv(int(sqrt(t^2+${k}), t, ${k}, x), x) @1e-3`,
            },
          )
        : expr(
            `Find $\\displaystyle\\frac{d}{dx}\\int_{${k}}^{x^{${n + 1}}}\\cos t\\,dt$.`,
            `${n + 1}x^${n}cos(x^${n + 1})`,
            `Put the upper limit into the integrand and multiply by its derivative.`,
            {
              hint: 'The upper limit is a function of $x$: use the chain rule.',
              d: 3,
              check: `deriv(sin(x^${n + 1})-sin(${k}), x)`,
            },
          );
    }),
  ],
  'substitution': [
    G([1, 2], r => {
      const a = int(r, 1, 4),
        b = nz(r, -7, 7),
        n = int(r, 2, 6);
      return expr(
        `Find $\\displaystyle\\int${2 * a}x(${T(poly([a, 0, b]))})^{${n}}\\,dx$.`,
        `(${poly([a, 0, b])})^${n + 1}/${n + 1}+C`,
        `$u=${T(poly([a, 0, b]))}$, $du=${2 * a}x\\,dx$, so it becomes $\\int u^{${n}}du$.`,
        {
          hint: 'Let $u$ be the inside of the bracket.',
          opts: { constant: true },
          check: `deriv((${poly([a, 0, b])})^${n + 1}/${n + 1}, x) == ${2 * a}*x*(${poly([a, 0, b])})^${n}`,
        },
      );
    }),
    G([2], r => {
      const k = int(r, 2, 7),
        v = int(r, 0, 2),
        a = int(r, 1, 6);
      const [f, F] = [
        [`e^{${k}x}`, `e^(${k}x)/${k}`],
        [`\\sin(${k}x)`, `-cos(${k}x)/${k}`],
        [`\\frac{1}{${T(poly([k, a]))}}`, `ln(abs(${poly([k, a])}))/${k}`],
      ][v];
      return expr(
        `Find $\\displaystyle\\int ${f}\\,dx$.`,
        `${F}+C`,
        `$u=${v === 2 ? T(poly([k, a])) : `${k}x`}$ and $dx=\\frac{du}{${k}}$.`,
        {
          hint: `The inside derivative ${k} must be compensated.`,
          opts: { constant: true },
          check: `deriv(${F.replace('x)', '*x)')}, x) == ${[`e^(${k}*x)`, `sin(${k}*x)`, `1/(${poly([k, a])})`][v]}`,
        },
      );
    }),
    G([3], r => {
      const k = int(r, 1, 3),
        b = int(r, 1, 4),
        v = r() < 0.5;
      return v
        ? num(
            `Evaluate $\\displaystyle\\int_0^{${b}}xe^{${k === 1 ? '' : k}x^2}\\,dx$ exactly.`,
            `(e^${k * b * b}-1)/${2 * k}`,
            `$u=${k === 1 ? '' : k}x^2$ runs from 0 to ${k * b * b}: $\\frac1{${2 * k}}\\int_0^{${k * b * b}}e^udu$.`,
            {
              hint: 'Change the limits together with the variable.',
              check: `int(x*exp(${k}*x^2), x, 0, ${b}) == (e^${k * b * b}-1)/${2 * k} @1e-4`,
            },
          )
        : num(
            `Evaluate $\\displaystyle\\int_1^{e^{${b}}}\\frac{${k === 1 ? '\\ln x' : `(\\ln x)^{${k}}`}}x\\,dx$.`,
            frac(b ** (k + 1), k + 1),
            `$u=\\ln x$ runs from 0 to ${b}.`,
            { hint: 'The derivative of $\\ln x$ is present.', check: `int((ln(x))^${k}/x, x, 1, e^${b})` },
          );
    }),
  ],
  'area': [
    G([1, 2], r => {
      const [p, q] = distinct(2, () => int(r, -3, 4)).sort((a, b) => a - b),
        m = p + q,
        b = -p * q;
      return num(
        `Find the area enclosed by $y=x^2$ and $y=${T(poly([m, b]))}$.`,
        frac((q - p) ** 3, 6),
        `They meet at ${p} and ${q}, with the line on top: $\\int_{${p}}^{${q}}(${T(poly([-1, m, b]))})\\,dx$.`,
        { hint: 'Find the intersections first.', check: `int(${poly([-1, m, b])}, x, ${p}, ${q})` },
      );
    }),
    G([2, 3], r => {
      const k = int(r, 1, 4),
        a = k * k;
      return num(
        `Find the area between $x=y^2$ and the vertical line $x=${a}$.`,
        frac(4 * k ** 3, 3),
        `Integrate along $y$ from $-${k}$ to ${k}: $\\int(${a}-y^2)\\,dy$.`,
        { hint: 'Use horizontal strips.', check: `int(${a}-x^2, x, -${k}, ${k})` },
      );
    }),
  ],
  'accumulation': [
    G([1, 2], r => {
      const a = int(r, 1, 3),
        b = int(r, 1, 4),
        c = int(r, 0, 5);
      return num(
        `Find the average value of $f(x)=${T(poly([3 * a, 0, c]))}$ on $[0,${b}]$.`,
        a * b * b + c,
        `$\\frac1{${b}}\\left[${T(poly([a, 0, c, 0]))}\\right]_0^{${b}}$.`,
        {
          hint: 'Integral divided by the length of the interval.',
          check: `int(${3 * a}*x^2+${c}, x, 0, ${b})/${b}`,
        },
      );
    }),
    G([2, 3], r => {
      const k = int(r, 1, 3),
        c = int(r, 1, 4),
        e = int(r, 1, 3),
        T1 = c + e,
        dist = r() < 0.6;
      return num(
        `A particle has velocity $v(t)=${T(poly([2 * k, -2 * k * c], 't'))}$ m/s. Find the ${dist ? 'total distance travelled' : 'displacement'} from $t=0$ to $t=${T1}$, in metres.`,
        dist ? k * (c * c + e * e) : k * (e * e - c * c),
        dist
          ? `It turns round at $t=${c}$. Backwards ${k * c * c} m, forwards ${k * e * e} m.`
          : `$\\left[${T(poly([k, -2 * k * c, 0], 't'))}\\right]_0^{${T1}}$. Going back counts negatively.`,
        {
          hint: dist
            ? 'Where does the velocity change sign?'
            : 'Displacement is the plain integral of velocity.',
          check: `int(${dist ? 'abs' : ''}(${2 * k}*x-${2 * k * c}), x, 0, ${T1}) @1e-4`,
        },
      );
    }),
  ],
  'diff-eq': [
    G([1, 2], r => {
      const y = nz(r, -8, 8),
        k = nz(r, -5, 5);
      return expr(
        `Solve $\\dfrac{dy}{dt}=${cf(k)}y$ with $y(0)=${y}$. Write $y$ in terms of $t$.`,
        `${y}e^(${k}t)`,
        'The rate is proportional to the amount, so the solution is exponential.',
        { hint: 'Which function is a constant multiple of its own derivative?', check: `${y}*exp(${k}*t)` },
      );
    }),
    G([2], r => {
      const H = int(r, 2, 12),
        n = int(r, 2, 5);
      return num(
        `A substance has a half-life of ${H} days. What fraction is left after ${H * n} days?`,
        frac(1, 2 ** n),
        `${n} half-lives: $\\left(\\frac12\\right)^{${n}}$.`,
        { hint: 'How many half-lives have passed?' },
      );
    }),
    G([3], r => {
      const a = int(r, 1, 4),
        y = int(r, 1, 5),
        n = int(r, 1, 3);
      return expr(
        `Solve $y'=${a * (n + 1) === 1 ? '' : a * (n + 1)}x^{${n}}y$ with $y(0)=${y}$.`.replace('x^{1}', 'x'),
        `${y}e^(${a}x^${n + 1})`,
        `Separate: $\\int\\frac{dy}y=\\int${a * (n + 1)}x^{${n}}dx$, so $\\ln|y|=${cf(a)}x^{${n + 1}}+C$.`,
        {
          hint: 'Bring everything with $y$ to one side.',
          check: `deriv(${y}*exp(${a}*x^${n + 1}), x)/(${a * (n + 1)}*x^${n}) == ${y}*exp(${a}*x^${n + 1})`,
        },
      );
    }),
  ],
};
