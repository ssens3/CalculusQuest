import '@fontsource/londrina-solid/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-400.css';
import '@fontsource/atkinson-hyperlegible/latin-700.css';
import 'katex/dist/katex.min.css';
import './styles/base.css';
import './styles/app.css';
import './styles/viz.css';
import { h, icon, meter, toast, put, fill } from './ui/dom.js';
import { store, S, P, regionNow, go } from './app.js';
import { person } from './ui/art.js';
import { today } from './store/store.js';
import { startSync, sync, signIn } from './store/sync.js';

const V = {
  home: () => import('./views/home.js'),
  map: () => import('./views/map.js'),
  region: () => import('./views/map.js'),
  chapter: () => import('./views/chapter.js'),
  lesson: () => import('./views/lesson.js'),
  journal: () => import('./views/journal.js'),
  practice: () => import('./views/practice.js'),
  quiz: () => import('./views/practice.js'),
  boss: () => import('./views/boss.js'),
  explore: () => import('./views/special.js'),
  hidden: () => import('./views/special.js'),
  mission: () => import('./views/special.js'),
  missions: () => import('./views/special.js'),
  proofs: () => import('./views/special.js'),
  proof: () => import('./views/special.js'),
  play: () => import('./views/play.js'),
  formulas: () => import('./views/formulas.js'),
  concepts: () => import('./views/concepts.js'),
  notebook: () => import('./views/notebook.js'),
  tools: () => import('./views/tools.js'),
  tutor: () => import('./views/tutor.js'),
  progress: () => import('./views/dashboard.js'),
  mistakes: () => import('./views/mistakes.js'),
  skills: () => import('./views/skills.js'),
  satchel: () => import('./views/satchel.js'),
  hero: () => import('./views/hero.js'),
  options: () => import('./views/options.js'),
  placement: () => import('./views/placement.js'),
};
export const NAV = [
  [
    'Adventure',
    [
      ['map', 'World map', 'map'],
      ['journal', 'Quest journal', 'scroll'],
      ['skills', 'Skill trees', 'web'],
      ['satchel', 'Satchel', 'bag'],
    ],
  ],
  [
    'Train',
    [
      ['practice', 'Practice', 'sword'],
      ['proofs', 'Proof lab', 'pen'],
      ['missions', 'Missions', 'flag'],
      ['play', 'Playground', 'graph'],
    ],
  ],
  [
    'Study',
    [
      ['formulas', 'Formulas', 'sigma'],
      ['concepts', 'Concept map', 'target'],
      ['notebook', 'Notebook', 'book'],
      ['tools', 'Calculators', 'calc'],
      ['tutor', 'Tutor', 'chat'],
    ],
  ],
  [
    'You',
    [
      ['progress', 'Progress', 'bars'],
      ['mistakes', 'Mistake book', 'cross'],
      ['hero', 'Character', 'heart'],
      ['options', 'Options', 'gear'],
    ],
  ],
];

const app = document.getElementById('app'),
  main = h('main#main', { tabindex: -1 }),
  hud = h('header.hud'),
  side = h('nav.side', { 'aria-label': 'Main' }),
  tabs = h('nav.tabs', { 'aria-label': 'Quick' });
export function applySettings() {
  const s = S().settings,
    root = document.documentElement,
    sys = matchMedia('(prefers-color-scheme:dark)').matches;
  // In the claude.ai viewer the frame sets data-theme itself; an explicit choice in Options wins.
  const want = s.theme === 'auto' ? (root.dataset.host ?? (sys ? 'dark' : 'light')) : s.theme;
  if (root.dataset.theme !== want) root.dataset.theme = want;
  root.dataset.motion = s.motion === 'off' ? 'off' : 'on';
  root.style.setProperty('--ts', s.textSize);
}
const nav = () =>
  fill(
    side,
    h('a.brand', { href: '#home' }, 'Calculus Quest'),
    ...NAV.map(([t, items]) =>
      h(
        'div',
        h('h4', t),
        items.map(([r, l, i]) => h('a', { 'href': `#${r}`, 'data-r': r }, icon(i), l)),
      ),
    ),
  );
function drawHud() {
  const s = S(),
    xp = P.totalXp(s),
    L = P.levelInfo(xp),
    st = P.streak(s);
  fill(
    hud,
    h(
      'a.hero-chip',
      { 'href': '#hero', 'aria-label': 'Your character' },
      h('span.face', { html: person(s.profile, 58) }),
      h(
        'span.hero-t',
        h('b', s.profile.name || 'Traveller'),
        h('span.soft', `Level ${L.level}, ${P.rank(L.level)}`),
      ),
    ),
    h('.hud-xp', meter(L.frac, 'Progress to next level'), h('span.soft', `${L.into} / ${L.need} XP`)),
    h(
      '.row.hud-r',
      sync.backend?.signIn && sync.status === 'signed-out'
        ? h('button.pill.sign-in', { type: 'button', onclick: signIn }, 'Sign in')
        : sync.status === 'waiting'
          ? h(
              'a.pill.unsaved',
              { 'href': '#options', 'title': sync.error, 'aria-label': 'Not saved online' },
              icon('lock'),
              h('span.t', 'Not saved online'),
            )
          : null,
      h('span.pill', { title: 'Days in a row' }, icon('flame'), st),
      P.skillPoints(s) > 0 ? h('a.pill.hot', { href: '#skills' }, icon('star'), `${P.skillPoints(s)}`) : null,
      h(
        'button.icon-btn',
        {
          'type': 'button',
          'aria-label': 'Switch between light and dark',
          'onclick': () => {
            store.update(x => {
              x.settings.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
            });
            applySettings();
            route(true);
          },
        },
        icon(document.documentElement.dataset.theme === 'dark' ? 'sun' : 'moon'),
      ),
    ),
  );
}
let moved = false, // the first screen must not take the keyboard focus away from the rest of the browser
  clean = null,
  token = 0;
