/** Runs a sequence of questions and reports the results. Used by lessons, practice, quizzes, challenges and reviews. */
import { h, btn, icon, meter, plural, fill } from './dom.js';
import { QuestionCard, answerText } from './question.js';
import { inline, md } from './markdown.js';
import { logAnswer, lessonOf, itemCount, spendItem, ITEMS } from '../app.js';
/**
 * opts: {total|null, next(i), mode, hints, deferred, retry, seconds, title, onfinish(results), onquit, showTopic, feedLog}
 */
export function runSession(el, o) {
  const results = [];
  let i = 0,
    card = null,
    timer = 0,
    left = o.seconds ?? 0,
    stopped = false;
  const bar = h('.s-bar'),
    body = h('.s-body');
  fill(el, bar, body);
  const clock = h('span.pill'),
    lens = o.items
      ? h('button.btn.small.alt', {
          type: 'button',
          onclick: () => {
            if (itemCount('lens') > 0 && card?.eliminate()) {
              spendItem('lens');
              items();
            }
          },
        })
      : null;
  const items = () => {
    if (lens) {
      fill(lens, icon('eye'), `Lens (${itemCount('lens')})`);
      lens.disabled = !itemCount('lens');
    }
  };
  items();
  const head = () =>
    fill(
      bar,
      h(
        '.row.between',
        h('b', o.title),
        h(
          '.row',
          lens,
          o.seconds ? clock : null,
          o.onquit
            ? btn(o.total ? 'Leave' : 'Finish', () => (o.total ? (stop(), o.onquit()) : end()), 'alt small')
            : null,
        ),
      ),
      o.total
        ? meter(i / o.total, 'Progress through this set')
        : h(
            'p.soft',
            results.length
              ? `${results.filter(r => r.score > 0.99).length} of ${results.length} right on the first try`
              : 'Keep going as long as you like.',
          ),
    );
  const stop = () => {
    stopped = true;
    clearInterval(timer);
    card?.destroy();
  };
  if (o.seconds)
    timer = setInterval(() => {
      left--;
      clock.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
      if (left <= 0) end(true);
    }, 1000);
  async function step() {
    if (stopped) return;
    if (o.total && i >= o.total) return end();
    head();
    const q = await o.next(i);
    if (stopped) return;
    if (!q) return end();
    let locked = false;
    card = QuestionCard(q, {
      hints: o.hints ?? Infinity,
      deferred: o.deferred,
      retry: o.retry ?? true,
      number: [
        o.total ? `Question ${i + 1} of ${o.total}` : `Question ${i + 1}`,
        o.showTopic !== false ? lessonOf(q.lesson)?.title : null,
      ]
        .filter(Boolean)
        .join(': '),
      onhint: o.onhint,
      nextLabel: o.total && i + 1 >= o.total ? 'See results' : 'Next question',
      onresult: r => {
        if (locked) return;
        locked = true;
        const out = o.nolog ? { xp: 0 } : logAnswer(q, r, { mode: o.mode });
        results.push({ q, ...r, xp: out.xp });
        o.onanswer?.(r, q, out);
      },
      onnext: () => {
        i++;
        step();
      },
    });
    fill(body, card.el);
    card.focus?.();
    body.scrollIntoView?.({ block: 'nearest' });
  }
  function end(timeUp) {
    if (stopped) return;
    stop();
    const res = [...results];
    if (o.deferred && o.total) while (res.length < o.total) res.push({ q: null, score: 0, skipped: true });
    o.onfinish?.(res, { timeUp });
  }
  step();
  return stop;
}
export const scoreOf = r => (r.length ? r.reduce((a, x) => a + x.score, 0) / r.length : 0);
export function resultsView(res, { title, lines = [], actions = [], timeUp, review = true } = {}) {
  const sc = scoreOf(res),
    xp = res.reduce((a, r) => a + (r.xp ?? 0), 0),
    by = {};
  for (const r of res) if (r.q?.lesson) (by[r.q.lesson] ??= []).push(r.score);
  return h(
    '.sheet.stack.results',
    h('h2', title),
    timeUp ? h('p', 'Time ran out. Unanswered questions count as missed.') : null,
    h(
      '.res-top',
      h(
        'div',
        h('b.huge', `${Math.round(sc * 100)}%`),
        h(
          'span.soft',
          `${res.filter(r => r.score > 0.99).length} of ${plural(res.length, 'question')} fully right`,
        ),
      ),
      xp ? h('div', h('b.huge', `+${xp}`), h('span.soft', 'XP earned')) : null,
    ),
    lines.map(l => h('p', { html: inline(l) })),
    Object.keys(by).length > 1
      ? h(
          'div',
          h('h3', 'By topic'),
          h(
            'table',
            Object.entries(by).map(([id, s]) =>
              h(
                'tr',
                h('td', h('a', { href: `#lesson--${id}` }, lessonOf(id)?.title ?? id)),
                h('td', `${Math.round((s.reduce((a, b) => a + b, 0) / s.length) * 100)}%`),
              ),
            ),
          ),
        )
      : null,
    h('.row', actions),
    review && res.some(r => r.q)
      ? h(
          'details',
          { open: sc < 0.7 },
          h('summary', 'Review every question'),
          res
            .filter(r => r.q)
            .map((r, i) =>
              h(
                '.rev',
                { class: r.score > 0.99 ? 'ok' : 'no' },
                h('div', { html: md(r.q.prompt) }),
                h('p', h('b', 'Your answer: '), h('span', { html: inline(pretty(r.given)) })),
                r.score > 0.99
                  ? null
                  : h('p', h('b', 'Answer: '), h('span', { html: inline(answerText(r.q)) })),
                h('div', { html: md(r.q.explain ?? '') }),
              ),
            ),
        )
      : null,
  );
}
/** Learner input may be raw text or LaTeX from the equation editor. */
export const pretty = g => (!g ? 'no answer' : /\\[a-z]/.test(g) && !g.includes('$') ? `$${g}$` : g);
