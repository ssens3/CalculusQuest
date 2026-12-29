import { defineConfig } from 'vite';
import { readFileSync, readdirSync, writeFileSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { parseChapter, parseFormulas, parseItems } from './src/content/parse.js';

const CONTENT = resolve('content');
const files = d =>
  readdirSync(d, { withFileTypes: true }).flatMap(f =>
    f.isDirectory() ? files(join(d, f.name)) : [join(d, f.name)],
  );

/** Turns content/*.md into data modules and builds a light index (titles, prerequisites, maps) for startup. */
function curriculum() {
  const chapterFiles = () =>
    files(CONTENT)
      .filter(f => /[\\/]w\d[\\/].*\.md$/.test(f))
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  return {
    name: 'calculus-quest-curriculum',
    resolveId: id => (id === 'virtual:curriculum-index' ? '\0' + id : null),
    load(id) {
      if (id !== '\0virtual:curriculum-index') return;
      const chapters = chapterFiles().map(f => {
        this.addWatchFile(f);
        const c = parseChapter(readFileSync(f, 'utf8'));
        const light = ({
          id,
          title,
          world,
          course,
          chapter,
          order,
          topics,
          prereq,
          goals,
          formulas,
          difficulty,
          minutes,
          xp,
          mastery,
          gens,
          viz,
          questions,
        }) => ({
          id,
          title,
          world,
          course,
          chapter,
          order,
          topics,
          prereq,
          goals,
          formulas,
          difficulty,
          minutes,
          xp,
          mastery,
          gens,
          viz,
          nq: questions.length,
        });
        return {
          ...c,
          lessons: c.lessons.map(light),
          bossQuestions: undefined,
          explore: undefined,
          hidden: c.hidden && { title: c.hidden.title },
          exploreTitle: c.explore?.title,
        };
      });
      return `export default ${JSON.stringify(chapters)}`;
    },
    transform(src, id) {
      if (!id.startsWith(CONTENT) || !id.endsWith('.md')) return;
      const rel = relative(CONTENT, id);
      const data = /^w\d/.test(rel)
        ? parseChapter(src)
        : rel.startsWith('formulas')
          ? parseFormulas(src)
          : parseItems(src, rel.startsWith('proofs') ? 'proof' : 'mission');
      return { code: `export default ${JSON.stringify(data)}`, map: null };
    },
  };
}
/** Writes the offline file list used by public/sw.js. */
function offline() {
  let out = 'dist';
  return {
    name: 'calculus-quest-offline',
    apply: 'build',
    configResolved(c) {
      out = c.build.outDir;
    },
    closeBundle() {
      // The Firebase library is worth keeping offline only when the site uses it.
      const accounts = /apiKey/.test(readFileSync('public/firebase-config.json', 'utf8'));
      const all = files(out)
        .filter(f => accounts || !/assets\/firebase/.test(f))
        .filter(f => !/sw\.js$|precache\.json$|\.map$|\.(woff|ttf)$/.test(f))
        .map(f => './' + relative(out, f).replaceAll('\\', '/'));
      writeFileSync(
        join(out, 'precache.json'),
        JSON.stringify({
          version: String(Math.max(...files(out).map(f => statSync(f).mtimeMs | 0))),
          files: all,
        }),
      );
    },
  };
}
/** Leaves out of the claude.ai copy what it cannot use: older font formats, the install manifest and Firebase. */
function pageFiles() {
  return {
    name: 'calculus-quest-page',
    generateBundle(_, bundle) {
      for (const f of Object.keys(bundle)) if (/\.(ttf|woff)$|^firebase\.js$/.test(f)) delete bundle[f];
      this.emitFile({ type: 'asset', fileName: 'icon.svg', source: readFileSync('public/icon.svg') });
    },
    transformIndexHtml: html => html.replace(/\s*<link rel="manifest"[^>]*>/, ''),
  };
}
const library = id => {
  if (/\.css/.test(id)) return;
  if (/node_modules.*(firebase|@grpc|protobuf|idb)/.test(id)) return 'firebase';
  if (/node_modules.*three/.test(id)) return 'three';
  if (/node_modules.*katex/.test(id)) return 'katex';
  if (/node_modules.*mathlive|cortex-js/.test(id)) return 'mathlive';
  if (/node_modules.*nerdamer/.test(id)) return 'nerdamer';
  if (/node_modules/.test(id)) return 'mathjs';
};
const group = id =>
  /\.css/.test(id)
    ? undefined
    : /\/content\/.*\.md$/.test(id)
      ? 'lessons'
      : /viz\/(scene3d|surface|multivar|field|region|solid|space)\.js/.test(id)
        ? 'graphs3d'
        : 'game';
/** `vite build --mode page` makes the copy for claude.ai: about a dozen files with fixed names and the fonts inside the style sheet. */
export default defineConfig(({ mode }) => {
  const page = mode === 'page';
  return {
    base: './',
    plugins: [curriculum(), page ? pageFiles() : offline()],
    publicDir: page ? false : 'public',
    build: {
      target: 'es2022',
      outDir: page ? 'dist-page' : 'dist',
      chunkSizeWarningLimit: 1200,
      ...(page && {
        assetsInlineLimit: file => /\.(woff2|svg)$/.test(file),
        cssCodeSplit: false,
        modulePreload: false,
      }),
      rollupOptions: {
        output: {
          ...(page && {
            entryFileNames: '[name].js',
            chunkFileNames: '[name].js',
            assetFileNames: '[name][extname]',
          }),
          manualChunks: id => library(id) ?? (page ? group(id) : undefined),
        },
      },
    },
    test: { environment: 'node', testTimeout: 60000 },
  };
});
