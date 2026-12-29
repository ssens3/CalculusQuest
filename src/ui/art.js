/** Cut-paper artwork, generated as SVG. Hills, waves and roads are real function graphs. */
const W = 1200,
  H = 720;
const poly = (f, h = H, n = 80) => {
  let d = `M0 ${h}`;
  for (let i = 0; i <= n; i++) {
    const x = (W * i) / n;
    d += `L${x.toFixed(0)} ${f(x).toFixed(1)}`;
  }
  return d + `L${W} ${h}Z`;
};
const line = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
/** One sheet of paper: a soft shadow just above its edge, then the sheet. */
const sheet = (d, fill, s = 0.16) =>
  `<path d="${d}" fill="#000" opacity="${s}" transform="translate(0 -6)"/><path d="${d}" fill="${fill}"/>`;
const smooth = pts => {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i],
      p1 = pts[i],
      p2 = pts[i + 1],
      p3 = pts[i + 2] ?? p2;
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
};
const tree = (x, y, s, a, b) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-4" y="-14" width="8" height="18" fill="#6b4a2f"/><path d="M0-78L26-34H-26Z" fill="${a}"/><path d="M0-58L32-10H-32Z" fill="${b}"/></g>`;
const cloud = (x, y, s, c) =>
  `<g class="cloud${x < 600 ? ' west' : ''}" transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="M-70 20a26 26 0 0 1 10-50 40 40 0 0 1 74-10 32 32 0 0 1 50 36 22 22 0 0 1 4 24z"/></g>`;
