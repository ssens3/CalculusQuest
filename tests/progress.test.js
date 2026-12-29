import { describe, it, expect } from 'vitest';
import * as P from '../src/game/progress.js';
import { blankState, migrate, mergeStates, Store, MemoryAdapter } from '../src/store/store.js';
import { buildIndex } from '../src/content/index.js';
const mk = () => {
  const L = (id, prereq = []) => ({ id, title: id, prereq, xp: 50, world: 1, chapter: 'c1-1' });
  return buildIndex([
    {
      id: 'c1-1',
      world: 1,
      title: 'T',
      boss: { name: 'B' },
      exploreTitle: 'E',
      lessons: [L('a'), L('b', ['a']), L('c', ['b'])],
    },
  ]);
};
const q = (id, d = 2, extra = {}) => ({ id, d, lesson: 'a', ...extra });
describe('progression', () => {
  it('pays each award once', () => {
    const s = blankState();
    expect(P.award(s, 'k', 10)).toBe(10);
    expect(P.award(s, 'k', 10)).toBe(0);
    expect(P.totalXp(s)).toBe(10);
  });
  it('levels up along the curve', () => {
    expect(P.levelInfo(0).level).toBe(1);
    expect(P.levelInfo(120).level).toBe(2);
    expect(P.levelInfo(359).level).toBe(2);
    expect(P.levelInfo(360).level).toBe(3);
  });
  it('unlocks by prerequisites only', () => {
    const s = blankState(),
      c = mk();
    const [a, b, d] = ['a', 'b', 'c'].map(i => c.lessons.get(i));
    expect(P.isUnlocked(s, a)).toBe(true);
    expect(P.isUnlocked(s, b)).toBe(false);
    expect(P.completeLesson(s, a, 0.5).passed).toBe(false);
    expect(P.isUnlocked(s, b)).toBe(false);
    expect(P.completeLesson(s, a, 0.8)).toEqual({ passed: true, xp: 50 });
    expect(P.isUnlocked(s, b)).toBe(true);
    expect(P.isUnlocked(s, d)).toBe(false);
    P.placeLessons(s, ['b']);
    expect(P.isUnlocked(s, d)).toBe(true);
    expect(P.bossOpen(s, c.chapters[0])).toBe(false);
  });
  it('needs performance for mastery, not lesson completion', () => {
    const s = blankState(),
      c = mk();
    P.completeLesson(s, c.lessons.get('a'), 1);
    expect(P.masteryLevel(s, 'a')).toBe(0);
    for (let i = 0; i < 8; i++) P.recordAttempt(s, { q: q('q' + i), score: 1 });
    expect(P.masteryLevel(s, 'a')).toBe(2);
    for (let i = 8; i < 20; i++) P.recordAttempt(s, { q: q('q' + i, 3), score: 1 });
    expect(P.masteryLevel(s, 'a')).toBe(3);
    for (let i = 0; i < 6; i++) P.recordAttempt(s, { q: q('w' + i), score: 0 });
    expect(P.masteryLevel(s, 'a')).toBeLessThan(3);
  });
  it('ignores repeated submissions of a solved question', () => {
    const s = blankState();
    P.recordAttempt(s, { q: q('x'), score: 1 });
    const xp = P.totalXp(s);
    for (let i = 0; i < 30; i++) P.recordAttempt(s, { q: q('x'), score: 1 });
    expect(P.totalXp(s)).toBe(xp);
    expect(s.topics.a.n).toBe(1);
    expect(P.masteryLevel(s, 'a')).toBe(1);
  });
  it('caps daily XP from generated practice', () => {
    const s = blankState();
    for (let i = 0; i < 60; i++) P.recordAttempt(s, { q: q('g' + i, 1, { generated: true }), score: 1 });
    expect(Object.keys(s.ledger).filter(k => k.startsWith('g:')).length).toBe(12);
  });
  it('settles quests once', () => {
    const s = blankState(),
      c = mk();
    for (const id of ['a', 'b', 'c']) P.completeLesson(s, c.lessons.get(id), 1);
    const done = P.settleQuests(s, c);
    expect(done.map(d => d.kind)).toEqual(['main']);
    expect(P.settleQuests(s, c)).toEqual([]);
    expect(s.items.potion).toBe(2);
    expect(P.bossOpen(s, c.chapters[0])).toBe(true);
  });
  it('gates skills behind mastery, parents and points', () => {
    const s = blankState(),
      k = P.SKILLS.find(x => x.id === 'd-basic');
    expect(P.skillStatus(s, k).state).toBe('locked');
    for (const l of k.lessons)
      for (let i = 0; i < 8; i++) P.recordAttempt(s, { q: { id: l + i, d: 2, lesson: l }, score: 1 });
    expect(P.skillStatus(s, k).state).toMatch(/ready|unaffordable/);
    P.award(s, 'big', 500);
    expect(P.learnSkill(s, 'd-basic')).toBe(true);
    expect(P.perks(s).scroll).toBe(1);
    expect(P.learnSkill(s, 'd-chain')).toBe(false);
  });
  it('tracks streaks across days', () => {
    const s = blankState();
    s.days['2026-03-01'] = { a: 1, s: 0 };
    s.days['2026-03-02'] = { a: 1, s: 0 };
    expect(P.streak(s, new Date(2026, 2, 3))).toBe(2);
    expect(P.streak(s, new Date(2026, 2, 5))).toBe(0);
  });
  it('collects mistakes and builds a review queue', () => {
    const s = blankState(),
      c = mk();
    for (let i = 0; i < 3; i++) {
      P.recordAttempt(s, { q: q('w' + i), score: 0 });
      P.addMistake(s, { q: q('w' + i), given: '1', expected: '2' });
    }
    expect(P.reviewQueue(s, c)[0].lesson.id).toBe('a');
    expect(P.recurring(s, c)[0].n).toBe(3);
    expect(s.mistakes[0].before).toBe(2);
  });
});
describe('persistence', () => {
  it('survives a reload', () => {
    const ad = new MemoryAdapter(),
      a = new Store(ad);
    a.update(s => P.award(s, 'k', 77));
    expect(P.totalXp(new Store(ad).state)).toBe(77);
  });
  it('repairs old or damaged saves', () => {
    expect(migrate(null).items.scroll).toBe(2);
    expect(migrate({ ledger: {}, mistakes: {} }).mistakes).toEqual([]);
    expect(migrate({ ledger: { a: [5, 1] }, settings: { theme: 'dark' } }).settings.motion).toBe('auto');
  });
  it('merges two devices without losing or doubling progress', () => {
    const a = blankState(),
      b = blankState();
    P.award(a, 'x', 10, 1);
    P.award(a, 'y', 5, 1);
    P.award(b, 'x', 10, 2);
    P.award(b, 'z', 7, 2);
    a.updated = 5;
    b.updated = 9;
    a.lessons.a = { seen: [], done: 3 };
    const m = mergeStates(a, b);
    expect(P.totalXp(m)).toBe(22);
    expect(m.lessons.a.done).toBe(3);
  });
});
