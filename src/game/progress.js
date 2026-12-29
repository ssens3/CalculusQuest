/**
 * Game rules as pure functions of (state, curriculum). No DOM, no storage, so the tests can drive them directly.
 * `cur` is the curriculum index: {chapters:[], lessons:Map, chapterOf(id)}.
 */
import { today } from '../store/store.js';
import { SKILLS } from './skills.js';
export { SKILLS };

/* ---------- XP ---------- */
export const totalXp = s => {
  let t = 0;
  for (const k in s.ledger) t += s.ledger[k][0];
  return t;
};
export const xpForLevel = L => 60 * (L - 1) * L;
export function levelInfo(xp) {
  let L = 1;
  while (xp >= xpForLevel(L + 1)) L++;
  const lo = xpForLevel(L),
    hi = xpForLevel(L + 1);
  return { level: L, into: xp - lo, need: hi - lo, frac: (xp - lo) / (hi - lo) };
}
const RANKS = [
  [1, 'Novice'],
  [3, 'Apprentice'],
  [6, 'Pathfinder'],
  [9, 'Adept'],
  [12, 'Geometer'],
  [15, 'Analyst'],
  [18, 'Magister'],
  [22, 'Archmage of Change'],
];
export const rank = L => RANKS.filter(r => L >= r[0]).at(-1)[1];
/** Pays an award once per key. Returns the XP actually gained. */
export function award(s, key, xp, now = Date.now()) {
  if (s.ledger[key]) return 0;
  s.ledger[key] = [Math.round(xp), now];
  return Math.round(xp);
}

/* ---------- Mastery ---------- */
export const MASTERY = ['Unfamiliar', 'Learning', 'Proficient', 'Mastered'];
const DAILY_REWARDED = 12; // generated practice pays XP for this many correct answers per topic per day
export function masteryLevel(s, id) {
  const t = s.topics[id];
  if (!t?.n) return 0;
  if (t.n >= 14 && t.p >= 0.88 && t.hard >= 2 && t.ids.length >= 8) return 3;
  if (t.n >= 7 && t.p >= 0.7 && t.ids.length >= 5) return 2;
  return 1;
}
/**
 * Record one graded answer. score is 0..1 (partial credit), hints lowers the evidence.
 * Repeating a question already answered correctly changes neither mastery nor XP.
 */
export function recordAttempt(s, { q, lesson, score, hints = 0, mode = 'practice', now = Date.now() }) {
  const id = lesson ?? q.lesson;
  if (!id) return { xp: 0 };
  const t = (s.topics[id] ??= { n: 0, c: 0, p: 0, hard: 0, unaided: 0, ids: [], last: 0, streak: 0 });
  const day = today(new Date(now));
  (s.days[day] ??= { s: 0, a: 0 }).a++;
  const right = score >= 0.999,
    repeat = right && t.ids.includes(q.id);
  t.last = now;
  if (repeat) return { xp: 0, repeat: true };
  const before = masteryLevel(s, id),
    evidence = right ? (hints ? 0.75 : 1) : score * 0.6,
    d = q.d ?? 1;
  t.n++;
  const a = Math.max(0.14, 1 / (t.n + 1)) * (right && d === 1 ? 0.8 : 1);
  t.p += a * (evidence - t.p);
  let xp = 0;
  if (right) {
    t.c++;
    t.streak++;
    if (d >= 3) t.hard++;
    if (!hints && d >= 2) t.unaided++;
    t.ids.push(q.id);
    if (t.ids.length > 80) t.ids.shift();
    const base = { challenge: 8, boss: 5 }[mode] ?? 4;
    if (q.generated) {
      let k = 0;
      while (k < DAILY_REWARDED && s.ledger[`g:${id}:${day}:${k}`]) k++;
      if (k < DAILY_REWARDED) xp = award(s, `g:${id}:${day}:${k}`, base * d * (hints ? 0.5 : 1), now);
    } else xp = award(s, `q:${q.id}`, base * d * (hints ? 0.5 : 1), now);
  } else t.streak = 0;
  const after = masteryLevel(s, id);
  if (after > before && after >= 2) xp += award(s, `m:${id}:${after}`, after === 3 ? 60 : 30, now);
  return { xp, promoted: after > before ? after : 0 };
}

/* ---------- Lessons and unlocking ---------- */
export const cleared = (s, id) => !!(s.lessons[id]?.done || s.lessons[id]?.placed);
export const missingPrereqs = (s, L) => L.prereq.filter(p => !cleared(s, p));
export const isUnlocked = (s, L) =>
  s.settings.freeRoam || cleared(s, L.id) || missingPrereqs(s, L).length === 0;