export async function route(keep) {
  const raw = decodeURIComponent(location.hash.slice(1)) || 'home',
    [name, ...args] = raw.split('--'),
    view = V[name] ? name : 'home',
    me = ++token;
  document.body.dataset.view = view;
  document
    .querySelectorAll('[data-r]')
    .forEach(a =>
      a.toggleAttribute(
        'aria-current',
        a.dataset.r === view ||
          (a.dataset.r === 'map' && ['region', 'chapter', 'lesson', 'boss'].includes(view)),
      ),
    );
  document.body.classList.remove('menu-open');
  const y = scrollY;
  let mod;
  try {
    mod = await V[view]();
  } catch {
    if (me === token)
      fill(
        main,
        h(
          '.sheet',
          h('h2', 'This page did not load'),
          h('p', 'Check your connection, then try again.'),
          h('button.btn', { type: 'button', onclick: () => location.reload() }, 'Reload'),
        ),
      );
    return;
  }
  if (me !== token) return;
  try {
    clean?.();
  } catch (e) {
    console.warn(e);
  }
  clean = null;
  const el = h('.view', { class: `v-${view}` });
  document.documentElement.dataset.region = regionNow();
  fill(main, el);
  const fn = mod[view] ?? mod.default;
  try {
    clean = (await fn(el, ...args)) || null;
  } catch (e) {
    console.error(e);
    fill(
      el,
      h(
        '.sheet.stack',
        h('h2', 'This page could not be opened'),
        h('p', 'The link may be old or incomplete. Your progress is safe.'),
        h('p', h('a.btn', { href: '#map' }, 'Go to the world map')),
      ),
    );
  }
  if (me === token) {
    if (!keep) {
      scrollTo(0, 0);
      if (moved) main.focus({ preventScroll: true });
      moved = true;
    } else scrollTo(0, y);
  }
}
const menu = open => {
  document.body.classList.toggle('menu-open', open);
};
document.addEventListener('click', e => {
  const f = e.target.closest('[data-formula]');
  if (f) import('./views/formulas.js').then(m => m.showFormula(f.dataset.formula));
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') menu(false);
});
// Time counts only while the page is visible and in use.
let active = Date.now();
for (const ev of ['pointerdown', 'keydown', 'scroll'])
  addEventListener(
    ev,
    () => {
      active = Date.now();
    },
    { passive: true },
  );
setInterval(() => {
  if (!document.hidden && Date.now() - active < 120000)
    store.update(
      s => {
        (s.days[today()] ??= { s: 0, a: 0 }).s += 15;
      },
      { silent: true },
    );
}, 15000);

put(
  tabs,
  ...[
    ['map', 'Map', 'map'],
    ['journal', 'Quests', 'scroll'],
    ['practice', 'Practice', 'sword'],
    ['play', 'Play', 'graph'],
  ].map(([r, l, i]) => h('a', { 'href': `#${r}`, 'data-r': r }, icon(i), l)),
  h(
    'button',
    { type: 'button', onclick: () => menu(!document.body.classList.contains('menu-open')) },
    icon('menu'),
    'Menu',
  ),
);
fill(
  app,
  h(
    'a.skip',
    {
      href: '#main',
      onclick: e => {
        e.preventDefault();
        main.focus();
      },
    },
    'Skip to content',
  ),
  side,
  h('.page', hud, main),
  tabs,
  h('.scrim', { onclick: () => menu(false) }),
);
if (document.documentElement.dataset.theme)
  document.documentElement.dataset.host = document.documentElement.dataset.theme;
nav();
applySettings();
drawHud();
store.subscribe(() => {
  drawHud();
  if (store.saveFailed && !store.warned) {
    store.warned = true;
    toast(
      'Progress is not being saved',
      'This browser is blocking storage. Copy a backup from Options before you leave.',
      'lock',
      9000,
    );
  }
});
new MutationObserver(() => {
  const t = document.documentElement.dataset.theme;
  if (S().settings.theme === 'auto' && t && t !== document.documentElement.dataset.host && window.claude) {
    document.documentElement.dataset.host = t;
    drawHud();
  }
}).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
matchMedia('(prefers-color-scheme:dark)').addEventListener('change', () => {
  if (!document.documentElement.dataset.host) {
    applySettings();
    route(true);
  }
});
// Progress from another device arrived. Redraw, unless the player is in the middle of something.
addEventListener('cq:merged', () => {
  applySettings();
  drawHud();
  if (
    !document.querySelector('[data-q], dialog[open]') &&
    ![...document.querySelectorAll('textarea')].some(t => t.value || t === document.activeElement)
  )
    route(true);
});
// Somebody signed out, or a different player signed in: nothing of the previous save may stay on screen.
addEventListener('cq:switched', () => {
  document.querySelector('dialog[open]')?.close();
  applySettings();
  drawHud();
  go('home');
});
let shown = '';
sync.listeners.add(() => {
  const now = sync.status + !!sync.backend;
  if (now !== shown) drawHud();
  shown = now;
});
addEventListener('hashchange', () => route());
route();
startSync();
if (
  'serviceWorker' in navigator &&
  import.meta.env.PROD &&
  location.protocol === 'https:' &&
  window === window.top
)
  navigator.serviceWorker.register('./sw.js').catch(() => {});
export { go };
