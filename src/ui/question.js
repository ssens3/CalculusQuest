/**
 * Renders and grades every question type.
 * createQuestion(q, {seed}) -> {el, grade(): {status, score, message}, given(): string, reveal(), lock()}
 * status is 'correct' | 'incorrect' | 'partial' | 'invalid' | 'close' | 'unsure'.
 */
import { h, icon, shuffle, put, fill } from './dom.js';
import { md, inline, math } from './markdown.js';
import { MathInput } from './mathinput.js';
import { checkAnswer, previewTex, classify } from '../math/evaluator.js';
import { mountViz } from '../viz/index.js';

const rngOf = seed => {
  let x = 0;
  for (const c of String(seed)) x = (x * 31 + c.charCodeAt(0)) >>> 0;
  return () => {
    x = (x + 0x6d2b79f5) >>> 0;
    let t = Math.imul(x ^ (x >>> 15), 1 | x);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
const ansTex = a => {
  const k = classify(a);
  if (k === 'word') return a;
  const t = previewTex(a, true);
  return t ? `$${t}$` : a;
};
export const answerText = q => {
  switch (q.type) {
    case 'mc':
    case 'multi':
      return q.choices
        .filter(c => c.ok)
        .map(c => c.t)
        .join('; ');
    case 'tf':
      return q.answers[0][0] === 'true' ? 'True' : 'False';
    case 'num':
    case 'expr':
      return ansTex(q.answers[0][0]) + (q.opts?.constant ? ' $+\\,C$' : '');
    case 'blank':
      return q.answers.map(a => ansTex(a[0])).join(', ');
    case 'match':
      return q.pairs.map(p => `${p[0]} → ${p[1]}`).join('; ');
    case 'order':
    case 'proof':
      return q.steps.map((s, i) => `(${i + 1}) ${s}`).join(' ');
    case 'error':
      return `Line ${q.bad + 1}: ${q.why}`;
    case 'graph':
      return q.choices
        ? answerText({ ...q, type: q.choices.filter(c => c.ok).length > 1 ? 'multi' : 'mc' })
        : answerText({ ...q, type: 'num' });
    case 'steps':
      return q.parts.map((p, i) => `(${i + 1}) ${answerText(p)}`).join(' ');
  }
};
const right = { status: 'correct', score: 1 },
  wrong = m => ({ status: 'incorrect', score: 0, message: m });

function choices(q, multi, seed) {
  const list = q.type === 'tf' || q.opts?.fixed ? q.choices : shuffle(q.choices, rngOf(seed)),
    name = `q${Math.random().toString(36).slice(2)}`;
  const rows = list.map(c => {
    const inp = h('input', { type: multi ? 'checkbox' : 'radio', name });
    const why = h('.why', { hidden: true });
    return { c, inp, why, el: h('label.choice', inp, h('.choice-t', { html: inline(c.t) }), why) };
  });
  const picked = () => rows.filter(r => r.inp.checked);
  const explain = (r, on = true) => {
    r.why.hidden = !on;
    if (on) {
      r.why.innerHTML = `<b>${r.c.ok ? 'Correct.' : 'Not this one.'}</b> ${inline(r.c.why ?? '')}`;
      r.el.classList.add(r.c.ok ? 'ok' : 'no');
    } else r.el.classList.remove('ok', 'no');
  };
  return {
    el: h(
      'fieldset.choices',
      h(
        'legend',
        { class: multi ? 'note' : 'sr' },
        multi ? 'Select every correct answer. More than one may be right.' : 'Choose one answer',
      ),
      rows.map(r => r.el),
    ),
    given: () =>
      picked()
        .map(r => r.c.t)
        .join('; '),
    grade() {
      const p = picked();
      if (!p.length)
        return { status: 'invalid', message: multi ? 'Tick at least one box.' : 'Choose an answer first.' };
      if (!multi) {
        if (p[0].c.ok) return right;
        return wrong();
      }
      const good = p.filter(r => r.c.ok).length,
        bad = p.length - good,
        need = rows.filter(r => r.c.ok).length;
      if (good === need && !bad) return right;
      const score = Math.max(0, (good - bad) / need);
      return {
        status: score > 0 ? 'partial' : 'incorrect',
        score,
        message: [
          bad && `${bad} of your choices ${bad === 1 ? 'does' : 'do'} not belong.`,
          good < need && 'At least one correct answer is still missing.',
        ]
          .filter(Boolean)
          .join(' '),
      };
    },
    mark() {
      if (!multi) picked().forEach(r => explain(r));
    },
    clear() {
      rows.forEach(r => explain(r, false));
    },
    reveal() {
      rows.forEach(r => explain(r));
    },
    lock(d = true) {
      rows.forEach(r => {
        r.inp.disabled = d;
      });
    },
    eliminate() {
      const w = rows.filter(r => !r.c.ok && !r.inp.disabled && !r.inp.checked);
      if (rows.filter(r => !r.inp.disabled).length <= 2 || !w.length) return false;
      const r = w[0];
      r.inp.disabled = true;
      r.el.classList.add('gone');
      return true;
    },
  };
}
function entry(q, onenter) {
  const vec = classify(q.answers[0][0]),
    ph =
      {
        vector: 'like <1, 2, 3>',
        set: 'separate values with commas',
        interval: 'like (-1, 3]',
        word: 'a value, or DNE',
      }[vec] ?? (q.type === 'expr' ? 'Type an expression' : 'Type a number or exact value');
  const m = MathInput({ placeholder: q.opts?.ph?.replaceAll('_', ' ') ?? ph, onenter });
  return {
    el: h('div', m.el),
    given: () => m.value,
    grade() {
      const r = checkAnswer(m.value, q.answers[0], q.opts);
      return { ...r, score: r.status === 'correct' ? 1 : 0 };
    },
    reveal() {},
    lock: d => m.disable(d ?? true),
    focus: m.focus,
  };
}
function blanks(q, onenter) {
  const parts = q.prompt.split('___'),
    ins = q.answers.map((a, i) =>
      h('input.blank', {
        'type': 'text',
        'autocomplete': 'off',
        'spellcheck': 'false',
        'aria-label': `Blank ${i + 1}`,
        'size': Math.max(6, Math.min(16, a[0].length + 3)),
        'onkeydown': e => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onenter?.();
          }
        },
      }),
    );
  const el = h('p.blank-text');
  parts.forEach((p, i) => {
    put(el, h('span', { html: inline(p) }));
    if (ins[i]) put(el, ins[i]);
  });
  const words = a => a.every(x => /^[a-z][a-z -]{3,}$/i.test(x));
  return {
    el,
    given: () => ins.map(i => i.value || '—').join(', '),
    grade() {
      if (ins.some(i => !i.value.trim())) return { status: 'invalid', message: 'Fill in every blank.' };
      let ok = 0;
      for (let i = 0; i < ins.length; i++) {
        const a = q.answers[i],
          v = ins[i].value.trim();
        let r;
        if (words(a))
          r = {
            status: a.some(x => x.toLowerCase() === v.toLowerCase().replace(/\s+/g, ' '))
              ? 'correct'
              : 'incorrect',
          };
        else r = checkAnswer(v, a, q.opts);
        if (r.status === 'invalid' || r.status === 'close')
          return { ...r, message: `Blank ${i + 1}: ${r.message}` };
        ins[i].classList.toggle('no', r.status !== 'correct');
        ins[i].classList.toggle('ok', r.status === 'correct');
        if (r.status === 'correct') ok++;
      }
      return ok === ins.length
        ? right
        : {
            status: ok ? 'partial' : 'incorrect',
            score: ok / ins.length,
            message: `${ok} of ${ins.length} blanks right.`,
          };
    },
    clear() {
      ins.forEach(i => i.classList.remove('ok', 'no'));
    },
    reveal() {},
    lock(d = true) {
      ins.forEach(i => {
        i.disabled = d;
      });
    },
  };
}
function matching(q, seed) {
  const r = rngOf(seed),
    rights = shuffle(
      q.pairs.map((p, i) => ({ t: p[1], i })),
      r,
    ),
    lefts = shuffle(
      q.pairs.map((p, i) => ({ t: p[0], i })),
      r,
    ),
    got = new Map();
  let active = 0;
  const L = lefts.map((l, k) =>
    h(
      'button.tile',
      {
        type: 'button',
        onclick: () => {
          active = k;
          draw();
        },
      },
      h('span', { html: inline(l.t) }),
      h('span.slot'),
    ),
  );
  const R = rights.map((x, k) =>
    h(
      'button.tile',
      {
        type: 'button',
        onclick: () => {
          for (const [a, b] of got) if (b === k) got.delete(a);
          got.set(active, k);
          const n = lefts.findIndex((_, i) => !got.has(i));
          if (n >= 0) active = n;
          draw();
        },
      },
      h('span.key', String.fromCharCode(65 + k)),
      h('span', { html: inline(x.t) }),
    ),
  );
  function draw() {
    L.forEach((b, k) => {
      b.classList.toggle('on', k === active);
      b.setAttribute('aria-pressed', String(k === active));
      b.querySelector('.slot').textContent = got.has(k) ? String.fromCharCode(65 + got.get(k)) : '?';
    });
    R.forEach((b, k) => b.classList.toggle('used', [...got.values()].includes(k)));
  }
  draw();
  return {
    el: h(
      'div',
      h('p.note', 'Pick an item on the left, then its partner on the right.'),
      h('.match', h('.match-c', L), h('.match-c', R)),
    ),
    given: () => lefts.map((l, k) => `${l.t} → ${got.has(k) ? rights[got.get(k)].t : '—'}`).join('; '),
    grade() {
      if (got.size < lefts.length) return { status: 'invalid', message: 'Match every item first.' };
      let ok = 0;
      lefts.forEach((l, k) => {
        const good = q.pairs[l.i][1] === rights[got.get(k)].t;
        L[k].classList.toggle('ok', good);
        L[k].classList.toggle('no', !good);
        if (good) ok++;
      });
      return ok === lefts.length
        ? right
        : {
            status: ok ? 'partial' : 'incorrect',
            score: ok / lefts.length,
            message: `${ok} of ${lefts.length} pairs right.`,
          };
    },
    clear() {
      L.forEach(b => b.classList.remove('ok', 'no'));
    },
    reveal() {},
    lock(d = true) {
      [...L, ...R].forEach(b => {
        b.disabled = d;
      });
    },
  };
}
function ordering(q, seed) {
  const items = shuffle(
      [
        ...q.steps.map((t, i) => ({ t, i })),
        ...(q.distractors ?? []).map(d => ({ t: d.t, why: d.why, i: -1 })),
      ],
      rngOf(seed),
    ),
    seq = [],
    note = h('.why', { hidden: true });
  const pool = h('.pool', { 'aria-label': 'Available steps' }),
    line = h('ol.seq', { 'aria-label': 'Your order' });
  let locked = false;
  function draw() {
    fill(
      pool,
      ...items
        .filter(x => !seq.includes(x))
        .map(x =>
          h('button.tile', {
            type: 'button',
            disabled: locked,
            onclick: () => {
              seq.push(x);
              draw();
            },
            html: inline(x.t),
          }),
        ),
    );
    if (!pool.children.length) put(pool, h('p.soft', 'Every step is placed.'));
    fill(
      line,
      ...seq.map((x, k) =>
        h(
          'li',
          { class: x.mark ?? '' },
          h('span', { html: inline(x.t) }),
          h(
            'span.row.seq-b',
            h(
              'button.icon-btn',
              {
                'type': 'button',
                'disabled': locked || !k,
                'aria-label': 'Move up',
                'onclick': () => {
                  [seq[k - 1], seq[k]] = [seq[k], seq[k - 1]];
                  draw();
                },
              },
              icon('left'),
            ),
            h(
              'button.icon-btn',
              {
                'type': 'button',
                'disabled': locked,
                'aria-label': 'Take out',
                'onclick': () => {
                  seq.splice(k, 1);
                  draw();
                },
              },
              icon('cross'),
            ),
          ),
        ),
      ),
    );
    if (!seq.length) put(line, h('li.empty', 'Tap steps in the order they should happen.'));
  }
  draw();
  return {
    el: h(
      'div',
      h(
        'p.note',
        q.distractors?.length
          ? 'At least one of the steps below is false or does not belong.'
          : 'Put the steps in a valid order.',
      ),
      line,
      pool,
      note,
    ),
    given: () => seq.map((x, i) => `(${i + 1}) ${x.t}`).join(' '),
    grade() {
      if (!seq.length) return { status: 'invalid', message: 'Place some steps first.' };
      const badD = seq.find(x => x.i < 0);
      let ok = 0;
      const want = q.steps;
      seq.forEach((x, k) => {
        const good = x.i === k || (x.i >= 0 && want[x.i] === want[k]);
        x.mark = good ? 'ok' : 'no';
        if (good) ok++;
      });
      draw();
      if (badD?.why) {
        note.hidden = false;
        note.innerHTML = `<b>One step does not belong.</b> ${inline(badD.why)}`;
      }
      if (ok === want.length && seq.length === want.length) return right;
      return {
        status: ok >= want.length / 2 ? 'partial' : 'incorrect',
        score: Math.max(0, ok / want.length - (badD ? 0.25 : 0)),
        message:
          seq.length < want.length && ok === seq.length
            ? 'Good so far, but the argument is not finished.'
            : `The first ${seq.findIndex(x => x.mark === 'no')} steps are in place. Look at what follows.`,
      };
    },
    clear() {
      items.forEach(x => {
        x.mark = null;
      });
      note.hidden = true;
      draw();
    },
    reveal() {
      seq.splice(0, seq.length, ...items.filter(x => x.i >= 0).sort((a, b) => a.i - b.i));
      seq.forEach(x => {
        x.mark = 'ok';
      });
      draw();
    },
    lock(d = true) {
      locked = d;
      draw();
    },
  };
}
function errorLine(q) {
  const name = `e${Math.random()}`,
    rows = q.steps.map((s, i) => {
      const inp = h('input', { type: 'radio', name });
      return {
        i,
        inp,
        el: h('label.choice', inp, h('span.key', i + 1), h('.choice-t', { html: inline(s) })),
      };
    }),
    why = h('.why', { hidden: true });
  const show = () => {
    rows[q.bad].el.classList.add('no');
    why.hidden = false;
    why.innerHTML = `<b>Line ${q.bad + 1} is where it goes wrong.</b> ${inline(q.why)}`;
  };
  return {
    el: h(
      'fieldset.choices',
      h('legend.note', 'Exactly one line contains the first mistake. Select it.'),
      rows.map(r => r.el),
      why,
    ),
    given: () => {
      const r = rows.find(r => r.inp.checked);
      return r ? `Line ${r.i + 1}` : '';
    },
    grade() {
      const r = rows.find(r => r.inp.checked);
      if (!r) return { status: 'invalid', message: 'Select a line first.' };
      if (r.i === q.bad) {
        show();
        return right;
      }
      return wrong(
        `Line ${r.i + 1} follows correctly from what comes before it${r.i > q.bad ? ', but an earlier line is already wrong' : ''}.`,
      );
    },
    reveal: show,
    lock(d = true) {
      rows.forEach(r => {
        r.inp.disabled = d;
      });
    },
  };
}
function multistep(q, seed) {
  const parts = q.parts.map((p, i) => ({
      p,
      w: widget(p, `${seed}.${i}`),
      score: 0,
      done: false,
      el: null,
      msg: h('.part-msg'),
    })),
    scores = [];
  let cur = 0,
    finish = null;
  const el = h(
    'ol.parts',
    parts.map((x, i) => {
      const check = h(
        'button.btn.small',
        {
          type: 'button',
          onclick: () => {
            const r = x.w.grade();
            x.w.clear && r.status !== 'correct' && 0;
            if (r.status === 'invalid' || r.status === 'close') {
              x.msg.innerHTML = inline(r.message ?? '');
              return;
            }
            x.tries = (x.tries ?? 0) + 1;
            const ok = r.status === 'correct';
            if (!ok && x.tries < 2) {
              x.msg.innerHTML = `<b>Not yet.</b> ${inline(r.message ?? '')} ${x.p.hints ? 'Hint: ' + inline(x.p.hints[0]) : ''} One more try.`;
              return;
            }
            scores[i] = ok ? (x.tries === 1 ? 1 : 0.5) : 0;
            x.w.reveal();
            x.w.lock();
            check.remove();
            x.msg.className = `part-msg ${ok ? 'ok' : 'no'}`;
            x.msg.innerHTML = `<b>${ok ? 'Right.' : `The answer is ${inline(answerText(x.p))}.`}</b> ${inline(x.p.explain ?? '')}`;
            cur = i + 1;
            if (parts[cur]) {
              parts[cur].el.hidden = false;
              parts[cur].w.focus?.();
            } else finish?.();
          },
        },
        'Check this step',
      );
      return (x.el = h(
        'li',
        { hidden: i > 0 },
        h('.prompt', { html: md(x.p.prompt) }),
        x.w.el,
        h('.row', check),
        x.msg,
      ));
    }),
  );
  return {
    el,
    selfPaced: true,
    onfinish: f => {
      finish = f;
    },
    given: () => parts.map((x, i) => `(${i + 1}) ${x.w.given() || '—'}`).join(' '),
    grade() {
      if (cur < parts.length) return { status: 'invalid', message: 'Finish each step first.' };
      const s = scores.reduce((a, b) => a + b, 0) / parts.length;
      return s > 0.999
        ? right
        : {
            status: s > 0 ? 'partial' : 'incorrect',
            score: s,
            message: `You earned ${Math.round(s * 100)}% of this problem.`,
          };
    },
    reveal() {
      parts.forEach((x, i) => {
        x.el.hidden = false;
        if (i >= cur) {
          x.w.reveal();
          x.msg.innerHTML = `<b>Answer: ${inline(answerText(x.p))}.</b> ${inline(x.p.explain ?? '')}`;
        }
      });
      cur = parts.length;
    },
    lock() {
      parts.forEach(x => x.w.lock());
    },
  };
}
function widget(q, seed, onenter) {
  switch (q.type) {
    case 'mc':
      return choices(q, false, seed);
    case 'multi':
      return choices(q, true, seed);
    case 'tf': {
      const v = q.answers[0][0] === 'true';
      return choices(
        {
          type: 'tf',
          choices: [
            { t: 'True', ok: v, why: v ? '' : q.explain },
            { t: 'False', ok: !v, why: v ? q.explain : '' },
          ],
        },
        false,
        seed,
      );
    }
    case 'num':
    case 'expr':
      return entry(q, onenter);
    case 'blank':
      return blanks(q, onenter);
    case 'match':
      return matching(q, seed);
    case 'order':
    case 'proof':
      return ordering(q, seed);
    case 'error':
      return errorLine(q);
    case 'graph':
      return q.choices ? choices(q, q.choices.filter(c => c.ok).length > 1, seed) : entry(q, onenter);
    case 'steps':
      return multistep(q, seed);
  }
}
export function createQuestion(q, { seed = q.id, onenter } = {}) {
  const w = widget(q, seed, onenter),
    cleanups = [],
    el = h('.question', { 'data-q': q.id });
  if (q.type !== 'blank') put(el, h('.prompt', { html: md(q.prompt) }));
  if (q.viz) {
    const v = h('.viz-slot');
    put(el, v);
    cleanups.push(mountViz(v, q.viz, { compact: true }));
  }
  put(el, w.el);
  return { ...w, el, destroy: () => cleanups.forEach(c => c()) };
}

