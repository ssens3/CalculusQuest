import { h, btn, icon, ask, link, put, fill } from '../ui/dom.js';
import { md } from '../ui/markdown.js';
import { store, S, cur, go } from '../app.js';
import { WORLDS } from '../ui/pool.js';
import { loadLesson } from '../content/index.js';
import { exampleCard } from './lesson.js';
import { MathInput } from '../ui/mathinput.js';
import { previewTex, compare } from '../math/evaluator.js';
import { parse } from '../math/parser.js';
export default function notebook(el, arg) {
  if (arg && cur.lessons.has(arg)) {
    const l = cur.lessons.get(arg),
      n = { id: `n${Date.now()}`, lesson: arg, title: `Notes on ${l.title}`, text: '', t: Date.now() },
      had = S().notes.find(x => x.lesson === arg);
    if (!had)
      store.update(s => {
        s.notes.unshift(n);
      });
    return edit(el, (had ?? n).id);
  }
  if (arg) return edit(el, arg);
  const q = h('input', {
      'type': 'search',
      'placeholder': 'Search your notes',
      'aria-label': 'Search notes',
    }),
    out = h('div');
  const draw = () => {
    const t = q.value.toLowerCase(),
      N = S().notes.filter(n => `${n.title} ${n.text}`.toLowerCase().includes(t)),
      by = new Map();
    N.forEach(n => {
      const l = cur.lessons.get(n.lesson),
        k = l ? `${WORLDS[l.world].course}: ${l.chapterTitle}` : 'Loose pages';
      (by.get(k) ?? by.set(k, []).get(k)).push(n);
    });
    fill(
      out,
      N.length
        ? h(
            'div',
            [...by].map(([k, L]) =>
              h(
                'section',
                h('h2', k),
                h(
                  '.grid',
                  L.map(n =>
                    h(
                      'a.sheet.mini',
                      { href: `#notebook--${n.id}` },
                      h('b', n.title || 'Untitled'),
                      h('span.soft', `${(n.text || 'Empty page').replace(/[$#*]/g, '').slice(0, 90)}`),
                    ),
                  ),
                ),
              ),
            ),
          )
        : h(
            '.sheet',
            h(
              'p',
              S().notes.length
                ? 'No page matches that search.'
                : 'This is your own workspace. Write solutions step by step, with typeset maths, and link each page to a lesson.',
            ),
          ),
    );
  };
  q.addEventListener('input', draw);
  put(
    el,
    h(
      '.row.between',
      h('h1', 'Notebook'),
      btn('New page', () => {
        const n = { id: `n${Date.now()}`, lesson: '', title: '', text: '', t: Date.now() };
        store.update(s => {
          s.notes.unshift(n);
        });
        go(`notebook--${n.id}`);
      }),
    ),
    q,
    out,
  );
  draw();
}
function edit(el, id) {
  const n = S().notes.find(x => x.id === id);
  if (!n) return go('notebook');
  const save = p => {
    store.update(
      s => {
        Object.assign(
          s.notes.find(x => x.id === id),
          p,
          { t: Date.now() },
        );
      },
      { silent: true },
    );
    state.textContent = store.saveFailed ? 'Could not save' : 'Saved';
  };
  const title = h('input.n-title', {
      'type': 'text',
      'value': n.title,
      'placeholder': 'Title',
      'aria-label': 'Title',
      'oninput': () => save({ title: title.value }),
    }),
    text = h('textarea', {
      'rows': 14,
      'aria-label': 'Your work',
      'placeholder':
        'Write one step per line. Put maths between dollar signs, like $\\int x^2\\,dx$, or build it with the field below.',
    });
  text.value = n.text;
  const pv = h('.sheet.prose.n-pv'),
    state = h('span.soft'),
    ex = h('.stack'),
    show = () => {
      pv.innerHTML = text.value.trim()
        ? md(text.value.replace(/\n(?!\n)/g, '\n\n'))
        : '<p class="soft">Your typeset page appears here.</p>';
    };
  text.addEventListener('input', () => {
    show();
    save({ text: text.value });
  });
  const sel = h(
    'select',
    {
      'aria-label': 'Linked lesson',
      'onchange': () => {
        save({ lesson: sel.value });
        links();
      },
    },
    h('option', { value: '' }, 'Not linked to a lesson'),
    WORLDS.map((w, i) =>
      h(
        'optgroup',
        { label: w.course },
        cur.all.filter(l => l.world === i).map(l => h('option', { value: l.id }, l.title)),
      ),
    ),
  );
  sel.value = n.lesson;
  const lk = h('.row');
  async function links() {
    fill(ex);
    fill(
      lk,
      ...(sel.value
        ? [
            link('Open the lesson', `#lesson--${sel.value}`, 'small alt'),
            btn(
              'Show its worked examples',
              async () => {
                fill(ex, ...(await loadLesson(sel.value)).examples.map(exampleCard));
              },
              'small alt',
            ),
          ]
        : []),
    );
  }
  links();
  const mi = MathInput({
    placeholder: 'e.g. (x^2+1)/(x-3)',
    label: 'Expression to insert',
    onenter: () => insert(),
  });
  function insert() {
    const v = mi.value,
      t = /\\/.test(v) ? v : previewTex(v);
    if (!t) return;
    const a = text.selectionStart ?? text.value.length;
    text.value = `${text.value.slice(0, a)}$${t}$${text.value.slice(a)}`;
    mi.value = '';
    show();
    save({ text: text.value });
  }
  const A = h('input', {
      'type': 'text',
      'aria-label': 'First expression',
      'placeholder': 'one line, e.g. 2x+2',
    }),
    B = h('input', {
      'type': 'text',
      'aria-label': 'Second expression',
      'placeholder': 'the next, e.g. 2(x+1)',
    }),
    v = h('p', { 'aria-live': 'polite' }),
    test = () => {
      try {
        const r = compare(parse(A.value), parse(B.value));
        v.textContent =
          r.verdict === 'equal'
            ? `Equal${r.domain ? ' wherever both are defined' : ''}.`
            : r.verdict === 'different'
              ? `Not equal${
                  r.at
                    ? `. For example at ${Object.entries(r.at)
                        .map(([k, x]) => `${k} = ${x.toFixed(2)}`)
                        .join(', ')} they give ${r.values.map(x => +x.toFixed(4)).join(' and ')}`
                    : ''
                }.`
              : 'Not enough evidence to say.';
      } catch (e) {
        v.textContent = e.message;
      }
    };
  put(
    el,
    h('p', h('a', { href: '#notebook' }, 'All pages')),
    h('.row.nowrap', title, state),
    h('.row.nowrap', sel),
    lk,
    h(
      '.n-lay',
      h(
        '.stack',
        text,
        h('.sheet.stack', h('b', 'Insert typeset maths'), mi.el, btn('Insert', insert, 'small')),
        h(
          '.sheet.stack',
          h('b', 'Does this step follow?'),
          h('p.soft', 'Check that two lines of working are the same expression.'),
          h('.row.nowrap', A, B),
          btn('Compare', test, 'small alt'),
          v,
        ),
      ),
      pv,
    ),
    ex,
    h(
      '.row.end',
      btn(
        'Delete page',
        async () => {
          if (
            await ask('Delete this page?', 'The page and everything on it will be gone.', 'Delete page', true)
          ) {
            store.update(s => {
              s.notes = s.notes.filter(x => x.id !== id);
            });
            go('notebook');
          }
        },
        'alt small',
      ),
    ),
  );
  show();
}
