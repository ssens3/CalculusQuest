/** One-off problems: playground field questions, hidden challenges, real-world missions and proofs. */
import { h, link, btn, icon, plural, put, fill } from '../ui/dom.js';
import { md, inline } from '../ui/markdown.js';
import { QuestionCard } from '../ui/question.js';
import { mountViz } from '../viz/index.js';
import { S, P, cur, progress, logAnswer, go } from '../app.js';
import { loadChapter, loadMissions, loadProofs } from '../content/index.js';
function single(el, q, { onpass, pass = 0.999, mode = 'practice', again }) {
  const box = h('.sheet'),
    out = h('div');
  put(el, box, out);
  const card = QuestionCard(q, {
    onresult: r => {
      const lesson = q.lesson && cur.lessons.has(q.lesson) ? q.lesson : null;
      if (lesson) logAnswer(q, r, { mode, lesson });
      if (r.score >= pass) onpass(r, out);
      else
        fill(
          out,
          h(
            '.sheet',
            h('p', 'Not solved this time. Read the solution, then start again when you are ready.'),
            btn('Start again', again, 'alt'),
          ),
        );
    },
  });
  put(box, card.el);
  return () => card.destroy();
}
const redo =
  (f, el, ...a) =>
  () => {
    fill(el);
    f(el, ...a);
  };