/** A question with its buttons, hints and feedback. onresult fires once per question, on the first graded attempt. */
export function QuestionCard(
  q,
  {
    hints = Infinity,
    onhint,
    onresult,
    onnext,
    nextLabel = 'Next',
    deferred = false,
    retry = true,
    number,
  } = {},
) {
  let used = 0,
    graded = false,
    over = false;
  const fb = h('.feedback', { 'aria-live': 'polite' }),
    hintBox = h('.hints'),
    foot = h('.row.q-foot');
  const c = createQuestion(q, { onenter: () => go() });
  const check = h(
      'button.btn',
      { type: 'button', onclick: () => go() },
      deferred ? 'Save answer' : 'Check answer',
    ),
    next = h(
      'button.btn.hot',
      {
        type: 'button',
        hidden: true,
        onclick: () => {
          c.destroy();
          onnext?.();
        },
      },
      nextLabel,
    );
  const again = h(
    'button.btn.alt',
    {
      type: 'button',
      hidden: true,
      onclick: () => {
        c.clear?.();
        fill(fb);
        again.hidden = show.hidden = true;
        check.hidden = false;
      },
    },
    'Try again',
  );
  const show = h(
    'button.btn.alt',
    { type: 'button', hidden: true, onclick: () => finish(true) },
    'Show solution',
  );
  const hintB =
    q.hints?.length && !deferred
      ? h('button.btn.alt', {
          type: 'button',
          onclick: () => {
            if (used >= q.hints.length || used >= hints) return;
            if (onhint && onhint() === false) return;
            put(hintBox, h('.hint', icon('hint'), h('div', { html: inline(q.hints[used]) })));
            used++;
            label();
          },
        })
      : null;
  function label() {
    if (!hintB) return;
    const left = q.hints.length - used;
    hintB.disabled = !left || used >= hints;
    hintB.textContent = left ? `Hint (${left} left)` : 'No more hints';
  }
  label();
  const solution = () => {
    const parts = [];
    if (!['mc', 'multi', 'tf', 'error', 'steps'].includes(q.type) && !(q.type === 'graph' && q.choices))
      parts.push(`<p><b>Answer:</b> ${inline(answerText(q))}</p>`);
    if (q.explain) parts.push(md(q.explain));
    return parts.join('');
  };
  function say(kind, title, body) {
    fb.className = `feedback ${kind}`;
    fb.innerHTML = `<h4>${title}</h4>${body ?? ''}`;
  }
  function finish(gaveUp) {
    over = true;
    c.reveal();
    c.lock();
    check.hidden = again.hidden = show.hidden = true;
    next.hidden = !onnext;
    if (hintB) hintB.hidden = true;
    if (gaveUp) say('info', 'Worked answer', solution());
    if (onnext) next.focus({ preventScroll: true });
  }
  function report(r) {
    if (graded) return;
    graded = true;
    onresult?.({ ...r, hints: used, given: c.given(), expected: answerText(q) });
  }
  function go() {
    if (over) return;
    const r = c.grade();
    if (r.status === 'invalid' || r.status === 'close') {
      say('info', r.status === 'close' ? 'Almost' : 'Not graded yet', `<p>${inline(r.message ?? '')}</p>`);
      return;
    }
    if (r.status === 'unsure') {
      say('info', 'Compare for yourself', `<p>${inline(r.message)}</p>${solution()}`);
      c.lock();
      check.hidden = true;
      if (hintB) hintB.hidden = true;
      const done = ok => {
        report({ status: ok ? 'correct' : 'incorrect', score: ok ? 1 : 0, self: true });
        over = true;
        next.hidden = !onnext;
        pick.remove();
      };
      const pick = h(
        '.row',
        h('button.btn.small', { type: 'button', onclick: () => done(true) }, 'Mine is equivalent'),
        h('button.btn.small.alt', { type: 'button', onclick: () => done(false) }, 'Mine is different'),
      );
      put(fb, pick);
      return;
    }
    if (deferred) {
      report(r);
      over = true;
      c.lock();
      c.clear?.();
      c.destroy();
      onnext?.();
      return;
    }
    const first = !graded;
    report(r);
    if (r.status === 'correct') {
      say(
        'good',
        first ? 'Correct' : 'Correct now',
        `${r.message ? `<p>${inline(r.message)}</p>` : ''}${solution()}`,
      );
      finish(false);
    } else if (!retry || c.selfPaced) {
      say(
        r.status === 'partial' ? 'part' : 'bad',
        r.status === 'partial' ? 'Partly right' : 'Not right',
        `${r.message ? `<p>${inline(r.message)}</p>` : ''}${solution()}`,
      );
      finish(false);
    } else {
      c.mark?.();
      say(
        r.status === 'partial' ? 'part' : 'bad',
        r.status === 'partial' ? 'Partly right' : 'Not right',
        `<p>${inline(r.message ?? (q.hints?.length && used < q.hints.length ? 'Take a hint if you need one, then try again.' : 'Look at it once more, or read the solution.'))}</p>`,
      );
      check.hidden = true;
      again.hidden = show.hidden = false;
    }
  }
  if (c.selfPaced) {
    check.hidden = true;
    c.onfinish(() => go());
  }
  add(foot, [check, again, show, hintB, next]);
  const D = ['', 'Easy', 'Medium', 'Hard'][q.d ?? 1];
  return {
    el: h(
      'article.qcard',
      h('.row.between.q-head', h('span.soft', number ?? ''), h('span.tag', D)),
      c.el,
      hintBox,
      fb,
      foot,
    ),
    eliminate: () => c.eliminate?.() ?? false,
    revealHint: () => hintB?.click(),
    hasHints: !!hintB,
    get over() {
      return over;
    },
    destroy: c.destroy,
    focus: c.focus,
  };
}
function add(el, kids) {
  kids.filter(Boolean).forEach(k => put(el, k));
}
