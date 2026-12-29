/**
 * Plays through accounts with several people and devices: the real Firebase library and Google's Auth emulator, plus a small
 * stand-in for Firestore that applies the same access rule as firebase/firestore.rules. Google's own sign-in window is replaced.
 *
 *   npx firebase-tools emulators:start --only auth --project demo-cq     (port 9099)
 *   npm run build && npm run preview &
 *   npm run accounts
 */
import { createServer } from 'node:http';
import { open, KEY } from './play.mjs';
import { blankState } from '../src/store/store.js';

const docs = new Map(),
  count = { reads: 0, writes: 0 };
let fault = null; // 'down' | 'PERMISSION_DENIED' | 'RESOURCE_EXHAUSTED' | 'NOT_FOUND'
const HTTP = { PERMISSION_DENIED: 403, RESOURCE_EXHAUSTED: 429, NOT_FOUND: 404 };
const server = createServer(async (q, r) => {
  r.setHeader('Access-Control-Allow-Origin', '*');
  r.setHeader('Access-Control-Allow-Headers', '*, Authorization');
  if (q.method === 'OPTIONS') return r.end();
  if (fault === 'down') return q.socket.destroy();
  let body = '';
  for await (const c of q) body += c;
  const json = (code, x) => {
      r.statusCode = code;
      r.setHeader('Content-Type', 'application/json');
      r.end(JSON.stringify(x));
    },
    refuse = status => json(HTTP[status], { error: { code: HTTP[status], message: status, status } });
  if (fault) return refuse(fault);
  const token = (q.headers.authorization ?? '').split(' ')[1],
    uid = token && JSON.parse(Buffer.from(token.split('.')[1], 'base64url')).user_id,
    now = new Date().toISOString(),
    d = JSON.parse(body),
    mine = name => uid && name.endsWith(`/documents/saves/${uid}`);
  if (q.url.includes(':batchGet')) {
    count.reads++;
    if (!d.documents.every(mine)) return refuse('PERMISSION_DENIED');
    return json(
      200,
      d.documents.map(n =>
        docs.has(n)
          ? { found: { name: n, fields: docs.get(n), createTime: now, updateTime: now }, readTime: now }
          : { missing: n, readTime: now },
      ),
    );
  }
  if (q.url.includes(':commit')) {
    for (const w of d.writes) {
      const f = { ...w.update?.fields };
      for (const t of w.updateTransforms ?? []) f[t.fieldPath] = { timestampValue: now };
      const allowed =
        mine(w.update?.name ?? '') &&
        Object.keys(f).every(k => ['json', 'updated'].includes(k)) &&
        typeof f.json?.stringValue === 'string' &&
        f.json.stringValue.length < 900000;
      if (!allowed) return refuse('PERMISSION_DENIED');
      docs.set(w.update.name, f);
      count.writes++;
    }
    return json(200, {
      writeResults: d.writes.map(() => ({ updateTime: now, transformResults: [{ timestampValue: now }] })),
      commitTime: now,
    });
  }
  json(404, {});
}).listen(8080, '127.0.0.1');

