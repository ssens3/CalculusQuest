/**
 * Keeps one player's save in Firestore, in the document saves/<user id>. Only that player can open it (see firebase/firestore.rules).
 * Everything here is free: Google sign-in and the Firestore quota of the Spark plan. No billing account is needed.
 */
const FIELDS = ['apiKey', 'authDomain', 'projectId', 'storageBucket', 'messagingSenderId', 'appId'];

/** Reads the web config. The snippet from the Firebase console can be pasted as it is; strict JSON works too. */
export function readConfig(text) {
  const plain = String(text ?? '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/^\s*\/\/.*$/gm, ''),
    cfg = {};
  for (const f of [...FIELDS, 'emulator']) {
    const m = plain.match(new RegExp(`["']?\\b${f}\\b["']?\\s*:\\s*(["'\`])(.*?)\\1`));
    if (m && m[2].trim()) cfg[f] = m[2].trim();
  }
  return cfg;
}
/** Null when Firebase is off or ready; otherwise what is wrong with the config file. */
export function configProblem(text) {
  const cfg = readConfig(text);
  if (!Object.keys(cfg).length)
    return /^\s*(\{\s*\})?\s*$/.test(text)
      ? null
      : 'It holds no Firebase settings. Paste the firebaseConfig block from the Firebase console.';
  const missing = ['apiKey', 'authDomain', 'projectId', 'appId'].filter(f => !cfg[f]);
  if (missing.length) return `These settings are missing: ${missing.join(', ')}.`;
  if (/your|xxx|\.\.\./i.test(cfg.apiKey)) return 'The apiKey is still a placeholder.';
  return null;
}

const OFFLINE =
  'No connection to your account. Your progress is safe in this browser and is sent as soon as it can be.';
const HELP = [
  [/popup-closed|cancelled-popup|user-cancelled/, 'The sign-in window was closed.'],
  [/popup-blocked/, 'The browser blocked the sign-in window. Allow pop-ups for this site and try again.'],
  [
    /unauthorized-domain/,
    () =>
      `This site is not allowed to use the Firebase project yet. Its owner has to add ${location.hostname} to the authorised domains of Firebase Authentication.`,
  ],
  [
    /operation-not-allowed|configuration-not-found|admin-restricted/,
    'Google sign-in is not switched on in the Firebase project yet.',
  ],
  [/api-key/, 'Firebase does not accept the apiKey in firebase-config.json.'],
  [
    /permission-denied/,
    'The database refused the save. The rules in firebase/firestore.rules have to be published in the Firebase console.',
  ],
  [/not-found/, 'The Firebase project has no Firestore database yet.'],
  [
    /resource-exhausted|quota/,
    'The free daily limit of the online save is used up. Your progress is safe in this browser and is sent later.',
  ],
  [
    /auth\/internal-error/,
    'Google sign-in could not start. Check your connection, switch off content blockers for this site, and try again.',
  ],
  [/unavailable|network|offline|deadline|failed to fetch/, OFFLINE],
];
/** Turns a Firebase error into a sentence that says what to do. */
export function explain(e) {
  const text = `${e?.code ?? ''} ${e?.message ?? ''}`.toLowerCase(),
    hit = HELP.find(([r]) => r.test(text));
  return Object.assign(new Error(hit ? (typeof hit[1] === 'function' ? hit[1]() : hit[1]) : e?.message), {
    code: e?.code,
  });
}
const plainly = f =>
  async function (...a) {
    try {
      return await f(...a);
    } catch (e) {
      throw explain(e);
    }
  };

export async function firebaseSave(cfg) {
  const [{ initializeApp }, A, F] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore/lite'),
    ]),
    app = initializeApp(cfg),
    auth = A.getAuth(app),
    db = F.getFirestore(app),
    ref = () => {
      if (!auth.currentUser) throw new Error('You are signed out.');
      return F.doc(db, 'saves', auth.currentUser.uid);
    };
  // Rehearsal on a developer's own machine: "emulator": "authPort,firestorePort"
  if (cfg.emulator && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
    const [a, f] = cfg.emulator.split(',');
    A.connectAuthEmulator(auth, `http://127.0.0.1:${a}`, { disableWarnings: true });
    F.connectFirestoreEmulator(db, '127.0.0.1', +f);
  }
  return {
    name: 'your Google account',
    wait: 30000, // the free plan allows 20,000 writes a day for all players together
    signIn: plainly(() => {
      const google = new A.GoogleAuthProvider();
      google.setCustomParameters({ prompt: 'select_account' });
      return A.signInWithPopup(auth, google);
    }),
    signOut: () => A.signOut(auth),
    async user() {
      await auth.authStateReady();
      return auth.currentUser?.uid ?? null;
    },
    who: () => auth.currentUser?.email ?? '',
    watch: f => A.onAuthStateChanged(auth, u => f(u?.uid ?? null)),
    pull: plainly(async () => {
      const s = await F.getDoc(ref());
      return s.exists() ? JSON.parse(s.data().json) : null;
    }),
    push: plainly(async state => {
      const json = JSON.stringify(state);
      if (json.length >= 900000)
        throw new Error('Your save is too large for the online copy. Delete some long notebook pages.');
      await F.setDoc(ref(), { json, updated: F.serverTimestamp() });
    }),
  };
}
