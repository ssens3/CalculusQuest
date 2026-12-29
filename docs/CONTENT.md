# Writing curriculum content

Lessons live in `content/w<world>/<world>-<chapter>.md`. They are parsed at build time by `src/content/parse.js` into plain data, so no code changes are needed to add or edit one. Run `npm test` afterwards: it checks the schema, the prerequisites, every LaTeX expression and every answer key that has a `%` line.

## Chapter header
```
# chapter 1.1 | Introduction to Limits
place: name on the map
blurb: one or two sentences
npc: Name | role | first line | line once the chapter is complete
boss: Name | taunt | text when defeated
bossTag: optional sentence when the boss tests a particular judgement
### explore | title      one question answered with a playground tool (needs a viz line)
### hidden | title       one hard question found off the path
### boss                 questions reserved for the boss battle
```

## Lesson
```
## lesson unique-id | Title
topics: a; b                 every syllabus bullet the lesson covers
prereq: id, id               lessons that must be cleared first
goals: a; b
formulas: id, id             entries in content/formulas.md
difficulty: 1-3              also sets the default XP (40, 55, 70); override with xp:
minutes: 15
viz: tool key=value; key=value | caption
### intro / intuition / formal / mistakes      required sections
### notes / explore                            optional extra text for the formula and demo pages
### example basic | title                      also intermediate, advanced, application (all four required)
problem text
---
solution, one step per line
% check
### check                                      at least four questions
```

## Text
`**bold**`, `*italic*`, `- list`, `1. list`, `| table |`, `#### heading`, `> theorem box`, `$math$`, `$$display$$`, `[[l:lesson-id|text]]`, `[[f:formula-id|text]]`, `[[p:tool-id|text]]`. Write `\$` for a dollar sign.

## Questions
First line: `Q type difficulty | prompt`. Then any of:

| Line | Meaning |
|---|---|
| `+ text :: reason` / `- text :: reason` | right / wrong option (mc, multi, graph) |
| `= answer ;; also accepted` | answer (num, expr, tf, graph). For `blank`, one line for each `___` |
| `a <=> b` | a pair (match) |
| `> step` | a step in the right order (order, proof) or a line of working (error) |
| `>! line :: reason` | the line with the mistake (error) |
| `x> step :: reason` | a false step mixed in (proof, order) |
| `P type difficulty \| prompt` | a part of a `steps` question, followed by its own lines |
| `viz tool ...` | an interactive graph |
| `~ hint` | up to three hints, shown one at a time |
| `! explanation` | shown after grading |
| `@ constant tol=0.01 positive` | grading options: accept any `+ C`, tolerance, sample only positive values |
| `% check` | recomputed by the tests and compared with the answer |

Types: `mc multi tf blank num expr match order error graph steps proof`.

Answers use the notation students type: `3x^2`, `pi/4`, `ln(2)`, `<1,2,3>`, `{2,-3}` (any order), `[0,inf)`, `(1,2) U (3,4)`, `DNE`, `inf`.

## Checks
Evaluated by mathjs with these additions: `int(f,x,a,b)`, `int2(f, y,lo,hi, x,a,b)`, `int3(...)` (innermost variable first), `lim(f,x,a)`, `liml`, `limr`, `deriv(f,x)`, `deriv(f,x,at)`, `nderiv(f,x,n,at)`, `mixed(f,x,y)`, `series(term,n,from,inf)`, `root(f,x,a,b)`, `maxof`, `minof`, `argmax`, `argmin`. Use `==` to compare two sides, and `@1e-3` at the end to loosen the tolerance.

## Rules for answer keys

- Every typed answer needs an independent calculation: a `%` line under the question, or an entry in `tests/keys.js`. If there is nothing to compute, add the reason to `REVIEWED` in that file. The tests fail otherwise.
- Work the calculation out from the question, not from the key. Otherwise it proves nothing.
- Never paste AI-written questions straight into `content/`. Solve them yourself first, then add the check.

## Generated questions

Each lesson also has generators in `src/content/generators/world<0-3>.js`. A generator receives a random source and a difficulty and returns a finished question. Choose numbers so that answers come out neatly. Give it a `check`, or add a function to `tests/recheck.js` that reads the finished prompt and solves it again. The tests run every generator over 40 seeds per difficulty.
