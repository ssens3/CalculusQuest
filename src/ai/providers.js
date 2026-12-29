/**
 * Optional tutor. Each provider is {id, name, ready(): Promise<boolean>, ask({system, messages, onText, signal}): Promise<string>}.
 * No provider is needed for any other part of the app, and none of them may hold an API key in the browser.
 */
const viewer = async () => {
  try {
    return await Promise.race([
      window.claude?.use?.('sample') ?? null,
      new Promise(r => setTimeout(() => r(null), 8000)),
    ]);
  } catch {
    return null;
  }
};
export const PROVIDERS = {
  none: { id: 'none', name: 'Off', ready: async () => false },
  /** Works only where the page is opened inside claude.ai; the viewer is asked for consent and uses their own plan. */
  claude: {
    id: 'claude',
    name: 'Claude (when opened in claude.ai)',
    ready: async () => !!(await viewer()),
    async ask({ system, messages, onText, signal }) {
      const s = await viewer();
      if (!s) throw new Error('The Claude tutor is only available when this page is opened in claude.ai.');
      const [first, ...rest] = messages,
        r = await s([{ role: 'user', content: `${system}\n\n---\n\n${first.content}` }, ...rest], {
          onText: t => onText?.(t.text),
          signal,
          modelTier: 'default',
          cache: false,
        });
      return r.text;
    },
  },
  /** Your own serverless function (see serverless/). The key stays on the server. */
  proxy: {
    id: 'proxy',
    name: 'My own server function',
    ready: async c => /^https:\/\//.test(c?.endpoint ?? ''),
    async ask({ system, messages, onText, signal, endpoint }) {
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ system, messages }),
        signal,
      });
      if (!r.ok) throw new Error(`The tutor server answered with error ${r.status}.`);
      const d = await r.json();
      if (typeof d.text !== 'string') throw new Error('The tutor server sent an unexpected reply.');
      onText?.(d.text);
      return d.text;
    },
  },
};
export function systemPrompt({ lesson, level, weak }) {
  return `You are a patient university mathematics tutor inside a learning game called Calculus Quest.
Learner: level ${level}. ${lesson ? `Current lesson: "${lesson.title}" (${lesson.topics.join(', ')}). They have already covered: ${lesson.pre.join(', ') || 'only school arithmetic'}.` : 'No lesson is open.'}${weak.length ? ` Topics they find hard: ${weak.join(', ')}.` : ''}
Rules:
- Assume nothing beyond what they have covered. Explain every piece of notation the first time you use it.
- Guide with questions and hints. Do not reveal a final answer unless they ask for it outright or have already tried.
- Write maths in LaTeX between single dollar signs, or double dollar signs for display. No other markup than **bold** and simple lists.
- State the conditions of every theorem you use. If you are unsure of a claim, say so and tell them how to check it.
- When asked for practice questions, give the question first and put the worked solution last under "Solution".
- Keep replies short: one idea at a time.`;
}
