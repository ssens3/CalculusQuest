/** Generated practice for the Multivariable Dimension (Calculus III). */
import {
  G,
  QUADS,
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
  vecTex,
} from './helpers.js';

const piFrac = (n, d = 1) => {
  const f = frac(n, d);
  if (f === '0') return '0';
  const [a, b] = f.split('/');
  return `${a === '1' ? '' : a === '-1' ? '-' : a}pi${b ? `/${b}` : ''}`;
};
const v3 = (r, m) => [int(r, -m, m), int(r, -m, m), int(r, -m, m)];
const nzv = (r, m) => {
  let v;
  do v = v3(r, m);
  while (v.every(x => !x));
  return v;
};
const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a, b) => a.map((x, i) => x + b[i]);
const quad = r => {
  // a vector whose length is a whole number
  const q = of(r, QUADS),
    s = () => of(r, [1, -1]);
  const v = [q[0], q[1], q[2]],
    k = int(r, 0, 2);
  return { v: [...v.slice(k), ...v.slice(0, k)].map(x => x * s()), len: q[3] };
};
/** Sum of terms [coefficient, "monomial"] as LaTeX or plain text. */
const sum = (terms, one = '') => {
  const t = terms
    .filter(([c]) => c)
    .map(
      ([c, m], i) =>
        `${i ? (c < 0 ? '-' : '+') : c < 0 ? '-' : ''}${m && Math.abs(c) === 1 ? '' : Math.abs(c)}${m}`,
    );
  return t.join('') || one || '0';
};
const planeTex = (n, d) =>
  `${sum([
    [n[0], 'x'],
    [n[1], 'y'],
    [n[2], 'z'],
  ])}=${d}`;
const comp = (x, a) => (a ? `(${x}${plus(-a)})` : x);