// The way the console shows it, so pasting that snippet is rehearsed too.
const config = `// Import the functions you need from the SDKs you need
const firebaseConfig = {
  apiKey: "AIzaFake",
  authDomain: "demo-cq.firebaseapp.com",
  projectId: "demo-cq",
  storageBucket: "demo-cq.firebasestorage.app",
  messagingSenderId: "1",
  appId: "1:2:web:3",
  emulator: "9099,8080"
};`;
const google = `(() => {
  let deliver;
  const real = window.open;
  window.open = (u, ...a) => {
    const w = real.call(window, 'about:blank', ...a), who = localStorage.getItem('test:as'),
      eventId = new URL(u).searchParams.get('eventId');
    setTimeout(() => { deliver({ authEvent: { type: 'signInViaPopup', eventId, sessionId: 's', urlResponse: 'http://localhost',
      postBody: 'providerId=google.com&id_token=' + encodeURIComponent(JSON.stringify({ sub: who, email: who + '@example.com', email_verified: true, name: who })) } }); w.close(); }, 80);
    return w;
  };
  const frame = { restyle: async () => {}, ping: async f => f?.(), send: (_, m, f) => setTimeout(() => { try { f([{ webStorageSupport: true }]); } catch { /* the library always throws here */ } }), register: (_, f) => { deliver = f; } };
  window.gapi = { load: (_, o) => o.callback(), iframes: { CROSS_ORIGIN_IFRAMES_FILTER: 0, Iframe: 0, getContext: () => ({ open: async (_, f) => f(frame) }) } };
  window[new URL(document.currentScript.src).searchParams.get('onload')]();
})()`;
async function device(save) {
  const g = await open({ width: 1100, height: 760 }),
    ctx = g.page.context();
  await ctx.route('**/firebase-config.json', r =>
    r.fulfill({ contentType: 'application/json', body: config }),
  );
  await ctx.route('https://apis.google.com/**', r =>
    r.fulfill({ contentType: 'text/javascript', body: google }),
  );
  if (save)
    await g.page.evaluate(
      ([k, s]) => localStorage.setItem(k, s),
      [KEY, JSON.stringify({ ...blankState(), updated: Date.now(), ...save })],
    );
  await g.page.reload();
  await g.page.waitForTimeout(1500);
  g.local = (p = g.page) => p.evaluate(k => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY);
  g.signIn = async who => {
    await g.page.evaluate(w => localStorage.setItem('test:as', w), who);
    await g.page.locator('.sign-in').click();
    await g.page.waitForTimeout(1500);
  };
  g.signOut = async () => {
    await g.go('options', 200);
    await g.page.getByRole('button', { name: 'Sign out' }).click();
    await g.page.waitForTimeout(900);
  };
  g.rename = async name => {
    await g.go('hero', 200);
    await g.page.locator('main input[type=text]').first().fill(name);
    await g.page.waitForTimeout(150);
  };
  // Leaving the tab sends what is pending.
  g.leave = async () => {
    await g.page.evaluate(() => {
      Object.defineProperty(document, 'hidden', { value: true, configurable: true });
      document.dispatchEvent(new Event('visibilitychange'));
      delete document.hidden;
    });
    await g.page.waitForTimeout(500);
  };
  return g;
}
let bad = 0;
const ok = (name, c, x = '') => {
    if (!c) bad++;
    console.log(c ? 'ok  ' : 'BAD ', name, c ? '' : x);
  },
  // The emulator gives every account its own id, so saves are recognised by order of arrival.
  saves = () => [...docs.values()].map(f => JSON.parse(f.json.stringValue)),
  xp = s => Object.keys(s?.ledger ?? {}).sort();

const one = await device({ profile: { ...blankState().profile, name: 'Ada' }, ledger: { 'l:a': [40, 1] } });
ok('a guest sees a sign-in button', await one.page.locator('.sign-in').isVisible());
ok('nothing is sent for a guest', count.writes === 0 && count.reads === 0);
await one.signIn('ada');
ok(
  'progress played as a guest moves into the account',
  saves()[0]?.profile.name === 'Ada' && xp(saves()[0]).includes('l:a'),
  JSON.stringify([...docs.keys()]),
);
ok('the sign-in button goes away', !(await one.page.locator('.sign-in').isVisible()));
await one.go('options', 200);
ok('Options names the account', (await one.page.locator('main').innerText()).includes('ada@example.com'));
await one.page.screenshot({ path: '/tmp/shots/account.png' });

const before = count.writes;
await one.page.reload();
await one.page.waitForTimeout(1500);
ok('a reload stays signed in', (await one.page.locator('.sign-in').count()) === 0);
ok('and writes nothing new', count.writes === before, count.writes - before);

