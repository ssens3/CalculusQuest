import { h, btn, link, icon, put, fill } from '../ui/dom.js';
import { md } from '../ui/markdown.js';
import { S, P, cur, store } from '../app.js';
import { PROVIDERS, systemPrompt } from '../ai/providers.js';
import { loadLesson } from '../content/index.js';
const ASK = [
  [
    'Explain it more simply',
    'Explain the main idea of this lesson again in simpler language, with one everyday comparison.',
  ],
  ['Another way to see it', 'Give me a different explanation of this lesson from the one in a textbook.'],
  [
    'A hint, not the answer',
    'I am stuck on a problem from this lesson. Ask me what I have tried, then give one hint.',
  ],
  ['Check my working', 'I will paste my solution. Find the first mistake, if there is one, and explain it.'],
  [
    'Practice questions',
    'Write three practice questions on this lesson, easy to hard, with solutions at the end.',
  ],
  [
    'Help with a proof',
    'Help me prove the main theorem of this lesson, one step at a time, by asking me questions.',
  ],
  ['Where is it used?', 'Give me one realistic use of this lesson outside mathematics, with numbers.'],
];
export default async function tutor(el) {
  const s = S(),
    id = s.recentLessons[0],
    L = id && cur.lessons.get(id),
    pid = s.settings.aiProvider;
  put(el, h('h1', 'Tutor'));
  const prov = PROVIDERS[pid] ?? PROVIDERS.none,
    inClaude = !!window.claude?.use;
  async function helpNow(box) {
    if (!L) {
      put(box, h('p', 'Open a lesson first, and its key points will be collected here.'));
      return;
    }
    const f = await loadLesson(id);
    put(
      box,
      h('h2', `Help with ${L.title}`),
      h('div.prose', { html: md(f.sections.intuition) }),
      h('h3', 'Watch out for'),
      h('div.prose', { html: md(f.sections.mistakes) }),
      h(
        '.row',
        link('Worked examples', `#lesson--${id}--examples`),
        link('Practise it', `#practice--${id}`, 'alt'),
        link('See its formulas', '#formulas', 'alt'),
      ),
    );
  }
  if (pid === 'none' || !(await prov.ready({ endpoint: s.settings.aiEndpoint }))) {
    const box = h('.sheet.stack');
    put(
      el,
      h(
        '.sheet.stack',
        h(
          'p',
          pid === 'none'
            ? 'The AI tutor is off. The whole course works without it: every question already has hints and a worked solution.'
            : 'The tutor you chose cannot be reached right now. Check it in Options.',
        ),
        h(
          '.row',
          inClaude && pid !== 'claude'
            ? btn('Turn on the Claude tutor', () => {
                store.update(x => {
                  x.settings.aiProvider = 'claude';
                });
                fill(el);
                tutor(el);
              })
            : null,
          link('Tutor options', '#options', 'alt'),
        ),
      ),
      box,
    );
    await helpNow(box);
    return;
  }
  const log = h('.chat', { 'aria-live': 'polite' }),
    t = h('textarea', {
      'rows': 3,
      'placeholder': 'Ask about this lesson, or paste your working',
      'aria-label': 'Message to the tutor',
    }),
    msgs = [];
  let ctl = null;
  const send = async text => {
    if (!text.trim() || ctl) return;
    msgs.push({ role: 'user', content: text });
    put(log, h('.msg.me', { html: md(text) }));
    t.value = '';
    const out = h('.msg.ai', h('p.soft', 'Thinking…'));
    put(log, out);
    out.scrollIntoView({ block: 'nearest' });
    ctl = new AbortController();
    go.textContent = 'Stop';
    try {
      const r = await prov.ask({
        system: systemPrompt({
          lesson: L && {
            ...L,
            pre: [...new Set(cur.all.filter(x => P.cleared(S(), x.id)).map(x => x.title))].slice(-25),
          },
          level: P.levelInfo(P.totalXp(S())).level,
          weak: P.reviewQueue(S(), cur)
            .slice(0, 5)
            .map(x => x.lesson.title),
        }),
        messages: msgs,
        onText: x => {
          out.innerHTML = md(x);
        },
        signal: ctl.signal,
        endpoint: s.settings.aiEndpoint,
      });
      out.innerHTML = md(r);
      msgs.push({ role: 'assistant', content: r });
    } catch (e) {
      msgs.pop();
      fill(
        out,
        h('p', e.name === 'AbortError' ? 'Stopped.' : `The tutor could not answer. ${e.message ?? ''}`),
      );
    } finally {
      ctl = null;
      go.textContent = 'Ask';
    }
  };
  const go = btn('Ask', () => (ctl ? ctl.abort() : send(t.value)));
  t.addEventListener('keydown', e => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send(t.value);
  });
  put(
    el,
    h(
      'p.lead',
      L
        ? h('span', 'Talking about ', h('a', { href: `#lesson--${id}` }, L.title), '.')
        : 'Open a lesson first for more focused help.',
    ),
    h(
      '.warn',
      h(
        'p',
        'AI answers are not checked and can be wrong. They never change the course, your XP or your mastery. Trust the lesson if the two disagree.',
      ),
    ),
    h(
      '.chips',
      ASK.map(([a, b]) => h('button', { type: 'button', onclick: () => send(b) }, a)),
    ),
    log,
    h('.sheet.stack', t, go),
  );
  return () => ctl?.abort();
}
