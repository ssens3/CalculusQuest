import { describe, it, expect } from 'vitest';
import katex from 'katex';
import { GENERATORS } from '../src/content/generators.js';
import { validateQuestion } from '../src/content/parse.js';
import { checkAnswer, previewTex, compare, classify } from '../src/math/evaluator.js';
import { parse } from '../src/math/parser.js';
import { tidy } from '../src/math/tidy.js';
import { verifyLine, answerValue } from './verify.js';
import { evaluate } from '../src/math/parser.js';
import { cur } from './load.js';
import { RECHECK } from './recheck.js';
import { normalize } from '../src/math/parser.js';

const rng = seed => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const MACROS = { '\\pd': '\\frac{\\partial #1}{\\partial #2}', '\\vv': '\\mathbf{#1}' };
const SEEDS = 40,
  ONLY = process.env.LESSON;
/** Everything that can be wrong with one generated question. */
function problems(q) {
  const out = validateQuestion(q, 'q').map(m => m.slice(3));
  const texts = [q.prompt, q.explain, ...(q.hints ?? []), ...(q.choices ?? []).flatMap(c => [c.t, c.why])];
  for (const s of texts) {
    if (/undefined|NaN|Infinity|\[object/.test(s)) out.push(`leaks a value: ${s}`);
    if (/\+-|--|\+\+|(?<![\d.])1x|\(\+/.test(s.replace(/^\|[-|]+$/m, '').replace(/\\\w+/g, ' ')))
      out.push(`untidy: ${s}`);
    const rest = s.replace(/\\\$/g, '').replace(/\$([^$]+)\$/g, (_, t) => {
      try {
        katex.renderToString(t, { throwOnError: true, strict: false, macros: { ...MACROS } });
      } catch (e) {
        out.push(`${e.message.slice(0, 80)} in ${s}`);
      }
      return '';
    });
    if (rest.includes('$')) out.push(`unbalanced $: ${s}`);
  }
  if (q.answers && q.type !== 'tf')
    for (const a of q.answers[0])
      if (checkAnswer(a, q.answers[0][0], q.opts).status !== 'correct')
        out.push(`own answer not accepted: ${a}`);
  if (q.answers && q.type !== 'tf') {
    const a = q.answers[0][0],
      shown = previewTex(a, true) ?? '';
    if (/\+-|--|(?<![\d.{])1[a-z]|\^\{1\}|\^\{0\}|\\frac\{[^{}]*\}\{1\}/.test(shown))
      out.push(`answer printed as ${shown} (${a})`);
    if (classify(a) === 'expr' && !/inf/.test(a)) {
      const r = compare(parse(a), tidy(parse(a)), { positive: true });
      if (r.verdict !== 'equal') out.push(`tidying changes ${a}`);
    }
  }
  for (const v of q.verify ?? []) {
    const m = verifyLine(v, q.answers?.[0]?.[0]);
    if (m) out.push(m);
  }
  return out;
}
const close = (a, b, tol = 2e-5) => a === b || Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
/** Compare the answer with a value recomputed from the prompt. */
function second(q, want) {
  const ans = q.answers[0][0];
  if (want === null) return null;
  if (want === 'DNE') return ans === 'DNE' ? null : `prompt gives DNE, key says ${ans}`;
  if (want.interval) return want.interval(ans);
  if (typeof want === 'function') {
    for (const [x, y] of [
      [0.3, 0.8],
      [1.7, -0.6],
      [2.4, 1.9],
    ]) {
      const v = evaluate(ans, { x, y });
      if (!close(v, want(x, y))) return `prompt gives ${want(x, y)} at ${x}, key ${ans} gives ${v}`;
    }
    return null;
  }
  const got = answerValue(ans, {}),
    list = want.near !== undefined ? [want.near] : [...want];
  if (classify(normalize(ans)) === 'set') [got, list].forEach(l => l.sort((a, b) => a - b));
  if (got.length !== list.length || !got.every((v, i) => close(v, list[i], want.tol)))
    return `prompt gives ${list}, key says ${ans}`;
  return null;
}
describe('question generators', () => {
  it('give the answer that a recalculation from the prompt gives', () => {
    const bad = [];
    let n = 0;
    for (const [key, f] of Object.entries(RECHECK)) {
      const [, id, k] = /^(.*)\[(\d+)\]$/.exec(key),
        g = GENERATORS[id]?.[+k];
      if (!g) {
        bad.push(`${key} does not exist`);
        continue;
      }
      const mine = new Set();
      for (let s = 0; s < SEEDS; s++)
        for (const d of g.d) {
          const q = g(rng(s * 6007 + k * 13 + d), d);
          if (q.verify || !['num', 'expr'].includes(q.type)) continue;
          n++;
          try {
            const m = second(q, f(q));
            if (m && mine.size < 2) mine.add(`${m}  «${q.prompt.slice(0, 150)}»`);
          } catch (e) {
            if (mine.size < 2) mine.add(`${e.message} «${q.prompt.slice(0, 150)}»`);
          }
        }
      mine.forEach(m => bad.push(`${key}: ${m}`));
    }
    console.log(`${n} more answers recalculated from the prompt`);
    expect(bad, `${bad.length} problems`).toEqual([]);
  }, 600000);
  it('exist for every lesson', () =>
    expect(cur.all.map(l => l.id).filter(id => !GENERATORS[id]?.length)).toEqual([]));
  it('belong to real lessons', () =>
    expect(Object.keys(GENERATORS).filter(id => !cur.lessons.has(id))).toEqual([]));
  it('make well-formed questions with verified answers', () => {
    const bad = [];
    let made = 0,
      checked = 0;
    for (const [id, list] of Object.entries(GENERATORS))
      if (!ONLY || ONLY === id)
        list.forEach((g, k) => {
          const mine = new Set(),
            prompts = new Set();
          for (let s = 0; s < SEEDS; s++)
            for (const d of g.d) {
              let q;
              try {
                q = g(rng(s * 7919 + k * 104729 + d), d);
              } catch (e) {
                mine.add(e.stack.split('\n').slice(0, 2).join(' '));
                continue;
              }
              made++;
              if (q.verify) checked++;
              prompts.add(q.prompt + (q.choices ?? []).map(c => c.t));
              problems(q)
                .slice(0, 2)
                .forEach(p => mine.size < 3 && mine.add(p));
            }
          if (prompts.size < 4) mine.add(`only ${prompts.size} different questions`);
          mine.forEach(m => bad.push(`${id}[${k}] ${m}`));
        });
    console.log(`${made} questions generated, ${checked} answers recomputed independently`);
    expect(bad.slice(0, 60), `${bad.length} problems`).toEqual([]);
  }, 600000);
});