export default {
  'space-3d': [
    G([1], r => {
      const p = v3(r, 5),
        { v, len } = quad(r);
      return num(
        `Find the distance between $(${p.join(',')})$ and $(${add(p, v).join(',')})$.`,
        len,
        `The differences are ${v.map(Math.abs).join(', ')}: $\\sqrt{${v.map(x => x * x).join('+')}}$.`,
        { hint: 'Pythagoras with three differences.' },
      );
    }),
    G([2, 3], r => {
      const c = v3(r, 4),
        R = int(r, 1, 6),
        k = dot(c, c) - R * R,
        center = r() < 0.5;
      const eq = `x^2+y^2+z^2${['x', 'y', 'z'].map((s, i) => (c[i] ? pcf(-2 * c[i]) + s : '')).join('')}${k ? plus(k) : ''}=0`;
      return center
        ? num(
            `Find the centre of the sphere $${eq}$. Write <x,y,z>.`,
            vecStr(c),
            `Complete the squares: the radius is ${R}.`,
            { hint: 'Half of each linear coefficient, with the sign changed.' },
          )
        : num(
            `Find the radius of the sphere $${eq}$.`,
            R,
            `Complete the squares: the centre is $(${c.join(',')})$ and $r^2=${R * R}$.`,
            { hint: 'Complete the square in each variable.' },
          );
    }),
  ],
  'quadrics': [
    G([1, 2, 3], r => {
      const [a, b, c] = distinct(3, () => int(r, 2, 6)).map(x => x * x),
        ax = of(r, [
          ['x', 'y', 'z'],
          ['y', 'z', 'x'],
          ['z', 'x', 'y'],
        ]);
      const [p, q, s] = ax,
        v = int(r, 0, 5),
        F = (x, d) => `\\frac{${x}^2}{${d}}`;
      const list = [
        ['Ellipsoid', `${F(p, a)}+${F(q, b)}+${F(s, c)}=1`, 'Three plus signs and 1 on the right.'],
        [
          'Hyperboloid of one sheet',
          `${F(p, a)}+${F(q, b)}-${F(s, c)}=1`,
          'Exactly one minus sign and 1 on the right.',
        ],
        [
          'Hyperboloid of two sheets',
          `-${F(p, a)}-${F(q, b)}+${F(s, c)}=1`,
          'Two minus signs and 1 on the right.',
        ],
        ['Cone', `${F(p, a)}+${F(q, b)}-${F(s, c)}=0`, 'Mixed signs and 0 on the right.'],
        [
          'Elliptic paraboloid',
          `${s}=${F(p, a)}+${F(q, b)}`,
          'One variable is linear, the squares have equal signs.',
        ],
        [
          'Saddle (hyperbolic paraboloid)',
          `${s}=${F(p, a)}-${F(q, b)}`,
          'One variable is linear, the squares have opposite signs.',
        ],
      ];
      return mc(
        `Which surface is $\\displaystyle ${list[v][1]}$?`,
        [list[v][0], list[v][2]],
        distinct(5, () => int(r, 0, 5))
          .filter(i => i !== v)
          .map(i => [list[i][0], `That needs: ${list[i][2].toLowerCase()}`]),
        'Count the minus signs and look at the right-hand side.',
        { hint: 'Set one variable to a constant. Which curve is left?' },
      );
    }),
  ],
  'cyl-spherical': [
    G([1, 2], r => {
      const [n, d, sx, sy] = of(r, [
          [1, 4, 1, 1],
          [3, 4, -1, 1],
          [5, 4, -1, -1],
          [7, 4, 1, -1],
        ]),
        a = int(r, 1, 5),
        z = int(r, -6, 6);
      return num(
        `Convert $(${sx * a},${sy * a},${z})$ to cylindrical coordinates <r,theta,z> with $0\\le\\theta<2\\pi$.`,
        `<${a === 1 ? '' : a}sqrt(2),${piFrac(n, d)},${z}>`,
        'Use polar coordinates in the floor plan. The height does not change.',
        { hint: 'Check the quadrant of $(x,y)$.' },
      );
    }),
    G([2, 3], r => {
      const k = 2 * int(r, 1, 6),
        [pn, pd, ct] = of(r, [
          [1, 3, '1/2'],
          [2, 3, '-1/2'],
          [1, 2, '0'],
          [1, 1, '-1'],
        ]),
        th = of(r, [0, 90, 180]);
      const s = {
          '1/2': `${k === 2 ? '' : k / 2}sqrt(3)`,
          '-1/2': `${k === 2 ? '' : k / 2}sqrt(3)`,
          '0': k,
          '-1': 0,
        }[ct],
        z = { '1/2': k / 2, '-1/2': -k / 2, '0': 0, '-1': -k }[ct];
      const n = x => (x === 0 || s === 0 ? 0 : x < 0 ? `-${s}` : s);
      const [cx, cy] = { 0: [1, 0], 90: [0, 1], 180: [-1, 0] }[th];
      return num(
        `A point has spherical coordinates $\\rho=${k},\\ \\varphi=${T(piFrac(pn, pd))},\\ \\theta=${{ 0: '0', 90: '\\frac\\pi2', 180: '\\pi' }[th]}$ ($\\varphi$ measured down from the $z$-axis). Find its Cartesian coordinates <x,y,z>.`,
        vecStr([n(cx), n(cy), z]),
        '$x=\\rho\\sin\\varphi\\cos\\theta,\\ y=\\rho\\sin\\varphi\\sin\\theta,\\ z=\\rho\\cos\\varphi$.',
        {
          hint: 'Find $z=\\rho\\cos\\varphi$ and the distance from the axis $\\rho\\sin\\varphi$ first.',
          check: `[${k}*sin(${pn}*pi/${pd})*cos(${th}*pi/180), ${k}*sin(${pn}*pi/${pd})*sin(${th}*pi/180), ${k}*cos(${pn}*pi/${pd})]`,
        },
      );
    }),
  ],
  'vectors': [
    G([1], r => {
      const u = v3(r, 6),
        v = nzv(r, 5),
        [a, b] = [int(r, 1, 3), nz(r, -3, 3)];
      return num(
        `Let $\\mathbf u=${vecTex(u)}$ and $\\mathbf v=${vecTex(v)}$. Compute $${cf(a)}\\mathbf u${pcf(b)}\\mathbf v$.`,
        vecStr(u.map((x, i) => a * x + b * v[i])),
        'Scale each vector, then add the components.',
        { hint: 'Work component by component.' },
      );
    }),
    G([2], r => {
      const { v, len } = quad(r),
        k = of(r, [1, 1, 2, 3]);
      return num(
        `Find the vector of length ${k} in the direction of $${vecTex(v)}$.`,
        vecStr(v.map(x => frac(k * x, len))),
        `The length is ${len}, so multiply by $${T(frac(k, len))}$.`,
        { hint: 'Divide by the length to get a unit vector first.' },
      );
    }),
  ],
  'dot-product': [
    G([1], r => {
      const u = nzv(r, 6),
        v = nzv(r, 6);
      return num(
        `Compute $${vecTex(u)}\\cdot${vecTex(v)}$.`,
        dot(u, v),
        `$${u.map((x, i) => `(${x * v[i]})`).join('+')}$.`,
        { hint: 'The result is a number.', check: `dot([${u}], [${v}])` },
      );
    }),
    G([2], r => {
      const a = nz(r, -4, 4),
        k = int(r, -5, 5),
        u = [a, int(r, -5, 5)],
        p = nz(r, -4, 4),
        q = -(a * k + u[1] * p);
      return num(
        `For which $k$ are $\\langle ${a},${u[1]},1\\rangle$ and $\\langle k,${p},${q}\\rangle$ orthogonal?`,
        k,
        `$${cf(a)}k${plus(u[1] * p)}${plus(q)}=0$.`,
        { hint: 'Orthogonal means that the dot product is 0.' },
      );
    }),
    G([2, 3], r => {
      const { v } = quad(r),
        u = nzv(r, 5);
      return num(
        `Find the projection of $${vecTex(u)}$ onto $${vecTex(v)}$.`,
        vecStr(v.map(x => frac(x * dot(u, v), dot(v, v)))),
        `$\\frac{\\mathbf u\\cdot\\mathbf v}{\\mathbf v\\cdot\\mathbf v}=\\frac{${dot(u, v)}}{${dot(v, v)}}$, times $\\mathbf v$.`,
        {
          hint: 'Find the scale factor $\\frac{\\mathbf u\\cdot\\mathbf v}{\\mathbf v\\cdot\\mathbf v}$.',
          check: `[${v}]*dot([${u}], [${v}])/dot([${v}], [${v}])`,
        },
      );
    }),
  ],
  'cross-product': [
    G([1, 2], r => {
      const u = nzv(r, 4),
        v = nzv(r, 4);
      return num(
        `Compute $${vecTex(u)}\\times${vecTex(v)}$.`,
        vecStr(cross(u, v)),
        'Expand the determinant. Check: the result has dot product 0 with both vectors.',
        { hint: 'Watch the minus sign of the middle component.', check: `cross([${u}], [${v}])` },
      );
    }),
    G([3], r => {
      const a = nzv(r, 3),
        b = nzv(r, 3),
        c = nzv(r, 3);
      return num(
        `Find the volume of the parallelepiped spanned by $${vecTex(a)}$, $${vecTex(b)}$ and $${vecTex(c)}$.`,
        Math.abs(dot(a, cross(b, c))),
        `$|\\mathbf u\\cdot(\\mathbf v\\times\\mathbf w)|$ with $\\mathbf v\\times\\mathbf w=${vecTex(cross(b, c))}$.`,
        { hint: 'Take the size of a 3 by 3 determinant.', check: `abs(det([[${a}],[${b}],[${c}]]))` },
      );
    }),
  ],
  'lines-planes': [
    G([1, 2], r => {
      const n = nzv(r, 5),
        p = v3(r, 4);
      return num(
        `The plane through $(${p.join(',')})$ with normal $${vecTex(n)}$ has the equation $${sum([
          [n[0], 'x'],
          [n[1], 'y'],
          [n[2], 'z'],
        ])}=d$. Find $d$.`,
        dot(n, p),
        'The point must satisfy the equation. Substitute it.',
        { hint: 'Insert the point.' },
      );
    }),
    G([2, 3], r => {
      const { v, len } = quad(r),
        q = v3(r, 4),
        k = int(r, -4, 4),
        d = dot(v, q) - k * len;
      return num(
        `Find the distance from $(${q.join(',')})$ to the plane $${planeTex(v, d)}$.`,
        Math.abs(k),
        `$\\frac{|${dot(v, q)}-(${d})|}{${len}}$.`,
        { hint: 'Insert the point, take the size, divide by the length of the normal.' },
      );
    }),
    G([2, 3], r => {
      const p = v3(r, 4),
        t = nz(r, -3, 3);
      let v, n;
      do [v, n] = [nzv(r, 3), nzv(r, 3)];
      while (!dot(v, n));
      const x = p.map((a, i) => a + t * v[i]);
      return num(
        `Where does the line $\\mathbf r(t)=${vecTex(p)}+t${vecTex(v)}$ meet the plane $${planeTex(n, dot(n, x))}$? Write <x,y,z>.`,
        vecStr(x),
        `Substituting gives $${dot(n, p)}${pcf(dot(n, v))}t=${dot(n, x)}$, so $t=${t}$.`,
        { hint: 'Substitute the line into the equation of the plane and solve for $t$.' },
      );
    }),
  ],
  'vector-functions': [
    G([1, 2], r => {
      const [a, b, c] = [nz(r, -4, 4), int(r, 2, 5), nz(r, -3, 3)];
      return num(
        `Find $\\mathbf r'(t)$ for $\\mathbf r(t)=\\langle ${cf(a)}t^3,\\ \\sin ${b}t,\\ e^{${cf(c)}t}\\rangle$.`,
        `<${3 * a}t^2,${b}cos(${b}t),${c}e^(${c}t)>`,
        'Differentiate each component.',
        {
          hint: 'One component at a time. Remember the chain rule.',
          check: `[deriv(${a}*t^3, t), deriv(sin(${b}*t), t), deriv(exp(${c}*t), t)]`,
        },
      );
    }),
    G([2, 3], r => {
      const t = int(r, 1, 2),
        a = nz(r, -3, 3),
        b = nz(r, -4, 4),
        c = nz(r, -3, 3);
      const pt = [a * t, t * t + b, c * t ** 3],
        d = [a, 2 * t, 3 * c * t * t],
        s = nz(r, 1, 3);
      return num(
        `$\\mathbf r(t)=\\langle ${cf(a)}t,\\ t^2${plus(b)},\\ ${cf(c)}t^3\\rangle$. Start at $\\mathbf r(${t})$ and follow the tangent line for parameter $s=${s}$: find $\\mathbf r(${t})+${cf(s)}\\mathbf r'(${t})$.`,
        vecStr(pt.map((x, i) => x + s * d[i])),
        `$\\mathbf r(${t})=${vecTex(pt)}$ and $\\mathbf r'(${t})=${vecTex(d)}$.`,
        { hint: 'Find the point and the direction first.' },
      );
    }),
  ],
  'motion-space': [
    G([1, 2], r => {
      const { v, len } = quad(r),
        p = v3(r, 4);
      return num(
        `$\\mathbf r(t)=\\langle ${sum([
          [v[0], 't'],
          [p[0], ''],
        ])},\\ ${sum([
          [v[1], 't'],
          [p[1], ''],
        ])},\\ ${sum([
          [v[2], 't'],
          [p[2], ''],
        ])}\\rangle$. Find the speed.`,
        len,
        `$\\mathbf v=${vecTex(v)}$ is constant, and $|\\mathbf v|=${len}$.`,
        { hint: 'Speed is the length of the velocity.' },
      );
    }),
    G([2, 3], r => {
      const vz = 10 * int(r, 1, 5),
        vx = 5 * int(r, 1, 8),
        top = r() < 0.5;
      return num(
        `A ball leaves the ground with velocity $\\langle${vx},0,${vz}\\rangle$ m/s. Use $g=10$ m/s². ${top ? 'How high does it rise, in metres?' : 'How far from the start does it land, in metres?'}`,
        top ? (vz * vz) / 20 : (vx * vz) / 5,
        top
          ? `At the top $${vz}-10t=0$, so $t=${vz / 10}$ and $z=${vz}t-5t^2$.`
          : `$z=${vz}t-5t^2=0$ at $t=${vz / 5}$. Then $x=${vx}t$.`,
        { hint: '$\\mathbf r(t)=\\langle v_xt,\\,0,\\,v_zt-5t^2\\rangle$' },
      );
    }),
    G([3], r => {
      const [a, b] = distinct(2, () => int(r, 1, 6)),
        t = int(r, 1, 3);
      return num(
        `$\\mathbf a(t)=\\langle ${2 * a},\\ ${6}t,\\ 0\\rangle$, $\\mathbf v(0)=\\langle0,0,${b}\\rangle$ and $\\mathbf r(0)=\\mathbf0$. Find $\\mathbf r(${t})$.`,
        vecStr([a * t * t, t ** 3, b * t]),
        `$\\mathbf v=\\langle ${2 * a}t,3t^2,${b}\\rangle$ and $\\mathbf r=\\langle ${cf(a)}t^2,t^3,${cf(b)}t\\rangle$.`,
        { hint: 'Integrate twice and fix the constants each time.' },
      );
    }),
  ],
  'curvature-tnb': [
    G([2], r => {
      const [a, b, c] = of(r, TRIPLES),
        len = r() < 0.5;
      return len
        ? num(
            `Find the exact length of one full turn ($0\\le t\\le2\\pi$) of the helix $\\langle ${a}\\cos t,${a}\\sin t,${b}t\\rangle$.`,
            `${2 * c}pi`,
            `The speed is $\\sqrt{${a * a}+${b * b}}=${c}$.`,
            { hint: 'The speed is constant.' },
          )
        : num(
            `Find the curvature of the helix $\\langle ${a}\\cos t,${a}\\sin t,${b}t\\rangle$.`,
            frac(a, c * c),
            `$|\\mathbf r'\\times\\mathbf r''|=${a}\\cdot${c}$ and $|\\mathbf r'|^3=${c}^3$.`,
            {
              hint: "$\\kappa=\\frac{|\\mathbf r'\\times\\mathbf r''|}{|\\mathbf r'|^3}$",
              check: `norm(cross([0, ${a}, ${b}], [-${a}, 0, 0]))/norm([0, ${a}, ${b}])^3`,
            },
          );
    }),
    G([1, 2], r => {
      const a = int(r, 1, 6),
        circle = r() < 0.4;
      return circle
        ? num(
            `What is the curvature of a circle of radius ${a + 1}?`,
            frac(1, a + 1),
            'Small circles bend sharply: $\\kappa=\\frac1R$.',
          )
        : num(
            `Find the curvature of $y=${cf(a)}x^2$ at the origin.`,
            2 * a,
            `$\\frac{|y''|}{(1+y'^2)^{3/2}}=\\frac{${2 * a}}{1}$.`,
            { hint: "At the origin $y'=0$." },
          );
    }),
  ],
  'multivar-functions': [
    G([1], r => {
      const [a, b, c] = [nz(r, -4, 4), nz(r, -4, 4), int(r, -5, 5)],
        x = int(r, -3, 3),
        y = int(r, -3, 3);
      return num(
        `Let $f(x,y)=${sum([
          [a, 'x^2y'],
          [b, 'y^2'],
          [c, ''],
        ])}$. Find $f(${x},${y})$.`,
        a * x * x * y + b * y * y + c,
        `$${a}\\cdot${x * x}\\cdot(${y})${plus(b)}\\cdot${y * y}${c ? plus(c) : ''}$.`,
        { hint: 'Keep track of which number is $x$ and which is $y$.' },
      );
    }),
    G([2], r => {
      const k = int(r, 1, 6),
        h = int(r, 5, 30),
        a = int(r, 1, 3);
      return num(
        `The level curve $f(x,y)=${h}$ of $f(x,y)=${h + a * k * k}-${cf(a)}x^2-${cf(a)}y^2$ is a circle. Find its radius.`,
        k,
        `$x^2+y^2=${k * k}$.`,
        { hint: 'Set the function equal to the level and rearrange.' },
      );
    }),
    G([1, 2], r => {
      const a = int(r, 2, 6),
        v = int(r, 0, 2);
      const opts = [
        [`\\sqrt{${a * a}-x^2-y^2}`, `The disc of radius ${a}, with its edge`],
        [`\\ln(x-${a}y)`, `The points with $x>${a}y$`],
        [`\\frac1{x^2+y^2-${a * a}}`, `All points except the circle of radius ${a}`],
      ];
      return mc(
        `What is the domain of $f(x,y)=${opts[v][0]}$?`,
        [
          opts[v][1],
          [
            'The inside of the root must not be negative.',
            'A logarithm needs a positive input.',
            'The denominator must not be 0.',
          ][v],
        ],
        [
          ...opts.filter((_, i) => i !== v).map(o => [o[1], 'Which operation restricts the input here?']),
          ['The whole plane', 'Some points give a forbidden operation.'],
        ],
        'Look for roots, logarithms and denominators.',
      );
    }),
  ],
  'multivar-limits': [
    G([1, 2], r => {
      const m = nz(r, -4, 4),
        a = int(r, 1, 5);
      return num(
        `Find the limit of $\\dfrac{${cf(a)}xy}{x^2+y^2}$ as $(x,y)\\to(0,0)$ along the line $y=${cf(m)}x$.`,
        frac(a * m, 1 + m * m),
        `$\\frac{${cf(a * m)}x^2}{(1+${m * m})x^2}$. It depends on the slope, so the full limit does not exist.`,
        { hint: 'Substitute the line and simplify.' },
      );
    }),
    G([2, 3], r => {
      const a = int(r, 1, 6),
        n = of(r, [2, 3, 4]),
        v = r() < 0.5,
        m = of(r, [1, 2, 3]);
      return v
        ? num(
            `Find $\\displaystyle\\lim_{(x,y)\\to(0,0)}\\frac{${cf(a)}x^{${n}}y^{${m}}}{x^2+y^2}$.`.replace(
              'y^{1}',
              'y',
            ),
            0,
            `In polar coordinates it is at most $${cf(a)}r^{${n + m - 2}}$ in size, whatever the angle.`.replace(
              'r^{1}',
              'r',
            ),
            { hint: 'Use polar coordinates and look at the power of $r$.' },
          )
        : num(
            `Find $\\displaystyle\\lim_{(x,y)\\to(0,0)}\\frac{\\sin(${cf(a)}(x^2+y^2))}{x^2+y^2}$.`,
            a,
            `With $s=x^2+y^2$ it is $\\lim_{s\\to0}\\frac{\\sin ${cf(a)}s}s$.`,
            { hint: 'Everything depends on $x^2+y^2$ only.', check: `lim(sin(${a}*x)/x, x, 0)` },
          );
    }),
    G([2], r => {
      const [p, q] = [int(r, 1, 3), int(r, 1, 3)],
        deg = p + q;
      return tf(
        `$\\displaystyle\\lim_{(x,y)\\to(0,0)}\\frac{x^{${p}}y^{${q}}}{x^2+y^2}$ exists.`
          .replace('x^{1}', 'x')
          .replace('y^{1}', 'y'),
        deg > 2,
        deg > 2
          ? `The size is at most $r^{${deg - 2}}$, which tends to 0.`.replace('r^{1}', 'r')
          : 'Along $y=0$ the values are 0, but along $y=x$ they are $\\frac12$.',
      );
    }),
  ],
  'partials': [
    G([1], r => {
      const [a, b, c] = [nz(r, -5, 5), nz(r, -5, 5), nz(r, -5, 5)],
        n = int(r, 2, 4),
        x = r() < 0.5;
      const f = sum([
          [a, `x^${n}y^2`],
          [b, 'xy'],
          [c, 'y^3'],
        ]),
        lib = `${a}*x^${n}*y^2+(${b})*x*y+(${c})*y^3`;
      return expr(
        `Find $f_${x ? 'x' : 'y'}$ for $f(x,y)=${f}$.`,
        x ? `${a * n}x^${n - 1}y^2+(${b})y` : `${2 * a}x^${n}y+(${b})x+(${3 * c})y^2`,
        `Treat $${x ? 'y' : 'x'}$ as a constant.`,
        { hint: `Which letter is held fixed?`, check: `deriv(${lib}, ${x ? 'x' : 'y'})` },
      );
    }),
    G([2, 3], r => {
      const [m, n] = [int(r, 1, 4), int(r, 2, 4)],
        a = nz(r, -4, 4),
        k = int(r, 1, 3);
      return expr(
        `Find the mixed partial $f_{xy}$ for $f(x,y)=${sum([[a, `x^{${m}}y^{${n}}`]])}+e^{${cf(k)}xy}$.`.replace(
          'x^{1}',
          'x',
        ),
        `${a * m * n}x^${m - 1}y^${n - 1}+${k}(1+${k}x y)e^(${k}x y)`,
        `First $f_x=${a * m === 1 ? '' : a * m === -1 ? '-' : a * m}x^{${m - 1}}y^{${n}}+${cf(k)}ye^{${cf(k)}xy}$, then differentiate by $y$.`
          .replace('x^{0}', '')
          .replace('x^{1}', 'x'),
        {
          hint: 'The second term needs the product rule in the second step.',
          check: `mixed(${a}*x^${m}*y^${n}+exp(${k}*x*y), x, y) @1e-3`,
        },
      );
    }),
  ],
  'tangent-planes': [
    G([1, 2], r => {
      const [a, b, c] = [nz(r, -3, 3), nz(r, -3, 3), nz(r, -3, 3)],
        x = nz(r, -2, 2),
        y = nz(r, -2, 2);
      const fx = 2 * a * x + b * y,
        fy = b * x + 2 * c * y,
        f = a * x * x + b * x * y + c * y * y;
      return expr(
        `Find the tangent plane to $z=${sum([
          [a, 'x^2'],
          [b, 'xy'],
          [c, 'y^2'],
        ])}$ at $(${x},${y},${f})$. Write $z$ in terms of $x$ and $y$.`,
        `${sum([
          [fx, 'x'],
          [fy, 'y'],
          [f - fx * x - fy * y, ''],
        ])}`,
        `$f_x=${fx}$ and $f_y=${fy}$ there: $z=${f}${fx ? `${pcf(fx)}${comp('x', x)}` : ''}${fy ? `${pcf(fy)}${comp('y', y)}` : ''}$.`,
        { hint: 'Find both slopes at the point.' },
      );
    }),
    G([2, 3], r => {
      const [a, b, c] = of(r, TRIPLES),
        dx = nz(r, -3, 3) / 100,
        dy = nz(r, -3, 3) / 100;
      return num(
        `Use linear approximation at $(${a},${b})$ to estimate $\\sqrt{${+(a + dx).toFixed(2)}^2+${+(b + dy).toFixed(2)}^2}$. Give at least 5 decimals or an exact fraction.`,
        frac(Math.round((c * c + a * dx + b * dy) * 100), 100 * c),
        `$${c}+\\frac{${a}}{${c}}(${dx})+\\frac{${b}}{${c}}(${dy})$.`,
        {
          hint: `$f(${a},${b})=${c}$, and the slopes are $\\frac{${a}}{${c}}$ and $\\frac{${b}}{${c}}$.`,
          opts: { tol: 2e-6 },
        },
      );
    }),
  ],
  'multivar-chain': [
    G([1, 2], r => {
      const [fx, fy, dx, dy] = [nz(r, -6, 6), nz(r, -6, 6), nz(r, -5, 5), nz(r, -5, 5)];
      return num(
        `At some moment $f_x=${fx},\\ f_y=${fy},\\ \\frac{dx}{dt}=${dx},\\ \\frac{dy}{dt}=${dy}$. Find $\\frac{df}{dt}$.`,
        fx * dx + fy * dy,
        `$(${fx})(${dx})+(${fy})(${dy})$.`,
        { hint: 'One product for each variable, then add.' },
      );
    }),
    G([2, 3], r => {
      const a = int(r, 1, 3),
        b = nz(r, -3, 3),
        t = int(r, 1, 2),
        x = a * t,
        y = t * t + b;
      return num(
        `$z=x^2y$ with $x=${cf(a)}t$ and $y=t^2${plus(b)}$. Find $\\frac{dz}{dt}$ at $t=${t}$.`,
        2 * x * y * a + x * x * 2 * t,
        `$2xy\\cdot${a}+x^2\\cdot2t$ with $x=${x},\\ y=${y}$.`,
        {
          hint: '$\\frac{dz}{dt}=z_x\\frac{dx}{dt}+z_y\\frac{dy}{dt}$',
          check: `deriv((${a}*t)^2*(t^2+(${b})), t, ${t})`,
        },
      );
    }),
    G([3], r => {
      const x = nz(r, -3, 3),
        y = nz(r, -3, 3),
        a = int(r, 1, 3),
        Fx = 2 * x + a * y,
        Fz = nz(r, 2, 5);
      return num(
        `The equation $x^2+${cf(a)}xy+${Fz}z=k$ defines $z$ as a function of $x$ and $y$. Find $\\frac{\\partial z}{\\partial x}$ at a point with $x=${x},\\ y=${y}$.`,
        frac(-Fx, Fz),
        `$-\\frac{F_x}{F_z}=-\\frac{2x+${cf(a)}y}{${Fz}}$.`,
        { hint: '$\\frac{\\partial z}{\\partial x}=-\\frac{F_x}{F_z}$' },
      );
    }),
  ],
  'jacobians': [
    G([1, 2], r => {
      let a, b, c, d;
      do [a, b, c, d] = [nz(r, -4, 4), nz(r, -4, 4), nz(r, -4, 4), nz(r, -4, 4)];
      while (a * d === b * c);
      const area = r() < 0.5,
        A = int(r, 1, 6);
      return area
        ? num(
            `The map $x=${sum([
              [a, 'u'],
              [b, 'v'],
            ])},\\ y=${sum([
              [c, 'u'],
              [d, 'v'],
            ])}$ sends a region of area ${A} to a new region. What is its area?`,
            A * Math.abs(a * d - b * c),
            `The area factor is $|(${a})(${d})-(${b})(${c})|=${Math.abs(a * d - b * c)}$.`,
            {
              hint: 'Areas are multiplied by the size of the Jacobian.',
              check: `${A}*abs(det([[${a},${b}],[${c},${d}]]))`,
            },
          )
        : num(
            `Find the Jacobian $\\dfrac{\\partial(x,y)}{\\partial(u,v)}$ of $x=${sum([
              [a, 'u'],
              [b, 'v'],
            ])},\\ y=${sum([
              [c, 'u'],
              [d, 'v'],
            ])}$.`,
            a * d - b * c,
            `$x_uy_v-x_vy_u=(${a})(${d})-(${b})(${c})$.`,
            { hint: 'It is a 2 by 2 determinant.', check: `det([[${a},${b}],[${c},${d}]])` },
          );
    }),
    G([2, 3], r => {
      const a = nz(r, -3, 3),
        b = int(r, 1, 3);
      return expr(
        `Find the Jacobian $\\dfrac{\\partial(x,y)}{\\partial(u,v)}$ of $x=u^2${pcf(a)}v,\\ y=${cf(b)}uv$.`,
        `${2 * b}u^2-(${a * b})v`,
        `$x_uy_v-x_vy_u=2u\\cdot ${cf(b)}u-(${a})\\cdot ${cf(b)}v$.`,
        {
          hint: 'Find the four partial derivatives first.',
          check: `deriv(u^2+(${a})*v, u)*deriv(${b}*u*v, v)-deriv(u^2+(${a})*v, v)*deriv(${b}*u*v, u)`,
        },
      );
    }),
  ],
  'gradient': [
    G([1], r => {
      const [a, b] = [nz(r, -4, 4), nz(r, -4, 4)],
        x = int(r, -3, 3),
        y = int(r, -3, 3);
      return num(
        `Find $\\nabla f(${x},${y})$ for $f(x,y)=${sum([
          [a, 'x^2y'],
          [b, 'y^2'],
        ])}$.`,
        vecStr([2 * a * x * y, a * x * x + 2 * b * y]),
        `$\\nabla f=\\langle ${2 * a}xy,\\ ${sum([
          [a, 'x^2'],
          [2 * b, 'y'],
        ])}\\rangle$.`,
        { hint: 'The components are the partial derivatives.' },
      );
    }),
    G([2, 3], r => {
      const [p, q, c] = of(r, TRIPLES),
        s = of(r, [1, -1]),
        g = [nz(r, -6, 6), nz(r, -6, 6)];
      return num(
        `At a point $\\nabla f=${vecTex(g)}$. Find the rate of change of $f$ in the direction of $${vecTex([p, s * q])}$.`,
        frac(g[0] * p + g[1] * s * q, c),
        `The unit vector is $\\frac1{${c}}${vecTex([p, s * q])}$.`,
        { hint: 'Turn the direction into a unit vector first.' },
      );
    }),
    G([2], r => {
      const { v, len } = quad(r);
      return num(
        `At a point $\\nabla f=${vecTex(v)}$. What is the greatest possible directional derivative there?`,
        len,
        'It is the length of the gradient, reached in the direction of the gradient.',
        { hint: '$D_{\\mathbf u}f=|\\nabla f|\\cos\\theta$' },
      );
    }),
  ],
  'multivar-extrema': [
    G([1, 2], r => {
      const [A, B, C] = [nz(r, -5, 5), nz(r, -5, 5), nz(r, -5, 5)],
        D = A * C - B * B;
      const k = D < 0 ? 2 : D === 0 ? 3 : A > 0 ? 0 : 1,
        names = ['Local minimum', 'Local maximum', 'Saddle point', 'The test gives no conclusion'];
      const why = ['$D>0$ and $f_{xx}>0$.', '$D>0$ and $f_{xx}<0$.', '$D<0$.', '$D=0$.'];
      return mc(
        `At a critical point $f_{xx}=${A},\\ f_{xy}=${B},\\ f_{yy}=${C}$. What is it?`,
        [names[k], why[k]],
        names.map((n, i) => [
          n,
          `That needs ${why[i].toLowerCase().replace('$d', '$D').replace(/\.$/, '')}. Here $D=${D}$${D > 0 ? ` and $f_{xx}=${A}$` : ''}.`,
        ]),
        `$D=f_{xx}f_{yy}-f_{xy}^2=(${A})(${C})-(${B})^2=${D}$.`,
        { hint: 'Calculate $D=f_{xx}f_{yy}-f_{xy}^2$.' },
      );
    }),
    G([2, 3], r => {
      const x = int(r, -4, 4),
        y = int(r, -4, 4),
        b = of(r, [0, 1, -1]);
      return num(
        `Find the critical point of $f(x,y)=${sum([
          [1, 'x^2'],
          [b, 'xy'],
          [1, 'y^2'],
          [-(2 * x + b * y), 'x'],
          [-(b * x + 2 * y), 'y'],
        ])}$. Write <x,y>.`,
        vecStr([x, y]),
        `$\\nabla f=\\mathbf0$: $${sum([
          [2, 'x'],
          [b, 'y'],
        ])}=${2 * x + b * y}$ and $${sum([
          [b, 'x'],
          [2, 'y'],
        ])}=${b * x + 2 * y}$.`,
        { hint: 'Set both partial derivatives equal to 0 and solve the system.' },
      );
    }),
  ],
  'lagrange': [
    G([2], r => {
      const [a, b, c] = of(r, TRIPLES),
        k = int(r, 1, 4),
        max = r() < 0.6;
      return num(
        `Find the ${max ? 'maximum' : 'minimum'} of $f(x,y)=${a}x+${b}y$ on the circle $x^2+y^2=${k * k}$.`,
        (max ? 1 : -1) * c * k,
        `$\\langle ${a},${b}\\rangle=2\\lambda\\langle x,y\\rangle$, so the point is $\\pm\\frac{${k}}{${c}}\\langle ${a},${b}\\rangle$.`,
        {
          hint: 'At the best point $(x,y)$ is parallel to $\\nabla f$.',
          check: `${max ? 'maxof' : 'minof'}(${a}*${k}*cos(x)+${b}*${k}*sin(x), x, 0, 2*pi) @1e-4`,
        },
      );
    }),
    G([2, 3], r => {
      const a = int(r, 1, 4),
        b = int(r, 1, 4),
        s = int(r, 1, 4),
        c = 2 * a * b * s;
      return num(
        `Maximise $f(x,y)=xy$ subject to $${cf(a)}x+${cf(b)}y=${c}$ with $x,y>0$. What is the greatest value?`,
        a * b * s * s,
        `$y=${cf(a)}\\lambda$ and $x=${cf(b)}\\lambda$ give $${cf(a)}x=${cf(b)}y=${c / 2}$.`,
        {
          hint: '$\\langle y,x\\rangle=\\lambda\\nabla g$',
          check: `maxof(x*(${c}-${a}*x)/${b}, x, 0, ${c / a}) @1e-4`,
        },
      );
    }),
  ],
  'double-integrals': [
    G([1, 2], r => {
      const [a, b] = [int(r, 1, 3), int(r, 1, 3)],
        [p, q] = [int(r, 0, 2), int(r, 0, 2)],
        k = (p + 1) * (q + 1);
      const f = `${cf(k)}${p ? (p > 1 ? `x^{${p}}` : 'x') : ''}${q ? (q > 1 ? `y^{${q}}` : 'y') : ''}` || '1';
      return num(
        `Evaluate $\\displaystyle\\int_0^{${a}}\\!\\int_0^{${b}}${f === '' ? 1 : f}\\,dy\\,dx$.`,
        a ** (p + 1) * b ** (q + 1),
        'The integrand is a product, so the integral is a product of two single integrals.',
        {
          hint: 'Integrate by $y$ first and hold $x$ fixed.',
          check: `int2(${k}*x^${p}*y^${q}, y, 0, ${b}, x, 0, ${a})`,
        },
      );
    }),
    G([2], r => {
      const [a, b, c] = [int(r, 1, 5), int(r, 1, 5), int(r, 1, 4)],
        [X, Y] = [2 * int(r, 1, 2), 2 * int(r, 1, 2)];
      return num(
        `Find the volume under $z=${T(`${cf(a)}x+${cf(b)}y+${c}`)}$ above the rectangle $[0,${X}]\\times[0,${Y}]$.`,
        X * Y * ((a * X) / 2 + (b * Y) / 2 + c),
        'For a plane the volume is the base area times the height above the centre of the base.',
        {
          hint: 'Write a double integral of the height.',
          check: `int2(${a}*x+${b}*y+${c}, y, 0, ${Y}, x, 0, ${X})`,
        },
      );
    }),
  ],
  'general-regions': [
    G([2], r => {
      const m = int(r, 1, 3),
        a = int(r, 1, 3),
        y = r() < 0.5;
      return num(
        `Evaluate $\\displaystyle\\iint_D${y ? 'y' : 'x'}\\,dA$ over the triangle $0\\le x\\le${a},\\ 0\\le y\\le ${cf(m)}x$.`,
        y ? frac(m * m * a ** 3, 6) : frac(m * a ** 3, 3),
        `$\\int_0^{${a}}\\int_0^{${cf(m)}x}${y ? 'y' : 'x'}\\,dy\\,dx$.`,
        {
          hint: 'For a fixed $x$, where does the vertical strip start and end?',
          check: `int2(${y ? 'y' : 'x'}, y, 0, ${m}*x, x, 0, ${a})`,
        },
      );
    }),
    G([2, 3], r => {
      const a = int(r, 1, 3),
        n = int(r, 2, 3),
        root = n === 2 ? '\\sqrt y' : '\\sqrt[3]y';
      const good = `\\int_0^{${a ** n}}\\!\\int_{${root}}^{${a}}f\\,dx\\,dy`;
      return mc(
        `Reverse the order of integration: $\\displaystyle\\int_0^{${a}}\\!\\int_0^{x^${n}}f(x,y)\\,dy\\,dx$`,
        [
          `$\\displaystyle ${good}$`,
          `For fixed $y$ the strip runs from the curve $x=${root}$ to the line $x=${a}$.`,
        ],
        [
          [
            `$\\displaystyle\\int_0^{${a ** n}}\\!\\int_0^{${root}}f\\,dx\\,dy$`,
            'That is the region on the other side of the curve.',
          ],
          [`$\\displaystyle\\int_0^{x^${n}}\\!\\int_0^{${a}}f\\,dx\\,dy$`, 'Outer limits must be constants.'],
          [
            `$\\displaystyle\\int_0^{${a}}\\!\\int_0^{y^${n}}f\\,dx\\,dy$`,
            'Swapping the letters describes a different region.',
          ],
        ],
        'Sketch the region, then read it with horizontal strips.',
      );
    }),
  ],
  'double-polar': [
    G([1, 2], r => {
      const R = int(r, 1, 3),
        n = int(r, 0, 3),
        a = int(r, 1, 3);
      const f = [
        `${cf(a) || 1}`,
        `${cf(a)}\\sqrt{x^2+y^2}`,
        `${a === 1 ? 'x^2+y^2' : `${a}(x^2+y^2)`}`,
        `${cf(a)}(x^2+y^2)^{3/2}`,
      ][n];
      return num(
        `Evaluate $\\displaystyle\\iint_D${/^x/.test(f) ? `(${f})` : ` ${f}`}\\,dA$ over the disc $x^2+y^2\\le${R * R}$. Exact value.`,
        piFrac(2 * a * R ** (n + 2), n + 2),
        `$2\\pi\\int_0^{${R}}${cf(a)}r^{${n}}\\cdot r\\,dr$.`
          .replace('r^{0}\\cdot ', '')
          .replace('r^{1}\\cdot', 'r\\cdot'),
        {
          hint: 'Use polar coordinates and do not forget the extra factor $r$.',
          check: `2*pi*int(${a}*x^${n + 1}, x, 0, ${R})`,
        },
      );
    }),
    G([2, 3], r => {
      const a = int(r, 1, 4),
        h = a * a;
      return num(
        `Find the exact volume between $z=${h}-x^2-y^2$ and the plane $z=0$.`,
        piFrac(h * h, 2),
        `$2\\pi\\int_0^{${a}}(${h}-r^2)\\,r\\,dr$.`,
        { hint: 'Where does the surface meet the plane?', check: `2*pi*int((${h}-x^2)*x, x, 0, ${a})` },
      );
    }),
  ],
  'double-apps': [
    G([2], r => {
      const a = int(r, 1, 3),
        b = int(r, 1, 3),
        k = int(r, 1, 4),
        c = 2 * int(r, 0, 2);
      return num(
        `A plate covers $0\\le x\\le${a},\\ 0\\le y\\le${b}$ (metres). Its density is $\\rho=${T(poly([2 * k, c]))}$ kg/m². Find its mass in kg.`,
        b * (k * a * a + c * a),
        `$\\int_0^{${b}}\\int_0^{${a}}(${T(poly([2 * k, c]))})\\,dx\\,dy$.`,
        {
          hint: 'Integrate the density over the plate.',
          check: `int2(${2 * k}*x+${c}, y, 0, ${b}, x, 0, ${a})`,
        },
      );
    }),
    G([2, 3], r => {
      const a = int(r, 1, 4),
        b = int(r, 1, 4);
      return num(
        `Find the average value of $f(x,y)=xy$ over the rectangle $[0,${2 * a}]\\times[0,${b}]$.`,
        frac(a * b, 2),
        `$\\frac1{${2 * a * b}}\\iint xy\\,dA$.`,
        { hint: 'Integral divided by area.', check: `int2(x*y, y, 0, ${b}, x, 0, ${2 * a})/${2 * a * b}` },
      );
    }),
    G([3], r => {
      const a = 3 * int(r, 1, 4),
        b = 3 * int(r, 1, 4);
      return num(
        `Find the centroid of the triangle with vertices $(0,0),\\ (${a},0),\\ (${a},${b})$. Write <x,y>.`,
        vecStr([(2 * a) / 3, b / 3]),
        'The centroid of a triangle is the average of its vertices. The double integrals confirm it.',
        {
          hint: '$\\bar x=\\frac1A\\iint x\\,dA$',
          check: `[int2(x, y, 0, ${b}/${a}*x, x, 0, ${a}), int2(y, y, 0, ${b}/${a}*x, x, 0, ${a})]/(${a * b}/2)`,
        },
      );
    }),
  ],
  'triple-integrals': [
    G([1, 2], r => {
      const [a, b, c] = [int(r, 1, 3), int(r, 1, 3), int(r, 1, 3)],
        [p, q, s] = [int(r, 0, 1), int(r, 0, 2), int(r, 0, 1)],
        k = (p + 1) * (q + 1) * (s + 1);
      const f = `${k === 1 ? '' : k}${p ? 'x' : ''}${q ? (q > 1 ? 'y^2' : 'y') : ''}${s ? 'z' : ''}`;
      return num(
        `Evaluate $\\displaystyle\\int_0^{${a}}\\!\\int_0^{${b}}\\!\\int_0^{${c}}${f || 1}\\,dz\\,dy\\,dx$.`,
        a ** (p + 1) * b ** (q + 1) * c ** (s + 1),
        'The integrand is a product, so the integral splits into three single integrals.',
        {
          hint: 'Work from the inside out.',
          check: `int(x^${p}, x, 0, ${a})*int(x^${q}, x, 0, ${b})*int(x^${s}, x, 0, ${c})*${k}`,
        },
      );
    }),
    G([2, 3], r => {
      const [a, b, c] = [int(r, 1, 6), int(r, 1, 6), int(r, 1, 6)];
      return num(
        `Find the volume of the solid in the first octant below the plane $\\dfrac x{${a}}+\\dfrac y{${b}}+\\dfrac z{${c}}=1$.`,
        frac(a * b * c, 6),
        'It is a tetrahedron: one sixth of the box.',
        {
          hint: 'Integrate the height over a triangle, or use a third of base times height.',
          check: `int2(${c}*(1-x/${a}-y/${b}), y, 0, ${b}*(1-x/${a}), x, 0, ${a})`,
        },
      );
    }),
  ],
  'triple-cyl-sph': [
    G([2], r => {
      const k = int(r, 1, 4),
        a = int(r, 1, 3);
      return num(
        `Find the exact volume between $z=${a === 1 ? 'x^2+y^2' : `${a}(x^2+y^2)`}$ and $z=${a * k * k}$.`,
        piFrac(a * k ** 4, 2),
        `$2\\pi\\int_0^{${k}}(${a * k * k}-${cf(a)}r^2)\\,r\\,dr$.`,
        {
          hint: 'Cylindrical coordinates: $dV=r\\,dz\\,dr\\,d\\theta$.',
          check: `2*pi*int((${a * k * k}-${a}*x^2)*x, x, 0, ${k})`,
        },
      );
    }),
    G([2, 3], r => {
      const R = int(r, 1, 3),
        n = int(r, 1, 3);
      const f = ['', '\\sqrt{x^2+y^2+z^2}', '(x^2+y^2+z^2)', '(x^2+y^2+z^2)^{3/2}'][n];
      return num(
        `Evaluate $\\displaystyle\\iiint_E${f}\\,dV$ over the ball of radius ${R} centred at the origin. Exact value.`,
        piFrac(4 * R ** (n + 3), n + 3),
        `$\\int_0^{2\\pi}\\int_0^\\pi\\int_0^{${R}}\\rho^{${n}}\\cdot\\rho^2\\sin\\varphi\\,d\\rho\\,d\\varphi\\,d\\theta=4\\pi\\cdot\\frac{${R}^{${n + 3}}}{${n + 3}}$.`.replace(
          '\\rho^{1}',
          '\\rho',
        ),
        {
          hint: 'Spherical coordinates: $dV=\\rho^2\\sin\\varphi\\,d\\rho\\,d\\varphi\\,d\\theta$.',
          check: `4*pi*int(x^${n + 2}, x, 0, ${R})`,
        },
      );
    }),
  ],
  'vector-fields': [
    G([1], r => {
      const x = int(r, -3, 3),
        y = int(r, -3, 3),
        a = nz(r, -3, 3),
        b = nz(r, -3, 3);
      return num(
        `Which vector does $\\mathbf F(x,y)=\\langle ${sum([[a, 'xy']])},\\ x${pcf(b)}y^2\\rangle$ attach to the point $(${x},${y})$?`,
        vecStr([a * x * y, x + b * y * y]),
        'Insert the coordinates into both components.',
        { hint: 'A vector field is a function: put the point in.' },
      );
    }),
    G([2], r => {
      const [a, b, c] = [nz(r, -4, 4), nz(r, -4, 4), nz(r, -4, 4)];
      const good = `$\\langle ${sum([
        [2 * a, 'x'],
        [b, 'y'],
      ])},\\ ${sum([
        [b, 'x'],
        [2 * c, 'y'],
      ])}\\rangle$`;
      return mc(
        `Which field is the gradient field of $f(x,y)=${sum([
          [a, 'x^2'],
          [b, 'xy'],
          [c, 'y^2'],
        ])}$?`,
        [good, 'The components are $f_x$ and $f_y$.'],
        [
          [
            `$\\langle ${sum([
              [b, 'x'],
              [2 * c, 'y'],
            ])},\\ ${sum([
              [2 * a, 'x'],
              [b, 'y'],
            ])}\\rangle$`,
            'The components are swapped.',
          ],
          [
            `$\\langle ${sum([[2 * a, 'x']])},\\ ${sum([[2 * c, 'y']])}\\rangle$`,
            'The mixed term contributes to both components.',
          ],
          [
            `$\\langle ${sum([
              [a, 'x'],
              [b, 'y'],
            ])},\\ ${sum([
              [b, 'x'],
              [c, 'y'],
            ])}\\rangle$`,
            'The squares bring down a factor 2.',
          ],
        ],
        '$\\nabla f=\\langle f_x,f_y\\rangle$.',
      );
    }),
  ],
  'line-integrals': [
    G([2], r => {
      const [a, b] = [nz(r, -4, 4), nz(r, -4, 4)],
        [x, y] = [int(r, 1, 4), int(r, 1, 4)];
      // F = <a y, b x> along the segment (0,0) -> (x,y)
      return num(
        `Find $\\displaystyle\\int_C\\mathbf F\\cdot d\\mathbf r$ for $\\mathbf F=\\langle ${sum([[a, 'y']])},\\ ${sum([[b, 'x']])}\\rangle$ along the straight segment from $(0,0)$ to $(${x},${y})$.`,
        frac((a + b) * x * y, 2),
        `$\\mathbf r(t)=\\langle ${cf(x)}t,${cf(y)}t\\rangle$, $0\\le t\\le1$: $\\int_0^1 ${cf((a + b) * x * y)}t\\,dt$.`,
        {
          hint: 'Parametrise the segment with $t$ from 0 to 1.',
          check: `int(${a * y * x}*t+(${b * x * y})*t, t, 0, 1)`,
        },
      );
    }),
    G([2, 3], r => {
      const R = int(r, 1, 5),
        k = int(r, 1, 4),
        half = r() < 0.5;
      return half
        ? num(
            `A wire has the shape of the half circle $x^2+y^2=${R * R},\\ y\\ge0$ and density $\\rho=${cf(k)}y$. Find its mass.`,
            2 * k * R * R,
            `$\\int_0^\\pi ${cf(k)}(${cf(R)}\\sin t)\\cdot${R}\\,dt$.`,
            { hint: "$ds=|\\mathbf r'(t)|\\,dt$", check: `int(${k * R * R}*sin(t), t, 0, pi)` },
          )
        : num(
            `Find the exact circulation of $\\mathbf F=\\langle-${cf(k)}y,\\ ${cf(k)}x\\rangle$ once anticlockwise around $x^2+y^2=${R * R}$.`,
            piFrac(2 * k * R * R),
            `On the circle $\\mathbf F\\cdot\\mathbf r'=${k * R * R}$ is constant.`,
            {
              hint: 'Parametrise the circle with cosine and sine.',
              check: `int(${k * R * R}*(sin(t)^2+cos(t)^2), t, 0, 2*pi)`,
            },
          );
    }),
  ],
  'conservative': [
    G([1, 2], r => {
      const [a, b] = [nz(r, -3, 3), nz(r, -3, 3)],
        A = [int(r, -2, 2), int(r, -2, 2)],
        B = [int(r, -2, 3), int(r, -2, 3)],
        f = ([x, y]) => a * x * x * y + b * y * y;
      return num(
        `$\\mathbf F=\\nabla f$ with $f(x,y)=${sum([
          [a, 'x^2y'],
          [b, 'y^2'],
        ])}$. Find $\\displaystyle\\int_C\\mathbf F\\cdot d\\mathbf r$ along any path from $(${A})$ to $(${B})$.`,
        f(B) - f(A),
        `$f(B)-f(A)=${f(B)}-(${f(A)})$.`,
        { hint: 'Only the end points matter.' },
      );
    }),
    G([2, 3], r => {
      const a = nz(r, -4, 4),
        b = nz(r, -4, 4);
      return num(
        `For which $k$ is $\\mathbf F=\\langle ${sum([
          [2 * a, 'xy'],
          [1, 'x'],
        ])},\\ kx^2${pcf(b)}y\\rangle$ conservative on the whole plane?`,
        a,
        `$P_y=${2 * a}x$ and $Q_x=2kx$ must be equal.`,
        { hint: 'Compare $P_y$ with $Q_x$.' },
      );
    }),
  ],
  'greens': [
    G([2], r => {
      const [a, b] = distinct(2, () => nz(r, -5, 5)),
        R = int(r, 1, 4),
        rect = r() < 0.5,
        [w, h] = [int(r, 1, 5), int(r, 1, 5)];
      return num(
        `Use Green's theorem: $\\displaystyle\\oint_C${sum([[a, 'y']])}\\,dx${pcf(b)}x\\,dy$ anticlockwise around ${rect ? `a rectangle of width ${w} and height ${h}` : `the circle $x^2+y^2=${R * R}$ (exact value)`}.`,
        rect ? (b - a) * w * h : piFrac((b - a) * R * R),
        `$Q_x-P_y=${b}-(${a})=${b - a}$, times the area.`,
        { hint: 'The integrand of the double integral is constant.' },
      );
    }),
    G([3], r => {
      const [a, b] = [int(r, 1, 3), int(r, 1, 3)],
        k = int(r, 1, 3);
      return num(
        `Use Green's theorem to evaluate $\\displaystyle\\oint_C-${cf(k)}y^2\\,dx+${cf(k)}x^2\\,dy$ anticlockwise around the rectangle $[0,${a}]\\times[0,${b}]$.`,
        k * a * b * (a + b),
        `$Q_x-P_y=${2 * k}x+${2 * k}y$. Integrate over the rectangle.`,
        { hint: 'Compute $Q_x-P_y$ first.', check: `int2(${2 * k}*x+${2 * k}*y, y, 0, ${b}, x, 0, ${a})` },
      );
    }),
  ],
  'param-surfaces': [
    G([2], r => {
      const { v, len } = quad(r),
        n = v.map(x => x),
        c = Math.abs(n[2]),
        A = c * int(r, 1, 5);
      return num(
        `Find the area of the part of the plane $${planeTex([n[0], n[1], n[2]], int(r, 1, 9))}$ that lies above a region of area ${A} in the $xy$-plane.`,
        frac(A * len, c),
        `The factor is $\\frac{|\\mathbf n|}{|\\mathbf n\\cdot\\mathbf k|}=\\frac{${len}}{${c}}$.`,
        { hint: 'For a plane the stretching factor $\\sqrt{1+g_x^2+g_y^2}$ is constant.' },
      );
    }),
    G([2, 3], r => {
      const a = nz(r, -3, 3),
        b = nz(r, -3, 3),
        u = int(r, -2, 2),
        v = int(r, 1, 2);
      const ru = [1, 0, 2 * a * u],
        rv = [0, 1, b];
      return num(
        `$\\mathbf r(u,v)=\\langle u,\\ v,\\ ${sum([
          [a, 'u^2'],
          [b, 'v'],
        ])}\\rangle$. Find the normal vector $\\mathbf r_u\\times\\mathbf r_v$ at $(u,v)=(${u},${v})$.`,
        vecStr(cross(ru, rv)),
        `$\\mathbf r_u=${vecTex(ru)}$ and $\\mathbf r_v=${vecTex(rv)}$.`,
        { hint: 'Find both tangent vectors at the point first.', check: `cross([${ru}], [${rv}])` },
      );
    }),
  ],
  'flux-integrals': [
    G([1, 2], r => {
      const F = [int(r, -5, 5), int(r, -5, 5), nz(r, -6, 6)],
        R = int(r, 1, 4);
      return num(
        `Find the upward flux of the constant field $${vecTex(F)}$ through the horizontal disc $x^2+y^2\\le${R * R},\\ z=0$. Exact value.`,
        piFrac(F[2] * R * R),
        `Only the component along $\\mathbf n=\\mathbf k$ passes through: ${F[2]} times the area.`,
        { hint: 'Which component is perpendicular to the disc?' },
      );
    }),
    G([3], r => {
      const a = int(r, 1, 3),
        b = int(r, 1, 3),
        k = int(r, 1, 3);
      return num(
        `Find the upward flux of $\\mathbf F=\\langle x,\\,y,\\,z\\rangle$ through the part of $z=${cf(k)}(x^2+y^2)$ above the square $[0,${a}]\\times[0,${a}]$.`,
        frac(-2 * k * a ** 4, 3),
        `$-Pg_x-Qg_y+R=-${cf(2 * k)}x^2-${cf(2 * k)}y^2+${cf(k)}(x^2+y^2)=-${cf(k)}(x^2+y^2)$.`,
        {
          hint: 'For a graph $z=g(x,y)$ integrate $-Pg_x-Qg_y+R$.',
          check: `int2(-${k}*(x^2+y^2), y, 0, ${a}, x, 0, ${a}) + 0*${b}`,
        },
      );
    }),
  ],
  'curl-div': [
    G([1, 2], r => {
      const [a, b, c] = [nz(r, -4, 4), nz(r, -4, 4), nz(r, -4, 4)],
        [x, y, z] = v3(r, 3);
      return num(
        `Find the divergence of $\\mathbf F=\\langle ${sum([[a, 'x^2']])},\\ ${sum([[b, 'yz']])},\\ ${sum([[c, 'z']])}\\rangle$ at $(${x},${y},${z})$.`,
        2 * a * x + b * z + c,
        `$\\nabla\\cdot\\mathbf F=${sum([
          [2 * a, 'x'],
          [b, 'z'],
          [c, ''],
        ])}$.`,
        { hint: 'Differentiate each component by its own variable and add.' },
      );
    }),
    G([2, 3], r => {
      const [a, b, c, d, e, f] = Array.from({ length: 6 }, () => int(r, -4, 4));
      return num(
        `Find the curl of $\\mathbf F=\\langle ${sum([
          [a, 'y'],
          [b, 'z'],
        ])},\\ ${sum([
          [c, 'x'],
          [d, 'z'],
        ])},\\ ${sum([
          [e, 'x'],
          [f, 'y'],
        ])}\\rangle$.`,
        vecStr([f - d, b - e, c - a]),
        `$\\langle R_y-Q_z,\\ P_z-R_x,\\ Q_x-P_y\\rangle=\\langle ${f}-(${d}),\\ ${b}-(${e}),\\ ${c}-(${a})\\rangle$.`,
        { hint: 'Write the determinant with $\\nabla$ in the middle row.' },
      );
    }),
  ],
  'stokes': [
    G([2, 3], r => {
      const c = [int(r, -4, 4), int(r, -4, 4), nz(r, -5, 5)],
        R = int(r, 1, 4),
        up = r() < 0.7;
      return num(
        `$\\nabla\\times\\mathbf F=${vecTex(c)}$ everywhere. Find $\\displaystyle\\oint_C\\mathbf F\\cdot d\\mathbf r$ around the circle $x^2+y^2=${R * R}$ in the plane $z=2$, ${up ? 'anticlockwise' : 'clockwise'} seen from above. Exact value.`,
        piFrac((up ? 1 : -1) * c[2] * R * R),
        `Use the flat disc with $\\mathbf n=${up ? '' : '-'}\\mathbf k$: ${up ? '' : 'minus '}${c[2]} times the area.`,
        { hint: 'Choose the simplest surface with this rim.' },
      );
    }),
    G([2], r => {
      const a = int(r, 1, 9),
        k = int(r, 1, 3),
        v = r() < 0.5;
      return v
        ? num(
            `Two surfaces share the same boundary curve and orientation. The flux of $\\nabla\\times\\mathbf F$ through the first is $${cf(a)}\\pi$. What is it through the second? Exact value.`,
            piFrac(a),
            "By Stokes' theorem both equal the circulation around the common rim.",
            { hint: 'What does the flux of a curl depend on?' },
          )
        : num(
            `$S$ is a **closed** surface and $\\mathbf F=\\langle ${cf(a)}y,\\ ${cf(k)}z,\\ x\\rangle$. Find the flux of $\\nabla\\times\\mathbf F$ through $S$.`,
            0,
            'A closed surface has no rim, and the divergence of a curl is 0.',
            { hint: 'What is the boundary of a closed surface?' },
          );
    }),
  ],
  'divergence-theorem': [
    G([2], r => {
      const [a, b, c] = [nz(r, -4, 5), nz(r, -4, 5), nz(r, -4, 5)],
        ball = r() < 0.5,
        R = int(r, 1, 3),
        [p, q, s] = [int(r, 1, 4), int(r, 1, 4), int(r, 1, 4)],
        div = a + b + c;
      return num(
        `Find the outward flux of $\\mathbf F=\\langle ${sum([[a, 'x']])},\\ ${sum([[b, 'y']])},\\ ${sum([[c, 'z']])}\\rangle$ through the surface of ${ball ? `the ball of radius ${R} (exact value)` : `a ${p} by ${q} by ${s} box`}.`,
        ball ? piFrac(4 * div * R ** 3, 3) : div * p * q * s,
        `$\\nabla\\cdot\\mathbf F=${div}$ is constant. Multiply by the volume.`,
        { hint: 'Compute the divergence first.' },
      );
    }),
    G([3], r => {
      const R = int(r, 1, 2),
        k = int(r, 1, 4);
      return num(
        `Find the exact outward flux of $\\mathbf F=\\langle ${cf(k)}x^3,\\ ${cf(k)}y^3,\\ ${cf(k)}z^3\\rangle$ through the sphere of radius ${R}.`,
        piFrac(12 * k * R ** 5, 5),
        `$\\nabla\\cdot\\mathbf F=${3 * k}\\rho^2$, so the flux is $4\\pi\\int_0^{${R}}${3 * k}\\rho^4d\\rho$.`,
        {
          hint: 'Write the divergence in spherical coordinates.',
          check: `4*pi*int(${3 * k}*x^4, x, 0, ${R})`,
        },
      );
    }),
  ],
  'grand-unification': [
    G([1, 2, 3], r => {
      const all = {
        ftli: [
          'Fundamental Theorem for Line Integrals',
          'a gradient field along a curve with two end points',
        ],
        green: ["Green's theorem", 'a closed curve in the plane'],
        stokes: ["Stokes' theorem", 'a closed curve in space and the curl of the field'],
        div: ['Divergence theorem', 'a closed surface around a solid'],
        param: [
          'Direct parametrisation',
          'an open curve or surface with a field that has no special structure',
        ],
      };
      const n = int(r, 2, 6);
      const bank = [
        ['ftli', `Find the work of $\\mathbf F=\\nabla(x^${n}y)$ along a spiral from $(0,1)$ to $(${n},2)$.`],
        [
          'ftli',
          `$\\mathbf F$ is conservative with potential $f$. Integrate it along a wild path from $A$ to $B$.`,
        ],
        [
          'green',
          `Find $\\oint_C(y^${n}+e^{x^2})\\,dx+(${n}x-\\cos y^3)\\,dy$ around a triangle in the plane.`,
        ],
        [
          'green',
          `Find the area of a plane region from measurements along its edge with $\\frac12\\oint x\\,dy-y\\,dx$.`,
        ],
        [
          'stokes',
          `Find the circulation of $\\langle z^${n},x,y\\rangle$ around the ellipse in which a plane cuts a cylinder.`,
        ],
        [
          'stokes',
          `Find the flux of $\\nabla\\times\\mathbf F$ through a dented hemisphere whose rim is a circle of radius ${n}.`,
        ],
        ['div', `Find the outward flux of $\\langle x^${n},y,z\\rangle$ through all six faces of a cube.`],
        ['div', `How much fluid leaves a closed ball of radius ${n} per second?`],
        ['param', `Find $\\int_C xy\\,dx+x^${n}\\,dy$ along the parabola $y=x^2$ from $(0,0)$ to $(1,1)$.`],
        ['param', `Find the flux of $\\langle y,z,x^${n}\\rangle$ through one open triangular sheet.`],
      ];
      const [k, q] = of(r, bank);
      return mc(
        `Which tool fits best?\n\n${q}`,
        [all[k][0], `It is ${all[k][1]}.`],
        distinct(4, () =>
          of(
            r,
            Object.keys(all).filter(x => x !== k),
          ),
        ).map(x => [all[x][0], `That is for ${all[x][1]}.`]),
        'Ask: is the domain a curve or a surface? Is it closed? Is the integrand a gradient or a curl?',
      );
    }),
    G([2, 3], r => {
      const f = [int(r, -9, 9), int(r, -9, 9)],
        v = int(r, 0, 2),
        k = int(r, 1, 9),
        V = int(r, 1, 9);
      return [
        () =>
          num(
            `$f(A)=${f[0]}$ and $f(B)=${f[1]}$. Find $\\int_C\\nabla f\\cdot d\\mathbf r$ from $A$ to $B$.`,
            f[1] - f[0],
            'Value at the end minus value at the start.',
            { hint: 'Which theorem turns a curve into two points?' },
          ),
        () =>
          num(
            `A field has constant divergence ${k}. A closed surface encloses volume ${V}. Find the outward flux.`,
            k * V,
            'Divergence theorem with a constant integrand.',
            { hint: 'Which theorem turns a closed surface into a solid?' },
          ),
        () =>
          num(
            `A plane field has $Q_x-P_y=${k}$ everywhere. Find its circulation anticlockwise around a region of area ${V}.`,
            k * V,
            "Green's theorem with a constant integrand.",
            { hint: 'Which theorem turns a closed plane curve into a region?' },
          ),
      ][v]();
    }),
  ],
};
