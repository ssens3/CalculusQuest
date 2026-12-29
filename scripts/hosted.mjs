/** Rehearses the copy published on claude.ai with a stand-in for its page features: account save, second device, tutor, downloads. */
import { open } from './play.mjs';
const init = `
  const store=d=>{ window.name=JSON.stringify(d); };
  const all=()=>JSON.parse(window.name||'{}');
  const ref=p=>({ async set(d){ if(JSON.stringify(d).length>262144) throw {code:'invalid_argument',message:'too big'}; const a=all(); a[p]=d; store(a); },
    onSnapshot(next){ const s=c=>({exists:!c&&p in all(),data:()=>all()[p],metadata:{fromCache:c}}); next(s(true)); const t=setTimeout(()=>next(s(false)),30); return ()=>clearTimeout(t); } });
  window.saved=[]; window.asked=[];
  window.claude={ use: async n => ({
    db:{doc:ref}, user:{id:async()=>'u1'},
    downloads:{save:async f=>{window.saved.push(f)}},
    sample:async(input,o)=>{ window.asked.push(input); o?.onText?.({text:'Think of $\\\\frac12$',delta:''}); return {text:'Think of $\\\\frac12$ of the <b>way</b>. What is $x^2$ at 3?'}; },
  })[n] ?? null };`;
const g = await open({ init }),
  { page } = g;
let bad = 0;
const ok = (name, c, x = '') => {
  if (!c) bad++;
  console.log(c ? 'ok  ' : 'BAD ', name, x);
};
await page.waitForTimeout(600);
await g.go('options', 300);
ok('says where progress is kept', /claude\.ai account/.test(await page.locator('main').innerText()));
await g.go('hero', 150);
await page.locator('main input[type=text]').first().fill('Ada');
await page.waitForTimeout(5200);
const server = () => page.evaluate(() => JSON.parse(window.name || '{}'));
ok(
  'the save reaches the account',
  JSON.stringify(await server()).includes('Ada'),
  Object.keys(await server()).join(', '),
);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.waitForTimeout(1200);
ok('a new device gets it back', (await page.locator('.hero-t').innerText()).includes('Ada'));
await g.go('options', 200);
await page.getByRole('button', { name: 'Download backup' }).click();
await page.waitForTimeout(200);
ok(
  'backup uses the viewer download',
  (await page.evaluate(() => window.saved[0]?.filename)) === 'calculus-quest-backup.json',
);
await page
  .locator('select', { has: page.locator('option', { hasText: 'Claude' }) })
  .selectOption({ label: 'Claude (when opened in claude.ai)' });
await g.go('tutor', 400);
ok('nothing is sent before the player asks', (await page.evaluate(() => window.asked.length)) === 0);
await page.locator('main textarea').first().fill('Give me a hint');
await page
  .getByRole('button', { name: /Send|Ask/ })
  .first()
  .click();
await page.waitForTimeout(500);
const t = await page.locator('main').innerHTML();
ok('the tutor answers with typeset maths', t.includes('katex') && /What is/.test(t));
ok('HTML in a reply stays text', t.includes('&lt;b&gt;way'));
await page.screenshot({ path: '/tmp/shots/tutor.png' });
ok('no console errors', !g.log.length, g.log.join(' | '));
await g.browser.close();
process.exit(bad ? 1 : 0);
