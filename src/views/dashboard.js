import { h, link, meter, plural, ago, icon, put } from '../ui/dom.js';
import { S, P, cur } from '../app.js';
import { WORLDS } from '../ui/pool.js';
import { today } from '../store/store.js';
const time = s =>
  s < 60
    ? '0 min'
    : s < 3600
      ? `${Math.round(s / 60)} min`
      : `${Math.floor(s / 3600)} h ${Math.round((s % 3600) / 60)} min`;
/** One course as a collapsible table: lessons done, a dot per topic coloured by mastery, and the boss record. */
function course(s, w, i) {
  const p = P.worldProgress(s, cur, i);
  const dot = l => {
    const m = P.masteryLevel(s, l.id),
      t = `${l.title}: ${P.MASTERY[m]}`;
    return h('a', { 'href': `#lesson--${l.id}`, 'class': `m${m}`, 'title': t, 'aria-label': t });
  };
  const line = c => {
    const q = P.chapterProgress(s, c),
      b = s.bosses[c.id];
    const record = b?.wins ? `Beaten, ${b.wins} of ${b.tries}` : b ? plural(b.tries, 'try', 'tries') : '';
    return h(
      'tr',
      h('td', h('a', { href: `#chapter--${c.id}` }, `${c.num} ${c.title}`)),
      h('td', `${q.done}/${q.total}`),
      h('td', h('.dots', c.lessons.map(dot))),
      h('td', record),
    );
  };
  const head = h(
    'tr',
    ['Chapter', 'Lessons', 'Topic mastery', 'Boss'].map(t => h('th', t)),
  );
  return h(
    'details.course',
    { open: p.done > 0 && p.frac < 1 },
    h('summary', h('b', w.course), meter(p.frac, w.course), h('span', `${Math.round(p.frac * 100)}%`)),
    h('.scroll', h('table', head, cur.chapters.filter(c => c.world === i).map(line))),
  );
}
export default function dashboard(el) {
  const s = S(),
    xp = P.totalXp(s),
    L = P.levelInfo(xp),
    T = Object.values(s.topics),
    n = T.reduce((a, t) => a + t.n, 0),
    c = T.reduce((a, t) => a + t.c, 0),
    done = cur.all.filter(l => P.cleared(s, l.id)).length,
    sec = Object.values(s.days).reduce((a, d) => a + d.s, 0),
    rec = P.recommend(s, cur, 3),
    rev = P.reviewQueue(s, cur),
    weak = P.weakPrereqs(s, cur),
    again = P.recurring(s, cur),
    ready = P.readyForChallenge(s, cur),
    lv = [0, 0, 0, 0];
  cur.all.forEach(l => lv[P.masteryLevel(s, l.id)]++);
  const row = (l, why, href) => h('a.sheet.mini', { href }, h('b', l.title), h('span.soft', why)),
    recent = Object.entries(s.lessons)
      .filter(([, l]) => l.done)
      .sort((a, b) => b[1].done - a[1].done)
      .slice(0, 5),
    W = [...Array(14)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - 13 + i);
      return [d, s.days[today(d)]?.a ?? 0];
    }),
    top = Math.max(10, ...W.map(w => w[1]));
  put(
    el,
    h('h1', 'Progress'),
    h(
      '.stats',
      [
        [`Level ${L.level}`, P.rank(L.level)],
        [String(xp), 'total XP'],
        [`${Math.round((done / cur.all.length) * 100)}%`, `${done} of ${cur.all.length} lessons`],
        [
          n ? `${Math.round((c / n) * 100)}%` : 'None yet',
          n ? `right, of ${plural(n, 'answer')}` : 'answers so far',
        ],
        [plural(P.streak(s), 'day'), 'learning streak'],
        [time(sec), 'time spent learning'],
      ].map(([a, b]) => h('div', h('b', a), h('span', b))),
    ),
    h(
      '.two',
      h(
        'section.stack',
        h('h2', 'Next lessons'),
        rec.length
          ? rec.map(l => row(l, `${l.chapterTitle}, ${l.minutes} min`, `#lesson--${l.id}`))
          : h('.sheet', h('p', 'Every lesson is complete.')),
        recent.length
          ? h(
              'div.stack',
              h('h3', 'Recently finished'),
              recent.map(([id, l]) => row(cur.lessons.get(id), ago(l.done), `#lesson--${id}`)),
            )
          : null,
      ),
      h(
        'section.stack',
        h('h2', 'Review queue'),
        rev.length
          ? h(
              'div.stack',
              rev.slice(0, 6).map(r => row(r.lesson, r.why, `#practice--${r.lesson.id}`)),
              link('Start a mixed review', '#quiz--all--review'),
            )
          : h(
              '.sheet',
              h(
                'p',
                'Nothing is due. Topics come back here after a day, then longer gaps as you master them.',
              ),
            ),
      ),
    ),
    again.length || weak.length
      ? h(
          'section.sheet.stack',
          h('h2', 'Patterns worth fixing'),
          again.map(r =>
            h(
              'p',
              h('b', r.lesson.title),
              ` has gone wrong ${r.n} times. `,
              r.lesson.prereq.length
                ? h(
                    'span',
                    'It leans on ',
                    r.lesson.prereq.map((p, i) => [
                      i ? ' and ' : '',
                      h('a', { href: `#lesson--${p}` }, cur.lessons.get(p).title),
                    ]),
                    '. ',
                  )
                : '',
              h('a', { href: `#practice--${r.lesson.id}` }, 'Targeted practice'),
            ),
          ),
          weak.map(w =>
            h(
              'p',
              h('b', w.lesson.title),
              ' may be the missing piece behind ',
              w.from.map(f => cur.lessons.get(f).title).join(' and '),
              '. ',
              h('a', { href: `#lesson--${w.lesson.id}` }, 'Review it'),
            ),
          ),
        )
      : null,
    h(
      'section',
      h('h2', 'Courses'),
      h(
        '.sheet.stack',
        WORLDS.map((w, i) => course(s, w, i)),
      ),
    ),
    h(
      '.two',
      h(
        'section.sheet.stack',
        h('h3', 'Topic mastery'),
        P.MASTERY.map((m, i) =>
          h(
            '.m-row',
            h('span.tag', { class: `m${i}` }, m),
            meter(lv[i] / cur.all.length, m),
            h('b', String(lv[i])),
          ),
        ),
        h('p.soft', 'Finishing a lesson does not raise mastery. Only answers do.'),
      ),
      h(
        'section.sheet.stack',
        h('h3', 'Answers in the last two weeks'),
        h(
          '.week',
          W.map(([d, a]) =>
            h(
              'div',
              { title: `${d.toLocaleDateString()}: ${plural(a, 'answer')}` },
              h('span', a || ''),
              h('i', { style: { height: `${Math.max(a ? 4 : 1, (a / top) * 100)}%` } }),
              h('small', d.getDate()),
            ),
          ),
        ),
      ),
    ),
    s.modes.log?.length
      ? h(
          'section.sheet',
          h('h3', 'Quizzes and challenges'),
          h(
            '.scroll',
            h(
              'table',
              h('tr', h('th', 'Set'), h('th', 'Kind'), h('th', 'Score'), h('th', 'When')),
              s.modes.log
                .slice(0, 10)
                .map(q =>
                  h(
                    'tr',
                    h('td', q.title),
                    h('td', q.kind),
                    h('td', `${Math.round(q.sc * 100)}% of ${q.n}`),
                    h('td', ago(q.t)),
                  ),
                ),
            ),
          ),
        )
      : null,
    ready.length
      ? h(
          'section',
          h('h2', 'Ready for a challenge'),
          h(
            '.grid',
            ready.slice(0, 6).map(l => row(l, 'Proficient, try hard problems', `#quiz--${l.id}--challenge`)),
          ),
        )
      : null,
    h('.row', link('Mistake book', '#mistakes', 'alt'), link('Skill trees', '#skills', 'alt')),
  );
}
