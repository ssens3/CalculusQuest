/**
 * Plays the whole game with the shipped build: every lesson in course order, without free roam, so the unlock rules are really used.
 * Each knowledge check is answered through the interface with the answer key; anything the checker refuses is reported.
 * Usage: npm run build && npm run preview -- --port 4173 &  node scripts/playthrough.mjs [from] [to]
 */
import { open, solve, cur, bank, missions, proofs, chapters } from './play.mjs';

const [from = 0, to = cur.all.length] = process.argv.slice(2).map(Number);
const g = await open(),
  bad = [],
  note = m => {
    bad.push(m);
    console.log('  !', m);
  };
let answered = 0;
const press = name => g.page.getByRole('button', { name, exact: false }).first().click();
/** Answer the question on screen and press Check. */
async function answer(where) {
  try {
    const { q } = await solve(g.page);
    answered++;
    if (q.type !== 'steps') await press('Check answer');
    const fb = await g.page.locator('.feedback').last();
    const cls = await fb.getAttribute('class');
    if (!/good/.test(cls)) note(`${where} ${q.id} (${q.type}): ${(await fb.innerText()).slice(0, 160)}`);
    return true;
  } catch (e) {
    note(`${where}: ${e.message.split('\n')[0]}`);
    return false;
  }
}
if (from)
  await g.patch(
    `const ids=${JSON.stringify(cur.all.slice(0, from).map(l => l.id))};ids.forEach(i=>s.lessons[i]={seen:[],placed:1});`,
  );
const t0 = Date.now();
for (const l of cur.all.slice(from, to)) {
  await g.go(`lesson--${l.id}`);
  if (await g.page.getByText('This lesson builds on ideas').count()) {
    note(`${l.id} is locked although everything before it is done`);
    continue;
  }
  for (const part of [
    'The idea',
    'The definition',
    'Formulas',
    'Try it',
    'Worked examples',
    'Common mistakes',
    'Knowledge check',
  ]) {
    await g.page.locator('.l-nav button', { hasText: part }).click();
    await g.page.waitForTimeout(40);
    if (part === 'Worked examples') {
      const s = g.page.locator('.l-part .btn', { hasText: /step|solution/i });
      if (!(await s.count())) note(`${l.id}: no solutions to open`);
    }
  }
  await press('Start the check');
  const n = l.questionCount ?? chapters.flatMap(c => c.lessons).find(x => x.id === l.id).questions.length;
  for (let i = 0; i < n; i++) {
    if (!(await answer(l.id))) {
      await g.page
        .getByRole('button', { name: 'Show solution' })
        .click({ timeout: 500 })
        .catch(() => {});
      if (!(await g.page.locator('.q-foot .hot:visible').count())) {
        note(`${l.id}: stuck`);
        break;
      }
    }
    await g.page
      .locator('.q-foot .btn.hot:visible')
      .last()
      .click({ timeout: 3000 })
      .catch(e => note(`${l.id}: no way on after question ${i + 1}`));
  }
  await g.page.waitForTimeout(60);
  const s = await g.page.waitForTimeout(350).then(g.state);
  if (!s.lessons[l.id]?.done) note(`${l.id} was not completed: best ${s.lessons[l.id]?.best}`);
}
const s = await g.state();
console.log(
  `save of ${Math.round(JSON.stringify(s).length / 1000)} kB; ${answered} questions answered through the interface in ${Math.round((Date.now() - t0) / 1000)} s; ${Object.values(s.lessons).filter(l => l.done).length} lessons completed; ${Object.values(s.ledger).reduce((a, x) => a + x[0], 0)} XP; ${Object.keys(s.quests).length} quests; ${Object.keys(s.achievements).length} achievements`,
);
if (g.log.length) console.log('console messages:', [...new Set(g.log)].slice(0, 20));
console.log(bad.length ? `${bad.length} problems` : 'no problems');
await g.browser.close();
process.exitCode = bad.length || g.log.length ? 1 : 0;
void bank;
void missions;
void proofs;
