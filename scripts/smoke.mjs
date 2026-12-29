/**
 * Browser checks for everything the playthrough does not touch: every screen at desktop and phone size in both themes,
 * links and buttons that lead nowhere, bosses, missions, proofs, the mistake book, saving, and all playground tools.
 */
import { open, solve, cur, missions, proofs, chapters } from './play.mjs';
import { TOOLS } from '../src/viz/index.js';

const bad = [],
  note = m => {
    bad.push(m);
    console.log('  !', m);
  };
const only = process.argv[2];
const part = async (name, f) => {
  if (only && !name.includes(only)) return;
  const t = Date.now();
  await f();
  console.log(`${name}: done in ${Math.round((Date.now() - t) / 1000)} s`);
};
const ALL = `s.settings.freeRoam=true;s.profile.name='Ada';`;
const DONE = `${ALL}${JSON.stringify(cur.all.map(l => l.id))}.forEach(i=>s.lessons[i]={seen:[],done:1,best:1});`;
const routes = [
  'home',
  'map',
  'region--0',
  'region--1',
  'region--2',
  'region--3',
  'journal',
  'skills',
  'satchel',
  'practice',
  'proofs',
  'missions',
  'play',
  'formulas',
  'concepts',
  'notebook',
  'tools',
  'tutor',
  'progress',
  'mistakes',
  'hero',
  'hero--new',
  'options',
  'placement',
  'chapter--c1-1',
  'chapter--c3-12',
  'lesson--limit-idea',
  'lesson--numbers',
  'quiz--c1-1--practice',
  'quiz--w1--quiz--5--0--0',
  'boss--c1-1',
  'explore--c1-1',
  'hidden--c1-1',
  `mission--${missions[0].id}`,
  `proof--${proofs[0].id}`,
  'practice--chain-rule',
  'concepts--greens',
  'notebook--ftc',
  'nonsense',
  'chapter--nope',
  'lesson--nope',
  'boss--nope',
  'explore--nope',
  'mission--nope',
  'proof--nope',
  ...TOOLS.map(t => `play--${t.id}`),
];
await part('screens', async () => {
  for (const [w, h, scheme] of [
    [1280, 860, 'light'],
    [1280, 860, 'dark'],
    [390, 844, 'light'],
    [820, 1100, 'dark'],
    [320, 640, 'light'],
  ]) {
    const g = await open({ width: w, height: h, scheme });
    await g.patch(ALL);
    for (const r of routes) {
      await g.go(r, r.startsWith('play--') ? 350 : 90);
      const m = await g.page.evaluate(() => ({
        over: document.documentElement.scrollWidth - innerWidth,
        text: document.querySelector('main').innerText.trim().length,
        junk: /\bnull\b|undefined\b(?! at| slope|\.)|\[object|NaN/.exec(
          document.querySelector('main').innerText,
        )?.[0],
        broken: [...document.querySelectorAll('main .katex-error, main code')]
          .map(e => e.textContent)
          .slice(0, 3),
        unnamed: [...document.querySelectorAll('button, a[href], input:not([type=hidden]), select')]
          .filter(
            e =>
              e.offsetParent &&
              !(
                e.textContent?.trim() ||
                e.getAttribute('aria-label') ||
                e.labels?.length ||
                e.title ||
                e.getAttribute('aria-labelledby')
              ),
          )
          .map(e => e.outerHTML.slice(0, 90))
          .slice(0, 3),
        small: [...document.querySelectorAll('main button, main a.btn')]
          .filter(e => {
            const b = e.getBoundingClientRect();
            return b.width && !e.classList.contains('link') && (b.height < 30 || b.width < 24);
          })
          .map(e => e.outerHTML.slice(0, 80))
          .slice(0, 2),
      }));
      const at = `${r} at ${w}px ${scheme}`;
      if (m.over > 1) note(`${at}: ${m.over}px too wide`);
      if (m.text < 40) note(`${at}: almost empty`);
      if (m.junk && !/^(play|explore)/.test(r)) note(`${at}: shows "${m.junk}"`);
      if (m.broken.length) note(`${at}: maths not typeset: ${m.broken}`);
      if (m.unnamed.length) note(`${at}: control without a name: ${m.unnamed}`);
      if (m.small.length) note(`${at}: very small target: ${m.small}`);
    }
    [...new Set(g.log)].forEach(l => !/nope/.test(l) && note(`${w}px ${scheme} console: ${l}`));
    await g.browser.close();
  }
});
await part('links', async () => {
  const g = await open();
  await g.patch(DONE);
  const seen = new Set(),
    from = new Map();
  const queue = [
    ...routes.filter(r => !/nope|nonsense/.test(r)),
    ...chapters.map(c => `chapter--${c.id}`),
    ...cur.all.map(l => `lesson--${l.id}`),
  ];
  for (let i = 0; i < queue.length; i++) {
    const r = queue[i];
    if (seen.has(r)) continue;
    seen.add(r);
    await g.go(r, 25);
    if (await g.page.getByText('This page could not be opened').count())
      note(`#${r} fails, linked from #${from.get(r)}`);
    const view = await g.page.evaluate(() => document.body.dataset.view),
      name = r.split('--')[0];
    if (view !== name) note(`#${r} opens "${view}", linked from #${from.get(r)}`);
    for (const h of await g.page.evaluate(() =>
      [...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)),
    ))
      if (h && !seen.has(h) && !queue.includes(h) && h !== 'main') {
        queue.push(h);
        from.set(h, r);
      }
  }
  [...new Set(g.log)].forEach(l => note(`console: ${l}`));
  console.log(`  ${seen.size} different addresses opened`);
  await g.browser.close();
});
await part('buttons', async () => {
  // Every visible button must change something: the page, the address, a dialog, a value, a download or the clipboard.
  const g = await open(),
    page = g.page;
  await g.patch(DONE);
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write']);
  let down = 0,
    n = 0;
  page.on('download', () => down++);
  const list = [
    'home',
    'map',
    'region--1',
    'journal',
    'skills',
    'satchel',
    'practice',
    'missions',
    'proofs',
    'play',
    'formulas',
    'concepts',
    'notebook',
    'tools',
    'tutor',
    'progress',
    'mistakes',
    'hero',
    'options',
    'placement',
    'chapter--c1-1',
    'lesson--limit-idea--examples',
    'boss--c1-1',
    ...TOOLS.map(t => `play--${t.id}`),
  ];
  const snap = () =>
    page.evaluate(() => {
      const px = [...document.querySelectorAll('canvas')]
        .map(c => {
          try {
            return c.toDataURL().length + c.toDataURL().slice(-4000);
          } catch {
            return '';
          }
        })
        .join();
      return (
        location.hash +
        document.body.innerHTML.length +
        document.body.innerText +
        [...document.querySelectorAll('input,select,textarea')].map(i => i.value + i.checked).join() +
        [...document.querySelectorAll('[aria-pressed],[aria-current],[class]')]
          .map(e => e.className?.baseVal ?? e.className + (e.ariaPressed ?? '') + (e.ariaCurrent ?? ''))
          .join() +
        document.documentElement.dataset.theme +
        px +
        scrollX +
        scrollY
      );
    });
  for (const r of list) {
    await g.go(r, 250);
    const count = await page.locator('main button:visible:not([disabled])').count();
    for (let i = 0; i < Math.min(count, 45); i++) {
      if (i) {
        await g.go('nothing', 0);
        await g.go(r, r.startsWith('play') ? 220 : 60);
      }
      const b = page.locator('main button:visible:not([disabled])').nth(i);
      if (!(await b.count())) continue;
      const label = (await b.innerText().catch(() => '')) || (await b.getAttribute('aria-label')) || '?';
      if (
        (await b.getAttribute('aria-pressed')) === 'true' ||
        (await b.getAttribute('aria-current')) !== null ||
        /^Reset view|^Calculate|^Solve|^Compute|^Check|^Convert/.test(
          (await b.getAttribute('aria-label')) ?? label,
        )
      )
        continue;
      const gl = /^play--(solid|space|surface|multivar|field|region)/.test(r),
        shot = () =>
          gl
            ? page
                .locator('.viz')
                .first()
                .screenshot()
                .then(x => x.toString('base64'))
            : '',
        before = (await snap()) + (await shot()),
        d0 = down;
      await b
        .click({ timeout: 2000 })
        .catch(e => note(`#${r}: cannot click "${label}": ${e.message.split('\n')[0]}`));
      await page.waitForTimeout(140);
      if (before === (await snap()) + (await shot()) && down === d0)
        note(`#${r}: "${label.replace(/\n/g, ' ')}" changes nothing`);
      n++;
      await page.keyboard.press('Escape');
      if (/Erase|Reset|Delete/i.test(label)) await g.patch(DONE);
    }
  }
  [...new Set(g.log)].forEach(l => note(`console: ${l}`));
  console.log(`  ${n} buttons pressed`);
  await g.browser.close();
});
await part('quests', async () => {
  const g = await open(),
    { page } = g;
  await g.patch(ALL);
  const run = async (route, ok) => {
    await g.go(route, 150);
    try {
      const { q } = await solve(page);
      if (q.type !== 'steps') await page.getByRole('button', { name: 'Check answer' }).click();
      await page.waitForTimeout(450);
      if (!ok(await g.state()))
        note(
          `${route} was answered with the key but not recorded: ${(await page.locator('.feedback').last().innerText()).slice(0, 120)}`,
        );
    } catch (e) {
      note(`${route}: ${e.message.split('\n')[0]}`);
    }
  };
  for (const m of missions) await run(`mission--${m.id}`, s => s.missions[m.id]);
  for (const p of proofs) await run(`proof--${p.id}`, s => s.proofs[p.id]);
  for (const c of chapters) {
    await run(`explore--${c.id}`, s => s.explored[c.id]);
    await run(`hidden--${c.id}`, s => s.hidden[c.id]);
  }
  [...new Set(g.log)].forEach(l => note(`console: ${l}`));
  console.log(
    `  ${missions.length} missions, ${proofs.length} proofs, ${chapters.length} field questions and ${chapters.length} hidden challenges solved`,
  );
  await g.browser.close();
});
async function miss(page) {
  const box = page.locator('[data-q] .mi input, [data-q] input.blank'),
    pick = page.locator('[data-q] .choice');
  if (await box.count()) await box.first().fill('-987.123');
  else if (await pick.count()) await pick.last().click();
  else return false;
  await page.getByRole('button', { name: 'Check answer' }).click();
  await page.getByRole('button', { name: 'Continue' }).click({ timeout: 2500 });
  return true;
}
await part('bosses', async () => {
  // Random numbers from the upper half switch generated questions off, so that the written keys apply.
  const g = await open({ init: 'const r=Math.random.bind(Math);Math.random=()=>.46+.54*r();' }),
    { page } = g;
  await g.patch(DONE);
  for (const c of chapters) {
    await g.go(`boss--${c.id}`, 80);
    await page.getByRole('button', { name: 'Begin the battle' }).click();
    let given = 0;
    for (let k = 0; k < 16; k++) {
      await page.waitForSelector('[data-q], .duel-intro');
      if (!(await page.locator('[data-q]').count())) break;
      try {
        const { q } = await solve(page);
        if (q.type !== 'steps') await page.getByRole('button', { name: 'Check answer' }).click();
        await page.getByRole('button', { name: 'Continue' }).click({ timeout: 2500 });
      } catch (e) {
        // A short chapter may still draw a generated question. Lose a heart on it and go on.
        if (e.generated && (await miss(page))) {
          given++;
          continue;
        }
        note(`boss ${c.id}: ${e.message.split('\n')[0]}`);
        break;
      }
      await page.waitForTimeout(40);
    }
    if (given < 4 && !(await page.getByRole('heading', { name: 'Victory' }).count()))
      note(`boss ${c.id}: no victory after right answers`);
  }
  await page.waitForTimeout(500);
  const s = await g.state();
  console.log(`  ${Object.values(s.bosses).filter(b => b.wins).length} of ${chapters.length} bosses beaten`);
  [...new Set(g.log)].forEach(l => note(`console: ${l}`));
  await g.browser.close();
});
await part('mistakes and saving', async () => {
  const g = await open(),
    { page } = g;
  await g.go('lesson--numbers--check', 100);
  await page.getByRole('button', { name: 'Start the check' }).click();
  const id0 = await page.locator('[data-q]').getAttribute('data-q');
  // Miss everything on purpose: the lesson must stay incomplete and nothing may unlock.
  for (let k = 0; k < 12 && (await page.locator('[data-q]').count()); k++) {
    const root = page.locator('[data-q]').last();
    for (let step = 0; step < 14; step++) {
      const again = page.getByRole('button', { name: 'Show solution' });
      if (await again.isVisible().catch(() => false)) {
        await again.click();
        break;
      }
      if (await page.locator('.q-foot .btn.hot:visible').count()) break;
      const mi = root.locator('.mi input:visible'),
        bl = root.locator('input.blank'),
        ch = root.locator('.choice input:not([disabled])'),
        pool = root.locator('.pool button:visible');
      if (await mi.count()) await mi.last().fill('-987.123');
      else if (await bl.count())
        for (let j = 0; j < (await bl.count()); j++) await bl.nth(j).fill('-987.123');
      else if (await ch.count()) await ch.last().check();
      else if (await pool.count()) await pool.last().click();
      else {
        const L = root.locator('.match-c').nth(0).locator('button'),
          R = root.locator('.match-c').nth(1).locator('button');
        for (let j = 0; j < (await L.count()); j++) {
          await L.nth(j).click();
          await R.nth(j).click();
        }
      }
      const c = page.getByRole('button', { name: /Check answer|Check this step/ });
      if (
        await c
          .first()
          .isVisible()
          .catch(() => false)
      )
        await c.first().click();
    }
    await page
      .locator('.q-foot .btn.hot:visible')
      .last()
      .click({ timeout: 2000 })
      .catch(() => {});
    await page.waitForTimeout(50);
  }
  await page.waitForTimeout(500);
  let s = await g.state();
  if (s.lessons.numbers?.done) note('a lesson was completed with wrong answers');
  if (!s.mistakes.length) note('wrong answers did not reach the mistake book');
  await g.go('mistakes', 100);
  if ((await page.locator('main').innerText()).length < 200) note('the mistake book looks empty');
  await g.go('lesson--algebra', 100);
  if (!(await page.getByText('This lesson builds on ideas').count()))
    note('a locked lesson opened after a failed check');
  await g.go('hero', 80);
  await page.locator('main input[type=text]').first().fill('Ada');
  await g.go('notebook--numbers', 150);
  await page.waitForTimeout(500);
  s = await g.state();
  await page.reload();
  await page.waitForSelector('main .view');
  const t = await g.state();
  if (t.profile.name !== 'Ada') note('the name was not saved');
  if (
    JSON.stringify(t.mistakes) !== JSON.stringify(s.mistakes) ||
    JSON.stringify(t.ledger) !== JSON.stringify(s.ledger)
  )
    note('progress changed on reload');
  console.log(
    `  missed ${s.mistakes.length} questions on purpose (first: ${id0}); everything survived a reload`,
  );
  [...new Set(g.log)].forEach(l => note(`console: ${l}`));
  await g.browser.close();
});
console.log(bad.length ? `${bad.length} problems` : 'no problems');
process.exit(bad.length ? 1 : 0);
