/** Canvas graph with pan, zoom, pinch, draggable handles and theme colours. Drawing happens in the `draw(p)` callback. */
import { fmt } from '../math/numeric.js';
export const css = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
export const palette = () => ({
  c1: css('--c1'),
  c2: css('--c2'),
  c3: css('--c3'),
  c4: css('--c4'),
  c5: css('--c5'),
  ink: css('--ink'),
  soft: css('--soft'),
  grid: css('--grid'),
  axis: css('--axis'),
  sheet: css('--sheet'),
  sun: css('--sun'),
  good: css('--good'),
  bad: css('--bad'),
});
const niceStep = s => {
  const p = 10 ** Math.floor(Math.log10(s)),
    m = s / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
};

export class Plot2D {
  constructor(
    host,
    {
      x = [-6, 6],
      y = null,
      square = false,
      height,
      label = 'Graph',
      draw,
      axes = true,
      polar = false,
      piTicks = false,
    },
  ) {
    this.draw = draw;
    this.home = { x, y };
    this.square = square;
    this.axes = axes;
    this.polar = polar;
    this.piTicks = piTicks;
    this.handles = [];
    this.hover = null;
    this.raf = 0;
    const c = (this.canvas = document.createElement('canvas'));
    c.className = 'plot';
    c.tabIndex = 0;
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', `${label}. Arrow keys pan, plus and minus zoom.`);
    this.box = document.createElement('div');
    this.box.className = 'plot-box';
    if (height) this.box.style.height = height;
    this.box.append(c);
    const z = document.createElement('div');
    z.className = 'plot-zoom';
    for (const [t, l, f] of [
      ['+', 'Zoom in', () => this.zoom(0.75)],
      ['−', 'Zoom out', () => this.zoom(1 / 0.75)],
      ['⟲', 'Reset view', () => this.reset()],
    ]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t;
      b.setAttribute('aria-label', l);
      b.onclick = f;
      z.append(b);
    }
    this.box.append(z);
    host.append(this.box);
    this.ctx = c.getContext('2d');
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.box);
    this.mo = new MutationObserver(() => this.redraw());
    this.mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-region'],
    });
    this.events();
    this.resize();
  }
  resize() {
    const w = this.box.clientWidth,
      h = this.box.clientHeight;
    if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2);
    this.w = w;
    this.h = h;
    this.canvas.width = w * d;
    this.canvas.height = h * d;
    this.ctx.setTransform(d, 0, 0, d, 0, 0);
    if (!this.v) this.reset();
    else {
      if (this.square) this.fix();
      this.redraw();
    }
  }
  reset() {
    const { x, y } = this.home,
      hw = (x[1] - x[0]) / 2,
      cx = (x[0] + x[1]) / 2;
    let Y = y;
    if (!Y) {
      const k = (hw * this.h) / this.w;
      Y = [-k, k];
    }
    this.v = { x0: cx - hw, x1: cx + hw, y0: Y[0], y1: Y[1] };
    if (this.square) this.fix(true);
    this.redraw();
  }
  fix(fit) {
    const v = this.v,
      sx = this.w / (v.x1 - v.x0),
      sy = this.h / (v.y1 - v.y0);
    if (fit && this.home.y && sy < sx) {
      const c = (v.x0 + v.x1) / 2,
        k = this.w / sy / 2;
      v.x0 = c - k;
      v.x1 = c + k;
    } else {
      const c = (v.y0 + v.y1) / 2,
        k = this.h / sx / 2;
      v.y0 = c - k;
      v.y1 = c + k;
    }
  }
  setHome(x, y) {
    this.home = { x, y };
    this.reset();
  }
  X(x) {
    return ((x - this.v.x0) / (this.v.x1 - this.v.x0)) * this.w;
  }
  Y(y) {
    return this.h - ((y - this.v.y0) / (this.v.y1 - this.v.y0)) * this.h;
  }
  ix(px) {
    return this.v.x0 + (px / this.w) * (this.v.x1 - this.v.x0);
  }
  iy(py) {
    return this.v.y0 + ((this.h - py) / this.h) * (this.v.y1 - this.v.y0);
  }
  zoom(k, px = this.w / 2, py = this.h / 2) {
    const x = this.ix(px),
      y = this.iy(py),
      v = this.v;
    if ((v.x1 - v.x0) * k > 1e5 || (v.x1 - v.x0) * k < 1e-5) return;
    v.x0 = x + (v.x0 - x) * k;
    v.x1 = x + (v.x1 - x) * k;
    v.y0 = y + (v.y0 - y) * k;
    v.y1 = y + (v.y1 - y) * k;
    this.redraw();
  }
  pan(dx, dy) {
    const v = this.v,
      a = (dx / this.w) * (v.x1 - v.x0),
      b = (dy / this.h) * (v.y1 - v.y0);
    v.x0 -= a;
    v.x1 -= a;
    v.y0 += b;
    v.y1 += b;
    this.redraw();
  }
  redraw() {
    if (this.raf || !this.v) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      if (!this.w) return;
      this.c = palette();
      const g = this.ctx;
      g.clearRect(0, 0, this.w, this.h);
      this.labels = [];
      if (this.axes) this.grid();
      this.draw?.(this);
      for (const k of this.handles) this.knob(k);
    });
  }
  destroy() {
    this.ro.disconnect();
    this.mo.disconnect();
    cancelAnimationFrame(this.raf);
    this.box.remove();
  }
  grid() {
    const g = this.ctx,
      v = this.v,
      pi = this.piTicks,
      sx = pi
        ? (Math.PI / 2) * Math.max(1, Math.ceil((v.x1 - v.x0) / (Math.PI / 2) / (this.w / 46)))
        : niceStep((v.x1 - v.x0) / (this.w / 74)),
      sy = niceStep((v.y1 - v.y0) / (this.h / 56));
    g.lineWidth = 1;
    g.font = '13px "Atkinson Hyperlegible",sans-serif';
    g.strokeStyle = this.c.grid;
    if (this.polar) {
      const R = Math.hypot(
        Math.max(Math.abs(v.x0), Math.abs(v.x1)),
        Math.max(Math.abs(v.y0), Math.abs(v.y1)),
      );
      for (let r = sx; r < R; r += sx) {
        g.beginPath();
        g.arc(this.X(0), this.Y(0), this.X(r) - this.X(0), 0, 7);
        g.stroke();
      }
      for (let k = 0; k < 12; k++)
        this.seg(0, 0, R * Math.cos((k * Math.PI) / 6), R * Math.sin((k * Math.PI) / 6), this.c.grid, 1);
    } else {
      g.beginPath();
      for (let x = Math.ceil(v.x0 / sx) * sx; x <= v.x1; x += sx) {
        g.moveTo(this.X(x), 0);
        g.lineTo(this.X(x), this.h);
      }
      for (let y = Math.ceil(v.y0 / sy) * sy; y <= v.y1; y += sy) {
        g.moveTo(0, this.Y(y));
        g.lineTo(this.w, this.Y(y));
      }
      g.stroke();
    }
    g.strokeStyle = this.c.axis;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(0, this.Y(0));
    g.lineTo(this.w, this.Y(0));
    g.moveTo(this.X(0), 0);
    g.lineTo(this.X(0), this.h);
    g.stroke();
    g.fillStyle = this.c.soft;
    const by = Math.min(Math.max(this.Y(0) + 15, 15), this.h - 5),
      bx = Math.min(Math.max(this.X(0) - 6, 26), this.w - 6);
    const PI = x => {
      const q = Math.round(x / (Math.PI / 2));
      return q % 2
        ? `${q === 1 ? '' : q === -1 ? '−' : fmt(q)}π/2`
        : `${q === 2 ? '' : q === -2 ? '−' : fmt(q / 2)}π`;
    };
    g.textAlign = 'center';
    for (let x = Math.ceil(v.x0 / sx) * sx; x <= v.x1; x += sx)
      if (Math.abs(x) > sx / 2 && this.X(x) > 14 && this.X(x) < this.w - 14)
        g.fillText(pi ? PI(x) : fmt(x, 6), this.X(x), by);
    g.textAlign = 'right';
    for (let y = Math.ceil(v.y0 / sy) * sy; y <= v.y1; y += sy)
      if (Math.abs(y) > sy / 2 && this.Y(y) > 10 && this.Y(y) < this.h - 8)
        g.fillText(fmt(y, 6), bx, this.Y(y) + 4);
  }
  /** Curve y=f(x). Breaks the line at jumps and poles instead of joining across them. */
  fn(f, color, { width = 3, dash = [], from = -Infinity, to = Infinity, alpha = 1 } = {}) {
    const g = this.ctx,
      a = Math.max(this.v.x0, from),
      b = Math.min(this.v.x1, to);
    if (!(a < b)) return;
    const n = Math.ceil(((b - a) / (this.v.x1 - this.v.x0)) * this.w),
      H = this.v.y1 - this.v.y0;
    g.save();
    g.globalAlpha = alpha;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineJoin = 'round';
    g.setLineDash(dash);
    g.beginPath();
    let px = null,
      py = null,
      pen = false;
    const put = (x, y) => {
      const Y = Math.max(-4000, Math.min(4000, this.Y(y)));
      pen ? g.lineTo(this.X(x), Y) : g.moveTo(this.X(x), Y);
      pen = true;
    };
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n,
        y = f(x);
      if (!Number.isFinite(y)) {
        if (pen && px !== null) {
          let l = px,
            r = x;
          for (let k = 0; k < 20; k++) {
            const m = (l + r) / 2;
            Number.isFinite(f(m)) ? (l = m) : (r = m);
          }
          const e = f(l);
          if (Math.abs(e - py) < H) put(l, e);
        }
        pen = false;
      } else {
        if (py !== null && Number.isFinite(py) && Math.abs(y - py) > H * 0.12) {
          let l = px,
            r = x,
            fl = py,
            fr = y;
          for (let k = 0; k < 24; k++) {
            const m = (l + r) / 2,
              fm = f(m);
            if (!Number.isFinite(fm)) break;
            Math.abs(fm - fl) > Math.abs(fr - fm) ? ((r = m), (fr = fm)) : ((l = m), (fl = fm));
          }
          if (Math.abs(fr - fl) > H * 0.06) {
            if (Math.abs(fl - py) < 3 * H) put(l, fl);
            pen = false;
            put(r, Math.max(-1e6, Math.min(1e6, fr)));
          }
        } else if (py !== null && !Number.isFinite(py)) {
          let l = px,
            r = x;
          for (let k = 0; k < 20; k++) {
            const m = (l + r) / 2;
            Number.isFinite(f(m)) ? (r = m) : (l = m);
          }
          const e = f(r);
          if (Math.abs(e - y) < H) put(r, e);
        }
        put(x, y);
      }
      px = x;
      py = y;
    }
    g.stroke();
    g.restore();
  }
  path(pts, color, { width = 3, dash = [], fill, close, alpha = 1 } = {}) {
    const g = this.ctx;
    g.save();
    g.globalAlpha = alpha;
    g.beginPath();
    let pen = false;
    for (const [x, y] of pts) {
      if (!Number.isFinite(x) || !Number.isFinite(y)) {
        pen = false;
        continue;
      }
      pen ? g.lineTo(this.X(x), this.Y(y)) : g.moveTo(this.X(x), this.Y(y));
      pen = true;
    }
    if (close) g.closePath();
    if (fill) {
      g.fillStyle = fill;
      g.fill();
    }
    if (color) {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.lineJoin = 'round';
      g.setLineDash(dash);
      g.stroke();
    }
    g.restore();
  }
  seg(x1, y1, x2, y2, color, width = 2, dash = []) {
    const g = this.ctx;
    g.save();
    g.strokeStyle = color;
    g.lineWidth = width;
    g.setLineDash(dash);
    g.beginPath();
    g.moveTo(this.X(x1), this.Y(y1));
    g.lineTo(this.X(x2), this.Y(y2));
    g.stroke();
    g.restore();
  }
  arrow(x, y, dx, dy, color, width = 3) {
    const g = this.ctx,
      a = this.X(x),
      b = this.Y(y),
      c = this.X(x + dx),
      d = this.Y(y + dy),
      L = Math.hypot(c - a, d - b);
    if (L < 1.5) return;
    const t = Math.atan2(d - b, c - a),
      s = Math.min(6 + width * 2, L * 0.6);
    g.save();
    g.strokeStyle = g.fillStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(a, b);
    g.lineTo(c - Math.cos(t) * s * 0.7, d - Math.sin(t) * s * 0.7);
    g.stroke();
    g.beginPath();
    g.moveTo(c, d);
    g.lineTo(c - s * Math.cos(t - 0.42), d - s * Math.sin(t - 0.42));
    g.lineTo(c - s * Math.cos(t + 0.42), d - s * Math.sin(t + 0.42));
    g.fill();
    g.restore();
  }
  dot(x, y, color, { r = 5.5, open = false, label, dx = 10, dy = -10 } = {}) {
    if (!Number.isFinite(x + y)) return;
    const g = this.ctx;
    g.save();
    g.beginPath();
    g.arc(this.X(x), this.Y(y), r, 0, 7);
    g.fillStyle = open ? this.c.sheet : color;
    g.strokeStyle = color;
    g.lineWidth = 2.5;
    g.fill();
    g.stroke();
    g.restore();
    if (label) this.text(label, x, y, color, { dx, dy });
  }
  text(s, x, y, color = this.c.ink, { dx = 0, dy = 0, align = 'left', size = 15 } = {}) {
    const g = this.ctx;
    g.save();
    g.font = `700 ${size}px "Atkinson Hyperlegible",sans-serif`;
    const w = g.measureText(s).width;
    let X = this.X(x) + dx,
      Y = this.Y(y) + dy;
    if (align === 'center') X -= w / 2;
    else if (align === 'right') X -= w;
    X = Math.max(4, Math.min(this.w - w - 4, X));
    Y = Math.max(16, Math.min(this.h - 6, Y));
    for (
      let k = 0;
      k < 6 && this.labels.some(l => X < l.x + l.w && X + w > l.x && Math.abs(Y - l.y) < size);
      k++
    )
      Y += size + 1;
    this.labels.push({ x: X, y: Y, w });
    g.lineWidth = 4;
    g.lineJoin = 'round';
    g.strokeStyle = this.c.sheet;
    g.strokeText(s, X, Y);
    g.fillStyle = color;
    g.fillText(s, X, Y);
    g.restore();
  }
  area(f, a, b, color, { g: base = () => 0, alpha = 0.28, n = 240 } = {}) {
    const top = [],
      bot = [];
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n,
        u = f(x),
        l = base(x);
      if (Number.isFinite(u) && Number.isFinite(l)) {
        top.push([x, Math.max(-1e4, Math.min(1e4, u))]);
        bot.push([x, l]);
      }
    }
    if (top.length > 1) this.path([...top, ...bot.reverse()], null, { fill: color, alpha });
  }
  rect(x, w, y0, y1, color, alpha = 0.3) {
    const g = this.ctx,
      a = this.X(x),
      b = this.X(x + w),
      c = this.Y(y0),
      d = this.Y(y1);
    g.save();
    g.fillStyle = color;
    g.globalAlpha = alpha;
    g.fillRect(a, Math.min(c, d), b - a, Math.abs(d - c));
    g.globalAlpha = 0.8;
    g.strokeStyle = color;
    g.lineWidth = 1;
    if (b - a > 3) g.strokeRect(a, Math.min(c, d), b - a, Math.abs(d - c));
    g.restore();
  }
  /** Marching squares for F(x,y)=k. Returns segments [[x1,y1,x2,y2],...]. */
  static contour(F, k, [x0, x1], [y0, y1], n = 70) {
    const v = [],
      out = [],
      dx = (x1 - x0) / n,
      dy = (y1 - y0) / n;
    for (let i = 0; i <= n; i++) {
      v[i] = [];
      for (let j = 0; j <= n; j++) v[i][j] = F(x0 + i * dx, y0 + j * dy) - k;
    }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const a = v[i][j],
          b = v[i + 1][j],
          c = v[i + 1][j + 1],
          d = v[i][j + 1],
          p = [],
          x = x0 + i * dx,
          y = y0 + j * dy;
        if (![a, b, c, d].every(Number.isFinite)) continue;
        if (a * b < 0) p.push([x + (dx * a) / (a - b), y]);
        if (b * c < 0) p.push([x + dx, y + (dy * b) / (b - c)]);
        if (d * c < 0) p.push([x + (dx * d) / (d - c), y + dy]);
        if (a * d < 0) p.push([x, y + (dy * a) / (a - d)]);
        if (p.length === 2 && Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d)) < 1e6)
          out.push([...p[0], ...p[1]]);
        else if (p.length === 4) out.push([...p[0], ...p[1]], [...p[2], ...p[3]]);
      }
    return out;
  }
  segs(list, color, width = 2, alpha = 1) {
    const g = this.ctx;
    g.save();
    g.globalAlpha = alpha;
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'round';
    g.beginPath();
    for (const [a, b, c, d] of list) {
      g.moveTo(this.X(a), this.Y(b));
      g.lineTo(this.X(c), this.Y(d));
    }
    g.stroke();
    g.restore();
  }
  handle(o) {
    this.handles.push(o);
    return o;
  }
  knob(k) {
    if (k.hidden) return;
    const [x, y] = k.at();
    if (!Number.isFinite(x + y)) return;
    const g = this.ctx,
      X = this.X(x),
      Y = this.Y(y);
    g.save();
    g.beginPath();
    g.arc(X, Y, 11, 0, 7);
    g.fillStyle = k.color ?? this.c.c2;
    g.fill();
    g.lineWidth = 3;
    g.strokeStyle = this.c.sheet;
    g.stroke();
    g.restore();
  }
  events() {
    const c = this.canvas,
      pts = new Map();
    let grab = null,
      last = null,
      pinch = 0;
    const pos = e => {
      const r = c.getBoundingClientRect();
      return [e.clientX - r.left, e.clientY - r.top];
    };
    const near = (p, tol) =>
      this.handles
        .filter(k => !k.hidden)
        .map(k => {
          const [x, y] = k.at();
          return [k, Math.hypot(this.X(x) - p[0], this.Y(y) - p[1])];
        })
        .filter(a => a[1] < tol)
        .sort((a, b) => a[1] - b[1])[0]?.[0];
    c.addEventListener('pointerdown', e => {
      const p = pos(e);
      pts.set(e.pointerId, p);
      c.setPointerCapture(e.pointerId);
      grab = pts.size === 1 ? near(p, e.pointerType === 'touch' ? 34 : 20) : null;
      last = p;
    });
    c.addEventListener('pointermove', e => {
      const p = pos(e);
      if (pts.has(e.pointerId)) {
        pts.set(e.pointerId, p);
        if (pts.size === 2) {
          const [a, b] = [...pts.values()],
            d = Math.hypot(a[0] - b[0], a[1] - b[1]);
          if (pinch) this.zoom(pinch / d, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
          pinch = d;
          return;
        }
        if (grab) {
          grab.move(this.ix(p[0]), this.iy(p[1]));
          this.redraw();
        } else if (last) this.pan(p[0] - last[0], p[1] - last[1]);
        last = p;
      } else {
        this.hover = [this.ix(p[0]), this.iy(p[1]), ...p];
        c.style.cursor = near(p, 20) ? 'grab' : 'crosshair';
        this.onhover?.(this.hover);
        if (this.onhover) this.redraw();
      }
    });
    const up = e => {
      pts.delete(e.pointerId);
      if (pts.size < 2) pinch = 0;
      if (!pts.size) grab = null;
      last = pts.size ? [...pts.values()][0] : null;
    };
    c.addEventListener('pointerup', up);
    c.addEventListener('pointercancel', up);
    c.addEventListener('pointerleave', () => {
      this.hover = null;
      if (this.onhover) {
        this.onhover(null);
        this.redraw();
      }
    });
    c.addEventListener(
      'wheel',
      e => {
        if (!e.ctrlKey && !e.metaKey && document.activeElement !== c) return;
        e.preventDefault();
        const p = pos(e);
        this.zoom(e.deltaY > 0 ? 1.12 : 1 / 1.12, ...p);
      },
      { passive: false },
    );
    c.addEventListener('keydown', e => {
      const s = 40,
        k = { ArrowLeft: [s, 0], ArrowRight: [-s, 0], ArrowUp: [0, s], ArrowDown: [0, -s] }[e.key];
      if (k) {
        e.preventDefault();
        this.pan(...k);
      } else if (e.key === '+' || e.key === '=') this.zoom(0.8);
      else if (e.key === '-') this.zoom(1.25);
      else if (e.key === '0') this.reset();
    });
  }
}