export const PASS = 0.7;
/** The knowledge check decides: below PASS nothing is awarded. */
export function completeLesson(s, L, score, now = Date.now()) {
  const l = (s.lessons[L.id] ??= { seen: [] });
  l.best = Math.max(l.best ?? 0, score);
  if (score < PASS) return { passed: false, xp: 0 };
  if (!l.done) l.done = now;
  return { passed: true, xp: award(s, `l:${L.id}`, L.xp, now) };
}
export function placeLessons(s, ids, now = Date.now()) {
  for (const id of ids) {
    const l = (s.lessons[id] ??= { seen: [] });
    if (!l.done) l.placed ??= now;
  }
}
export const chapterProgress = (s, c) => {
  const d = c.lessons.filter(l => cleared(s, l.id)).length;
  return { done: d, total: c.lessons.length, frac: d / c.lessons.length, complete: d === c.lessons.length };
};
export const chapterOpen = (s, c) => c.lessons.some(l => isUnlocked(s, l));
export const bossOpen = (s, c) => chapterProgress(s, c).complete;
export const worldProgress = (s, cur, w) => {
  const L = cur.chapters.filter(c => c.world === w).flatMap(c => c.lessons);
  const d = L.filter(l => cleared(s, l.id)).length;
  return { done: d, total: L.length, frac: L.length ? d / L.length : 0 };
};

/* ---------- Quests ---------- */
export const PRACTICE_GOAL = 12,
  SIDE_GOAL = 5;
export function chapterQuests(s, c) {
  const p = chapterProgress(s, c),
    t = c.lessons.map(l => s.topics[l.id]).filter(Boolean),
    sum = k => t.reduce((a, x) => a + (x[k] ?? 0), 0);
  const q = (kind, title, goal, have, need, xp, item, link) => ({
    id: `${c.id}:${kind}`,
    kind,
    title,
    goal,
    have: Math.min(have, need),
    need,
    xp,
    item,
    link,
    done: !!s.quests[`${c.id}:${kind}`],
    ready: have >= need,
  });
  return [
    q(
      'main',
      `The road through ${c.title}`,
      `Complete all ${p.total} lessons in this chapter`,
      p.done,
      p.total,
      80,
      'potion',
      `chapter--${c.id}`,
    ),
    q(
      'practice',
      `Sharpen the blade`,
      `Answer ${PRACTICE_GOAL} different questions correctly in this chapter`,
      sum('c'),
      PRACTICE_GOAL,
      40,
      'scroll',
      `practice--${c.id}`,
    ),
    q(
      'side',
      `Without a guide`,
      `Answer ${SIDE_GOAL} medium or hard questions with no hints`,
      sum('unaided'),
      SIDE_GOAL,
      50,
      'lens',
      `practice--${c.id}`,
    ),
    ...(c.exploreTitle
      ? [
          q(
            'explore',
            c.exploreTitle,
            'Use the playground to answer the field question',
            s.explored[c.id] ? 1 : 0,
            1,
            50,
            'scroll',
            `explore--${c.id}`,
          ),
        ]
      : []),
    q(
      'boss',
      `Defeat ${c.boss.name}`,
      'Win the battle that closes this chapter',
      s.bosses[c.id]?.wins ? 1 : 0,
      1,
      150,
      'potion',
      `boss--${c.id}`,
    ),
  ];
}
/** Close every quest whose requirement is met. Returns the newly finished ones. */
export function settleQuests(s, cur, now = Date.now()) {
  const out = [];
  for (const c of cur.chapters)
    for (const q of chapterQuests(s, c))
      if (q.ready && !q.done) {
        s.quests[q.id] = now;
        award(s, `quest:${q.id}`, q.xp, now);
        s.items[q.item] = (s.items[q.item] ?? 0) + 1;
        out.push(q);
      }
  return out;
}

/* ---------- Skills ---------- */
export const skillPoints = s => levelInfo(totalXp(s)).level - 1 - Object.keys(s.skills).length;
export function skillStatus(s, k) {
  if (s.skills[k.id]) return { state: 'learned' };
  const parents = k.parents.filter(p => !s.skills[p]),
    weak = k.lessons.filter(l => masteryLevel(s, l) < 2);
  if (parents.length || weak.length) return { state: 'locked', parents, weak };
  return { state: skillPoints(s) > 0 ? 'ready' : 'unaffordable' };
}
export function learnSkill(s, id, now = Date.now()) {
  const k = SKILLS.find(x => x.id === id);
  if (!k || skillStatus(s, k).state !== 'ready') return false;
  s.skills[id] = now;
  return true;
}
export function perks(s) {
  const p = { heart: 0, scroll: 0, lens: 0, crit: [] };
  for (const k of SKILLS)
    if (s.skills[k.id])
      for (const [a, v] of Object.entries(k.perk)) a === 'crit' ? p.crit.push(v) : (p[a] += v);
  return p;
}

