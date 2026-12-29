/** Chooses questions: written ones from the curriculum mixed with freshly generated ones. */
import { loadLesson, loadChapter, curriculum as cur } from '../content/index.js';
import { GENERATORS } from '../content/generators.js';
import { S, P } from '../app.js';
import { pick, shuffle } from './dom.js';
let n = 0;
export function generate(lesson, d, rng = Math.random) {
  const fits = (GENERATORS[lesson] ?? []).filter(g => !d || !g.d || g.d.includes(d));
  if (!fits.length) return null;
  const g = pick(fits, rng),
    q = g(rng, d ?? pick(g.d ?? [1, 2], rng));
  return {
    d: d ?? 2,
    ...q,
    lesson,
    generated: true,
    id: `${lesson}~${Date.now().toString(36)}${(n++).toString(36)}`,
  };
}
export async function authored(lesson) {
  return (await loadLesson(lesson))?.questions ?? [];
}
/** An endless practice feed for a set of lessons, leaning towards the weaker ones. */
export function feed(ids, { d = 0 } = {}) {
  const used = new Set();
  let last = null,
    k = 0;
  return async () => {
    const s = S(),
      w = ids.map(id => ({
        id,
        w: (id === last && ids.length > 1 ? 0.2 : 1) * (1.6 - (s.topics[id]?.p ?? 0.4)),
      }));
    let r = Math.random() * w.reduce((a, x) => a + x.w, 0),
      id = w[0].id;
    for (const x of w)
      if ((r -= x.w) <= 0) {
        id = x.id;
        break;
      }
    last = id;
    k++;
    const list = (await authored(id)).filter(q => !used.has(q.id) && (!d || q.d === d)),
      fresh = list.filter(q => !s.topics[id]?.ids.includes(q.id));
    if (fresh.length && k % 2) {
      const q = pick(fresh);
      used.add(q.id);
      return q;
    }
    return (
      generate(id, d || undefined) ??
      (fresh.length
        ? pick(fresh)
        : list.length
          ? pick(list)
          : pick((await authored(id)).filter(q => !d || q.d === d).concat(await authored(id))))
    );
  };
}
/** A fixed set with no repeats. want: how many; ds: allowed difficulties; tag: only questions carrying this tag. */
export async function sample(ids, want, { ds, types, unseen } = {}) {
  const all = (await Promise.all(ids.map(authored)))
      .flat()
      .filter(q => (!ds || ds.includes(q.d)) && (!types || types.includes(q.type))),
    out = [],
    seen = new Set(),
    s = S();
  let bank = shuffle(all);
  if (unseen)
    bank.sort(
      (a, b) =>
        (s.topics[a.lesson]?.ids.includes(a.id) ? 1 : 0) - (s.topics[b.lesson]?.ids.includes(b.id) ? 1 : 0),
    );
  const order = shuffle(ids);
  let i = 0,
    dry = 0;
  while (out.length < want && dry < ids.length * 2 + 4) {
    const id = order[i++ % order.length],
      wantGen = !types && Math.random() < 0.45;
    let q = wantGen ? generate(id, ds && pick(ds)) : null;
    if (!q) {
      const j = bank.findIndex(b => b.lesson === id);
      q = j >= 0 ? bank.splice(j, 1)[0] : !types ? generate(id, ds && pick(ds)) : null;
    }
    if (q && !seen.has(q.id) && !out.some(o => o.prompt === q.prompt)) {
      seen.add(q.id);
      out.push(q);
      dry = 0;
    } else dry++;
  }
  while (out.length < want && bank.length) out.push(bank.pop());
  return out;
}
export const scopeLessons = scope => {
  if (!scope || scope === 'all') return cur.all.map(l => l.id);
  if (/^w\d$/.test(scope)) return cur.all.filter(l => l.world === +scope[1]).map(l => l.id);
  const c = cur.chapter(scope);
  return c ? c.lessons.map(l => l.id) : cur.lessons.has(scope) ? [scope] : [];
};
export const scopeTitle = scope =>
  /^w\d$/.test(scope ?? '')
    ? WORLDS[+scope[1]].course
    : (cur.chapter(scope)?.title ?? cur.lessons.get(scope)?.title ?? 'Every topic');
export const studied = () => cur.all.filter(l => S().topics[l.id]?.n || P.cleared(S(), l.id)).map(l => l.id);
export const WORLDS = [
  {
    name: 'The Foundation Realm',
    course: 'Pre-calculus',
    text: 'Green hills around an old academy. Algebra, functions, logarithms and trigonometry are taught here, from the very beginning.',
  },
  {
    name: 'The Derivative Kingdom',
    course: 'Calculus I',
    text: 'A country built on curves, where everything moves and every road has a slope. Limits, derivatives and the first integrals.',
  },
  {
    name: 'The Infinite Expanse',
    course: 'Calculus II',
    text: 'A night sea whose towers halve in height without ever ending. Harder integrals, infinite series and polar worlds.',
  },
  {
    name: 'The Multivariable Dimension',
    course: 'Calculus III',
    text: 'Space itself folds into saddles and streams. Surfaces, gradients, vector fields and the great integral theorems.',
  },
];
export { loadChapter };
