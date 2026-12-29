import { Plot2D } from './plot2d.js';
import { frame, readout, slider, num, toggle, h, animator, playButton, choose } from './kit.js';
import { niceTex, fmt } from '../math/numeric.js';
export default function mount(el, P, { compact } = {}) {
  const { stage, panel, read } = frame(el, { compact });
  let a = num(P.a, Math.PI / 6),
    snap = true,
    wave = P.wave ?? 'sin';
  const tau = 2 * Math.PI,
    nice = [...Array(24)]
      .map((_, k) => (k * Math.PI) / 12)
      .concat([...Array(8)].map((_, k) => (k * Math.PI) / 4));
  const plot = new Plot2D(stage, {
      x: [-1.6, 8.2],
      y: [-1.7, 1.7],
      square: true,
      axes: false,
      label: 'Unit circle and its wave',
      draw,
    }),
    go = () => plot.redraw();
  const s = slider(panel, {
      label: 'Angle $\\theta$',
      min: 0,
      max: tau,
      step: 0.001,
      value: a,
      show: v => `${fmt(v, 3)} rad, ${fmt((v * 180) / Math.PI, 1)}°`,
      on: v => {
        a = v;
        go();
      },
    }),
    turn = v => {
      v = (v + tau) % tau;
      if (snap) {
        const c = nice.reduce((p, q) => (Math.abs(q - v) < Math.abs(p - v) ? q : p));
        if (Math.abs(c - v) < 0.035) v = c;
      }
      s.set(v);
    };
  const anim = animator(dt => {
    s.set((a + dt * 0.9) % tau);
  });
  playButton(panel, anim, 'Spin');
  choose(
    panel,
    'Unroll',
    [
      ['sin', 'Sine wave'],
      ['cos', 'Cosine wave'],
      ['tan', 'Tangent curve'],
    ],
    wave,
    v => {
      wave = v;
      go();
    },
  );
  toggle(panel, 'Snap to special angles', true, v => {
    snap = v;
  });
  plot.handle({ at: () => [Math.cos(a), Math.sin(a)], move: (x, y) => turn(Math.atan2(y, x)) });
  function draw(p) {
    const c = Math.cos(a),
      q = Math.sin(a),
      t = Math.tan(a),
      g = p.ctx;
    p.seg(-1.4, 0, 8.1, 0, p.c.axis, 1.5);
    p.seg(0, -1.5, 0, 1.5, p.c.axis, 1.5);
    p.seg(1.7, -1.5, 1.7, 1.5, p.c.axis, 1.5);
    const arc = [...Array(121)].map((_, i) => [Math.cos((i * tau) / 120), Math.sin((i * tau) / 120)]);
    p.path(arc, p.c.c1, { width: 3 });
    p.path(
      [...Array(41)].map((_, i) => [0.28 * Math.cos((a * i) / 40), 0.28 * Math.sin((a * i) / 40)]),
      p.c.c4,
      { width: 3 },
    );
    p.text('θ', 0.34 * Math.cos(a / 2), 0.34 * Math.sin(a / 2), p.c.c4, { dy: 5 });
    p.seg(0, 0, c, q, p.c.ink, 2.5);
    p.seg(0, 0, c, 0, p.c.c3, 5);
    p.seg(c, 0, c, q, p.c.c2, 5);
    p.text('cos', c / 2, 0, p.c.c3, { dy: q >= 0 ? 20 : -8, align: 'center' });
    p.text('sin', c, q / 2, p.c.c2, { dx: c >= 0 ? 8 : -34 });
    if (Math.abs(t) < 1.5 && c > 0) {
      p.seg(1, 0, 1, t, p.c.c5, 4);
      p.text('tan', 1, t, p.c.c5, { dx: 6, dy: t > 0 ? -4 : 14 });
      p.seg(c, q, 1, t, p.c.soft, 1.5, [4, 4]);
    }
    const W = { sin: Math.sin, cos: Math.cos, tan: Math.tan }[wave],
      col = { sin: p.c.c2, cos: p.c.c3, tan: p.c.c5 }[wave];
    p.fn(
      x => {
        const y = W(x - 1.7);
        return Math.abs(y) > 1.6 ? NaN : y;
      },
      col,
      { from: 1.7, to: 1.7 + tau },
    );
    for (let k = 1; k <= 4; k++) {
      p.seg(1.7 + (k * tau) / 4, -0.05, 1.7 + (k * tau) / 4, 0.05, p.c.axis, 2);
      p.text(['π/2', 'π', '3π/2', '2π'][k - 1], 1.7 + (k * tau) / 4, 0, p.c.soft, {
        dy: 20,
        align: 'center',
        size: 13,
      });
    }
    const y = W(a);
    if (Math.abs(y) < 1.6) {
      if (wave === 'sin') p.seg(c, q, 1.7 + a, y, p.c.soft, 1.5, [4, 4]);
      p.dot(1.7 + a, y, col);
    }
    const nt = v => ({ tex: niceTex(Math.abs(v) < 1e-10 ? 0 : v) });
    readout(read, [
      ['$\\theta$', nt(a)],
      ['$\\cos\\theta$, across', nt(c)],
      ['$\\sin\\theta$, up', nt(q), 'key'],
      ['$\\tan\\theta$, slope', Math.abs(c) < 1e-9 ? 'undefined' : nt(t)],
    ]);
  }
  return () => {
    anim.stop();
    plot.destroy();
  };
}
