import { h, link, btn, icon, plural, put, fill } from '../ui/dom.js';
import { md, inline, math } from '../ui/markdown.js';
import { mountViz } from '../viz/index.js';
import { npc } from '../ui/art.js';
import { runSession, resultsView, scoreOf } from '../ui/session.js';
import { generate, authored } from '../ui/pool.js';
import { S, P, cur, store, progress, go } from '../app.js';
import { loadLesson, loadFormulas } from '../content/index.js';
const LEVEL = {
  basic: 'Basic',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  application: 'Application',
};
/** Worked example whose solution unfolds one step at a time. */
export function exampleCard(x, i) {
  const steps = x.solution.split(/\n(?=\S)/).reduce((a, l) => {
    const open = (a.at(-1)?.match(/\$\$/g)?.length ?? 0) % 2;
    if (open || (a.length && /^(\||&)/.test(l))) a[a.length - 1] += '\n' + l;
    else if (l.trim()) a.push(l);
    return a;
  }, []);
  let k = 0;
  const out = h('ol.steps'),
    next = btn('Show the first step', () => show(1), 'small'),
    all = btn('Show all', () => show(99), 'small alt');
  const show = n => {
    while (n-- > 0 && k < steps.length) put(out, h('li', { html: md(steps[k++]) }));
    next.textContent = 'Next step';
    if (k >= steps.length) {
      next.remove();
      all.remove();
    }
  };
  return h(
    'article.sheet.example',
    h('.row.between', h('h3', x.title ?? `Example ${i + 1}`), h('span.tag', LEVEL[x.level] ?? x.level)),
    h('.problem', { html: md(x.problem) }),
    out,
    h('.row', next, all),
  );
}
export default async function lesson(el, id, at) {
  const meta = cur.lessons.get(id),
    s = S();
  if (!meta) {
    location.hash = 'map';
    return;
  }
  document.documentElement.dataset.region = meta.world;
  const c = cur.chapter(meta.chapter),
    L = await loadLesson(id),
    open = P.isUnlocked(s, meta),
    F = await loadFormulas(),
    clean = [];
  if (!open) {
    const miss = P.missingPrereqs(s, meta).map(x => cur.lessons.get(x));
    put(
      el,
      h('h1', L.title),
      h(
        '.sheet.stack',
        h('p.lock', icon('lock'), 'This lesson builds on ideas you have not cleared yet.'),
        h('p', 'Start with:'),
        h(
          'ul',
          miss.map(m => h('li', h('a', { href: `#lesson--${m.id}` }, m.title))),
        ),
        h(
          'p',
          'If you already know them, a short placement test opens the gate. You can also switch on free roam in Options and read anything in any order.',
        ),
        h(
          '.row',
          link('Take the placement test', `#placement--${miss[0].chapter}`),
          link('Options', '#options', 'alt'),
        ),
      ),
    );
    return;
  }
  store.update(x => {
    x.recentLessons = [id, ...x.recentLessons.filter(r => r !== id)].slice(0, 12);
    (x.lessons[id] ??= { seen: [] }).seen ??= [];
    x.position = c.id;
  });
  const parts = [
      ['intro', 'Why it matters'],
      ['intuition', 'The idea'],
      ['formal', 'The definition'],
      ['formulas', 'Formulas'],
      ['try', 'Try it'],
      ['examples', 'Worked examples'],
      ['mistakes', 'Common mistakes'],
      ['check', 'Knowledge check'],
    ],
    nav = h('ol.l-nav'),
    body = h('.l-body');
  put(
    el,
    h('p', h('a', { href: `#chapter--${c.id}` }, c.title)),
    h('h1', L.title),
    h(
      '.row.l-meta',
      h('span.soft', `${L.minutes} minutes`),
      h('span.tag', { class: `m${P.masteryLevel(s, id)}` }, P.MASTERY[P.masteryLevel(s, id)]),
      h('a', { href: `#notebook--${id}` }, 'Take notes'),
      h('a', { href: `#concepts--${id}` }, 'See connections'),
    ),
    nav,
    body,
  );
  let now = 0;
  const idx = Math.max(
    0,
    parts.findIndex(p => p[0] === at),
  );
  const foot = i =>
    h(
      '.row.between.l-foot',
      i ? btn('Back', () => show(i - 1), 'alt') : h('span'),
      i < parts.length - 1 ? btn(`Next: ${parts[i + 1][1]}`, () => show(i + 1)) : null,
    );
  function drawNav() {
    const seen = S().lessons[id].seen;
    fill(
      nav,
      ...parts.map(([k, t], i) =>
        h(
          'li',
          h(
            'button',
            {
              'type': 'button',
              'aria-current': i === now ? 'step' : null,
              'class': seen.includes(k) ? 'seen' : '',
              'onclick': () => show(i),
            },
            t,
          ),
        ),
      ),
    );
    nav.children[now]?.scrollIntoView?.({ block: 'nearest', inline: 'center' });
  }
  function show(i) {
    now = i;
    clean.splice(0).forEach(f => f?.());
    const k = parts[i][0];
    store.update(
      x => {
        const l = x.lessons[id];
        if (!l.seen.includes(k)) l.seen.push(k);
      },
      { silent: true },
    );
    drawNav();
    const box = h('section.stack.l-part');
    fill(body, box, foot(i));
    BUILD[k](box);
    if (el.isConnected) scrollTo({ top: Math.min(scrollY, nav.offsetTop - 90), behavior: 'instant' });
  }
  const prose = t => h('.sheet.prose', { html: md(t) });
  const BUILD = {
    intro(b) {
      put(
        b,
        h(
          '.talk',
          h('span', { html: npc(c.npc.name, 92) }),
          h(
            '.bubble',
            h('b', c.npc.name),
            h('p', 'By the end of this lesson you will be able to:'),
            h(
              'ul',
              L.goals.map(g => h('li', { html: inline(g) })),
            ),
          ),
        ),
        prose(L.sections.intro),
      );
      if (L.prereq.length)
        put(
          b,
          h(
            'p.soft',
            'Builds on ',
            L.prereq.map((p, i) => [
              i ? ', ' : '',
              h('a', { href: `#lesson--${p}` }, cur.lessons.get(p).title),
            ]),
            '.',
          ),
        );
    },
    intuition(b) {
      put(b, prose(L.sections.intuition));
      if (L.viz) {
        const v = h('.viz-slot.sheet');
        put(b, v);
        clean.push(mountViz(v, L.viz, { compact: true }));
      }
    },
    formal(b) {
      put(b, prose(L.sections.formal));
    },
    formulas(b) {
      put(
        b,
        ...L.formulas
          .map(f => F.find(x => x.id === f))
          .filter(Boolean)
          .map(f =>
            h(
              'article.sheet.formula',
              h(
                '.row.between',
                h('h3', f.name),
                h('button.btn.small.alt', { 'type': 'button', 'data-formula': f.id }, 'Full entry'),
              ),
              h('div', { html: math(f.tex, true) }),
              h('p', { html: `<b>When to use it.</b> ${inline(f.when)}` }),
              h('p', { html: `<b>What it says and why it works.</b> ${inline(f.why)}` }),
            ),
          ),
      );
      if (L.sections.notes) put(b, prose(L.sections.notes));
    },
    try(b) {
      put(b, h('p', { html: inline(L.viz?.caption ?? 'Change the controls and watch what moves.') }));
      const v = h('.viz-slot.sheet');
      put(b, v);
      clean.push(mountViz(v, { ...L.viz, caption: null }, {}));
      if (L.sections.explore) put(b, prose(L.sections.explore));
    },
    examples(b) {
      put(
        b,
        h('p.soft', 'Try each problem on paper first, then open the solution one step at a time.'),
        ...L.examples.map(exampleCard),
      );
    },
    mistakes(b) {
      put(b, prose(L.sections.mistakes));
    },
    check(b) {
      const done = S().lessons[id].done;
      put(
        b,
        h(
          '.sheet.stack',
          h('h2', done ? 'Check yourself again' : 'Ready?'),
          h(
            'p',
            `Score at least ${P.PASS * 100}% on first tries to complete the lesson${done ? '. You have already passed this one.' : ` and earn ${L.xp} XP.`} Hints are allowed, though they count for less towards mastery.`,
          ),
          btn('Start the check', () => check(b)),
        ),
      );
    },
  };
  async function check(b) {
    const base = await authored(id),
      again = S().lessons[id].best !== undefined;
    let qs = [...base];
    if (again) {
      qs = base
        .map(q => (Math.random() < 0.5 ? (generate(id, q.d) ?? q) : q))
        .filter((q, i, a) => a.findIndex(z => z.prompt === q.prompt) === i);
    }
    fill(b);
    const box = h('.sheet');
    put(b, box);
    clean.push(
      runSession(box, {
        title: L.title,
        total: qs.length,
        next: i => qs[i],
        mode: 'practice',
        showTopic: false,
        onfinish: res => {
          const sc = scoreOf(res),
            r = progress(x => P.completeLesson(x, meta, sc)),
            un = cur
              .unlocks(id)
              .map(u => cur.lessons.get(u))
              .filter(u => P.isUnlocked(S(), u) && !P.cleared(S(), u.id)),
            nxt = c.lessons[meta.order] ?? null;
          drawNav();
          const lines = r.passed
            ? [
                r.xp ? `Lesson complete, **+${r.xp} XP**.` : 'Passed again.',
                un.length ? `Now open: ${un.map(u => `[[l:${u.id}|${u.title}]]`).join(', ')}.` : '',
              ]
            : [
                `You need ${P.PASS * 100}% to pass. Read the explanations below, revisit the worked examples, and try again with fresh numbers.`,
              ];
          fill(
            b,
            resultsView(res, {
              title: r.passed ? 'You understand this' : 'Not quite there yet',
              lines: lines.filter(Boolean),
              actions: [
                r.passed && nxt && P.isUnlocked(S(), nxt)
                  ? link(`Next lesson: ${nxt.title}`, `#lesson--${nxt.id}`)
                  : r.passed
                    ? link('Back to the chapter', `#chapter--${c.id}`)
                    : btn('Try again', () => check(b)),
                !r.passed ? btn('Back to the examples', () => show(5), 'alt') : null,
                link('Practise more', `#practice--${id}`, 'alt'),
              ],
            }),
          );
        },
      }),
    );
  }
  show(idx);
  return () => clean.forEach(f => f?.());
}
