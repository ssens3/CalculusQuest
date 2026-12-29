import { describe, it, expect } from 'vitest';
import { viewerSave } from '../src/store/viewer-save.js';
import { blankState, mergeStates } from '../src/store/store.js';

/** A stand-in for the page database: 256 KB per document, answers later, and may answer from a stale cache first. */
function fakeDb({ stale = false, silent = false } = {}) {
  const docs = new Map(),
    log = [];
  return {
    docs,
    log,
    doc: path => ({
      async set(d) {
        const size = new TextEncoder().encode(JSON.stringify(d)).length;
        if (size > 262144) throw new Error('invalid_argument');
        log.push(path);
        docs.set(path, structuredClone(d));
      },
      onSnapshot(next) {
        const snap = fromCache => ({
          exists: !fromCache && docs.has(path),
          data: () => Object.freeze(structuredClone(docs.get(path))),
          metadata: { fromCache },
        });
        if (stale) next(snap(true));
        const t = silent ? 0 : setTimeout(() => next(snap(false)), 2);
        return () => clearTimeout(t);
      },
    }),
  };
}
const big = () => ({
  ...blankState(),
  updated: 5,
  notes: Array.from({ length: 60 }, (_, i) => ({
    id: `n${i}`,
    title: `Seite ${i}`,
    text: '∫"数学" '.repeat(1500),
  })),
});
describe('saving in a published page', () => {
  it('returns nothing for a new player', async () =>
    expect(await viewerSave(fakeDb(), 'u').pull()).toBe(null));
  it('stores a save far larger than one document and reads it back unchanged', async () => {
    const db = fakeDb(),
      s = big();
    expect(JSON.stringify(s).length).toBeGreaterThan(500000);
    await viewerSave(db, 'u').push(s);
    expect(await viewerSave(db, 'u').pull()).toEqual(s);
    expect([...db.docs.keys()].every(k => k.startsWith('data/users/u/'))).toBe(true);
  });
  it('never takes a cached "nothing there" for the truth', async () => {
    const db = fakeDb({ stale: true });
    await viewerSave(db, 'u').push(big());
    expect((await viewerSave(db, 'u').pull()).updated).toBe(5);
  });
  it('fails instead of guessing when the server does not answer', async () => {
    await expect(viewerSave(fakeDb({ silent: true }), 'u', { wait: 20 }).pull()).rejects.toThrow(
      /could not be reached/,
    );
  });
  it('keeps the previous save when a new one is interrupted', async () => {
    const db = fakeDb(),
      a = viewerSave(db, 'u');
    await a.push({ ...blankState(), updated: 1 });
    const real = db.doc;
    db.doc = p => ({
      ...real(p),
      set: p.endsWith('/save')
        ? async () => {
            throw new Error('offline');
          }
        : real(p).set,
    });
    const b = viewerSave(db, 'u');
    await b.pull();
    await expect(b.push(big())).rejects.toThrow('offline');
    db.doc = real;
    expect((await viewerSave(db, 'u').pull()).updated).toBe(1);
  });
  it('lets two devices combine their progress', async () => {
    const db = fakeDb(),
      x = viewerSave(db, 'u'),
      y = viewerSave(db, 'u');
    const A = { ...blankState(), updated: 10, ledger: { 'l:numbers': [40, 1] } },
      B = { ...blankState(), updated: 20, ledger: { 'l:algebra': [40, 2] } };
    await x.push(A);
    await y.push(mergeStates(B, await y.pull()));
    expect(Object.keys((await x.pull()).ledger).sort()).toEqual(['l:algebra', 'l:numbers']);
  });
});
