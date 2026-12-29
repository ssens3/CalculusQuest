import { h, btn, icon, dialog, put, fill } from '../ui/dom.js';
import { md, inline, math } from '../ui/markdown.js';
import { store, S, cur } from '../app.js';
import { loadFormulas } from '../content/index.js';
const CATS = [
  'Pre-calculus',
  'Limits',
  'Derivatives',
  'Integration',
  'Applications',
  'Infinite series',
  'Parametric equations',
  'Polar coordinates',
  'Vectors',
  'Multivariable calculus',
  'Vector calculus',
];
const mark = id =>
    store.update(s => {
      s.bookmarks = s.bookmarks.includes(id) ? s.bookmarks.filter(b => b !== id) : [id, ...s.bookmarks];
    }),
  related = id => cur.all.filter(l => l.formulas.includes(id));
export async function showFormula(id) {
  const F = await loadFormulas(),
    f = F.find(x => x.id === id);
  if (!f) return;
  store.update(s => {
    s.recentFormulas = [id, ...s.recentFormulas.filter(r => r !== id)].slice(0, 12);
  });
  const fav = h('button.btn.small.alt', {
      type: 'button',
      onclick: () => {
        mark(id);
        lab();
      },
    }),
    lab = () => {
      fill(fav, icon('mark'), S().bookmarks.includes(id) ? 'Saved to favourites' : 'Save to favourites');
    };
  lab();
  let d;
  const go2 = x => {
      d.close();
      showFormula(x);
    },
    L = related(id);
  d = dialog(
    f.name,
    h(
      '.stack.f-full',
      h('.f-tex', { html: math(f.tex, true) }),
      h(
        'div',
        h('h4', 'Symbols'),
        h(
          'ul',
          f.sym.map(s => h('li', { html: inline(s) })),
        ),
      ),
      h('div', h('h4', 'When you may use it'), h('div', { html: md(f.when) })),
      h('div', h('h4', 'What it says'), h('div', { html: md(f.why) })),
      h('div', h('h4', 'Example'), h('div', { html: md(f.ex) })),
      f.rel.length
        ? h(
            'div',
            h('h4', 'Related formulas'),
            h(
              '.row',
              f.rel
                .map(r => F.find(x => x.id === r))
                .filter(Boolean)
                .map(r => btn(r.name, () => go2(r.id), 'small alt')),
            ),
          )
        : null,
      L.length
        ? h(
            'div',
            h('h4', 'Taught in'),
            h(
              'ul',
              L.map(l => h('li', h('a', { href: `#lesson--${l.id}`, onclick: () => d.close() }, l.title))),
            ),
          )
        : null,
      fav,
    ),
  );
}
export async function formulas(el) {
  const F = await loadFormulas(),
    q = h('input', {
      'type': 'search',
      'placeholder': 'Search by name, symbol or idea',
      'aria-label': 'Search formulas',
    }),
    out = h('div'),
    tabs = h('.chips', { 'role': 'group', 'aria-label': 'Category' });
  let cat = 'All';
  const hit = (f, t) =>
    [f.name, f.cat, f.why, f.when, f.tex, f.sym.join(' '), ...related(f.id).map(l => l.title)]
      .join(' ')
      .toLowerCase()
      .replace(/[’']/g, '')
      .includes(t.replace(/[’']/g, ''));
  const parts = t => (t.includes('begin{') ? [t] : t.split(/\\q?quad/)).filter(x => x.trim()).slice(0, 3);
  const card = f =>
    h(
      'button.sheet.f-card',
      { 'type': 'button', 'data-formula': f.id },
      h('b', f.name),
      // One line per part keeps long entries readable on a small card.
      h('span.f-parts', {
        html: parts(f.tex)
          .map(t => `<span>${math(t)}</span>`)
          .join(''),
      }),
    );
  function draw() {
    const t = q.value.trim().toLowerCase(),
      s = S();
    let L = F;
    if (cat === 'Favourites') L = s.bookmarks.map(b => F.find(f => f.id === b)).filter(Boolean);
    else if (cat === 'Recent') L = s.recentFormulas.map(b => F.find(f => f.id === b)).filter(Boolean);
    else if (cat !== 'All') L = F.filter(f => f.cat === cat);
    if (t) L = L.filter(f => t.split(/\s+/).every(w => hit(f, w)));
    [...tabs.children].forEach(b => b.setAttribute('aria-pressed', String(b.textContent === cat)));
    fill(
      out,
      L.length
        ? h(
            'div',
            [...new Set(L.map(f => f.cat))]
              .sort((a, b) => CATS.indexOf(a) - CATS.indexOf(b))
              .map(c =>
                h(
                  'section',
                  cat === 'All' || t ? h('h2', c) : null,
                  h('.f-grid', L.filter(f => f.cat === c).map(card)),
                ),
              ),
          )
        : h(
            '.sheet',
            h(
              'p',
              cat === 'Favourites'
                ? 'Open a formula and choose “Save to favourites” to keep it here.'
                : cat === 'Recent'
                  ? 'Formulas you open are listed here.'
                  : `Nothing matches “${q.value}”. Try a shorter word.`,
            ),
          ),
    );
  }
  ['All', 'Favourites', 'Recent', ...CATS].forEach(c =>
    put(
      tabs,
      h(
        'button',
        {
          type: 'button',
          onclick: () => {
            cat = c;
            draw();
          },
        },
        c,
      ),
    ),
  );
  q.addEventListener('input', draw);
  const off = store.subscribe(() => {
    if (['Favourites', 'Recent'].includes(cat)) draw();
  });
  put(
    el,
    h('h1', 'Formula library'),
    h('p.lead', `${F.length} formulas, each with its conditions, meaning and an example.`),
    q,
    tabs,
    out,
  );
  draw();
  return off;
}
