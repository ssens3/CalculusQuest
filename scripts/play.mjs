/** Drives the real interface: opens a browser, renders keys the way the app does, and answers questions through the widgets. */
import { chromium } from 'playwright-core';
import { chapters, cur, missions, proofs } from '../tests/load.js';
import { inline } from '../src/ui/markdown.js';
import { blankState } from '../src/store/store.js';

export { chapters, cur, missions, proofs };
export const BASE = process.env.BASE ?? 'http://localhost:4173/';
export const KEY = 'calculus-quest:v1';
export const bank = new Map(
  [
    ...chapters.flatMap(c => [
      c.explore && { ...c.explore, viz: undefined },
      c.hidden,
      ...(c.bossQuestions ?? []),
      ...c.lessons.flatMap(l => l.questions),
    ]),
    ...missions.map(m => m.q),
    ...proofs.map(p => p.q),
  ]
    .filter(Boolean)
    .map(q => [q.id, q]),
);
export async function open({ width = 1280, height = 860, scheme = 'light', init } = {}) {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome',
    args: [
      '--no-sandbox',
      '--use-gl=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--disable-background-networking',
      '--disable-component-update',
    ],
  });
  const ctx = await browser.newContext({
    viewport: { width, height },
    colorScheme: scheme,
    reducedMotion: 'reduce',
  });
  if (init) await ctx.addInitScript(init);
  const page = await ctx.newPage(),
    log = [];
  let where = '';
  page.on('console', m => {
    if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|swiftshader/i.test(m.text()))
      log.push(`${where}: ${m.text().slice(0, 240)}`);
  });
  page.on('pageerror', e => log.push(`${where}: ${e.stack?.slice(0, 300)}`));
  const go = async (route, wait = 60) => {
    where = route;
    await page.evaluate(r => {
      location.hash = r;
    }, route);
    await page
      .waitForFunction(() => document.querySelector('main .view')?.childElementCount > 0, null, {
        timeout: 15000,
      })
      .catch(() => log.push(`${route}: nothing appeared`));
    await page.waitForTimeout(wait);
  };
  await page.goto(BASE);
  await page.waitForSelector('main .view');
  const state = () => page.evaluate(k => JSON.parse(localStorage.getItem(k)), KEY);
  const patch = async f => {
    await page.waitForTimeout(500);
    await page.evaluate(
      ([k, src, blank]) => {
        const s = JSON.parse(localStorage.getItem(k) ?? 'null') ?? blank;
        new Function('s', src)(s);
        localStorage.setItem(k, JSON.stringify(s));
      },
      [KEY, f, blankState()],
    );
    await page.reload();
    await page.waitForSelector('main .view');
  };
  return { browser, page, go, log, state, patch };
}
/** Find the element of `sel` whose text equals the rendered form of the markup. */
const pick = (root, sel, markup) =>
  root.evaluateHandle(
    (el, [s, html]) => {
      const d = document.createElement('div');
      d.innerHTML = html;
      return (
        [...el.querySelectorAll(s)].find(x => x.textContent === d.textContent)?.closest('button, label') ??
        null
      );
    },
    [sel, inline(markup)],
  );
const click = async (root, sel, markup) => {
  const e = (await pick(root, sel, markup)).asElement();
  if (!e) throw new Error(`cannot find "${markup}"`);
  await e.click();
};
async function widget(root, q) {
  const type = q.type === 'graph' ? (q.choices ? 'multi' : 'num') : q.type;
  if (type === 'mc' || type === 'multi')
    for (const c of q.choices.filter(c => c.ok)) await click(root, '.choice-t', c.t);
  else if (type === 'tf') await click(root, '.choice-t', q.answers[0][0] === 'true' ? 'True' : 'False');
  else if (type === 'num' || type === 'expr') await root.locator('.mi input').first().fill(q.answers[0][0]);
  else if (type === 'blank')
    for (let i = 0; i < q.answers.length; i++) await root.locator('input.blank').nth(i).fill(q.answers[i][0]);
  else if (type === 'match')
    for (const [l, r] of q.pairs) {
      const cols = root.locator('.match-c');
      const a = (await pick(cols.nth(0), 'button > span:first-child', l)).asElement(),
        b = (await pick(cols.nth(1), 'button > span:last-child', r)).asElement();
      if (!a || !b) throw new Error(`cannot match "${l}" with "${r}"`);
      await a.click();
      await b.click();
    }
  else if (type === 'order' || type === 'proof')
    for (const s of q.steps) await click(root.locator('.pool'), 'button', s);
  else if (type === 'error') await root.locator('.choice input').nth(q.bad).check();
}
/** Answers the question on screen correctly and returns its record. */
export async function solve(page, { wrong = false } = {}) {
  const root = page.locator('[data-q]').last(),
    id = await root.getAttribute('data-q'),
    q = bank.get(id);
  if (!q) throw Object.assign(new Error(`no key for ${id}`), { generated: true });
  if (wrong) return { q, root };
  if (q.type === 'steps') {
    for (let i = 0; i < q.parts.length; i++) {
      const li = root.locator('ol.parts > li').nth(i);
      await widget(li, q.parts[i]);
      await li.getByRole('button', { name: 'Check this step' }).click();
      const ok = await li.locator('.part-msg').getAttribute('class');
      if (!/ ok/.test(ok))
        throw new Error(`${id} step ${i + 1} was not accepted: ${await li.locator('.part-msg').innerText()}`);
    }
  } else await widget(root, q);
  return { q, root };
}