const two = await device({ ledger: { 'l:b': [40, 2] }, lastRegion: 1 });
await two.signIn('ada');
ok(
  'a second device gets the character and adds its own progress',
  (await two.local()).profile.name === 'Ada' &&
    ['l:a', 'l:b'].every(k => xp(saves()[0]).includes(k) && docs.size === 1),
  JSON.stringify(await two.local()).slice(0, 300),
);
await one.rename('Ada L');
await one.leave();
ok(
  'the first device merges instead of overwriting',
  saves()[0].profile.name === 'Ada L' && xp(saves()[0]).includes('l:b'),
);
ok('and shows the progress of the second', xp(await one.local()).includes('l:b'));

const tab = await one.page.context().newPage();
await tab.goto(one.page.url().split('#')[0]);
await tab.waitForTimeout(1500);
await one.signOut();
await tab.waitForTimeout(1800);
ok('signing out clears this browser', !xp(await one.local()).length && !(await one.local()).profile.name);
ok('and the other open tab', !(await tab.locator('.hero-t').innerText()).includes('Ada'));
await tab.close();
ok('the account keeps its save', saves()[0].profile.name === 'Ada L');
await one.signIn('bob');
ok(
  'the next person starts empty and gets a save of their own',
  docs.size === 2 && !saves()[1].profile.name && !xp(saves()[1]).includes('l:a'),
  JSON.stringify(saves()[1]).slice(0, 200),
);
await one.rename('Bob');
fault = 'down';
await one.leave();
await one.page.waitForTimeout(300);
ok('a lost connection is shown', await one.page.locator('.unsaved').isVisible());
await one.go('options', 200);
await one.page.screenshot({ path: '/tmp/shots/waiting.png' });
await one.signOut();
fault = null;
ok('signing out offline still clears the screen', !(await one.local()).profile.name);
await one.signIn('ada');
ok('Ada gets only her own progress', (await one.local()).profile.name === 'Ada L');
await one.signOut();
await one.signIn('bob');
ok(
  'Bob gets back what could not be sent',
  (await one.local()).profile.name === 'Bob' && saves()[1].profile.name === 'Bob',
);
await one.signOut();
await one.signIn('ada');

for (const [f, r] of [
  ['PERMISSION_DENIED', /rules in firebase\/firestore\.rules/],
  ['RESOURCE_EXHAUSTED', /free daily limit/],
  ['NOT_FOUND', /no Firestore database/],
]) {
  fault = f;
  await two.rename('Ada ' + f[0]);
  await two.leave();
  await two.go('options', 200);
  const t = await two.page.locator('main .err').innerText();
  ok(`explains ${f}`, r.test(t), t);
  fault = null;
  await two.page.getByRole('button', { name: 'Try again' }).click();
  await two.page.waitForTimeout(500);
}
ok('"Try again" recovers', saves()[0].profile.name === 'Ada N');

await two.go('options', 200);
await two.page.getByRole('button', { name: 'Erase everything' }).click();
await two.page.locator('dialog[open]').getByRole('button', { name: 'Erase everything' }).click();
await two.page.waitForTimeout(700);
ok('erasing empties the account', !xp(saves()[0]).length && !saves()[0].profile.name);
await one.rename('Old name');
await one.leave();
ok('and an old copy on another device does not bring it back', !xp(saves()[0]).length, xp(saves()[0]));
ok('nobody else is touched', saves()[1].profile.name === 'Bob');
await one.page.setViewportSize({ width: 320, height: 640 });
await one.signOut();
await one.go('home', 300);
ok(
  'the button fits a small phone',
  await one.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
);
await one.page.screenshot({ path: '/tmp/shots/small.png' });
const noise = /ERR_EMPTY_RESPONSE|ERR_CONNECTION|status of (403|404|429)|@firebase\/firestore/;
const log = [...one.log, ...two.log].filter(x => !noise.test(x));
ok('no console errors', !log.length, log.join(' | '));
console.log(`${count.reads} reads, ${count.writes} writes`);
await one.browser.close();
await two.browser.close();
server.close();
process.exitCode = bad ? 1 : 0;
