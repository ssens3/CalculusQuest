/** Three.js stage with z up, labelled axes and helpers for mathematical objects. Renders only when something changes. */
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { css, palette } from './plot2d.js';
import { h, num } from './kit.js';
export { THREE };
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export class Scene3D {
  constructor(host, { range = [-3, 3], zrange, label = '3D graph', draw, eye = [1.25, -1.65, 1.05] } = {}) {
    this.box = h('.plot-box.three');
    host.append(this.box);
    try {
      this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      this.box.append(
        h(
          'p.viz-wait',
          'This device has 3D graphics switched off, so the scene cannot be drawn. The values beside it still update.',
        ),
      );
      this.dead = true;
    }
    if (this.r) this.r.localClippingEnabled = true;
    this.draw = draw;
    this.range = range;
    this.zr = zrange ?? range;
    this.scene = new THREE.Scene();
    this.root = new THREE.Group();
    this.scene.add(this.root);
    this.k = 2 / (range[1] - range[0]);
    if (this.dead) return;
    const c = this.r.domElement;
    c.className = 'plot';
    c.tabIndex = 0;
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', `${label}. Drag to rotate, arrow keys turn it, plus and minus zoom.`);
    this.box.append(c);
    this.cam = new THREE.PerspectiveCamera(38, 1, 0.01, 100);
    this.cam.up.set(0, 0, 1);
    this.eye = eye;
    this.cam.position.set(...eye.map(v => v * 1.75));
    this.ctl = new OrbitControls(this.cam, c);
    this.ctl.enableDamping = false;
    this.ctl.enableZoom = false;
    this.ctl.addEventListener('change', () => this.render());
    c.addEventListener('focus', () => {
      this.ctl.enableZoom = true;
    });
    c.addEventListener('blur', () => {
      this.ctl.enableZoom = false;
    });
    c.addEventListener('keydown', e => {
      const s = new THREE.Spherical().setFromVector3(
        V(this.cam.position.x, this.cam.position.z, -this.cam.position.y),
      );
      const d = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] }[
        e.key
      ];
      if (d) {
        e.preventDefault();
        s.theta += d[0];
        s.phi = Math.min(3, Math.max(0.1, s.phi + d[1]));
        const p = new THREE.Vector3().setFromSpherical(s);
        this.cam.position.set(p.x, -p.z, p.y);
        this.ctl.update();
        this.render();
      } else if (e.key === '+' || e.key === '=') this.dolly(0.87);
      else if (e.key === '-') this.dolly(1.15);
    });
    const z = h(
      '.plot-zoom',
      [
        ['+', 'Zoom in', () => this.dolly(0.85)],
        ['−', 'Zoom out', () => this.dolly(1.18)],
        [
          '⟲',
          'Reset view',
          () => {
            this.cam.position.set(...this.eye.map(v => v * 1.75));
            this.ctl.target.set(0, 0, 0);
            this.ctl.update();
            this.render();
          },
        ],
      ].map(([t, l, f]) => h('button', { 'type': 'button', 'aria-label': l, 'onclick': f }, t)),
    );
    this.box.append(z);
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8890a0, 2.1));
    const L = new THREE.DirectionalLight(0xffffff, 1.7);
    L.position.set(3, -4, 6);
    this.scene.add(L);
    this.ro = new ResizeObserver(() => {
      const w = this.box.clientWidth,
        H = this.box.clientHeight;
      if (!w || !H) return;
      this.r.setPixelRatio(Math.min(devicePixelRatio, 2));
      this.r.setSize(w, H, false);
      this.cam.aspect = w / H;
      this.cam.updateProjectionMatrix();
      this.render();
    });
    this.ro.observe(this.box);
    this.mo = new MutationObserver(() => this.rebuild());
    this.mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme', 'data-region'],
    });
    this.rebuild();
  }
  dolly(k) {
    const d = this.cam.position.length() * k;
    if (d < 0.8 || d > 14) return;
    this.cam.position.multiplyScalar(k);
    this.ctl.update();
    this.render();
  }
  render() {
    if (this.raf || this.dead) return;
    this.raf = requestAnimationFrame(() => {
      this.raf = 0;
      this.r.render(this.scene, this.cam);
    });
  }
  clear() {
    this.root.traverse(o => {
      o.geometry?.dispose();
      if (o.material) {
        o.material.map?.dispose();
        o.material.dispose();
      }
    });
    this.root.clear();
  }
  rebuild() {
    if (this.queued) return;
    this.queued = requestAnimationFrame(() => {
      this.queued = 0;
      this.clear();
      this.c = palette();
      if (!this.dead) this.axes();
      this.draw?.(this);
      this.render();
    });
  }
  destroy() {
    cancelAnimationFrame(this.raf);
    cancelAnimationFrame(this.queued);
    if (this.dead) return;
    this.ro.disconnect();
    this.mo.disconnect();
    this.clear();
    this.ctl.dispose();
    this.r.dispose();
    this.r.forceContextLoss?.();
    this.box.remove();
  }
  /** Maths coordinates -> scene coordinates (each axis scaled to about [-1,1]). */
  p(x, y, z) {
    const m = (this.range[0] + this.range[1]) / 2,
      kz = this.zk ?? 2 / (this.zr[1] - this.zr[0]);
    return V((x - m) * this.k, (y - m) * this.k, (z - (this.zr[0] + this.zr[1]) / 2) * kz);
  }
  mat(color, opacity = 1, o = {}) {
    return new THREE.MeshStandardMaterial({
      color,
      transparent: opacity < 1,
      opacity,
      side: THREE.DoubleSide,
      roughness: 0.85,
      depthWrite: opacity > 0.6,
      ...o,
    });
  }
  add(o) {
    this.root.add(o);
    return o;
  }
  axes() {
    const [a, b] = this.range,
      [c, d] = this.zr,
      col = this.c.axis.slice(0, 7) || this.c.soft,
      z0 = c <= 0 && d >= 0 ? 0 : c;
    const o = a <= 0 && b >= 0 ? 0 : a;
    for (const [p, q, n] of [
      [[a, o, z0], [b, o, z0], 'x'],
      [[o, a, z0], [o, b, z0], 'y'],
      [[o, o, c], [o, o, d], 'z'],
    ]) {
      this.line([p, q], col, 0.8);
      this.label(
        n,
        q.map((v, i) => v + (['x', 'y', 'z'][i] === n ? (i === 2 ? d - c : b - a) * 0.05 : 0)),
        this.c.ink,
      );
      const e = q[['x', 'y', 'z'].indexOf(n)];
      this.label(
        String(+e.toFixed(2)),
        q.map((v, i) =>
          i === 2 && n !== 'z' ? v - (d - c) * 0.06 : i === 0 && n === 'z' ? v + (b - a) * 0.06 : v,
        ),
        this.c.soft,
        0.6,
      );
    }
    const g = [];
    for (let i = 0; i <= 6; i++) {
      const t = a + ((b - a) * i) / 6;
      g.push([t, a, c, t, b, c], [a, t, c, b, t, c]);
    }
    this.lines(g, this.c.soft, 0.22);
  }
  line(pts, color, opacity = 1) {
    const g = new THREE.BufferGeometry().setFromPoints(pts.map(p => this.p(...p)));
    return this.add(
      new THREE.Line(g, new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity })),
    );
  }
  lines(segs, color, opacity = 1) {
    const g = new THREE.BufferGeometry().setFromPoints(
      segs.flatMap(s => [this.p(s[0], s[1], s[2]), this.p(s[3], s[4], s[5])]),
    );
    return this.add(
      new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color, transparent: opacity < 1, opacity })),
    );
  }
  tube(pts, color, r = 0.013) {
    const v = pts.filter(p => p.every(Number.isFinite)).map(p => this.p(...p));
    if (v.length < 2) return;
    return this.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v), Math.min(600, v.length * 2), r, 8),
        this.mat(color),
      ),
    );
  }
  dot(p, color, r = 0.035) {
    if (!p.every(Number.isFinite)) return;
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 20, 14), this.mat(color));
    m.position.copy(this.p(...p));
    return this.add(m);
  }
  arrow(p, v, color, r = 0.012) {
    const a = this.p(...p),
      b = this.p(p[0] + v[0], p[1] + v[1], p[2] + v[2]),
      d = b.clone().sub(a),
      L = d.length();
    if (!(L > 1e-4)) return;
    const hd = Math.min(0.11, L * 0.4),
      q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.clone().normalize()),
      g = new THREE.Group(),
      s = new THREE.Mesh(new THREE.CylinderGeometry(r, r, L - hd, 8), this.mat(color)),
      c = new THREE.Mesh(new THREE.ConeGeometry(r * 3, hd, 12), this.mat(color));
    s.position.y = (L - hd) / 2;
    c.position.y = L - hd / 2;
    g.add(s, c);
    g.quaternion.copy(q);
    g.position.copy(a);
    return this.add(g);
  }
  label(t, p, color, size = 1) {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 80;
    const g = c.getContext('2d');
    g.font = '700 56px "Atkinson Hyperlegible",sans-serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.lineWidth = 10;
    g.strokeStyle = this.c.sheet;
    g.lineJoin = 'round';
    g.strokeText(t, 128, 42);
    g.fillStyle = color;
    g.fillText(t, 128, 42);
    const tx = new THREE.CanvasTexture(c);
    tx.colorSpace = THREE.SRGBColorSpace;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, transparent: true }));
    s.scale.set(0.44 * size, 0.1375 * size, 1);
    s.position.copy(this.p(...p));
    return this.add(s);
  }
  /** Parametric surface (u,v)->[x,y,z]. Colours by height when `shade` is set. */
  param(
    f,
    [u0, u1],
    [v0, v1],
    { n = 48, m = n, color = this.c.c1, opacity = 1, shade = false, wire = false, clip = true } = {},
  ) {
    const pos = [],
      col = [],
      idx = [],
      ok = [],
      fin = [],
      A = new THREE.Color(color),
      B = new THREE.Color(this.c.sun),
      C = new THREE.Color(),
      [z0, z1] = this.zr,
      span = z1 - z0,
      // Heights outside the box are cut off by two planes, so the edge of the surface is a clean curve.
      planes = clip
        ? [
            new THREE.Plane(V(0, 0, 1), -this.p(0, 0, z0).z + 1e-4),
            new THREE.Plane(V(0, 0, -1), this.p(0, 0, z1).z + 1e-4),
          ]
        : null;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= m; j++) {
        const q = f(u0 + ((u1 - u0) * i) / n, v0 + ((v1 - v0) * j) / m),
          good = q.every(Number.isFinite) && (!clip || (q[2] >= z0 && q[2] <= z1));
        ok.push(good);
        fin.push(q.every(Number.isFinite));
        const p = this.p(
          ...(q.every(Number.isFinite)
            ? [q[0], q[1], clip ? Math.max(z0 - span, Math.min(z1 + span, q[2])) : q[2]]
            : [0, 0, 0]),
        );
        pos.push(p.x, p.y, p.z);
        C.copy(A).lerp(B, shade ? Math.max(0, Math.min(1, (q[2] - z0) / (z1 - z0))) * 0.85 : 0);
        col.push(C.r, C.g, C.b);
      }
    for (let i = 0; i < n; i++)
      for (let j = 0; j < m; j++) {
        const a = i * (m + 1) + j,
          b = a + m + 1,
          c = b + 1,
          d = a + 1;
        if ([a, b, c, d].some(k => ok[k]) && [a, b, c, d].every(k => fin[k])) idx.push(a, b, d, b, c, d);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    this.add(new THREE.Mesh(g, this.mat('#ffffff', opacity, { vertexColors: true, clippingPlanes: planes })));
    if (wire) {
      const s = [],
        st = Math.max(1, Math.round(n / 12));
      for (let i = 0; i <= n; i += st)
        for (let j = 0; j < m; j++) {
          const a = i * (m + 1) + j;
          if ((ok[a] || ok[a + 1]) && fin[a] && fin[a + 1]) s.push(a, a + 1);
        }
      for (let j = 0; j <= m; j += st)
        for (let i = 0; i < n; i++) {
          const a = i * (m + 1) + j;
          if ((ok[a] || ok[a + m + 1]) && fin[a] && fin[a + m + 1]) s.push(a, a + m + 1);
        }
      const w = new THREE.BufferGeometry();
      w.setAttribute('position', g.getAttribute('position').clone());
      w.setIndex(s);
      this.add(
        new THREE.LineSegments(
          w,
          new THREE.LineBasicMaterial({
            color: this.c.ink,
            transparent: true,
            opacity: 0.3,
            clippingPlanes: planes,
          }),
        ),
      );
    }
  }
  graph(f, o = {}) {
    const [a, b] = this.range;
    this.param((x, y) => [x, y, f(x, y)], [a, b], [a, b], { n: 64, shade: true, wire: true, ...o });
  }
  /** Any surface F(x,y,z)=0 by marching tetrahedra. */
  implicit(F, { n = 38, color = this.c.c1, opacity = 1 } = {}) {
    const [a, b] = this.range,
      [c, d] = this.zr,
      s = (b - a) / n,
      t = (d - c) / n,
      val = new Float64Array((n + 1) ** 3),
      id = (i, j, k) => (i * (n + 1) + j) * (n + 1) + k;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= n; j++)
        for (let k = 0; k <= n; k++) val[id(i, j, k)] = F(a + i * s, a + j * s, c + k * t) || 1e-12;
    const pos = [],
      nor = [],
      T = [
        [0, 5, 1, 6],
        [0, 1, 2, 6],
        [0, 2, 3, 6],
        [0, 3, 7, 6],
        [0, 7, 4, 6],
        [0, 4, 5, 6],
      ],
      O = [
        [0, 0, 0],
        [1, 0, 0],
        [1, 1, 0],
        [0, 1, 0],
        [0, 0, 1],
        [1, 0, 1],
        [1, 1, 1],
        [0, 1, 1],
      ],
      e = s * 0.05,
      K = 2 / (d - c) / this.k;
    const put = (P, Q, u, v) => {
      const r = u / (u - v),
        q = P.map((x, i) => x + (Q[i] - x) * r),
        w = this.p(...q);
      pos.push(w.x, w.y, w.z);
      const g = V(
        F(q[0] + e, q[1], q[2]) - F(q[0] - e, q[1], q[2]),
        F(q[0], q[1] + e, q[2]) - F(q[0], q[1] - e, q[2]),
        (F(q[0], q[1], q[2] + e) - F(q[0], q[1], q[2] - e)) / (this.zk ? 1 : K),
      ).normalize();
      nor.push(g.x || 0, g.y || 0, g.z || 0);
    };
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++)
        for (let k = 0; k < n; k++) {
          const v = O.map(o => val[id(i + o[0], j + o[1], k + o[2])]);
          if (v.every(x => x > 0) || v.every(x => x < 0) || !v.every(Number.isFinite)) continue;
          const P = O.map(o => [a + (i + o[0]) * s, a + (j + o[1]) * s, c + (k + o[2]) * t]);
          for (const q of T) {
            const inn = q.filter(m => v[m] < 0),
              out = q.filter(m => v[m] >= 0),
              E = (x, y) => put(P[x], P[y], v[x], v[y]);
            if (inn.length === 1) out.forEach(o => E(inn[0], o));
            else if (inn.length === 3) inn.forEach(o => E(out[0], o));
            else if (inn.length === 2) {
              E(inn[0], out[0]);
              E(inn[0], out[1]);
              E(inn[1], out[0]);
              E(inn[1], out[0]);
              E(inn[0], out[1]);
              E(inn[1], out[1]);
            }
          }
        }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    this.add(new THREE.Mesh(g, this.mat(color, opacity)));
  }
  box3(x0, x1, y0, y1, z0, z1, color, opacity = 0.8) {
    const a = this.p(x0, y0, z0),
      b = this.p(x1, y1, z1),
      m = new THREE.Mesh(
        new THREE.BoxGeometry(Math.abs(b.x - a.x), Math.abs(b.y - a.y), Math.abs(b.z - a.z)),
        this.mat(color, opacity),
      );
    m.position.copy(a.add(b).multiplyScalar(0.5));
    return this.add(m);
  }
}
export const equal = s => {
  s.zk = s.k;
  return s;
};
export const span = (P, d = 3) => [num(P.lo, -num(P.size, d)), num(P.hi, num(P.size, d))];
export const zspan = (P, r) => [num(P.zmin, r[0]), num(P.zmax, r[1])];