export async function explore(el, id) {
  const c = await loadChapter(id),
    x = c.explore;
  if (!x) return go(`chapter--${id}`);
  document.documentElement.dataset.region = c.world;
  const v = h('.viz-slot.sheet');
  put(
    el,
    h('p', h('a', { href: `#chapter--${id}` }, c.title)),
    h('h1', x.title),
    h('p.lead', 'Use the tool to find the answer. Everything you need is on the graph.'),
    v,
  );
  const { viz, ...q } = x,
    stop = mountViz(v, viz, {});
  const off = single(
    el,
    { ...q, lesson: c.lessons[0].id },
    {
      again: redo(explore, el, id),
      onpass: (r, out) => {
        progress(s => {
          s.explored[id] ??= Date.now();
        });
        fill(
          out,
          h(
            '.sheet.row.between',
            h('p', 'Field question answered.'),
            link('Back to the chapter', `#chapter--${id}`),
          ),
        );
      },
    },
  );
  return () => {
    stop();
    off();
  };
}
export async function hidden(el, id) {
  const c = await loadChapter(id),
    x = c.hidden;
  if (!x) return go('map');
  document.documentElement.dataset.region = c.world;
  put(
    el,
    h('p', h('a', { href: `#region--${c.world}` }, 'Back to the map')),
    h('h1', x.title),
    h(
      'p.lead',
      `You left the road near ${c.place} and found this. It is harder than anything in the chapter.`,
    ),
  );
  return single(el, x, {
    again: redo(hidden, el, id),
    onpass: (r, out) => {
      const xp = progress(s => {
        s.hidden[id] ??= Date.now();
        return P.award(s, `hidden:${id}`, 60);
      });
      fill(out, h('.sheet', h('p', xp ? `Found and solved, +${xp} XP.` : 'Solved again.')));
    },
  });
}
export async function missions(el) {
  const M = await loadMissions(),
    s = S();
  put(
    el,
    h('h1', 'Real-world missions'),
    h(
      'p.lead',
      'Optional problems where the mathematics has a job to do. Each one ends with what the number means.',
    ),
  );
  for (const w of [1, 2, 3])
    put(
      el,
      h('h2', ['', 'Calculus I', 'Calculus II', 'Calculus III'][w]),
      h(
        '.grid',
        M.filter(m => +m.world === w).map(m => {
          const L = cur.lessons.get(m.lesson),
            open = P.cleared(s, m.lesson) || s.settings.freeRoam;
          return h(
            'a.sheet.mini',
            { href: `#mission--${m.id}`, class: s.missions[m.id] ? 'done' : '' },
            h('b', m.title),
            h('span', m.a),
            h('span.soft', s.missions[m.id] ? 'Completed' : open ? 'Ready' : `Best after ${L.title}`),
          );
        }),
      ),
    );
}
export async function mission(el, id) {
  const m = (await loadMissions()).find(x => x.id === id);
  if (!m) return go('missions');
  document.documentElement.dataset.region = m.world;
  put(
    el,
    h('p', h('a', { href: '#missions' }, 'All missions')),
    h('h1', m.title),
    h('.sheet.prose', { html: md(m.body) }),
    h(
      '.sheet',
      h('h3', 'Objectives'),
      h(
        'ul',
        m.objectives.map(o => h('li', { html: inline(o) })),
      ),
      h('p.soft', 'Uses ', h('a', { href: `#lesson--${m.lesson}` }, cur.lessons.get(m.lesson).title)),
    ),
  );
  return single(
    el,
    { ...m.q, lesson: m.lesson },
    {
      pass: 0.6,
      mode: 'challenge',
      again: redo(mission, el, id),
      onpass: (r, out) => {
        const xp = progress(s => {
          s.missions[id] ??= Date.now();
          return P.award(s, `mission:${id}`, 80 * r.score);
        });
        fill(
          out,
          h(
            '.sheet.stack',
            h('h2', 'What it means'),
            h('p', { html: inline(m.final) }),
            h('p', xp ? `Mission complete, +${xp} XP.` : 'Mission complete.'),
            link('More missions', '#missions'),
          ),
        );
      },
    },
  );
}
const KIND = {
  order: 'Build the argument',
  error: 'Find the flaw',
  blank: 'Complete the missing step',
  proof: 'Build the argument',
  mc: 'Judge the reasoning',
  multi: 'Judge the reasoning',
  steps: 'Prove it in stages',
};
export async function proofs(el) {
  const R = await loadProofs(),
    s = S();
  put(
    el,
    h('h1', 'Proof lab'),
    h(
      'p.lead',
      'Proof is how mathematics knows things. Assemble arguments, supply missing steps, catch invalid reasoning, then write your own.',
    ),
  );
  for (const w of [0, 1, 2, 3]) {
    const L = R.filter(p => cur.lessons.get(p.lesson)?.world === w);
    if (L.length)
      put(
        el,
        h('h2', ['Pre-calculus', 'Calculus I', 'Calculus II', 'Calculus III'][w]),
        h(
          '.grid',
          L.map(p =>
            h(
              'a.sheet.mini',
              { href: `#proof--${p.id}`, class: s.proofs[p.id] ? 'done' : '' },
              h('b', p.title),
              h('span', KIND[p.q.type]),
              h('span.soft', s.proofs[p.id] ? 'Proved' : cur.lessons.get(p.lesson).title),
            ),
          ),
        ),
      );
  }
}
export async function proof(el, id) {
  const p = (await loadProofs()).find(x => x.id === id);
  if (!p) return go('proofs');
  document.documentElement.dataset.region = cur.lessons.get(p.lesson).world;
  put(
    el,
    h('p', h('a', { href: '#proofs' }, 'Proof lab')),
    h('h1', p.title),
    h('.sheet.prose', { html: md(`> **Statement.** ${p.statement}\n\n${p.body}`) }),
  );
  const off = single(
    el,
    { ...p.q, lesson: p.lesson },
    {
      again: redo(proof, el, id),
      onpass: (r, out) => {
        const xp = progress(s => {
          s.proofs[id] ??= Date.now();
          return P.award(s, `proof:${id}`, 50);
        });
        fill(
          out,
          h('.sheet', h('p', xp ? `Proved, +${xp} XP.` : 'Proved again.'), link('More proofs', '#proofs')),
        );
      },
    },
  );
  const t = h('textarea', {
      'rows': 7,
      'aria-label': 'Your own proof',
      'placeholder': 'Write the whole argument from memory. Put maths between dollar signs.',
    }),
    pv = h('.prose'),
    ref = h('div', { hidden: true });
  t.addEventListener('input', () => {
    pv.innerHTML = md(t.value);
  });
  put(
    el,
    h(
      'details.sheet',
      h('summary', 'Write it yourself'),
      h(
        'p',
        'No program can grade a free-form proof reliably, so this one is for you to compare. Check three things: did you state every hypothesis you used, does each line follow from the last, and does the end match the statement?',
      ),
      t,
      pv,
      btn(
        'Compare with a model proof',
        () => {
          ref.hidden = false;
          ref.innerHTML = md(
            (p.q.steps ?? [])
              .filter((_, i) => i !== p.q.bad)
              .map((x, i) => `${i + 1}. ${x}`)
              .join('\n') ||
              p.q.explain ||
              '',
          );
        },
        'alt',
      ),
      ref,
    ),
  );
  return off;
}
