import { Scene3D, equal } from './scene3d.js';
import { Plot2D } from './plot2d.js';
import { frame, readout, formula, Params, slider, toggle, choose, num, fmt, h, more, tabs } from './kit.js';
import { fnOf } from '../math/parser.js';
import * as N from '../math/numeric.js';
const tau = 2 * Math.PI;
export default function mount(el, P, { compact } = {}) {
  const { stage, panel, read } = frame(el, { compact, tall: true });
  let mode = P.mode ?? 'double',
    drop = null;
  const holder = h('.v-layer'),
    ctl = h('div');
  stage.append(holder);
  const M = { double, polar, cylinder: () => cell('cyl'), sphere: () => cell('sph'), flux };
  if (!compact)
    choose(
      panel,
      'Show',
      [
        ['double', 'Double integral over a region'],
        ['polar', 'Polar area pieces'],
        ['cylinder', 'Cylindrical volume piece'],
        ['sphere', 'Spherical volume piece'],
        ['flux', 'Flux through a surface'],
      ],
      mode,
      v => {
        mode = v;
        start();
      },
    );
  panel.append(ctl);
  const start = () => {
    drop?.();
    holder.replaceChildren();
    ctl.replaceChildren();
    read.innerHTML = '';
    drop = M[mode]();
  };
  start();
  function double() {
    let a = num(P.a, 0),
      b = num(P.b, 1),
      lo = null,
      hi = null,
      f = null,
      n = num(P.n, 8),
      order = P.order ?? 'dydx',
      s = 0.5,
      three = P.view === '3d';
    const params = new Params(ctl, () => go(), P),
      A = h('.v-layer'),
      B = h('.v-layer');
    holder.append(A, B);
    let sc = null;
    const plot = new Plot2D(A, {
      x: [num(P.xmin, a - 0.6), num(P.xmax, b + 0.6)],
      y: P.ymin !== undefined ? [num(P.ymin), num(P.ymax)] : null,
      square: !!P.square,
      label: 'Region of integration',
      draw,
    });
    const size = num(P.size, Math.max(Math.abs(a), Math.abs(b), 1) * 1.3),
      go = () => {
        plot.redraw();
        sc?.rebuild();
      };
    tabs(
      ctl,
      [
        ['2d', 'Region'],
        ['3d', 'Solid above it'],
      ],
      three ? '3d' : '2d',
      v => {
        three = v === '3d';
        A.hidden = three;
        B.hidden = !three;
        if (three && !sc)
          sc = new Scene3D(B, {
            range: [Math.min(0, a) - 0.2, size],
            zrange: [0, num(P.zmax, 4)],
            label: 'Columns under a surface',
            draw: solid,
          });
        go();
      },
    );
    tabs(
      ctl,
      [
        ['dydx', 'dy dx, vertical strips'],
        ['dxdy', 'dx dy, horizontal strips'],
      ],
      order,
      v => {
        order = v;
        go();
      },
    );
    slider(ctl, {
      label: 'Move the strip',
      min: 0.02,
      max: 0.98,
      step: 0.01,
      value: 0.5,
      on: v => {
        s = v;
        go();
      },
    });
    slider(ctl, {
      label: 'Columns per side',
      min: 2,
      max: 30,
      step: 1,
      value: n,
      show: String,
      on: v => {
        n = v;
        go();
      },
    });
    const g = compact ? more(ctl, 'Change the region') : ctl,
      one = q => {
        const k = fnOf(q, 'x');
        return x => k(x, params.scope);
      };
    formula(g, {
      label: '$f(x,y)$',
      value: P.f ?? '1',
      vars: ['x', 'y'],
      scope: params.scope,
      params,
      onok: q => {
        const k = fnOf(q, 'x', 'y');
        f = (x, y) => k(x, y, params.scope);
        go();
      },
    }).run();
    formula(g, {
      label: 'Bottom $y=g_1(x)$',
      value: P.lo ?? 'x^2',
      vars: ['x'],
      scope: params.scope,
      params,
      onok: q => {
        lo = one(q);
        go();
      },
    }).run();
    formula(g, {
      label: 'Top $y=g_2(x)$',
      value: P.hi ?? 'x',
      vars: ['x'],
      scope: params.scope,
      params,
      onok: q => {
        hi = one(q);
        go();
      },
    }).run();
    slider(g, {
      label: '$x$ from',
      min: -3,
      max: 3,
      step: 0.05,
      value: a,
      on: v => {
        a = v;
        go();
      },
    });
    slider(g, {
      label: '$x$ to',
      min: -3,
      max: 4,
      step: 0.05,
      value: b,
      on: v => {
        b = v;
        go();
      },
    });
    if (three) {
      A.hidden = true;
      sc = new Scene3D(B, {
        range: [Math.min(0, a) - 0.2, size],
        zrange: [0, num(P.zmax, 4)],
        label: 'Columns under a surface',
        draw: solid,
      });
    } else B.hidden = true;
    const bounds = () => {
        let y0 = Infinity,
          y1 = -Infinity;
        for (let i = 0; i <= 200; i++) {
          const x = a + ((b - a) * i) / 200;
          y0 = Math.min(y0, lo(x));
          y1 = Math.max(y1, hi(x));
        }
        return [y0, y1];
      },
      inside = (x, y) => x >= a && x <= b && y >= lo(x) && y <= hi(x),
      riemann = () => {
        const [y0, y1] = bounds(),
          w = (b - a) / n,
          k = (y1 - y0) / n,
          L = [];
        let t = 0;
        for (let i = 0; i < n; i++)
          for (let j = 0; j < n; j++) {
            const x = a + (i + 0.5) * w,
              y = y0 + (j + 0.5) * k;
            if (inside(x, y)) {
              L.push([x, y, f(x, y)]);
              t += f(x, y) * w * k;
            }
          }
        return { L, t, w, k };
      },
      info = () => {
        const e = N.integrate(x => N.integrate(y => f(x, y), lo(x), hi(x), 1e-6), a, b, 1e-6),
          area = N.integrate(x => hi(x) - lo(x), a, b);
        readout(read, [
          ['Column estimate', riemann().t],
          ['$\\iint_R f\\,dA$', e, 'key'],
          ['Area of $R$', area],
          ['Average of $f$', e / area],
        ]);
      };
    function draw(p) {
      if (!f || !lo || !hi || three) return;
      p.area(hi, a, b, p.c.c1, { g: lo, alpha: 0.25 });
      p.fn(lo, p.c.c3, { from: a, to: b });
      p.fn(hi, p.c.c2, { from: a, to: b });
      if (order === 'dydx') {
        const x = a + (b - a) * s,
          w = (b - a) * 0.02;
        p.rect(x - w, 2 * w, lo(x), hi(x), p.c.c4, 0.7);
        p.arrow(x, lo(x), 0, hi(x) - lo(x), p.c.ink, 2.5);
        p.text('y = g₂(x)', x, hi(x), p.c.c2, { dx: 8, dy: -6 });
        p.text('y = g₁(x)', x, lo(x), p.c.c3, { dx: 8, dy: 18 });
      } else {
        const [y0, y1] = bounds(),
          y = y0 + (y1 - y0) * s;
        let run = null;
        for (let i = 0; i <= 600; i++) {
          const x = a + ((b - a) * i) / 600,
            on = inside(x, y);
          if (on && run === null) run = x;
          if ((!on || i === 600) && run !== null) {
            p.rect(run, x - run, y - (y1 - y0) * 0.015, y + (y1 - y0) * 0.015, p.c.c4, 0.7);
            p.arrow(run, y, x - run, 0, p.c.ink, 2.5);
            run = null;
          }
        }
      }
      info();
    }
    function solid(s3) {
      if (!f || !three) return;
      const { L, w, k } = riemann();
      for (const [x, y, z] of L)
        if (Math.abs(z) > 1e-6)
          s3.box3(x - w * 0.48, x + w * 0.48, y - k * 0.48, y + k * 0.48, 0, z, s3.c.c1, 0.95);
      s3.param(
        (u, v) => {
          const x = a + (b - a) * u,
            y = lo(x) + (hi(x) - lo(x)) * v;
          return [x, y, f(x, y)];
        },
        [0, 1],
        [0, 1],
        { n: 24, color: s3.c.sun, opacity: 0.35 },
      );
      info();
    }
    if (P.ymin === undefined) {
      // Open with the whole region in view.
      const [y0, y1] = bounds(),
        pad = Math.max(0.25, (y1 - y0) * 0.25);
      if (Number.isFinite(y0 + y1)) plot.setHome([a - pad, b + pad], [y0 - pad, y1 + pad]);
    }
    return () => {
      plot.destroy();
      sc?.destroy();
    };
  }
  function polar() {
    let nr = 5,
      nt = 12,
      r1 = null,
      a = num(P.a, 0),
      b = num(P.b, tau),
      i = 3,
      f = null;
    const params = new Params(ctl, () => go(), P),
      S = num(P.size, 2.4),
      plot = new Plot2D(holder, { x: [-S, S], square: true, polar: true, label: 'Polar region', draw }),
      go = () => plot.redraw();
    slider(ctl, {
      label: 'Radius cuts',
      min: 1,
      max: 16,
      step: 1,
      value: nr,
      show: String,
      on: v => {
        nr = v;
        go();
      },
    });
    slider(ctl, {
      label: 'Angle cuts',
      min: 2,
      max: 48,
      step: 1,
      value: nt,
      show: String,
      on: v => {
        nt = v;
        go();
      },
    });
    slider(ctl, {
      label: 'Highlighted piece',
      min: 1,
      max: 16,
      step: 1,
      value: 4,
      show: String,
      on: v => {
        i = v - 1;
        go();
      },
    });
    const g = compact ? more(ctl, 'Change the region') : ctl;
    formula(g, {
      label: '$f(r,\\theta)$',
      value: P.f ?? '1',
      vars: ['r', 'theta'],
      scope: params.scope,
      params,
      onok: q => {
        const k = fnOf(q, 'r', 'theta');
        f = (r, t) => k(r, t, params.scope);
        go();
      },
    }).run();
    formula(g, {
      label: 'Outer edge $r(\\theta)$',
      value: P.r ?? '2',
      vars: ['theta'],
      scope: params.scope,
      params,
      onok: q => {
        const k = fnOf(q, 'theta');
        r1 = t => k(t, params.scope);
        go();
      },
    }).run();
    slider(g, {
      label: '$\\theta$ from',
      min: 0,
      max: tau,
      step: 0.01,
      value: a,
      on: v => {
        a = v;
        go();
      },
    });
    slider(g, {
      label: '$\\theta$ to',
      min: 0,
      max: tau,
      step: 0.01,
      value: b,
      on: v => {
        b = v;
        go();
      },
    });
    function draw(p) {
      if (!f || !r1) return;
      const w = (b - a) / nt;
      let est = 0,
        pick = null;
      const it = Math.floor(nt / 6);
      for (let j = 0; j < nt; j++) {
        const t = a + (j + 0.5) * w,
          R = r1(t),
          dr = R / nr;
        for (let k = 0; k < nr; k++) {
          const r = (k + 0.5) * dr,
            on = j === it && k === Math.min(i, nr - 1),
            Q = [],
            P1 = (q, s) => [q * Math.cos(s), q * Math.sin(s)];
          for (let m = 0; m <= 8; m++) Q.push(P1((k + 1) * dr, a + j * w + (w * m) / 8));
          for (let m = 8; m >= 0; m--) Q.push(P1(k * dr, a + j * w + (w * m) / 8));
          p.path(Q, p.c.c1, {
            close: true,
            width: 1,
            fill: on ? p.c.c2 : p.c.c1,
            alpha: on ? 0.95 : 0.22 + 0.12 * (k % 2),
          });
          est += f(r, t) * r * dr * w;
          if (on) pick = [r, dr];
        }
      }
      p.path(
        [...Array(201)].map((_, k) => {
          const t = a + ((b - a) * k) / 200;
          return [r1(t) * Math.cos(t), r1(t) * Math.sin(t)];
        }),
        p.c.c1,
        { width: 3 },
      );
      const e = N.integrate(t => N.integrate(r => f(r, t) * r, 0, r1(t), 1e-7), a, b, 1e-6);
      readout(read, [
        ['Piece at $r$', pick[0]],
        ['Its area, $r\\,\\Delta r\\,\\Delta\\theta$', pick[0] * pick[1] * w, 'key'],
        ['Sum over all pieces', est],
        ['$\\iint f\\,r\\,dr\\,d\\theta$', e],
      ]);
    }
    return () => plot.destroy();
  }
  function cell(kind) {
    const c =
        kind === 'cyl'
          ? { r: 1.6, t: 0.7, h: 0.6, dr: 0.5, dt: 0.5, dh: 0.6 }
          : { r: 1.8, t: 0.7, h: 1, dr: 0.5, dt: 0.5, dh: 0.4 },
      sc = equal(
        new Scene3D(holder, {
          range: [-2.8, 2.8],
          label: kind === 'cyl' ? 'Cylindrical coordinates' : 'Spherical coordinates',
          draw,
        }),
      ),
      go = () => sc.rebuild(),
      names =
        kind === 'cyl'
          ? ['$r$', '$\\theta$', '$z$']
          : ['$\\rho$', '$\\theta$', '$\\varphi$ from the $z$-axis'];
    slider(ctl, {
      label: names[0],
      min: 0,
      max: 2.4,
      step: 0.05,
      value: c.r,
      on: v => {
        c.r = v;
        go();
      },
    });
    slider(ctl, {
      label: names[1],
      min: 0,
      max: tau,
      step: 0.02,
      value: c.t,
      on: v => {
        c.t = v;
        go();
      },
    });
    slider(ctl, {
      label: names[2],
      min: kind === 'cyl' ? -2.4 : 0,
      max: kind === 'cyl' ? 2.4 : Math.PI,
      step: 0.02,
      value: c.h,
      on: v => {
        c.h = v;
        go();
      },
    });
    slider(ctl, {
      label: 'Size of the piece',
      min: 0.05,
      max: 1,
      step: 0.01,
      value: 0.5,
      on: v => {
        c.dr = v;
        c.dt = v;
        c.dh = v * 0.9;
        go();
      },
    });
    const at =
      kind === 'cyl'
        ? (r, t, z) => [r * Math.cos(t), r * Math.sin(t), z]
        : (r, t, f) => [r * Math.sin(f) * Math.cos(t), r * Math.sin(f) * Math.sin(t), r * Math.cos(f)];
    function draw(s) {
      const { r, t, h: q, dr, dt, dh } = c,
        R = [r, r + dr],
        T = [t, t + dt],
        H = [q, q + dh],
        o = { n: 10, color: s.c.c2, clip: false };
      for (const k of R) s.param((u, v) => at(k, u, v), T, H, o);
      for (const k of T) s.param((u, v) => at(u, k, v), R, H, o);
      for (const k of H) s.param((u, v) => at(u, v, k), R, T, o);
      const p = at(r, t, q);
      s.dot(p, s.c.ink);
      if (kind === 'cyl') {
        s.param((u, v) => at(r, u, v), [0, tau], [-2.6, 2.6], { n: 48, m: 1, color: s.c.c1, opacity: 0.13 });
        s.tube([[0, 0, 0], at(r, t, 0)], s.c.c3);
        s.line([at(r, t, 0), p], s.c.soft);
      } else {
        s.param((u, v) => at(r, u, v), [0, tau], [0, Math.PI], { n: 40, color: s.c.c1, opacity: 0.13 });
        s.tube([[0, 0, 0], p], s.c.c3);
        s.tube(
          [...Array(20)].map((_, i) => at(0.6, t, (q * i) / 19)),
          s.c.c5,
          0.01,
        );
        s.line([p, [p[0], p[1], 0], [0, 0, 0]], s.c.soft);
      }
      s.tube(
        [...Array(20)].map((_, i) => [0.7 * Math.cos((t * i) / 19), 0.7 * Math.sin((t * i) / 19), 0]),
        s.c.c4,
        0.01,
      );
      const exact =
          kind === 'cyl'
            ? (((r + dr) ** 2 - r * r) / 2) * dt * dh
            : (((r + dr) ** 3 - r ** 3) / 3) * dt * (Math.cos(q) - Math.cos(q + dh)),
        mid =
          kind === 'cyl'
            ? (r + dr / 2) * dr * dt * dh
            : (r + dr / 2) ** 2 * Math.sin(q + dh / 2) * dr * dt * dh;
      readout(read, [
        ['Point $(x,y,z)$', `(${p.map(v => fmt(v, 2)).join(', ')})`],
        [
          kind === 'cyl'
            ? '$r\\,dr\\,d\\theta\\,dz$'
            : '$\\rho^2\\sin\\varphi\\,d\\rho\\,d\\varphi\\,d\\theta$',
          mid,
          'key',
        ],
        ['True volume of the piece', exact],
        ['Ratio', mid / exact],
      ]);
    }
    return () => sc.destroy();
  }
  function flux() {
    const SU = {
      sphere: [
        'Sphere, radius 1.5',
        (u, v) => [1.5 * Math.sin(v) * Math.cos(u), 1.5 * Math.sin(v) * Math.sin(u), 1.5 * Math.cos(v)],
        [0, tau],
        [0, Math.PI],
        -1,
      ],
      cap: [
        'Paraboloid cap z = 2 − x² − y²',
        (u, v) => [v * Math.cos(u), v * Math.sin(u), 2 - v * v],
        [0, tau],
        [0, Math.SQRT2],
        -1,
      ],
      disk: ['Unit disk at z = 1', (u, v) => [v * Math.cos(u), v * Math.sin(u), 1], [0, tau], [0, 1], -1],
      tube: ['Cylinder wall, radius 1', (u, v) => [Math.cos(u), Math.sin(u), v], [0, tau], [0, 2], 1],
    };
    let k = P.surface ?? 'sphere',
      sg = 1,
      F = [];
    const params = new Params(ctl, () => go(), P),
      sc = equal(new Scene3D(holder, { range: [-2.4, 2.4], label: 'Flux through a surface', draw })),
      go = () => sc.rebuild();
    choose(
      ctl,
      'Surface',
      Object.entries(SU).map(([a, b]) => [a, b[0]]),
      k,
      v => {
        k = v;
        go();
      },
    );
    toggle(ctl, 'Reverse the orientation', false, v => {
      sg = v ? -1 : 1;
      go();
    });
    const g = compact ? more(ctl, 'Change the field') : ctl;
    ['x', 'y', 'z'].forEach((d, i) =>
      formula(g, {
        label: `$${'PQR'[i]}(x,y,z)$`,
        value: P['pqr'[i]] ?? d,
        vars: ['x', 'y', 'z'],
        scope: params.scope,
        params,
        onok: q => {
          const f = fnOf(q, 'x', 'y', 'z');
          F[i] = (x, y, z) => f(x, y, z, params.scope);
          go();
        },
      }).run(),
    );
    function draw(s) {
      if (F.length < 3) return;
      const [, r, U, W, o] = SU[k],
        nrm = (u, v) => {
          const e = 1e-4,
            d = (a, b) => a.map((x, i) => (x - b[i]) / (2 * e)),
            A = d(r(u + e, v), r(u - e, v)),
            B = d(r(u, v + e), r(u, v - e));
          return [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]].map(
            x => x * o * sg,
          );
        },
        dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      s.param(r, U, W, { n: 40, color: s.c.c1, opacity: 0.6, clip: false });
      let flux = 0,
        area = 0;
      const n = 60;
      for (let i = 0; i < n; i++)
        for (let j = 0; j < n; j++) {
          const u = U[0] + ((U[1] - U[0]) * (i + 0.5)) / n,
            v = W[0] + ((W[1] - W[0]) * (j + 0.5)) / n,
            m = nrm(u, v),
            q = r(u, v),
            dA = ((U[1] - U[0]) * (W[1] - W[0])) / n / n;
          flux +=
            dot(
              F.map(f => f(...q)),
              m,
            ) * dA;
          area += Math.hypot(...m) * dA;
        }
      for (let i = 0; i < 10; i++)
        for (let j = 0; j < 5; j++) {
          const u = U[0] + ((U[1] - U[0]) * i) / 10,
            v = W[0] + ((W[1] - W[0]) * (j + 0.5)) / 5,
            m = nrm(u, v),
            L = Math.hypot(...m) || 1,
            q = r(u, v),
            f = F.map(g => g(...q)),
            M = Math.hypot(...f);
          s.arrow(
            q,
            m.map(x => (x / L) * 0.38),
            s.c.c3,
            0.007,
          );
          if (M > 1e-6)
            s.arrow(
              q,
              f.map(x => (x / M) * Math.min(0.7, 0.25 + M * 0.2)),
              s.c.c2,
              0.01,
            );
        }
      readout(read, [
        ['Flux $\\iint_S\\mathbf F\\cdot d\\mathbf S$', Math.abs(flux) < 1e-6 ? 0 : flux, 'key'],
        ['Surface area', area],
        ['Arrows', 'field in the accent colour, unit normals in blue'],
      ]);
    }
    return () => sc.destroy();
  }
  return () => drop?.();
}