const D = {
  // day and night colours for each region
  0: {
    sky: ['#bfe6ef', '#12312f'],
    a: ['#a8d8b9', '#1b4a3a'],
    b: ['#7cc08f', '#235c45'],
    c: ['#4f9f6c', '#2c7051'],
    d: ['#2f7d57', '#1f5a40'],
    e: ['#1d5a3d', '#143f2d'],
    sun: ['#ffd65c', '#f5edc8'],
    path: ['#fff1c9', '#c9b98a'],
    x: ['#fffaf0', '#d8e6dc'],
    y: ['#cf4420', '#ff9670'],
  },
  1: {
    sky: ['#ffc08c', '#2a1022'],
    a: ['#f79a6b', '#5a2430'],
    b: ['#e8704b', '#7c2f33'],
    c: ['#cb4a35', '#96382f'],
    d: ['#9c3127', '#6d251f'],
    e: ['#6d1f1c', '#451512'],
    sun: ['#fff0b8', '#ffd9a0'],
    path: ['#ffe7b8', '#d9a77a'],
    x: ['#fff4e6', '#f0cdb6'],
    y: ['#136e75', '#5cc7c9'],
  },
  2: {
    sky: ['#8fd0dc', '#071b2b'],
    a: ['#62b3c4', '#0f3a52'],
    b: ['#3b93a8', '#135069'],
    c: ['#1e7389', '#1a6680'],
    d: ['#0f566a', '#10495c'],
    e: ['#0a3d4d', '#0a3142'],
    sun: ['#fff4cf', '#fff0c0'],
    path: ['#ffe39a', '#f5bd4f'],
    x: ['#e9fafa', '#bfe4e8'],
    y: ['#e0902a', '#f5bd4f'],
  },
  3: {
    sky: ['#6f62c4', '#100a28'],
    a: ['#5a4db0', '#2a1f5e'],
    b: ['#4a3d98', '#352877'],
    c: ['#3a2e80', '#443490'],
    d: ['#2b2166', '#2a1f5e'],
    e: ['#1e164c', '#1a1240'],
    sun: ['#ffd35c', '#ffd35c'],
    path: ['#ffd9ec', '#ff94c4'],
    x: ['#f6f0ff', '#d9ccff'],
    y: ['#ff7fb8', '#ff94c4'],
  },
};
const dark = () => document.documentElement.dataset.theme === 'dark';
/** Where each chapter stands on its region map (viewBox 1200 x 720). */
export const SPOTS = {
  0: [
    [150, 560],
    [385, 470],
    [615, 545],
    [835, 430],
    [1040, 320],
  ],
  1: [
    [110, 560],
    [265, 430],
    [430, 330],
    [600, 395],
    [735, 520],
    [890, 590],
    [1010, 430],
    [1085, 250],
  ],
  2: [...Array(7)].map((_, i) => {
    const t = 2.75 + i * 0.98,
      r = 1 - i * 0.115;
    return [Math.round(600 + 480 * r * Math.cos(t)), Math.round(375 + 265 * r * Math.sin(t))];
  }),
  3: [
    [165, 600],
    [440, 625],
    [730, 600],
    [1010, 620],
    [1060, 455],
    [800, 440],
    [540, 460],
    [280, 435],
    [330, 280],
    [545, 250],
    [760, 275],
    [960, 215],
  ],
};
export const HIDDEN = {
  0: [
    [260, 350],
    [520, 330],
    [735, 640],
    [960, 560],
    [1130, 180],
  ],
  1: [
    [60, 380],
    [330, 590],
    [540, 200],
    [690, 260],
    [830, 410],
    [1100, 640],
    [900, 300],
    [960, 140],
  ],
  2: [
    [70, 180],
    [330, 60],
    [660, 60],
    [1130, 240],
    [1130, 590],
    [520, 660],
    [640, 250],
  ],
  3: [
    [60, 470],
    [310, 530],
    [590, 530],
    [880, 520],
    [1150, 330],
    [930, 345],
    [670, 365],
    [130, 360],
    [180, 180],
    [430, 140],
    [650, 130],
    [1100, 110],
  ],
};
export function scene(region, { road = true, w = '100%', cls = 'scene', slice = false } = {}) {
  const k = dark() ? 1 : 0,
    c = Object.fromEntries(Object.entries(D[region]).map(([n, v]) => [n, v[k]])),
    s = [];
  s.push(`<rect width="${W}" height="${H}" fill="${c.sky}"/>`);
  if (region === 0) {
    s.push(
      `<circle cx="960" cy="130" r="74" fill="${c.sun}" opacity=".35"/><circle cx="960" cy="130" r="56" fill="${c.sun}"/>`,
      cloud(250, 130, 1.1, c.x),
      cloud(620, 90, 0.8, c.x),
      cloud(1120, 210, 0.7, c.x),
    );
    s.push(
      sheet(
        poly(x => 330 - 60 * Math.sin(x / 190) - 26 * Math.sin(x / 71)),
        c.a,
      ),
      sheet(
        poly(x => 410 - 55 * Math.sin(x / 230 + 2) - 18 * Math.cos(x / 90)),
        c.b,
      ),
    );
    s.push(
      `<g transform="translate(1040 232)"><path d="M-88 0H88V-14H-88Z" fill="${c.x}"/><path d="M-100-86L0-138L100-86Z" fill="${c.y}"/><rect x="-86" y="-86" width="172" height="12" fill="${c.x}"/>${[-70, -35, 0, 35, 70].map(x => `<rect x="${x - 7}" y="-74" width="14" height="62" fill="${c.x}"/>`).join('')}<rect x="-14" y="-60" width="28" height="46" fill="${c.d}"/></g>`,
    );
    s.push(
      sheet(
        poly(x => 500 - 48 * Math.sin(x / 210 + 4.2) - 14 * Math.sin(x / 60)),
        c.c,
      ),
    );
    for (const [x, y, z] of [
      [60, 470, 0.9],
      [215, 490, 1.2],
      [300, 520, 0.8],
      [505, 505, 1],
      [560, 492, 0.7],
      [720, 480, 1.1],
      [905, 520, 0.9],
      [1140, 505, 1.2],
    ])
      s.push(tree(x, y, z, c.d, c.e));
    s.push(
      sheet(
        poly(x => 625 - 34 * Math.sin(x / 260 + 1)),
        c.d,
      ),
      sheet(
        poly(x => 690 - 16 * Math.sin(x / 120)),
        c.e,
      ),
    );
  } else if (region === 1) {
    s.push(
      `<circle cx="330" cy="190" r="118" fill="${c.sun}" opacity=".3"/><circle cx="330" cy="190" r="88" fill="${c.sun}"/>`,
      cloud(760, 110, 1, c.a),
      cloud(120, 90, 0.7, c.a),
    );
    s.push(
      sheet(
        poly(x => 470 - 250 * Math.exp(-(((x - 930) / 210) ** 2)) - 90 * Math.exp(-(((x - 240) / 200) ** 2))),
        c.a,
      ),
    );
    s.push(
      `<g transform="translate(948 232)" fill="${c.e}"><path d="M-66 10V-70h14v12h14v-12h14v12h12v-12h14v12h12v-12h14v12h14v-12h14V10z"/><path d="M-20-58v-70h40v70z"/><path d="M-30-126L0-176L30-126z" fill="${c.y}"/><path d="M-78-66l19-36 19 36zM42-66l19-36 19 36z" fill="${c.y}"/><rect x="-9" y="-26" width="18" height="36" rx="9" fill="${c.sun}"/><path d="M0-176v-30l26 9-26 9" fill="${c.sun}"/></g>`,
    );
    const f = x => 520 - 150 * Math.sin((x - 60) / 190) * Math.exp(-x / 1900),
      m = (f(521) - f(519)) / 2;
    s.push(
      sheet(
        poly(x => 450 - 70 * Math.sin(x / 170 + 0.6)),
        c.b,
      ),
      sheet(poly(f), c.c),
    );
    s.push(
      `<path d="${line([
        [520 - 330, f(520) - 330 * m],
        [520 + 330, f(520) + 330 * m],
      ])}" stroke="${c.sun}" stroke-width="6" stroke-linecap="round"/><circle cx="520" cy="${f(520)}" r="13" fill="${c.y}" stroke="${c.sun}" stroke-width="5"/>`,
    );
    s.push(
      sheet(
        poly(x => 640 - 60 * Math.cos(x / 240)),
        c.d,
      ),
      sheet(
        poly(x => 700 - 20 * Math.sin(x / 100)),
        c.e,
      ),
    );
  } else if (region === 2) {
    s.push(
      `<circle cx="600" cy="130" r="150" fill="${c.sun}" opacity=".13"/><circle cx="600" cy="130" r="104" fill="${c.sun}" opacity=".22"/><circle cx="600" cy="130" r="66" fill="${c.sun}"/>`,
    );
    for (let i = 0; i < 9; i++) {
      const h = 250 * 0.74 ** i,
        w = 74 * 0.74 ** i,
        off = 300 * (1 - 0.74 ** i) * 1.42;
      for (const g of [1, -1])
        s.push(
          `<g transform="translate(${600 + g * (560 - off)} ${340 + 20 * 0.8 ** i})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" fill="${i % 2 ? c.a : c.b}"/><path d="M${-w * 0.62} ${-h}L0 ${-h - w * 0.7}L${w * 0.62} ${-h}Z" fill="${i % 2 ? c.y : c.d}"/><rect x="${-w * 0.1}" y="${-h * 0.72}" width="${w * 0.2}" height="${h * 0.16}" fill="${c.sun}"/></g>`,
        );
    }
    const sq = (x, n, p) => {
      let v = 0;
      for (let j = 1; j <= n; j += 2) v += Math.sin((j * x) / p) / j;
      return v;
    };
    [
      ['a', 330, 1, 14, 120],
      ['b', 392, 3, 18, 150],
      ['c', 460, 5, 20, 180],
      ['d', 545, 9, 22, 215],
      ['e', 640, 19, 24, 250],
    ].forEach(([n, y, t, a, p], i) =>
      s.push(
        sheet(
          poly(x => y - a * sq(x + i * 90, t, p), H, 240),
          c[n],
          0.12,
        ),
      ),
    );
  } else {
    let r = 7;
    const rnd = () => (r = (r * 73 + 41) % 997) / 997;
    for (let i = 0; i < 110; i++)
      s.push(
        `<circle cx="${(rnd() * W).toFixed(0)}" cy="${(rnd() * 420).toFixed(0)}" r="${(1 + rnd() * 2.2).toFixed(1)}" fill="${c.x}" opacity="${(0.35 + rnd() * 0.6).toFixed(2)}"/>`,
      );
    s.push(
      `<circle cx="190" cy="120" r="62" fill="${c.y}"/><ellipse cx="190" cy="120" rx="112" ry="20" fill="none" stroke="${c.sun}" stroke-width="7" transform="rotate(-18 190 120)"/><path d="M130 105a62 62 0 0 1 120 0z" fill="${c.y}"/><circle cx="1090" cy="80" r="34" fill="${c.sun}"/><circle cx="1104" cy="72" r="30" fill="${c.sky}" opacity=".35"/>`,
    );
    const P = (u, v) => {
        const z = (u * u - v * v) * 95,
          X = (u - v) * 340,
          Y = (u + v) * 125;
        return [600 + X, 330 + Y - z];
      },
      n = 11;
    const cells = [];
    for (let i = 0; i < n; i++)
      for (let j = 0; j < n; j++) {
        const u = -1 + (2 * i) / n,
          v = -1 + (2 * j) / n,
          d = 2 / n;
        cells.push([
          u + v,
          line([P(u, v), P(u + d, v), P(u + d, v + d), P(u, v + d)]) + 'Z',
          (u * u - v * v + 1) / 2,
        ]);
      }
    cells.sort((a, b) => a[0] - b[0]);
    for (const [, d, t] of cells)
      s.push(
        `<path d="${d}" fill="${t > 0.66 ? c.a : t > 0.33 ? c.b : c.c}" stroke="${c.x}" stroke-width="1.4" stroke-opacity=".5"/>`,
      );
    for (let i = 0; i < 26; i++) {
      const x = 40 + (i % 13) * 92,
        y = 620 + Math.floor(i / 13) * 62,
        a = Math.atan2(y - 420, x - 600) + 1.57;
      s.push(
        `<g transform="translate(${x} ${y}) rotate(${((a * 180) / Math.PI).toFixed(0)})" fill="${c.y}" opacity=".5"><path d="M-22-3H8V-10L24 0L8 10V3H-22Z"/></g>`,
      );
    }
  }
  if (road) {
    const d = smooth(SPOTS[region]);
    s.push(
      `<path d="${d}" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="24" stroke-linecap="round" transform="translate(0 5)"/><path d="${d}" fill="none" stroke="${c.path}" stroke-width="18" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c.e}" stroke-opacity=".45" stroke-width="3" stroke-dasharray="4 14" stroke-linecap="round"/>`,
    );
  }
  return `<svg class="${cls}" viewBox="0 0 ${W} ${H}" width="${w}" preserveAspectRatio="${slice ? 'xMidYMid slice' : 'none'}" aria-hidden="true">${s.join('')}</svg>`;
}

