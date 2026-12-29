/** Curriculum access: the light index is bundled, full chapters load on demand. */
import index from 'virtual:curriculum-index';
const loaders = import.meta.glob('../../content/w*/*.md', { import: 'default' });
const byChapter = {};
for (const p in loaders) {
  const m = /w(\d)\/\d-(\d+)\.md$/.exec(p);
  byChapter[`c${m[1]}-${m[2]}`] = loaders[p];
}

export function buildIndex(chapters) {
  const lessons = new Map(),
    all = [];
  let i = 0;
  for (const c of chapters)
    for (const l of c.lessons) {
      l.index = i++;
      l.chapterTitle = c.title;
      lessons.set(l.id, l);
      all.push(l);
    }
  const chapterMap = new Map(chapters.map(c => [c.id, c])),
    unlocks = new Map();
  for (const l of all) for (const p of l.prereq) (unlocks.get(p) ?? unlocks.set(p, []).get(p)).push(l.id);
  return { chapters, lessons, all, chapter: id => chapterMap.get(id), unlocks: id => unlocks.get(id) ?? [] };
}
export const curriculum = buildIndex(index);
const cache = new Map();
export function loadChapter(id) {
  if (!cache.has(id))
    cache.set(
      id,
      (byChapter[id]?.() ?? Promise.reject(new Error(`No chapter ${id}`))).catch(e => {
        cache.delete(id);
        throw e;
      }),
    );
  return cache.get(id);
}
export async function loadLesson(id) {
  const l = curriculum.lessons.get(id);
  if (!l) return null;
  const c = await loadChapter(l.chapter);
  return c.lessons.find(x => x.id === id);
}
const once = f => {
  let p;
  return () => (p ??= f().then(m => m.default));
};
export const loadFormulas = once(() => import('../../content/formulas.md'));
export const loadMissions = once(() => import('../../content/missions.md'));
export const loadProofs = once(() => import('../../content/proofs.md'));
