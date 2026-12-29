/** Application state shared by every view: the store, navigation helpers and the "something was earned" pipeline. */
import { Store } from './store/store.js';
import { curriculum as cur } from './content/index.js';
import * as P from './game/progress.js';
import { toast } from './ui/dom.js';
export const store = new Store();
export const S = () => store.state;
export const go = r => {
  if (location.hash.slice(1) === r) window.dispatchEvent(new HashChangeEvent('hashchange'));
  else location.hash = r;
};
export const lessonOf = id => cur.lessons.get(id);
export { cur, P };
/** Run a state change, then hand out any quests, achievements and level-ups it unlocked. */
export function progress(fn) {
  const before = P.levelInfo(P.totalXp(S())).level;
  return store.update(s => {
    const r = fn(s),
      q = P.settleQuests(s, cur),
      a = P.settleAchievements(s, cur),
      after = P.levelInfo(P.totalXp(s)).level;
    queueMicrotask(() => {
      q.forEach(x =>
        toast(
          `Quest complete: ${x.title}`,
          `+${x.xp} XP and a ${ITEMS[x.item].name.toLowerCase()}`,
          'scroll',
        ),
      );
      a.forEach(x => toast(`Achievement: ${x.title}`, x.text, 'star'));
      if (after > before)
        toast(`Level ${after}`, `${P.rank(after)}. You have a new skill point.`, 'flame', 6000);
    });
    return r;
  });
}
export const ITEMS = {
  scroll: { name: 'Hint scroll', text: 'Reveals one hint in a challenge or battle.', icon: 'scroll' },
  potion: { name: 'Heart potion', text: 'Restores one heart in a battle.', icon: 'heart' },
  lens: { name: 'Lens', text: 'Rules out one wrong option in a choice question.', icon: 'eye' },
};
export const itemCount = k => (S().items[k] ?? 0) - (S().spent[k] ?? 0);
export const spendItem = k =>
  itemCount(k) > 0 &&
  store.update(s => {
    s.spent[k] = (s.spent[k] ?? 0) + 1;
    return true;
  });
/** Log a graded answer everywhere it matters: mastery, XP, daily activity, mistake book. */
export function logAnswer(q, r, { mode = 'practice', lesson } = {}) {
  return progress(s => {
    const out = P.recordAttempt(s, { q, lesson, score: r.score, hints: r.hints, mode });
    if (r.score < 0.999) P.addMistake(s, { q, lesson, given: r.given, expected: r.expected });
    if (out.promoted >= 2)
      queueMicrotask(() =>
        toast(
          `${P.MASTERY[out.promoted]}: ${lessonOf(lesson ?? q.lesson)?.title}`,
          'Your mastery of this topic went up.',
          'flag',
        ),
      );
    return out;
  });
}
export const regionNow = () => {
  const id = S().recentLessons[0];
  return lessonOf(id)?.world ?? S().lastRegion ?? 0;
};