/* ---------- People ---------- */
export const ROBES = ['#cf4420', '#2563b8', '#2b7a54', '#8b2f86', '#e0a11b', '#0f6276', '#3a3f55', '#c4307a'],
  SKINS = ['#f6d3b3', '#e3ac82', '#c68a5c', '#9a6440', '#6d432a', '#a9d6c9'],
  HATS = ['No hat', 'Pointed hat', 'Mortarboard', 'Beret', 'Hood', 'Crown', 'Explorer hat'];
const hat = (i, c) =>
  [
    '',
    `<path d="M-30-66L4-124L30-66Z" fill="${c}"/><path d="M-42-62Q0-78 42-62L38-54Q0-68-38-54Z" fill="${c}"/><circle cx="4" cy="-122" r="6" fill="#ffd65c"/>`,
    `<path d="M0-104L46-86L0-68L-46-86Z" fill="#2a2f45"/><path d="M-22-80V-64Q0-54 22-64V-80" fill="#2a2f45"/><path d="M40-86V-58" stroke="#ffd65c" stroke-width="4"/>`,
    `<path d="M-34-68Q-30-100 8-98Q42-94 34-68Z" fill="${c}"/><circle cx="4" cy="-99" r="5" fill="${c}"/>`,
    `<path d="M-34-30Q-44-94 0-98Q44-94 34-30L24-34Q30-76 0-78Q-30-76-24-34Z" fill="${c}"/>`,
    `<path d="M-26-64V-94L-13-80L0-100L13-80L26-94V-64Z" fill="#ffd65c"/>`,
    `<path d="M-24-68Q-22-98 0-96Q22-98 24-68Z" fill="#a9743f"/><path d="M-46-66Q0-82 46-66L40-60Q0-72-40-60Z" fill="#8a5a2c"/>`,
  ][i] ?? '';
