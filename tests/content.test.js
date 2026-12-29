import { KEYS, REVIEWED } from './keys.js';
import { describe, it, expect } from 'vitest';
import katex from 'katex';
import { validateLesson, validateQuestion } from '../src/content/parse.js';
import { chapters, formulas, missions, proofs, cur } from './load.js';
import { verifyLine } from './verify.js';
import { checkAnswer } from '../src/math/evaluator.js';
import { TOOLS } from '../src/viz/index.js';
import { SKILLS } from '../src/game/skills.js';
import { SPOTS } from '../src/ui/art.js';

const qs = [
  ...chapters.flatMap(c => [
    c.explore,
    c.hidden,
    ...(c.bossQuestions ?? []),
    ...c.lessons.flatMap(l => l.questions),
  ]),
  ...missions.map(m => m.q),
  ...proofs.map(p => p.q),
].filter(Boolean);
const flat = qs.flatMap(q => (q.parts ? q.parts.map((p, i) => ({ ...p, id: `${q.id}.${i + 1}` })) : [q]));
const strings = o =>
  typeof o === 'string'
    ? [o]
    : Array.isArray(o)
      ? o.flatMap(strings)
      : o && typeof o === 'object'
        ? Object.entries(o).flatMap(([k, v]) =>
            ['verify', 'viz', 'id', 'answers'].includes(k) ? [] : strings(v),
          )
        : [];
const none = e => expect(e.slice(0, 40), `${e.length} problems`).toEqual([]);

