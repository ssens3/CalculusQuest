/**
 * Optional sync. A backend is {name, user(): Promise<id|null>, pull(): Promise<object|null>, push(state): Promise, wait?, signIn?, signOut?, who?, watch?}.
 * Saves from two devices are merged, never overwritten (see mergeStates). The browser always keeps its own copy as well.
 *
 * status: off        no backend on this copy of the game
 *         signed-out  a backend is there, nobody is signed in
 *         waiting     signed in, but the account cannot be reached; tried again by itself
 *         on          saving
 */
import { store } from '../app.js';
import { adopt, blankState, mergeStates } from './store.js';
import { viewerSave } from './viewer-save.js';
import { firebaseSave, readConfig } from './firebase-save.js';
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
    ...viewerSave(db, id),
    async user() {
      return id;
    },
  };
};
/** Firebase loads only when public/firebase-config.json holds a web config. An empty file means "off". */
const firebase = async () => {
  if (window.claude) return null;
  let text = '';
  try {
    const r = await fetch('./firebase-config.json', { cache: 'no-store' });
    if (r.ok) text = await r.text();
  } catch {
    /* not configured, or no connection */
  }
  const cfg = readConfig(text);
  return cfg.apiKey ? firebaseSave(cfg) : null;
};

/** Small notes in the browser: whose progress is here, and progress that could not be sent before its owner signed out. */
const OWNER = 'calculus-quest:owner',
  unsent = id => `calculus-quest:unsent:${id}`,
  kept = {
    get(k) {
      try {
        return localStorage.getItem(k);
      } catch {
        return null;
      }
    },
    set(k, v) {
      try {
        if (v === null) localStorage.removeItem(k);
        else localStorage.setItem(k, v);
      } catch {
        /* no storage here */
      }
    },
  };
const tell = name => window.dispatchEvent(new Event(name));

let stored = 0, // the `updated` stamp of the save that both sides are known to have
  timer = 0,
  retry = 0,
  failures = 0,
  running = null,
  leaving = false;

/** Read, merge, write. Another device may have saved since the last time, so its progress is merged in first. */
async function exchange() {
  const id = sync.user,
    first = kept.get(OWNER) !== id,
    left = JSON.parse(kept.get(unsent(id)) ?? 'null'),
    remote = await sync.backend.pull(),
    theirs = left && remote ? mergeStates(remote, left) : (left ?? remote);
  if (theirs && (left || first || ![stored, store.state.updated].includes(theirs.updated))) {
    store.replace(first ? adopt(store.state, theirs) : mergeStates(store.state, theirs));
    tell('cq:merged');
  }
  kept.set(OWNER, id);
  const at = store.state.updated;
  if (!remote || remote.updated !== at) await sync.backend.push(store.state);
  stored = at;
  kept.set(unsent(id), null);
}
const changed = () => store.state.updated !== stored;
/** One exchange at a time. A failure keeps the progress in this browser and tries again, less and less often. */
function run() {
  clearTimeout(timer);
  clearTimeout(retry);
  timer = retry = 0;
  return (running ??= exchange()
    .then(
      () => {
        failures = 0;
        sync.set({ status: 'on', last: Date.now(), error: null });
      },
      e => {
        retry = setTimeout(run, Math.min(15000 * 2 ** failures++, 900000));
        sync.set({ status: 'waiting', error: e.message || 'Your account cannot be reached.' });
      },
    )
    .finally(() => {
      running = null;
      if (sync.status === 'on' && changed()) later();
    }));
}
const flush = async () => {
  await running;
  if (sync.status === 'on' && changed()) await run();
};
function later() {
  if (sync.status === 'on' && !running) timer ||= setTimeout(run, sync.backend.wait ?? 4000);
}
async function connect() {
  const user = await sync.backend.user();
  if (!user) return sync.set({ status: 'signed-out', user: null, error: null });
  const owner = kept.get(OWNER);
  if (owner && owner !== user) {
    // Somebody else played here last. Their progress waits for them and never ends up in this account.
    kept.set(unsent(owner), JSON.stringify(store.state));
    kept.set(OWNER, null);
    store.swap(blankState());
    tell('cq:switched');
  }
  sync.set({ user });
  await run();
}
let listening = false;
function listen() {
  if (listening) return;
  listening = true;
  store.subscribe(later);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) flush();
  });
  // Signed out, or in as somebody else, in another tab: this tab must not go on writing the old save.
  sync.backend.watch?.(id => {
    if (sync.user && id !== sync.user && !leaving) setTimeout(() => location.reload(), 400);
  });
}
export async function startSync(tries = 0) {
  try {
    sync.backend ??= (await viewerDb()) ?? (await firebase());
    if (!sync.backend) return;
    listen();
    await connect();
  } catch (e) {
    sync.set({ error: e.message });
    if (tries < 3) setTimeout(() => startSync(tries + 1), 20000 * (tries + 1));
  }
}
window.addEventListener('online', () => {
  if (!sync.backend) startSync();
  else if (sync.status === 'waiting') run();
});
export const tryAgain = () => run();
export async function signIn() {
  try {
    await sync.backend.signIn();
    await connect();
    if (sync.status === 'on')
      toast('You are signed in', `Progress is now kept in ${sync.backend.name}.`, 'check');
  } catch (e) {
    toast('Sign-in did not finish', e.message ?? '', 'lock', 9000);
  }
}
/** Leaves nothing behind for the next person at this computer. Progress that could not be sent waits for its owner. */
export async function signOut() {
  leaving = true;
  await flush();
  const id = sync.user,
    safe = sync.status === 'on' && !changed();
  try {
    await sync.backend.signOut();
  } catch (e) {
    leaving = false;
    toast('You are still signed in', e.message ?? '', 'lock');
    return;
  }
  clearTimeout(timer);
  clearTimeout(retry);
  timer = retry = stored = failures = 0;
  if (!safe) kept.set(unsent(id), JSON.stringify(store.state));
  kept.set(OWNER, null);
  sync.set({ status: 'signed-out', user: null, error: null });
  store.swap(blankState());
  tell('cq:switched');
  leaving = false;
  toast(
    'You are signed out',
    safe
      ? 'Your progress is in your account.'
      : 'The latest progress could not be sent. It waits in this browser until you sign in again.',
    'check',
    safe ? 4200 : 9000,
  );
}
/** Start over, in the account too when somebody is signed in. */
export async function eraseAll() {
  const mine = sync.user && sync.status !== 'signed-out';
  store.replace({
    ...blankState(),
    era: mine ? Math.max(Date.now(), store.state.era + 1) : store.state.era,
  });
  if (mine) {
    await running;
    await run();
  }
}
