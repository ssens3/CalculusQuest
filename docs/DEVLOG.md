# Development log

State on 29 December 2026, version 1.1.0. Repository: github.com/ssens3/CalculusQuest, site: ssens3.github.io/CalculusQuest.

## Done

**Phase 1, foundation.** Vite and plain ES modules. Curriculum as text files, parsed at build time and loaded chapter by chapter. Design system with one colour palette per region, light and dark.

**Phase 2, learning engine.** Forgiving maths parser. Answers compared by equivalence, tolerance and partial credit, with an honest "I could not confirm this". All 12 question types. Lessons in eight short sections. Generators for all 114 lessons.

**Phase 3, game.** Four region maps, 32 chapters with characters, 128 quests, 32 field questions, 32 hidden challenges, 32 bosses in three stages, 28 skills, items, relics, 29 achievements. XP is a ledger, so nothing can be counted twice. Mastery comes only from answers to different questions.

**Phase 4, playground.** 13 tools: function plotter, limits (with epsilon and delta), derivatives (tangent, secant, linear approximation, Newton), integrals, series and Taylor polynomials, parametric and polar curves, unit circle, 3D surfaces, multivariable functions, vector and slope fields, multiple integrals and flux, solids of revolution, vectors and space curves.

**Phase 5, support.** 209-entry formula library with bookmarks and history, concept map from the real prerequisites, notebook with a step checker, mistake book, review queue, dashboard, ten calculators, placement test, 21 proof problems, 16 missions.

**Phase 6, optional parts.** Tutor (Claude account on claude.ai, or your own serverless function), Firebase sync, account sync on claude.ai. All are off or absent without breaking anything.

**Phase 7, checks.** See below.

## Version 1.1.0, accounts for a public site

- A visible **Sign in** button, and a note in the header when progress is not saved online yet.
- The Firebase settings can be pasted exactly as the console shows them. A test stops the deployment and names what is missing.
- Fixed: a second device no longer replaces the character and settings of the account at the first sign-in.
- Fixed: after signing out, the next person at the same computer no longer inherits the previous progress. Progress that could not be sent waits for its owner.
- Fixed: erasing also erases the online save, and an older copy on another device does not bring it back.
- Writes at most twice a minute per player, tries again less and less often after a failure, and explains Firebase errors in plain words.

## What was checked, and how

| Check | Result |
|---|---|
| Unit tests | 58 pass |
| Accounts | 27 checks with two people, two devices and two tabs: real Firebase library, Google's Auth emulator, and a stand-in for Firestore. A finished course makes a save of about 71 kB |
| Typed answers in the course | 567 recalculated independently, 27 settled by a written argument |
| Worked examples | 249 calculation lines recomputed |
| Generated questions | 17,400 produced. 15,600 numeric or symbolic answers recomputed by a second method |
| Choice, true/false and matching keys | Proofread once |
| Whole course played in a browser | 114 lessons in order, 580 questions answered through the interface, no refusal, no console error |
| Bosses, missions, proofs, field questions, hidden challenges | All played. One boss (3.10) draws generated questions that the script cannot answer, so its victory was not automated |
| Screens | 58 addresses at five sizes and themes, 320 px to 1280 px |
| Links and buttons | 593 addresses opened, 163 buttons pressed, no dead ends |
| Hosting | Under a sub-path like GitHub Pages, and with the network switched off |
| Clean checkout | Installs, passes the tests and builds |
| Dependencies | `npm audit` reports no known problems |

## Not tested against the real service

- A real Firebase project: Google's own sign-in window, and the rules in `firebase/firestore.rules`. Neither could run in the workspace. The stand-in applies the same access rule, written a second time.
- The Cloudflare Worker with a real API key.
- Account saving and the tutor on claude.ai were rehearsed with stand-ins only.
- Safari, Firefox and screen readers. Everything ran in Chrome.

## Known limits

- The prose and explanations have not been read by a mathematician or a teacher. The answer keys are checked by calculation, the wording is not.
- Free-form proofs are compared by the learner with a model proof. Nothing grades them automatically.
- The limit and series calculators give numerical evidence plus the test that applies, not a formal proof. The integral calculator says so when it finds no closed form.
- Two devices playing at the same moment merge at the next save. The later save of the same note wins.
- The first visit downloads about 0.6 MB, and larger libraries only when a tool needs them.

## Ideas for later

1. Have the lessons read by someone who teaches the course, starting with regions 2 and 3.
2. Sound, with a switch.
3. Translations: content is separate from code, but interface texts still sit in the views.
4. Printable summaries of a chapter.
5. More hand-written hard questions for the one-lesson chapter 3.10.