describe('curriculum', () => {
  it('has complete, well-formed lessons', () => none(cur.all.flatMap(validateLesson)));
  it('has complete chapters', () =>
    none(
      chapters.flatMap(c =>
        [
          !c.place && 'place',
          !c.blurb && 'blurb',
          c.npc.lines.length < 2 && 'npc lines',
          !c.boss.defeat && 'boss',
          !c.explore?.viz && 'explore',
          !c.hidden && 'hidden',
          !(c.bossQuestions?.length >= 2) && 'boss questions',
        ]
          .filter(Boolean)
          .map(m => `${c.id}: missing ${m}`)
          .concat(
            [c.explore, c.hidden, ...(c.bossQuestions ?? [])]
              .filter(Boolean)
              .flatMap(q => validateQuestion(q)),
          ),
      ),
    ));
  it('has unique ids', () => {
    const ids = [...cur.all.map(l => l.id), ...qs.map(q => q.id), ...formulas.map(f => 'f-' + f.id)];
    none(ids.filter((x, i) => ids.indexOf(x) !== i));
  });
  it('has valid, acyclic prerequisites that come earlier in the course', () =>
    none(
      cur.all.flatMap(l =>
        l.prereq
          .filter(p => !cur.lessons.has(p) || cur.lessons.get(p).index >= l.index)
          .map(p => `${l.id} needs ${p}`),
      ),
    ));
  it('refers only to tools, formulas and lessons that exist', () => {
    const f = new Set(formulas.map(x => x.id)),
      t = new Set(TOOLS.map(x => x.id)),
      bad = [];
    for (const l of cur.all) {
      if (!t.has(l.viz?.tool)) bad.push(`${l.id}: tool ${l.viz?.tool}`);
      if (f.size) l.formulas.filter(x => !f.has(x)).forEach(x => bad.push(`${l.id}: formula ${x}`));
    }
    for (const x of formulas) {
      x.rel.filter(r => !f.has(r)).forEach(r => bad.push(`formula ${x.id}: related ${r}`));
      for (const k of ['tex', 'when', 'why', 'ex', 'cat']) if (!x[k]) bad.push(`formula ${x.id}: no ${k}`);
      if (!x.sym.length) bad.push(`formula ${x.id}: no symbols`);
    }
    for (const s of strings([chapters, formulas, missions, proofs])) {
      for (const m of s.matchAll(/\[\[([lfp]):([\w-]+)\|/g))
        if (!{ l: cur.lessons, f, p: t }[m[1]].has(m[2])) bad.push(`link ${m[0]}`);
    }
    if (cur.all.length > 100)
      for (const k of SKILLS)
        k.lessons.filter(l => !cur.lessons.has(l)).forEach(l => bad.push(`skill ${k.id}: ${l}`));
    for (const x of [...missions, ...proofs])
      if (!cur.lessons.has(x.lesson)) bad.push(`${x.id}: lesson ${x.lesson}`);
    none(bad);
  });
  it('has a place on the map for every chapter', () =>
    none(chapters.filter(c => !SPOTS[c.world][c.n - 1]).map(c => c.id)));
  it('typesets every formula', () => {
    const bad = [],
      macros = {
        '\\R': '\\mathbb{R}',
        '\\vv': '\\mathbf{#1}',
        '\\dd': '\\,d',
        '\\unit': '\\hat{\\mathbf{#1}}',
        '\\pd': '\\frac{\\partial #1}{\\partial #2}',
        '\\inner': '\\left\\langle #1\\right\\rangle',
      },
      tryTex = (t, d, s) => {
        try {
          katex.renderToString(t, {
            throwOnError: true,
            strict: false,
            displayMode: d,
            macros: { ...macros },
          });
        } catch (e) {
          bad.push(`${e.message.slice(0, 90)} in "${s.slice(0, 80)}"`);
        }
      };
    for (const s of strings([chapters, missions, proofs, formulas.map(({ tex, ...r }) => r)])) {
      let r = s.replace(/\\\$/g, '');
      r = r
        .replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => {
          tryTex(t, true, s);
          return '';
        })
        .replace(/\$([^$\n]+?)\$/g, (_, t) => {
          tryTex(t, false, s);
          return '';
        });
      if (r.includes('$')) bad.push(`unbalanced $ in "${s.slice(0, 90)}"`);
      if (/\\(frac|sqrt|int|sum|lim|mathbf)\b/.test(r)) bad.push(`maths outside $ in "${s.slice(0, 90)}"`);
    }
    formulas.forEach(f => tryTex(f.tex, true, f.id));
    none(bad);
  });
});
describe('answer keys', () => {
  const vEx = cur.all.flatMap(l =>
      l.examples.flatMap((e, i) => e.verify.map(v => [`${l.id} example ${i + 1}`, v, undefined])),
    ),
    vQ = flat.flatMap(q => (q.verify ?? []).map(v => [q.id, v, q.answers?.[0]?.[0]])),
    typed = flat.filter(q => ['num', 'expr'].includes(q.type) || (q.type === 'graph' && q.answers));
  it('match independent calculation', () => {
    const answers = new Map(flat.map(q => [q.id, q.answers?.[0]?.[0]])),
      extra = Object.entries(KEYS).map(([id, v]) => [id, v, answers.get(id)]);
    none(
      [...vEx, ...vQ, ...extra]
        .map(([id, v, a]) => {
          const r = verifyLine(v, a);
          return r && `${id}: ${r}`;
        })
        .filter(Boolean),
    );
    console.log(
      `recomputed ${vEx.length} worked-example checks and ${vQ.length + extra.length} answer keys; ${Object.keys(REVIEWED).length} more are settled by a written argument`,
    );
  });
  it('are all covered by a calculation or a written argument', () => {
    const blanks = flat.filter(q => q.type === 'blank');
    none(
      [...typed, ...blanks]
        .filter(q => !q.verify && !(q.id in KEYS) && !(q.id in REVIEWED))
        .map(q => `${q.id} is unchecked`),
    );
    const ids = new Set(flat.map(q => q.id));
    none([...Object.keys(KEYS), ...Object.keys(REVIEWED)].filter(id => !ids.has(id)));
  });
  it('are accepted by the answer checker in every listed form', () =>
    none(
      typed.flatMap(q =>
        q.answers[0]
          .filter(a => !['correct'].includes(checkAnswer(a, q.answers[0][0], q.opts).status))
          .map(
            a =>
              `${q.id}: "${a}" is ${checkAnswer(a, q.answers[0][0], q.opts).status} ${checkAnswer(a, q.answers[0][0], q.opts).message ?? ''}`,
          ),
      ),
    ));
  it('are accepted in fill-in-the-blank questions', () =>
    none(
      flat
        .filter(q => q.type === 'blank')
        .flatMap(q =>
          q.answers.flatMap(a =>
            a
              .filter(x => !/^[a-z][a-z -]{3,}$/i.test(x))
              .filter(x => checkAnswer(x, a, q.opts).status !== 'correct')
              .map(x => `${q.id}: ${x}`),
          ),
        ),
    ));
});
