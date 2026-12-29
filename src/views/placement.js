import { h, btn, link, icon, plural, put, fill } from '../ui/dom.js';
import { runSession, resultsView } from '../ui/session.js';
import { authored, generate, WORLDS } from '../ui/pool.js';
import { S, P, cur, progress, go, store } from '../app.js';
/** One or two medium questions per lesson. A lesson is cleared when its questions are right; nothing is marked mastered. */
export default function placement(el, id) {
  const c = cur.chapter(id),
    w = /^w\d$/.test(id ?? '') ? +id[1] : null;
  if (!id) {
    const s = S(),
      last = s.diagnostic;
    put(
      el,
      h('h1', 'Placement test'),
      h(
        'p.lead',
        'One question from each lesson in the part you choose. Get it right and that lesson is unlocked for you, so later material opens. Get it wrong and you will know what to review. Nothing is marked as mastered by this test.',
      ),
      h(
        '.grid',
        WORLDS.map((x, i) => {
          const L = cur.all.filter(l => l.world === i);
          return h(
            '.sheet.stack',
            h('h2', x.course),
            h(
              'p',
              i
                ? `${plural(L.length, 'question')}. Take this if you have studied ${x.course} before.`
                : `${plural(L.length, 'question')}. Finds which school topics to revisit before calculus.`,
            ),
            h('p.soft', `${L.filter(l => P.cleared(s, l.id)).length} lessons already cleared`),
            link('Start', `#placement--w${i}`),
          );
        }),
      ),
      last
        ? h(
            '.sheet.stack',
            h('h3', `Last result: ${last.right} of ${last.total}`),
            last.review.length
              ? h(
                  'div',
                  h('p', 'Review these:'),
                  h(
                    'ul',
                    last.review.map(r =>
                      h('li', h('a', { href: `#lesson--${r}` }, cur.lessons.get(r)?.title)),
                    ),
                  ),
                )
              : h('p', 'No gaps found.'),
          )
        : null,
    );
    return;
  }
  const L = c ? c.lessons : w !== null ? cur.all.filter(l => l.world === w) : [];
  if (!L.length) return go('placement');
  const box = h('.sheet');
  document.documentElement.dataset.region = L[0].world;
  put(el, h('h1', c ? `Do you know ${c.title}?` : `${WORLDS[w].course} placement`), box);
  const per = c ? 2 : 1,
    plan = L.flatMap(l => Array(per).fill(l.id)),
    used = new Set();
  return runSession(box, {
    title: 'Answer without looking anything up',
    total: plan.length,
    mode: 'practice',
    deferred: true,
    showTopic: true,
    onquit: () => go(c ? `chapter--${id}` : 'placement'),
    next: async i => {
      const list = (await authored(plan[i])).filter(
          q => !used.has(q.id) && ['mc', 'num', 'expr', 'tf', 'blank'].includes(q.type),
        ),
        q = list.find(x => x.d === 2 && x.type !== 'tf') ?? list[0] ?? generate(plan[i], 2);
      used.add(q.id);
      return q;
    },
    onfinish: res => {
      const ok = L.filter(l => {
          const r = res.filter(x => x.q?.lesson === l.id);
          return r.length === per && r.every(x => x.score > 0.99);
        }).map(l => l.id),
        review = L.filter(l => !ok.includes(l.id)).map(l => l.id);
      progress(s => {
        P.placeLessons(s, ok);
        s.diagnostic = { t: Date.now(), right: ok.length, total: L.length, review, of: id };
      });
      const nxt = P.recommend(S(), cur, 1)[0];
      fill(
        box,
        resultsView(res, {
          title: `${ok.length} of ${plural(L.length, 'lesson')} cleared`,
          lines: [
            review.length
              ? `Worth reviewing: ${review.map(r => `[[l:${r}|${cur.lessons.get(r).title}]]`).join(', ')}.`
              : 'No gaps found. Every gate in this part is open.',
          ],
          actions: [
            review.length
              ? link(`Review ${cur.lessons.get(review[0]).title}`, `#lesson--${review[0]}`)
              : nxt
                ? link(`Go on to ${nxt.title}`, `#lesson--${nxt.id}`)
                : null,
            link('World map', '#map', 'alt'),
          ],
        }),
      );
    },
  });
}
