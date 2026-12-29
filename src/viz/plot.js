import { Plot2D } from './plot2d.js';
import { frame, readout, formula, Params, pieces, toggle, num, h, fmt, more } from './kit.js';
import { fnOf } from '../math/parser.js';
import * as N from '../math/numeric.js';
const COL = ['c1', 'c2', 'c3', 'c4', 'c5'];
/** Vertical asymptotes: places where |f| blows up. Horizontal and slant ones from behaviour far out. */
export function asymptotes(f, a, b) {
  const vert = [],
    n = 1200,
    dx = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const x0 = a + i * dx,
      x1 = x0 + dx,
      y0 = f(x0),
      y1 = f(x1);
    let c = null;
    if (!Number.isFinite(y1) && Number.isFinite(y0) && Math.abs(y0) > 20) c = x1;
    else if (Number.isFinite(y0) && Number.isFinite(y1) && Math.abs(y0 - y1) > 40 && y0 * y1 < 0)
      c = (x0 + x1) / 2;
    else if (Number.isFinite(y0) && Number.isFinite(y1)) {
      const p = f(x0 - dx);
      if (Math.abs(y0) > 200 && Math.abs(y0) >= Math.abs(p) && Math.abs(y0) >= Math.abs(y1)) c = x0;
    }
    if (c === null) continue;
    let l = c - 1.5 * dx,
      r = c + 1.5 * dx;
    for (let k = 0; k < 60; k++) {
      const m1 = l + (r - l) / 3,
        m2 = r - (r - l) / 3,
        u = Math.abs(1 / f(m1)),
        v = Math.abs(1 / f(m2));
      (Number.isNaN(u) ? 0 : u) < (Number.isNaN(v) ? 0 : v) ? (r = m2) : (l = m1);
    }
    const x = (l + r) / 2,
      L = Math.max(Math.abs(f(x - 1e-7)) || 0, Math.abs(f(x + 1e-7)) || 0);
    if (L > 1e4 && !vert.some(v => Math.abs(v - x) < 3 * dx))
      vert.push(Math.abs(x) < 1e-6 ? 0 : +x.toFixed(6));
  }
  const lines = [];
  for (const s of [1, -1]) {
    const L = N.limitSide(f, s * Infinity, 1);
    if (Number.isFinite(L)) {
      if (!lines.some(l => l.m === 0 && Math.abs(l.b - L) < 1e-4)) lines.push({ m: 0, b: +L.toFixed(5) });
    } else {
      const m = (f(s * 2e4) - f(s * 1e4)) / (s * 1e4),
        m2 = (f(s * 4e4) - f(s * 2e4)) / (s * 2e4),
        k = f(s * 4e4) - m * s * 4e4;
      if (
        Number.isFinite(m + k) &&
        Math.abs(m - m2) < 1e-6 &&
        Math.abs(k) < 1e3 &&
        !lines.some(l => Math.abs(l.m - m) < 1e-4 && Math.abs(l.b - k) < 1e-2)
      )
        lines.push({ m: +m.toFixed(4), b: +k.toFixed(3) });
    }
  }
  const wiggle = lines.filter(l => {
    const d = [3e3, 3.7e3, 4.1e3].map(x => Math.abs(f(x) - l.m * x - l.b)),
      e = [3e3, 3.7e3, 4.1e3].map(x => Math.abs(f(-x) + l.m * x - l.b));
    return Math.min(Math.max(...d), Math.max(...e)) < 0.1;
  });
  return {
    vert,
    lines: wiggle.filter(
      l =>
        !(l.m && Math.max(...[1, 2, 3.3].map(x => Math.abs(f(x) - l.m * x - l.b))) < 1e-6) &&
        !(l.m === 0 && [0.3, 1.7, 2.9].every(x => Math.abs(f(x) - l.b) < 1e-9)),
    ),
  };
}
export default function mount(el, P, { compact, plain } = {}) {
  const { stage, panel, read } = frame(el, { compact }),
    quiet = plain || P.plain,
    rows = [],
    show = {
      roots: (!quiet && !compact) || !!P.roots,
      cross: !!P.cross || (!compact && !quiet),
      asym: !!P.asym,
      ext: !!P.ext,
    };
  const params = new Params(quiet ? null : panel, () => draw(), P),
    list = quiet ? h('div') : compact ? more(panel) : h('div');
  if (!compact && !quiet) panel.append(list);
  const plot = new Plot2D(stage, {
    x: [num(P.xmin, -6), num(P.xmax, 6)],
    y: P.ymin !== undefined ? [num(P.ymin, -4), num(P.ymax, 4)] : null,
    square: !!P.square,
    piTicks: !!P.pi,
    label: `Graph of ${['f', 'g', 'h']
      .filter(k => P[k])
      .map(k => P[k])
      .join(', ')}`,
    draw: render,
  });
  const pts = s =>
    s
      ? String(s)
          .split(' ')
          .map(p => p.split(',').map(v => num(v, 0)))
      : [];
  function addFn(src) {
    if (rows.length >= 5) return;
    const r = { c: COL[rows.length], src, f: null };
    rows.push(r);
    if (src.includes('@') || quiet) {
      r.f = pieces(src, params.scope);
      r.name = 'fghpq'[rows.indexOf(r)];
      if (!quiet && !compact) list.append(h('p.v-note', `${r.name}(x) is defined in pieces.`));
      return;
    }
    const nm = 'fghpq'[rows.indexOf(r)];
    r.name = nm;
    r.field = formula(list, {
      label: `$${nm}(x)$`,
      value: src,
      vars: ['x'],
      scope: params.scope,
      params,
      allowEmpty: true,
      onok: a => {
        r.f = a
          ? (
              g => x =>
                g(x, params.scope)
            )(fnOf(a, 'x'))
          : null;
        draw();
      },
    });
    r.field.el.style.setProperty('--dot', `var(--${r.c})`);
    r.field.run();
  }
  let cache = null;
  function analyse() {
    const v = plot.v,
      on = rows.filter(r => r.f),
      out = { marks: [], rows: [], vert: [], lines: [] };
    for (const r of on) {
      if (show.roots) {
        const R = N.roots(r.f, v.x0, v.x1);
        R.slice(0, 12).forEach(x => out.marks.push([x, 0, r.c]));
        out.rows.push([
          `Roots of $${r.name}$`,
          R.length
            ? R.slice(0, 6)
                .map(x => fmt(x, 3))
                .join(', ')
            : 'none in view',
        ]);
        const y0 = r.f(0);
        if (Number.isFinite(y0)) {
          out.marks.push([0, y0, r.c]);
          out.rows.push([`$${r.name}(0)$`, y0]);
        }
      }
      if (show.ext) {
        const E = N.extrema(r.f, v.x0, v.x1);
        E.slice(0, 8).forEach(e => out.marks.push([e.x, e.y, r.c, `${e.type}`]));
        out.rows.push([
          `Turning points of $${r.name}$`,
          E.length
            ? E.slice(0, 4)
                .map(e => `(${fmt(e.x, 2)}, ${fmt(e.y, 2)})`)
                .join(' ')
            : 'none in view',
        ]);
      }
      if (show.asym) {
        const A = asymptotes(r.f, v.x0, v.x1);
        out.vert.push(...A.vert);
        out.lines.push(...A.lines);
        out.rows.push([
          `Asymptotes of $${r.name}$`,
          [
            ...A.vert.map(x => `x = ${fmt(x, 3)}`),
            ...A.lines.map(l =>
              l.m
                ? `y = ${fmt(l.m, 3)}x ${l.b < 0 ? '−' : '+'} ${fmt(Math.abs(l.b), 3)}`
                : `y = ${fmt(l.b, 3)}`,
            ),
          ].join(', ') || 'none found',
        ]);
      }
    }
    if (show.cross)
      for (let i = 0; i < on.length; i++)
        for (let j = i + 1; j < on.length; j++) {
          const R = N.roots(x => on[i].f(x) - on[j].f(x), v.x0, v.x1);
          R.slice(0, 10).forEach(x => out.marks.push([x, on[i].f(x), 'ink']));
          out.rows.push([
            `$${on[i].name}=${on[j].name}$ at`,
            R.length
              ? R.slice(0, 5)
                  .map(x => `(${fmt(x, 3)}, ${fmt(on[i].f(x), 3)})`)
                  .join(' ')
              : 'none in view',
          ]);
        }
    return out;
  }
  function draw() {
    cache = null;
    plot.redraw();
  }
  let key = '';
  function render(p) {
    const k = JSON.stringify([p.v, params.scope, show]) + rows.map(r => r.field?.inp.value).join('|');
    if (!cache || k !== key) {
      key = k;
      cache = quiet && !P.asym && !P.roots ? { marks: [], rows: [], vert: [], lines: [] } : analyse();
      if (!quiet) readout(read, cache.rows);
    }
    for (const x of [...cache.vert, ...pts(P.vlines).map(q => q[0])])
      p.seg(x, p.v.y0, x, p.v.y1, p.c.soft, 2, [7, 6]);
    for (const l of cache.lines)
      p.seg(p.v.x0, l.m * p.v.x0 + l.b, p.v.x1, l.m * p.v.x1 + l.b, p.c.soft, 2, [7, 6]);
    for (const r of rows)
      if (r.f) {
        if (r.f.pieces && r.f.isPiecewise)
          r.f.pieces.forEach(q => {
            if (q.lo !== q.hi) p.fn(x => q.f({ ...params.scope, x }), p.c[r.c], { from: q.lo, to: q.hi });
            else p.dot(q.lo, q.f({ x: q.lo }), p.c[r.c]);
          });
        else p.fn(r.f, p.c[r.c]);
        if (rows.length > 1 && !P.nolabel) {
          const x = p.v.x1 - (p.v.x1 - p.v.x0) * 0.12,
            y = r.f(x);
          if (y > p.v.y0 && y < p.v.y1) p.text(r.name, x, y, p.c[r.c], { dy: -8 });
        }
      }
    for (const m of cache.marks) p.dot(m[0], m[1], p.c[m[2]], { r: 4.5 });
    for (const q of pts(P.holes)) p.dot(q[0], q[1], p.c.c1, { open: true });
    for (const q of pts(P.pts)) p.dot(q[0], q[1], p.c.c1);
    if (P.shade) {
      const [a, b] = String(P.shade)
        .split(',')
        .map(v => num(v, 0));
      p.area(rows[0].f, a, b, p.c.c1, { g: rows[1]?.f ?? (() => 0) });
    }
    if (p.hover) {
      const on = rows
        .filter(r => r.f)
        .map(r => [r, r.f(p.hover[0])])
        .filter(a => Number.isFinite(a[1]))
        .sort((a, b) => Math.abs(p.Y(a[1]) - p.hover[3]) - Math.abs(p.Y(b[1]) - p.hover[3]))[0];
      if (on) p.dot(p.hover[0], on[1], p.c[on[0].c], { label: `(${fmt(p.hover[0], 2)}, ${fmt(on[1], 2)})` });
    }
  }
  plot.onhover = () => {};
  for (const k of ['f', 'g', 'h']) if (P[k]) addFn(P[k]);
  if (!rows.length) addFn('x^3 - 3x');
  if (!quiet) {
    const box = h('.v-toggles');
    panel.append(box);
    toggle(box, 'Roots and intercepts', show.roots, v => {
      show.roots = v;
      draw();
    });
    if (!compact || rows.length > 1)
      toggle(box, 'Intersections', show.cross, v => {
        show.cross = v;
        draw();
      });
    toggle(box, 'Turning points', show.ext, v => {
      show.ext = v;
      draw();
    });
    toggle(box, 'Asymptotes', show.asym, v => {
      show.asym = v;
      draw();
    });
    if (!compact)
      panel.append(
        h(
          '.row',
          h('button.btn.small.alt', { type: 'button', onclick: () => addFn('sin(x)') }, 'Add a function'),
        ),
      );
  } else {
    panel.remove();
    read.remove();
  }
  return () => plot.destroy();
}