/* ---------- Streak, achievements ---------- */
export function streak(s, now = new Date()) {
  let n = 0;
  const d = new Date(now);
  if (!s.days[today(d)]?.a) d.setDate(d.getDate() - 1);
  while (s.days[today(d)]?.a) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}
const count = o => Object.keys(o).length;
const worldDone = w => (s, cur) =>
  worldProgress(s, cur, w).frac === 1 &&
  cur.chapters.filter(c => c.world === w).every(c => s.bosses[c.id]?.wins);
const mastered = (s, lv = 3) => Object.keys(s.topics).filter(t => masteryLevel(s, t) >= lv).length;
export const ACHIEVEMENTS = [
  [
    'first-lesson',
    'First step',
    'Complete your first lesson',
    s => Object.values(s.lessons).some(l => l.done),
  ],
  [
    'ten-lessons',
    'Well travelled',
    'Complete 10 lessons',
    s => Object.values(s.lessons).filter(l => l.done).length >= 10,
  ],
  [
    'fifty-lessons',
    'Seasoned scholar',
    'Complete 50 lessons',
    s => Object.values(s.lessons).filter(l => l.done).length >= 50,
  ],
  [
    'first-boss',
    'Giant slayer',
    'Win your first boss battle',
    s => Object.values(s.bosses).some(b => b.wins),
  ],
  [
    'flawless',
    'Untouched',
    'Win a boss battle without losing a heart',
    s => Object.values(s.bosses).some(b => b.best >= 1),
  ],
  [
    'ten-bosses',
    'Dragonsbane',
    'Defeat 10 different bosses',
    s => Object.values(s.bosses).filter(b => b.wins).length >= 10,
  ],
  ['first-master', 'True understanding', 'Master a topic', s => mastered(s) >= 1],
  ['ten-master', 'Deep roots', 'Master 10 topics', s => mastered(s) >= 10],
  ['chain', 'Links in the chain', 'Master the chain rule', s => masteryLevel(s, 'chain-rule') === 3],
  [
    'hard-ten',
    'Heavy lifting',
    'Solve 10 hard problems',
    s => Object.values(s.topics).reduce((a, t) => a + t.hard, 0) >= 10,
  ],
  [
    'hard-fifty',
    'Mountain mover',
    'Solve 50 hard problems',
    s => Object.values(s.topics).reduce((a, t) => a + t.hard, 0) >= 50,
  ],
  ['streak-3', 'Three-day trail', 'Learn on 3 days in a row', s => streak(s) >= 3],
  ['streak-7', 'A full week', 'Learn on 7 days in a row', s => streak(s) >= 7],
  ['streak-30', 'Moon and back', 'Learn on 30 days in a row', s => streak(s) >= 30],
  ['no-hints', 'On your own feet', 'Finish a challenge without a single hint', s => !!s.modes.cleanChallenge],
  ['perfect-quiz', 'Clean sheet', 'Score 100% on a quiz of 8 or more questions', s => !!s.modes.perfectQuiz],
  ['proof-1', 'Therefore', 'Complete a proof', s => count(s.proofs) >= 1],
  ['proof-10', 'Rigour', 'Complete 10 proofs', s => count(s.proofs) >= 10],
  ['ftc', 'The bridge', 'Complete the Fundamental Theorem of Calculus', s => !!s.lessons.ftc?.done],
  [
    'unify',
    'One theorem to bind them',
    'Complete the lesson that connects the great integral theorems',
    s => !!s.lessons['grand-unification']?.done,
  ],
  ['mission-1', 'Out in the field', 'Complete a real-world mission', s => count(s.missions) >= 1],
  ['mission-all', 'Applied mathematician', 'Complete 12 real-world missions', s => count(s.missions) >= 12],
  ['hidden-1', 'Off the path', 'Solve a hidden challenge', s => count(s.hidden) >= 1],
  ['hidden-10', 'Cartographer', 'Solve 10 hidden challenges', s => count(s.hidden) >= 10],
  [
    'mended',
    'Learned from it',
    'Fix 10 mistakes from your mistake book',
    s => s.mistakes.filter(m => m.fixed).length >= 10,
  ],
  ['world-0', 'Graduate of the academy', 'Finish the Foundation Realm and all its bosses', worldDone(0)],
  ['world-1', 'Knight of the derivative', 'Finish Calculus I and all its bosses', worldDone(1)],
  ['world-2', 'Beyond infinity', 'Finish Calculus II and all its bosses', worldDone(2)],
  ['world-3', 'Master of dimensions', 'Finish Calculus III and all its bosses', worldDone(3)],
].map(([id, title, text, test]) => ({ id, title, text, test }));
export function settleAchievements(s, cur, now = Date.now()) {
  const out = [];
  for (const a of ACHIEVEMENTS)
    if (!s.achievements[a.id] && a.test(s, cur)) {
      s.achievements[a.id] = now;
      award(s, `a:${a.id}`, 25, now);
      out.push(a);
    }
  return out;
}

