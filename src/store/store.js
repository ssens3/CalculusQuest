/**
 * Persistence. The rest of the app only sees `store.state`, `store.update(fn)` and `store.subscribe(fn)`.
 * An adapter needs {load(): object|null, save(object)}; sync adapters (Firebase, artifact database) sit in sync.js.
 */
export const KEY = 'calculus-quest:v1';
export const VERSION = 1;
export const today = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const blankState = () => ({
  version: VERSION,
  updated: 0,
  era: 0, // when an account's save was last erased; an older save is never merged back into it
  profile: { name: '', robe: 0, hat: 0, skin: 0, created: today() },
  ledger: {}, // awardKey -> [xp, timestamp]; total XP is always the sum, so nothing can be counted twice
  lessons: {}, // lessonId -> {seen:[sections], done:timestamp, placed:timestamp, best}
  topics: {}, // lessonId -> {n, c, p, hard, unaided, ids:[], last, streak}
  quests: {},
  bosses: {},
  missions: {},
  proofs: {},
  hidden: {},
  explored: {},
  achievements: {},
  skills: {},
  items: { scroll: 2, potion: 1, lens: 1 },
  spent: { scroll: 0, potion: 0, lens: 0 },
  mistakes: [],
  notes: [],
  bookmarks: [],
  recentFormulas: [],
  recentLessons: [],
  days: {}, // yyyy-mm-dd -> {s:seconds, a:answers}
  modes: {},
  diagnostic: null,
  position: null,
  lastRegion: 0,
  settings: {
    theme: 'auto',
    motion: 'auto',
    freeRoam: false,
    textSize: 1,
    keypad: 'text',
    aiProvider: 'none',
    aiEndpoint: '',
    sync: 'none',
  },
});
/** Fill in anything a save from an older build lacks. Unknown or damaged saves fall back to a new game. */
export function migrate(s) {
  if (!s || typeof s !== 'object' || !s.ledger) return blankState();
  const b = blankState(),
    out = { ...b, ...s, version: VERSION };
  for (const k of ['profile', 'settings', 'items', 'spent']) out[k] = { ...b[k], ...s[k] };
  for (const k of Object.keys(b))
    if (Array.isArray(b[k]) !== Array.isArray(out[k]) || (b[k] && typeof b[k] === 'object' && !out[k]))
      out[k] = b[k];
  return out;
}
/** Merge two saves (two devices). Progress is only ever gained, never lost. */
export function mergeStates(a, b) {
  a = migrate(a);
  b = migrate(b);
  if (a.era !== b.era) return structuredClone(a.era > b.era ? a : b);
  const newer = a.updated >= b.updated ? a : b,
    older = newer === a ? b : a,
    out = structuredClone(newer);
  const union = (k, pick) => {
    out[k] = { ...older[k], ...newer[k] };
    for (const id in older[k]) if (id in newer[k]) out[k][id] = pick(newer[k][id], older[k][id]);
  };
  union('ledger', (x, y) => (x[1] <= y[1] ? x : y));
  union('lessons', (x, y) => ({
    seen: [...new Set([...(x.seen ?? []), ...(y.seen ?? [])])],
    done: x.done ?? y.done,
    placed: x.placed ?? y.placed,
    best: Math.max(x.best ?? 0, y.best ?? 0),
  }));
  union('topics', (x, y) => (x.n >= y.n ? x : y));
  union('bosses', (x, y) => ({
    tries: Math.max(x.tries, y.tries),
    wins: Math.max(x.wins, y.wins),
    best: Math.max(x.best ?? 0, y.best ?? 0),
    won: x.won ?? y.won,
  }));
  for (const k of ['quests', 'missions', 'proofs', 'hidden', 'explored', 'achievements', 'skills', 'modes'])
    union(k, x => x);
  union('days', (x, y) => ({ s: Math.max(x.s, y.s), a: Math.max(x.a, y.a) }));
  for (const k of ['items', 'spent'])
    for (const i in out[k]) out[k][i] = Math.max(a[k][i] ?? 0, b[k][i] ?? 0);
  for (const k of ['mistakes', 'notes']) {
    const m = new Map(older[k].map(x => [x.id, x]));
    newer[k].forEach(x => m.set(x.id, x));
    out[k] = [...m.values()];
  }
  out.bookmarks = [...new Set([...newer.bookmarks, ...older.bookmarks])];
  if (!out.profile.name && older.profile.name) out.profile = structuredClone(older.profile);
  out.diagnostic ??= older.diagnostic;
  out.position ??= older.position;
  return out;
}
/** First sign-in on a device: what was played here is added, but the account's own character and settings win. */
export const adopt = (local, account) =>
  mergeStates({ ...migrate(local), updated: 0, era: migrate(account).era }, account);
export class LocalAdapter {
  load() {
    try {
      return JSON.parse(localStorage.getItem(KEY));
    } catch {
      return null;
    }
  }
  save(s) {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
      return true;
    } catch {
      return false;
    }
  }
}
export class MemoryAdapter {
  constructor(s = null) {
    this.s = s && JSON.stringify(s);
  }
  load() {
    return this.s && JSON.parse(this.s);
  }
  save(s) {
    this.s = JSON.stringify(s);
    return true;
  }
}

export class Store {
  constructor(adapter = new LocalAdapter()) {
    this.adapter = adapter;
    this.subs = new Set();
    this.state = migrate(adapter.load());
    this.saveFailed = false;
  }
  update(fn, { silent } = {}) {
    const r = fn(this.state);
    this.state.updated = Date.now();
    this.saveFailed = this.adapter.save(this.state) === false;
    if (!silent) this.subs.forEach(s => s(this.state));
    return r;
  }
  replace(s) {
    this.state = migrate(s);
    this.update(() => {});
  }
  /** Show another save as it is, without marking it as changed. */
  swap(s) {
    this.state = migrate(s);
    this.saveFailed = this.adapter.save(this.state) === false;
    this.subs.forEach(f => f(this.state));
  }
  subscribe(fn) {
    this.subs.add(fn);
    return () => this.subs.delete(fn);
  }
  reset() {
    this.replace(blankState());
  }
}
