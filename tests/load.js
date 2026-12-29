/** Reads and parses the whole curriculum from disk for the tests. */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { parseChapter, parseFormulas, parseItems } from '../src/content/parse.js';
import { buildIndex } from '../src/content/index.js';

export const chapters = [0, 1, 2, 3].flatMap(w =>
  existsSync(`content/w${w}`)
    ? readdirSync(`content/w${w}`)
        .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
        .map(f => parseChapter(readFileSync(`content/w${w}/${f}`, 'utf8')))
    : [],
);
const read = (f, p, k) =>
  existsSync(`content/${f}.md`) ? p(readFileSync(`content/${f}.md`, 'utf8'), k) : [];
export const formulas = read('formulas', parseFormulas),
  missions = read('missions', parseItems, 'mission'),
  proofs = read('proofs', parseItems, 'proof'),
  cur = buildIndex(chapters);
