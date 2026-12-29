import { h, link, btn, icon, ago, plural, put, fill } from '../ui/dom.js';
import { md, inline } from '../ui/markdown.js';
import { QuestionCard } from '../ui/question.js';
import { pretty } from '../ui/session.js';
import { S, P, cur, store, progress, logAnswer } from '../app.js';
export default function mistakes(el) {
  const s = S(),
    topics = [...new Set(s.mistakes.map(m => m.lesson))]
      .map(id => cur.lessons.get(id))
      .filter(Boolean)
      .sort((a, b) => a.index - b.index),
    sel = h(
      'select',
      { 'aria-label': 'Topic', 'onchange': draw },
      h('option', { value: '' }, 'All topics'),
      topics.map(t => h('option', { value: t.id }, t.title)),
    ),
    st = h(
      'select',
      { 'aria-label': 'Status', 'onchange': draw },
      h('option', { value: 'open' }, 'Still open'),
      h('option', { value: 'fixed' }, 'Fixed'),
      h('option', { value: 'all' }, 'All'),
    ),
    out = h('.stack'),
    top = h('div');
  let cards = [];
  put(
    el,
    h('h1', 'Mistake book'),
    h('p.lead', 'Every wrong answer lands here with its explanation. Solve it again to mark it fixed.'),
  );
  if (!s.mistakes.length) {
    put(
      el,
      h(
        '.sheet',
        h('p', 'Empty so far. When you miss a question, it will be waiting here so you can come back to it.'),
        link('Practise', '#practice'),
      ),
    );
    return;
  }
  put(el, top, h('.row.nowrap', sel, st), out);
  draw();
  function draw() {
    cards.forEach(c => c.destroy());
    cards = [];
    const now = S(),
      rec = P.recurring(now, cur),
      fixed = now.mistakes.filter(m => m.fixed).length,
      L = now.mistakes.filter(
        m =>
          (!sel.value || m.lesson === sel.value) &&
          (st.value === 'all' || (st.value === 'fixed') === !!m.fixed),
      );
    fill(
      top,
      h(
        '.sheet.stack',
        h('p', h('b', `${fixed} of ${now.mistakes.length} fixed.`)),
        rec.map(r =>
          h(
            'p',
            `You keep missing `,
            h('b', r.lesson.title),
            ` (${plural(r.n, 'time')}). `,
            r.lesson.prereq.length
              ? h(
                  'span',
                  'Review ',
                  r.lesson.prereq.map((p, i) => [
                    i ? ', ' : '',
                    h('a', { href: `#lesson--${p}` }, cur.lessons.get(p).title),
                  ]),
                  ' first, then try ',
                )
              : 'Try ',
            h('a', { href: `#practice--${r.lesson.id}` }, 'targeted exercises'),
            '.',
          ),
        ),
      ),
    );
    fill(
      out,
      ...(L.length
        ? L.slice(0, 60).map(m => {
            const l = cur.lessons.get(m.lesson),
              box = h('div'),
              item = h(
                'details.sheet.mis',
                h(
                  'summary',
                  h(
                    'span',
                    h('b', l?.title ?? 'Question'),
                    h(
                      'span.soft',
                      ` ${ago(m.now)}${m.times > 1 ? `, missed ${m.times} times` : ''}${m.before ? `, ${plural(m.before, 'earlier mistake')} on this topic` : ''}`,
                    ),
                  ),
                  m.fixed ? icon('check') : null,
                ),
                h('.prose', { html: md(m.q.prompt) }),
                h('p', h('b', 'You answered: '), h('span', { html: inline(pretty(m.given)) })),
                h('p', h('b', 'Correct answer: '), h('span', { html: inline(m.expected ?? '') })),
                h('.prose', { html: md(m.q.explain ?? '') }),
                h(
                  '.row',
                  btn(
                    'Retry this question',
                    () => {
                      const c = QuestionCard(
                        { ...m.q, id: `${m.q.id}~retry${Date.now()}`, generated: true },
                        {
                          onresult: r => {
                            logAnswer({ ...m.q, id: `${m.q.id}~retry`, generated: true }, r, {});
                            if (r.score > 0.999)
                              progress(x => {
                                x.mistakes.find(y => y.id === m.id).fixed = Date.now();
                              });
                          },
                        },
                      );
                      cards.push(c);
                      fill(box, c.el);
                    },
                    'small',
                  ),
                  l ? link('More like this', `#practice--${l.id}`, 'small alt') : null,
                  l ? link('Open the lesson', `#lesson--${l.id}`, 'small alt') : null,
                  btn(
                    'Remove',
                    () => {
                      store.update(x => {
                        x.mistakes = x.mistakes.filter(y => y.id !== m.id);
                      });
                      draw();
                    },
                    'small alt',
                  ),
                ),
                box,
              );
            return item;
          })
        : [
            h(
              '.sheet',
              h(
                'p',
                st.value === 'open' ? 'Nothing open here. Well mended.' : 'Nothing to show for this filter.',
              ),
            ),
          ]),
    );
  }
  return () => cards.forEach(c => c.destroy());
}
