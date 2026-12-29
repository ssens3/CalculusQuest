/**
 * Keeps one player's save in the database of a published claude.ai page, under data/users/<id>/, which only that player can read.
 * A document there holds at most 256 KB, so the save is cut into parts. Two sets of parts, a and b, take turns: the head document
 * is switched over only after every part of the new set is stored, so an interrupted save leaves the old one intact.
 */
const SIZE = 80000; // characters; at most 3 bytes each, so a part stays below the limit even for non-Latin notes

/** Resolves with a snapshot the server has confirmed. A cached copy may be out of date and is never trusted. */
const confirmed = (ref, wait) =>
  new Promise((resolve, reject) => {
    let stop = null,
      done = false;
    const end = (f, x) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      f(x);
      queueMicrotask(() => stop?.());
    };
    const timer = setTimeout(
      () => end(reject, new Error('Your saved progress could not be reached yet.')),
      wait,
    );
    stop = ref.onSnapshot(
      s => {
        if (!s.metadata?.fromCache) end(resolve, s);
      },
      e => end(reject, new Error(e?.message ?? 'Your saved progress could not be reached.')),
    );
  });

export function viewerSave(db, id, { wait = 12000 } = {}) {
  const doc = name => db.doc(`data/users/${id}/${name}`),
    head = doc('save');
  let slot = null;
  return {
    async pull() {
      for (let attempt = 0; attempt < 3; attempt++) {
        const h = await confirmed(head, wait);
        if (!h.exists) return null;
        const { set, parts, rev } = h.data(),
          list = await Promise.all(
            Array.from({ length: parts }, (_, i) => confirmed(doc(`part-${set}-${i}`), wait)),
          );
        slot = set;
        if (list.every(p => p.exists && p.data().rev === rev))
          return JSON.parse(list.map(p => p.data().text).join(''));
        // Another device was saving at this very moment: read again.
      }
      throw new Error('Your saved progress is being updated on another device.');
    },
    async push(state) {
      const text = JSON.stringify(state),
        set = slot === 'a' ? 'b' : 'a',
        rev = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        parts = Math.max(1, Math.ceil(text.length / SIZE));
      for (let i = 0; i < parts; i++)
        await doc(`part-${set}-${i}`).set({ rev, text: text.slice(i * SIZE, (i + 1) * SIZE) });
      await head.set({ set, parts, rev });
      slot = set;
    },
  };
}
