/** Serves dist under a sub-path like GitHub Pages does, installs the service worker, then cuts the network and keeps using the app. */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const SUB = '/calculus-quest/',
  PORT = 4199;
const TYPES = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};
const missing = [];
const server = createServer(async (req, res) => {
  const path = decodeURIComponent(req.url.split('?')[0]);
  if (!path.startsWith(SUB)) {
    missing.push(path);
    res.writeHead(404).end();
    return;
  }
  const file = join('dist', path.slice(SUB.length) || 'index.html');
  try {
    const data = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(data);
  } catch {
    missing.push(path);
    res.writeHead(404).end();
  }
}).listen(PORT);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH ?? '/usr/bin/google-chrome',
  args: [
    '--no-sandbox',
    '--use-gl=swiftshader',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--disable-background-networking',
  ],
});
const ctx = await browser.newContext(),
  page = await ctx.newPage(),
  errors = [];
page.on('pageerror', e => errors.push(e.message));
page.on('requestfailed', r => r.url().includes('localhost') && errors.push(`failed: ${r.url()}`));
const url = `http://localhost:${PORT}${SUB}`;
await page.goto(url);
await page.waitForSelector('main .view');
await page.evaluate(() =>
  navigator.serviceWorker.register('./sw.js').then(() => navigator.serviceWorker.ready),
);
await page.waitForFunction(
  async () => {
    const k = await caches.keys();
    return k.length && (await (await caches.open(k[0])).keys()).length > 40;
  },
  null,
  { timeout: 60000 },
);
const files = await page.evaluate(
  async () => (await (await caches.open((await caches.keys())[0])).keys()).length,
);
server.close();
server.closeAllConnections();
await ctx.setOffline(true);
let bad = 0;
await page.goto(url);
for (const r of [
  'map',
  'lesson--numbers',
  'formulas',
  'tools',
  'play--surface',
  'play--plot',
  'practice--numbers',
  'missions',
  'proofs',
  'chapter--c3-12',
]) {
  await page.evaluate(h => {
    location.hash = h;
  }, r);
  await page.waitForTimeout(700);
  const t = await page.locator('main').innerText();
  if (t.length < 60 || /did not load|could not be opened/.test(t)) {
    bad++;
    console.log(`offline: ${r} did not open`);
  }
}
console.log(
  `${files} files cached; ${bad ? `${bad} screens failed offline` : 'every screen opened with the network off'}; missing files: ${missing.join(', ') || 'none'}; errors: ${errors.join('; ') || 'none'}`,
);
await browser.close();
process.exit(bad || errors.length || missing.length ? 1 : 0);
