/** Small DOM toolkit: element builder, icons, dialog and toasts. */
export function h(sel, props, ...kids) {
  if (props instanceof Node || typeof props !== 'object' || Array.isArray(props) || props === null) {
    kids.unshift(props);
    props = {};
  }
  const [, tag, rest] = /^([\w-]*)(.*)$/.exec(sel),
    el = document.createElement(tag || 'div');
  for (const m of rest.matchAll(/([.#])([\w-]+)/g)) m[1] === '.' ? el.classList.add(m[2]) : (el.id = m[2]);
  for (const [k, v] of Object.entries(props)) {
    if (v === null || v === undefined || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'html') el.innerHTML = v;
    else if (k === 'class') el.className += ' ' + v;
    else if (k === 'style' && typeof v === 'object')
      for (const s in v) s.startsWith('--') ? el.style.setProperty(s, v[s]) : (el.style[s] = v[s]);
    else if (
      k in el &&
      !['list', 'form', 'width', 'height', 'type', 'role'].includes(k) &&
      typeof v !== 'string'
    )
      el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  add(el, kids);
  return el;
}
export function add(el, kids) {
  for (const k of kids.flat(Infinity))
    if (k !== null && k !== undefined && k !== false) el.append(k instanceof Node ? k : String(k));
  return el;
}
/** Like append and replaceChildren, but arrays are flattened and null, undefined and false are skipped. */
export const put = (el, ...kids) => add(el, kids);
export const fill = (el, ...kids) => {
  el.replaceChildren();
  return add(el, kids);
};
export const esc = s =>
  String(s).replace(
    /[&<>"']/g,
    c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const I = {
  map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 5v12l6 2V7z',
  book: 'M4 3h7a2 2 0 012 2v16a2 2 0 00-2-2H4zm9 2a2 2 0 012-2h5v16h-5a2 2 0 00-2 2z',
  scroll: 'M6 3h11a3 3 0 013 3v2h-4v10a3 3 0 01-3 3H5a3 3 0 01-3-3v-1h11v2h1V6a1 1 0 00-1-1H8v9H6z',
  sword: 'M20 3l1 1-1 5-8.5 8.5 2 2-1.500 1.500-3-3L5 22l-3-3 4-4-3-3 1.500-1.500 2 2L15 4z',
  graph: 'M3 3h2v14.500l5-7 4 4 5.500-9.500 1.800 1L14.500 18l-4.200-4.200L6.500 19H21v2H3z',
  sigma: 'M5 3h14v4h-2.500V5.500H9.800l5 6.500-5 6.500h6.700V17H19v4H5v-2l5.500-7L5 5z',
  web: 'M12 2a3 3 0 011 5.800V10l3.500 2A3 3 0 1115 14.800L12 13l-3 1.800A3 3 0 117.500 12L11 10V7.800A3 3 0 0112 2z',
  pen: 'M16 2l6 6L9 21H3v-6zM5 16v3h3L17 10l-3-3z',
  calc: 'M5 2h14v20H5zm2 2v4h10V4zm0 6v2h2v-2zm4 0v2h2v-2zm4 0v2h2v-2zm-8 4v2h2v-2zm4 0v2h2v-2zm4 0v6h2v-6zm-8 4v2h2v-2zm4 0v2h2v-2z',
  star: 'M12 2l3 6.600 7 .8-5.200 4.800L18.200 21 12 17.500 5.800 21l1.400-6.800L2 9.400l7-.8z',
  bag: 'M8 6V5a4 4 0 018 0v1h4l1 15H3L4 6zm2 0h4V5a2 2 0 00-4 0z',
  bars: 'M3 13h4v8H3zM10 3h4v18h-4zM17 8h4v13h-4z',
  cross: 'M5 3l7 7 7-7 2 2-7 7 7 7-2 2-7-7-7 7-2-2 7-7-7-7z',
  gear: 'M10 2h4l.6 3 2 1.100 2.900-1 2 3.400-2.300 2v2.200l2.300 2-2 3.400-2.900-1-2 1.100L14 22h-4l-.6-2.800-2-1.100-2.900 1-2-3.400 2.300-2v-2.200l-2.300-2 2-3.400 2.900 1 2-1.100zM12 9a3 3 0 100 6 3 3 0 000-6z',
  chat: 'M3 3h18v13H10l-6 5v-5H3zm4 4v2h10V7zm0 4v2h7v-2z',
  flame: 'M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2.500-7 1.500 1 2 2 2 3.500C12 8 12.500 5 12 2z',
  heart: 'M12 21C5 15 2 12 2 8a5 5 0 0110-1.500A5 5 0 0122 8c0 4-3 7-10 13z',
  menu: 'M3 5h18v3H3zm0 6h18v3H3zm0 6h18v3H3z',
  lock: 'M7 10V7a5 5 0 0110 0v3h2v11H5V10zm3 0h4V7a2 2 0 00-4 0z',
  check: 'M4 12l3-3 4 4 7-8 3 3-10 11z',
  mark: 'M6 2h12v20l-6-5-6 5z',
  eye: 'M12 5c6 0 10 7 10 7s-4 7-10 7S2 12 2 12s4-7 10-7zm0 3a4 4 0 100 8 4 4 0 000-8z',
  hint: 'M12 2a7 7 0 014 12.700V17H8v-2.300A7 7 0 0112 2zM8.500 18.500h7V21h-7z',
  target:
    'M12 2a10 10 0 100 20 10 10 0 000-20zm0 3a7 7 0 110 14 7 7 0 010-14zm0 3.500a3.500 3.500 0 100 7 3.500 3.500 0 000-7z',
  flag: 'M5 2h2v1h13l-3 5 3 5H7v9H5z',
  sun: 'M12 7a5 5 0 100 10 5 5 0 000-10zM11 1h2v4h-2zm0 18h2v4h-2zM1 11h4v2H1zm18 0h4v2h-4zM4 5.500L5.500 4l2.800 2.800-1.500 1.500zm11.700 11.700l1.500-1.500L20 18.500 18.500 20zM4 18.500l2.800-2.800 1.500 1.500L5.500 20zM15.700 6.800L18.500 4 20 5.500l-2.800 2.800z',
  moon: 'M14 2a10 10 0 108 13A8.500 8.500 0 0114 2z',
  left: 'M15 3l3 3-6 6 6 6-3 3-9-9z',
  right: 'M9 3l-3 3 6 6-6 6 3 3 9-9z',
  flask: 'M9 2h6v2h-1v5l6 11a1 1 0 01-1 2H5a1 1 0 01-1-2l6-11V4H9z',
  play: 'M6 3l15 9-15 9z',
  pause: 'M5 3h5v18H5zm9 0h5v18h-5z',
  home: 'M12 3l10 9h-3v9h-5v-6h-4v6H5v-9H2z',
  plus: 'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z',
  trash: 'M9 2h6v2h5v3H4V4h5zM5 8h14l-1 14H6z',
  search:
    'M10 2a8 8 0 016.300 12.900L22 20.500 20.500 22l-5.600-5.700A8 8 0 1110 2zm0 3a5 5 0 100 10 5 5 0 000-10z',
};
export const icon = n => {
  const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  s.setAttribute('viewBox', '0 0 24 24');
  s.setAttribute('class', 'icon');
  s.setAttribute('aria-hidden', 'true');
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', I[n] ?? I.star);
  p.setAttribute('fill-rule', 'evenodd');
  s.append(p);
  return s;
};
export const btn = (label, onclick, cls = '', extra = {}) =>
  h('button.btn', { type: 'button', onclick, class: cls, ...extra }, label);
export const link = (label, href, cls = '') => h('a.btn', { href, class: cls }, label);
export const meter = (frac, label) =>
  h(
    '.meter',
    {
      'role': 'progressbar',
      'aria-valuenow': Math.round(frac * 100),
      'aria-valuemin': 0,
      'aria-valuemax': 100,
      'aria-label': label,
    },
    h('i', { style: { width: `${Math.round(frac * 100)}%` } }),
  );

export function dialog(title, body, actions = []) {
  const d = h(
    'dialog.dialog',
    { 'aria-label': title },
    h(
      '.row.between.dialog-head',
      h('h2', title),
      h(
        'button.icon-btn',
        { 'type': 'button', 'aria-label': 'Close', 'onclick': () => d.close() },
        icon('cross'),
      ),
    ),
    h('.dialog-body', body),
    actions.length
      ? h(
          '.row.end.dialog-foot',
          actions.map(([t, f, c]) =>
            btn(
              t,
              () => {
                if (f?.() !== false) d.close();
              },
              c,
            ),
          ),
        )
      : null,
  );
  d.addEventListener('click', e => {
    if (e.target === d) d.close();
  });
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return d;
}
export const ask = (title, text, yes, danger) =>
  new Promise(r => {
    let ok = false;
    const d = dialog(title, h('p', text), [
      ['Cancel', null, 'alt'],
      [
        yes,
        () => {
          ok = true;
        },
        danger ? 'hot' : '',
      ],
    ]);
    d.addEventListener('close', () => r(ok));
  });
let tray;
export function toast(title, text, ic = 'star', ms = 4200) {
  tray ??= document.body.appendChild(h('.toasts', { 'role': 'status', 'aria-live': 'polite' }));
  const t = h('.toast', icon(ic), h('div', h('strong', title), text ? h('div.soft', text) : null));
  tray.append(t);
  setTimeout(() => {
    t.classList.add('gone');
    setTimeout(() => t.remove(), 400);
  }, ms);
}
export const pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];
export function shuffle(a, r = Math.random) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
export const plural = (n, w, ws = w + 's') => `${n} ${n === 1 ? w : ws}`;
export const ago = t => {
  const d = Math.floor((Date.now() - t) / 864e5);
  return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`;
};