/* ---------- Mistakes and revision ---------- */
export function addMistake(s, { q, lesson, given, expected, now = Date.now() }) {
  const id = lesson ?? q.lesson,
    prev = s.mistakes.filter(m => m.lesson === id).length,
    same = s.mistakes.find(m => m.q.id === q.id);
  if (same) {
    Object.assign(same, { given, now, times: same.times + 1, fixed: 0 });
    return same;
  }
  const slim = structuredClone(q);
  delete slim.verify;
  const m = {
    id: `${now}-${Math.random().toString(36).slice(2, 7)}`,
    q: slim,
    lesson: id,
    given,
    expected,
    now,
    times: 1,
    before: prev,
    fixed: 0,
  };
  s.mistakes.unshift(m);
  if (s.mistakes.length > 250) {
    const i = s.mistakes.findLastIndex(x => x.fixed);
    s.mistakes.splice(i < 0 ? s.mistakes.length - 1 : i, 1);
  }
  return m;
}
const DAY = 864e5;
/** Recall gaps grow with mastery: due after 1, 3, 10 or 24 days. */
export const dueIn = (s, id, now = Date.now()) => {
  const t = s.topics[id];
  if (!t) return Infinity;
  return t.last + [1, 1, 10, 24][masteryLevel(s, id)] * DAY * (t.p < 0.6 ? 0.5 : 1) - now;
};
export function reviewQueue(s, cur, now = Date.now()) {
  const out = [];
  for (const id in s.topics) {
    const L = cur.lessons.get(id);
    if (!L) continue;
    const t = s.topics[id],
      open = s.mistakes.filter(m => m.lesson === id && !m.fixed).length,
      due = dueIn(s, id, now) <= 0;
    const w = (1 - t.p) * 3 + Math.min(open, 4) * 0.6 + (due ? 1 : 0);
    let why = null;
    if (open >= 2) why = `${open} unfixed mistakes`;
    else if (t.n >= 3 && t.p < 0.6) why = 'Accuracy is low';
    else if (due) why = 'Time to refresh it';
    if (why) out.push({ lesson: L, why, weight: w, open });
  }
  return out.sort((a, b) => b.weight - a.weight);
}
/** Weak prerequisites of the topics the learner is currently failing. */
export function weakPrereqs(s, cur) {
  const m = new Map();
  for (const id in s.topics)
    if (s.topics[id].n >= 3 && s.topics[id].p < 0.6)
      for (const p of cur.lessons.get(id)?.prereq ?? [])
        if (masteryLevel(s, p) < 2) (m.get(p) ?? m.set(p, []).get(p)).push(id);
  return [...m].map(([id, from]) => ({ lesson: cur.lessons.get(id), from })).filter(x => x.lesson);
}
export const readyForChallenge = (s, cur) =>
  Object.keys(s.topics)
    .filter(id => masteryLevel(s, id) === 2)
    .map(id => cur.lessons.get(id))
    .filter(Boolean);
export function recommend(s, cur, k = 3) {
  const open = cur.all.filter(L => !cleared(s, L.id) && missingPrereqs(s, L).length === 0);
  const recent = s.recentLessons[0] && cur.lessons.get(s.recentLessons[0]);
  return open
    .sort(
      (a, b) =>
        (recent
          ? (b.chapter === recent.chapter) - (a.chapter === recent.chapter) ||
            (b.world === recent.world) - (a.world === recent.world)
          : 0) || a.index - b.index,
    )
    .slice(0, k);
}
export const MISCONCEPTION = 3; // this many mistakes in one topic counts as a recurring one
export function recurring(s, cur) {
  const by = {};
  for (const m of s.mistakes) if (!m.fixed) by[m.lesson] = (by[m.lesson] ?? 0) + m.times;
  return Object.entries(by)
    .filter(([, n]) => n >= MISCONCEPTION)
    .map(([id, n]) => ({ lesson: cur.lessons.get(id), n }))
    .filter(x => x.lesson)
    .sort((a, b) => b.n - a.n);
}
