# Calculus Quest

A role-playing game that teaches calculus, from first fractions to Stokes' theorem. Four regions, 32 chapters, 114 lessons. It runs entirely in the browser: no account, no server and no AI are needed.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
npm install
npm run dev        # development server
npm test           # curriculum, answer keys, maths engine, progression, saving
npm run build      # static site in dist/
npm run preview    # serve dist/ on http://localhost:4173
```

## Publish it on GitHub Pages (free)

1. Create a repository and push this folder to its `main` branch.
2. Open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. The workflow in `.github/workflows/deploy.yml` tests, builds and publishes on every push.

All paths are relative, so the site works under `https://name.github.io/any-repository/` without changing anything. After the first visit it also works offline.

## What is inside

| Part | Where | What it does |
|---|---|---|
| Lessons | `content/w0` to `content/w3` | Plain text files. Each lesson has motivation, intuition, formal statement, formulas, a live graph, four worked examples, common mistakes and a knowledge check |
| Formulas, missions, proofs | `content/*.md` | 209 formula entries, 16 real-world missions, 21 proof problems |
| Generated practice | `src/content/generators/` | Endless fresh questions for every lesson |
| Maths engine | `src/math/` | Parser, answer checker, numerical calculus, symbolic tools |
| Playground | `src/viz/` | 13 interactive tools on Canvas and Three.js |
| Game rules | `src/game/` | XP, mastery, unlocking, quests, skills, achievements, review queue |
| Saving | `src/store/` | Local save, merging, optional sync |
| Screens | `src/views/`, `src/ui/`, `src/styles/` | Everything you see |

To add or change a lesson, read [docs/CONTENT.md](docs/CONTENT.md). No code is needed. `npm test` tells you if anything does not add up.

## How answers are checked

- Typed answers are compared as mathematics, not as text: `2(x+1)`, `2x+2` and `x+x+2` are the same answer. Decimals need four significant figures.
- If the checker cannot decide, it says so and lets the learner compare with the worked answer.
- Every typed answer in the course is recalculated by an independent program in `tests/`, or has a written argument in `tests/keys.js`.

## Optional: sync between devices (Firebase)

Progress is saved in the browser. To carry it between devices:

1. Create a project at [console.firebase.google.com](https://console.firebase.google.com). The Spark plan is free within its limits.
2. Under **Authentication**, turn on Google sign-in and add your site's domain to the authorised domains.
3. Create a **Firestore** database and publish the rules in `firebase/firestore.rules`. They let each player reach only their own save.
4. Copy your web app's configuration into `public/firebase-config.json` and rebuild.

The `apiKey` in that file is not a secret. It only names your project, and the rules above protect the data. Restrict it to your domain in the Google Cloud console all the same.

Saves from two devices are merged. Neither one overwrites the other.

## Optional: AI tutor

The tutor is off by default and nothing depends on it. There are two ways to use one:

- **In the copy published on claude.ai:** choose Claude under Options. It uses your own Claude account.
- **On your own site:** deploy `serverless/cloudflare-worker.js`, then enter its address under Options. The API key stays on the server as a secret and never reaches the web page.

> **This is the only part that can cost money.** The model provider bills API use separately. Set a spending limit there before you share the address, because the origin check stops other websites but not a determined script.

The tutor's text is never added to the lessons or to the question bank.

## Browser tests

These need Google Chrome (`CHROME_PATH` overrides its location) and a running preview server.

```bash
npm run build && npm run preview &
npm run playthrough   # plays all 114 lessons in order through the real interface
npm run smoke         # every screen, link, button, boss, mission and proof
npm run offline       # sub-path hosting and offline use
npm run hosted        # account saving, tutor and downloads, with stand-ins for claude.ai
```

To rebuild the compact copy used on claude.ai, run `npm run build:page`. It writes eleven files to `dist-page/`.

## Licence

MIT, see [LICENSE](LICENSE). The libraries keep their own licences: KaTeX, MathLive, math.js, nerdamer, Three.js and Firebase are open source, and so are the fonts Londrina Solid and Atkinson Hyperlegible.
