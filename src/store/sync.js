/**
 * Optional sync. A backend is {name, start(cb): Promise<user|null>, pull(): Promise<object|null>, push(state): Promise, signIn?, signOut?}.
 * Saves from two devices are merged, never overwritten (see mergeStates).
 */
import { store } from '../app.js';
import { mergeStates } from './store.js';
import { viewerSave } from './viewer-save.js';
import { toast } from '../ui/dom.js';
export const sync = {
  status: 'off',
  user: null,
  backend: null,
  listeners: new Set(),
  set(p) {
    Object.assign(sync, p);
    sync.listeners.forEach(f => f());
  },
};
/** Progress storage of a published claude.ai page: private to each signed-in viewer. */
const viewerDb = async () => {
  const use = window.claude?.use;
  if (!use) return null;
  const race = p => Promise.race([p, new Promise(r => setTimeout(() => r(null), 12000))]);
  const [db, user] = await Promise.all([race(use('db')), race(use('user'))]);
  if (!db || !user) return null;
  const id = await user.id();
  if (!id) return null;
  return {
    name: 'your claude.ai account',
    auto: true,
    ...viewerSave(db, id),
    async user() {
      return id;
    },
  };
};
/** Firebase loads only when public/firebase-config.json (or window.CQ_FIREBASE) holds a web config. An empty file means "off". */
const firebase = async () => {
  if (window.claude) return null;
  let cfg = window.CQ_FIREBASE;
  if (!cfg) {
    try {
      const r = await fetch('./firebase-config.json', { cache: 'no-store' });
      if (r.ok && /json/.test(r.headers.get('content-type') ?? '')) cfg = await r.json();
    } catch {
      /* not configured */
    }
  }
  if (!cfg?.apiKey) return null;
  const [{ initializeApp }, A, F] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore/lite'),
    ]),
    app = initializeApp(cfg),
    auth = A.getAuth(app),
    db = F.getFirestore(app),
    ref = () => F.doc(db, 'saves', auth.currentUser.uid);
  return {
    name: 'your Google account',
    signIn: () => A.signInWithPopup(auth, new A.GoogleAuthProvider()),
    signOut: () => A.signOut(auth),
    async user() {
      await auth.authStateReady();
      return auth.currentUser?.uid ?? null;
    },
    async pull() {
      const s = await F.getDoc(ref());
      return s.exists() ? JSON.parse(s.data().json) : null;
    },
    async push(state) {
      await F.setDoc(ref(), { json: JSON.stringify(state), updated: F.serverTimestamp() });
    },
  };
};
let timer = 0,
  busy = false,
  dirty = false,
  stored = 0; // the `updated` stamp of the save that both sides are known to have
/** Read, merge, write. Another device may have saved since the last time, so its progress is merged in first. */
async function exchange() {
  const remote = await sync.backend.pull();
  if (remote && remote.updated !== stored) {
    store.replace(mergeStates(store.state, remote));
    window.dispatchEvent(new Event('cq:merged'));
  }
  const at = store.state.updated;
  if (remote && remote.updated === at) return void (stored = at);
  await sync.backend.push(store.state);
  stored = at;
}
async function flush() {
  if (busy || sync.status !== 'on' || store.state.updated === stored) return;
  busy = true;
  dirty = false;
  try {
    await exchange();
    sync.set({ last: Date.now(), error: null });
  } catch (e) {
    sync.set({ error: e.message ?? 'Could not save' });
  }
  busy = false;
  if (dirty) later();
}
function later() {
  dirty = true;
  clearTimeout(timer);
  timer = setTimeout(flush, 4000);
}
async function connect() {
  const user = await sync.backend.user();
  if (!user) {
    sync.set({ status: 'signed-out', user: null });
    return;
  }
  await exchange();
  sync.set({ status: 'on', user, last: Date.now(), error: null });
}
export async function startSync(tries = 0) {
  try {
    sync.backend ??= (await viewerDb()) ?? (await firebase());
    if (!sync.backend) return;
    await connect();
    store.subscribe(() => sync.status === 'on' && later());
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && dirty) flush();
    });
  } catch (e) {
    // Progress stays in this browser meanwhile. Nothing is written until a read has succeeded.
    sync.set({ status: 'off', error: e.message });
    if (tries < 3) setTimeout(() => startSync(tries + 1), 20000 * (tries + 1));
  }
}
export async function signIn() {
  try {
    await sync.backend.signIn();
    await connect();
    toast('Sync is on', `Progress is now kept in ${sync.backend.name}.`, 'check');
  } catch (e) {
    toast('Sign-in did not finish', e.message ?? '', 'lock');
  }
}
export async function signOut() {
  await flush();
  await sync.backend.signOut();
  sync.set({ status: 'signed-out', user: null });
}