const shade = (hex, k) =>
  '#' +
  [1, 3, 5]
    .map(i =>
      Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
export function person({ robe = 0, skin = 0, hat: h = 0, prop = 0 } = {}, size = 72) {
  const c = ROBES[robe % ROBES.length],
    k = SKINS[skin % SKINS.length],
    d = shade(c, 0.75),
    P = [
      '',
      `<path d="M44 44V-50" stroke="#7a5230" stroke-width="7" stroke-linecap="round"/><circle cx="44" cy="-56" r="10" fill="#ffd65c"/>`,
      `<rect x="24" y="0" width="30" height="22" rx="3" fill="#fff6dc" transform="rotate(-8 39 11)"/><path d="M30 8h18M30 14h14" stroke="#8a6d3b" stroke-width="2.500"/>`,
      `<path d="M40 30L30-16M40 30L50-16" stroke="#444b63" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="-20" r="6" fill="#ffd65c"/>`,
    ][prop % 4];
  return `<svg class="person" viewBox="-62 -132 124 190" width="${size * 0.65}" height="${size}" aria-hidden="true"><ellipse cx="0" cy="50" rx="42" ry="7" opacity=".18"/><path d="M-20-22Q0-34 20-22L40 48H-40Z" fill="${c}"/><path d="M0-28L12 48H-12Z" fill="${d}"/><path d="M-20-16Q-44 4-38 26L-26 24Q-26 8-14-4Z" fill="${d}"/><path d="M20-16Q44 4 38 26L26 24Q26 8 14-4Z" fill="${d}"/><circle cx="0" cy="-50" r="27" fill="${k}"/><path d="M-27-54Q-24-80 0-78Q24-80 27-54Q12-66 0-64Q-12-66-27-54Z" fill="#3b2a22"/><circle cx="-9" cy="-48" r="3.500" fill="#22202a"/><circle cx="9" cy="-48" r="3.500" fill="#22202a"/><path d="M-7-37Q0-31 7-37" fill="none" stroke="#22202a" stroke-width="2.500" stroke-linecap="round"/>${hat(h, d)}${P}</svg>`;
}
const hash = s => {
  let x = 7;
  for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  return x;
};
export const npc = (name, size) => {
  const x = hash(name);
  return person(
    { robe: x % 8, skin: (x >>> 3) % 6, hat: 1 + ((x >>> 6) % 6), prop: 1 + ((x >>> 9) % 3) },
    size,
  );
};
/** Bosses grow from the superformula, so every chapter has its own silhouette. */
export function boss(ch, size = 240, mood = 'calm') {
  const x = hash(ch.id + ch.boss.name),
    pal = [
      ['#1f6b46', '#58b27c', '#ffe08a'],
      ['#8c2719', '#e8704b', '#ffe2a8'],
      ['#0a4656', '#38a3b8', '#ffd27a'],
      ['#4b2a8c', '#b04aa0', '#ffd35c'],
    ][ch.world],
    m = [5, 7, 3, 8, 6, 4, 9, 10, 11, 12, 13, 14][(ch.n - 1) % 12],
    n1 = 0.5 + (x % 5) * 0.28,
    n2 = 0.9 + ((x >>> 3) % 5) * 0.22;
  const sf = (R, rot, w = 0) => {
    const p = [];
    for (let i = 0; i < 180; i++) {
      const t = (i * Math.PI) / 90,
        a = (m * t) / 4,
        r =
          Math.pow(
            Math.pow(Math.abs(Math.cos(a)), n2) + Math.pow(Math.abs(Math.sin(a)), n2),
            -1 / (n1 * 4),
          ) || 1;
      p.push([Math.cos(t + rot) * r * R, Math.sin(t + rot) * r * R + w]);
    }
    return line(p) + 'Z';
  };
  const eyes = 1 + ((x >>> 5) % 3),
    ex = eyes === 1 ? [0] : eyes === 2 ? [-24, 24] : [-34, 0, 34],
    angry = mood === 'hurt' ? 4 : 9;
  return `<svg class="boss ${mood}" viewBox="-130 -130 260 260" width="${size}" height="${size}" role="img" aria-label="${ch.boss.name}"><ellipse cx="0" cy="116" rx="82" ry="10" opacity=".2"/><g class="boss-body"><path class="spin" d="${sf(84, 0.2)}" fill="${pal[0]}"/><path d="${sf(66, 0.55)}" fill="${pal[1]}"/><path d="${sf(47, 0.1)}" fill="${pal[0]}"/>${ex.map(e => `<circle cx="${e}" cy="-8" r="${eyes === 1 ? 24 : 16}" fill="#fffdf2"/><circle cx="${e}" cy="-5" r="${eyes === 1 ? 11 : 7}" fill="#1c1723"/><path d="M${e - 20} ${-30 + (e < 0 ? 0 : e > 0 ? angry : 4)}L${e + 20} ${-30 + (e < 0 ? angry : e > 0 ? 0 : 4)}" stroke="#1c1723" stroke-width="7" stroke-linecap="round"/>`).join('')}<path d="${mood === 'hurt' ? 'M-20 36Q0 22 20 36' : 'M-24 26Q0 46 24 26L16 38L8 32L0 42L-8 32L-16 38Z'}" fill="${mood === 'hurt' ? 'none' : pal[2]}" stroke="${mood === 'hurt' ? '#1c1723' : 'none'}" stroke-width="6" stroke-linecap="round"/></g></svg>`;
}
export const relic = (ch, got, size = 64) => {
  const x = hash(ch.id),
    p = 3 + (x % 6),
    pts = [...Array(p * 2)]
      .map((_, i) => {
        const r = i % 2 ? 13 + (x % 7) : 27,
          a = (i * Math.PI) / p - Math.PI / 2;
        return `${(32 + r * Math.cos(a)).toFixed(1)},${(32 + r * Math.sin(a)).toFixed(1)}`;
      })
      .join(' ');
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" aria-hidden="true" class="${got ? 'got' : 'not'}"><polygon points="${pts}" fill="${got ? ['#58b27c', '#e8704b', '#38a3b8', '#b04aa0'][ch.world] : 'currentColor'}"/><circle cx="32" cy="32" r="9" fill="${got ? '#ffe08a' : 'none'}"/></svg>`;
};
