import { h, link, btn, icon, plural, put, fill } from '../ui/dom.js';
import { S, P, cur, store, progress, go, itemCount, spendItem } from '../app.js';
import { runSession, resultsView, scoreOf } from '../ui/session.js';
import { feed, sample, scopeLessons, scopeTitle, studied, WORLDS } from '../ui/pool.js';
const select = (label, opts, v) => {
  const s = h(
    'select',
    { 'aria-label': label },
    opts.map(o =>
      o.group
        ? h(
            'optgroup',
            { label: o.group },
            o.items.map(([a, b]) => h('option', { value: a }, b)),
          )
        : h('option', { value: o[0] }, o[1]),
    ),
  );
  s.value = v;
  return s;
};
export const scopePicker = v =>
  select(
    'Topics',
    [
      ['all', 'Everything I have studied'],
      ...WORLDS.map((w, i) => ({
        group: w.course,
        items: [
          [`w${i}`, `All of ${w.course}`],
          ...cur.chapters.filter(c => c.world === i).map(c => [c.id, `${c.num} ${c.title}`]),
        ],
      })),
    ],
    v,
  );
const idsFor = scope => {
  if (scope === 'all') {
    const s = studied();
    return s.length ? s : cur.chapters[0].lessons.map(l => l.id);
  }
  return scopeLessons(scope);
};
const quit = () => go('practice');
export function practice(el, scope) {
  if (scope) {
    const ids = idsFor(scope);
    if (!ids.length) return quit();
    document.documentElement.dataset.region = cur.lessons.get(ids[0]).world;
    const box = h('.sheet');
    put(el, h('h1', 'Practice'), box);
    const next = feed(ids);
    return runSession(box, {
      title: scopeTitle(scope),
      next,
      mode: 'practice',
      onquit: quit,
      onfinish: res => {
        fill(
          box,
          resultsView(res, {
            title: res.length ? 'Good session' : 'Nothing answered',
            actions: [
              btn('Keep practising', () => go(`practice--${scope}`)),
              link('Practice menu', '#practice', 'alt'),
            ],
          }),
        );
      },
    });
  }
  const s = S(),
    rev = P.reviewQueue(s, cur),
    hard = P.readyForChallenge(s, cur),
    mode = (ic, t, text, ...ctl) => h('.sheet.mode', icon(ic), h('h2', t), h('p', text), ...ctl),
    p1 = scopePicker(s.position ?? 'all'),
    p2 = scopePicker('all'),
    p3 = scopePicker('all'),
    n = select(
      'Questions',
      [
        ['8', '8 questions'],
        ['12', '12 questions'],
        ['20', '20 questions'],
      ],
      '8',
    ),
    d = select(
      'Difficulty',
      [
        ['0', 'Mixed difficulty'],
        ['1', 'Easy'],
        ['2', 'Medium'],
        ['3', 'Hard'],
      ],
      '0',
    ),
    t = select(
      'Time',
      [
        ['0', 'No time limit'],
        ['90', '90 seconds a question'],
        ['45', '45 seconds a question'],
      ],
      '0',
    );
  put(
    el,
    h('h1', 'Practice'),
    h(
      '.modes',
      mode(
        'sword',
        'Practice',
        'Endless questions with hints, instant feedback and full explanations. Try as often as you like.',
        p1,
        btn('Start practising', () => go(`practice--${p1.value}`)),
      ),
      mode(
        'scroll',
        'Quiz',
        'A fixed set, marked at the end. Choose the topics, the level and a time limit if you want one.',
        p2,
        h('.row.nowrap', n, d),
        t,
        btn('Start the quiz', () => go(`quiz--${p2.value}--quiz--${n.value}--${d.value}--${t.value}`)),
      ),
      mode(
        'flame',
        'Challenge',
        `Six hard problems, most with several steps, for higher XP. Each hint costs a scroll. You have ${plural(itemCount('scroll'), 'scroll')}.`,
        p3,
        btn('Take the challenge', () => go(`quiz--${p3.value}--challenge`)),
      ),
      mode(
        'star',
        'Mixed review',
        studied().length
          ? 'Ten questions drawn from everything you have covered, with older topics and weak spots first.'
          : 'Opens after your first lesson. It mixes old topics with new ones so they stay fresh.',
        studied().length ? btn('Start the review', () => go('quiz--all--review')) : null,
      ),
      mode(
        'heart',
        'Boss battles',
        'Each chapter ends with a guardian who tests the whole chapter in three stages.',
        link('Find a boss', '#map', 'alt'),
      ),
      mode(
        'pen',
        'Proof lab',
        'Order an argument, fill the missing step, or find the line where it breaks.',
        link('Open the lab', '#proofs', 'alt'),
      ),
    ),
    rev.length
      ? h(
          'section',
          h('h2', 'Worth revising'),
          h(
            '.grid',
            rev
              .slice(0, 6)
              .map(r =>
                h(
                  'a.sheet.mini',
                  { href: `#practice--${r.lesson.id}` },
                  h('b', r.lesson.title),
                  h('span.soft', r.why),
                ),
              ),
          ),
        )
      : null,
    hard.length
      ? h(
          'section',
          h('h2', 'Ready for harder problems'),
          h(
            '.grid',
            hard
              .slice(0, 6)
              .map(l =>
                h(
                  'a.sheet.mini',
                  { href: `#quiz--${l.id}--challenge` },
                  h('b', l.title),
                  h('span.soft', 'You are proficient here'),
                ),
              ),
          ),
        )
      : null,
  );
}
export async function quiz(el, scope = 'all', kind = 'quiz', count = '8', diff = '0', time = '0') {
  const ids = idsFor(scope),
    s = S(),
    box = h('.sheet');
  if (!ids.length) return quit();
  const T = { quiz: 'Quiz', challenge: 'Challenge', review: 'Mixed review' }[kind];
  put(el, h('h1', T), box);
  let qs;
  if (kind === 'challenge') {
    qs = await sample(ids, 6, { ds: [3], unseen: true });
    if (qs.length < 6) qs.push(...(await sample(ids, 6 - qs.length, { ds: [2], unseen: true })));
  } else if (kind === 'review') {
    const rank = studied()
      .map(id => ({
        id,
        w: (s.topics[id]?.p ?? 0.5) * 2 - Math.min(1, -P.dueIn(s, id) / 864e5 / 10) + Math.random() * 0.6,
      }))
      .sort((a, b) => a.w - b.w)
      .slice(0, 10)
      .map(x => x.id);
    qs = await sample(rank, 10);
  } else qs = await sample(ids, +count, { ds: +diff ? [+diff] : undefined });
  if (!qs.length) {
    put(
      box,
      h('p', 'There are no questions at that level here yet. Pick another level or a wider topic.'),
      link('Back', '#practice'),
    );
    return;
  }
  let clean = true,
    used = 0;
  const deferred = kind === 'quiz',
    per = +time;
  return runSession(box, {
    title: kind === 'review' ? 'Old and new together' : scopeTitle(scope),
    total: qs.length,
    next: i => qs[i],
    mode: kind === 'challenge' ? 'challenge' : 'practice',
    deferred,
    retry: kind !== 'challenge',
    items: kind === 'challenge',
    seconds: per ? per * qs.length : 0,
    onquit: quit,
    onhint:
      kind === 'challenge'
        ? () => {
            const free = P.perks(S()).scroll;
            clean = false;
            used++;
            return used <= free || spendItem('scroll');
          }
        : undefined,
    onfinish: (res, { timeUp }) => {
      const sc = scoreOf(res);
      progress(x => {
        if (deferred && sc > 0.999 && res.length >= 8) x.modes.perfectQuiz = Date.now();
        if (kind === 'challenge' && clean && sc >= 0.8) x.modes.cleanChallenge = Date.now();
        x.modes.last = { kind, scope, sc, t: Date.now() };
        (x.modes.log ??= []).unshift({ kind, title: scopeTitle(scope), sc, n: res.length, t: Date.now() });
        x.modes.log.length = Math.min(40, x.modes.log.length);
      });
      fill(
        box,
        resultsView(res, {
          title: sc >= 0.9 ? 'Excellent' : sc >= 0.7 ? 'Solid work' : 'Worth another look',
          timeUp,
          actions: [
            btn('Another set', () => {
              go('practice');
              setTimeout(() => go(['quiz', scope, kind, count, diff, time].join('--')));
            }),
            link('Practice menu', '#practice', 'alt'),
            sc < 0.7 ? link('Open the mistake book', '#mistakes', 'alt') : null,
          ],
        }),
      );
    },
  });
}
