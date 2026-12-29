import { h, link, btn, icon, shuffle, plural, put, fill } from '../ui/dom.js';
import { boss as sprite, person, relic } from '../ui/art.js';
import { QuestionCard } from '../ui/question.js';
import { sample, authored } from '../ui/pool.js';
import { S, P, cur, progress, logAnswer, itemCount, spendItem, go } from '../app.js';
import { loadChapter } from '../content/index.js';
const STAGES = [
    ['Opening', 'Core ideas from the chapter.'],
    ['Duel', 'Medium problems, mixed together.'],
    ['Final challenge', 'Hard problems that also call on earlier chapters.'],
  ],
  BRANCH = { 1: 'diff', 2: 'series', 3: 'multi' };
export default async function boss(el, id) {
  const c = cur.chapter(id),
    s = S();
  if (!c) return go('map');
  document.documentElement.dataset.region = c.world;
  if (!P.bossOpen(s, c) && !s.settings.freeRoam) {
    put(
      el,
      h('h1', c.boss.name),
      h(
        '.sheet.stack',
        h('p.lock', icon('lock'), `Complete all ${plural(c.lessons.length, 'lesson')} of ${c.title} first.`),
        link('Back to the chapter', `#chapter--${id}`),
      ),
    );
    return;
  }
  const full = await loadChapter(id),
    ids = c.lessons.map(l => l.id),
    pk = P.perks(s),
    prior = [...new Set(c.lessons.flatMap(l => l.prereq))].filter(x => !ids.includes(x));
  const intro = h(
    '.sheet.duel-intro',
    h('span', { html: sprite(c, 260) }),
    h(
      'div.stack',
      h('h1', c.boss.name),
      h('p.big', `“${c.boss.taunt}”`),
      h(
        'p',
        c.boss.tag
          ? `This guardian tests judgement first: ${c.boss.tag}`
          : 'Three stages, each harder than the last. A right answer strikes the boss. A wrong one costs you a heart.',
      ),
      h(
        'p',
        `You enter with ${plural(4 + pk.heart, 'heart')}, ${plural(itemCount('potion'), 'potion')}, ${plural(itemCount('scroll') + pk.scroll, 'hint')} and ${plural(itemCount('lens') + pk.lens, 'lens', 'lenses')}.`,
      ),
      h('.row', btn('Begin the battle', fight, 'hot'), link('Not yet', `#chapter--${id}`, 'alt')),
    ),
  );
  put(el, intro);
  let card = null;
  async function fight() {
    const seen = new Set(),
      take = async (n, opt, pool = ids) => {
        const q = (await sample(pool, n + 4, opt)).filter(x => !seen.has(x.id)).slice(0, n);
        q.forEach(x => seen.add(x.id));
        return q;
      },
      own = shuffle(full.bossQuestions ?? []);
    const st = [[...own.filter(q => q.d < 3).slice(0, 3)], [], own.filter(q => q.d === 3)];
    st[0].push(...(await take(4 - st[0].length, { ds: [1, 2] })));
    st[1].push(...(await take(4, { ds: [2, 3] })));
    if (st[1].length < 4) st[1].push(...(await take(4 - st[1].length, {})));
    st[2] = st[2].slice(0, 2);
    st[2].push(...(prior.length ? await take(1, { ds: [2, 3] }, prior) : []));
    st[2].push(...(await take(3 - st[2].length, { ds: [3, 2] })));
    const need = [3, 3, 2],
      max = need.reduce((a, b) => a + b, 0) + 0;
    let stage = 0,
      hits = 0,
      hp = max,
      hearts = 4 + pk.heart,
      lost = 0,
      freeHint = pk.scroll,
      freeLens = pk.lens,
      k = 0,
      seq = [],
      over = false;
    const maxH = hearts,
      arena = h('.arena'),
      art = h('.arena-boss'),
      me = h('.arena-me', { html: person(s.profile, 120) }),
      hpBar = h('.hp', h('i')),
      hs = h('.hearts'),
      tag = h('p.stage'),
      tools = h('.row'),
      q = h('.sheet');
    fill(el, h('h1', c.boss.name), arena, q);
    put(
      arena,
      h('.arena-top', h('div', h('b', c.boss.name), hpBar), h('div', h('b', S().profile.name || 'You'), hs)),
      art,
      me,
      tag,
      tools,
    );
    const draw = (mood = 'calm') => {
      art.innerHTML = sprite(c, 230, mood);
      hpBar.firstChild.style.width = `${(hp / max) * 100}%`;
      fill(
        hs,
        ...Array.from({ length: maxH }, (_, i) =>
          h('span', { class: i < hearts ? 'on' : '' }, icon('heart')),
        ),
      );
      hs.setAttribute('aria-label', `${hearts} hearts left`);
      tag.textContent = `Stage ${stage + 1} of 3, ${STAGES[stage][0].toLowerCase()}: ${STAGES[stage][1]}`;
      const n = freeLens + itemCount('lens');
      fill(
        tools,
        btn(
          `Potion (${itemCount('potion')})`,
          () => {
            if (hearts < maxH && spendItem('potion')) {
              hearts++;
              draw();
            }
          },
          'small alt',
          { disabled: !itemCount('potion') || hearts >= maxH },
        ),
        btn(
          `Lens (${n})`,
          () => {
            if (card?.eliminate()) {
              freeLens > 0 ? freeLens-- : spendItem('lens');
              draw();
            }
          },
          'small alt',
          { disabled: !n },
        ),
        btn('Retreat', () => go(`chapter--${id}`), 'small alt'),
      );
    };
    async function ask() {
      if (over) return;
      if (hits >= need[stage]) {
        stage++;
        hits = 0;
        k = 0;
        if (stage > 2) return end(true);
      }
      draw();
      let item = st[stage][k++];
      if (!item) {
        [item] = await take(1, { ds: [stage + 1] });
        item ??= (await sample(ids, 1))[0];
      }
      card?.destroy();
      card = QuestionCard(item, {
        number: `${STAGES[stage][0]}: ${hits} of ${need[stage]} strikes landed`,
        retry: false,
        nextLabel: 'Continue',
        onhint: () => (freeHint > 0 ? (freeHint--, true) : spendItem('scroll')),
        onnext: () => (hearts <= 0 ? end(false) : ask()),
        onresult: r => {
          logAnswer(item, r, { mode: 'boss' });
          const good = r.score >= 0.65;
          if (good) {
            const crit =
                item.d === 3 &&
                (pk.crit.includes(BRANCH[c.world]) ||
                  (pk.crit.includes('int') && ['c1-7', 'c2-1', 'c2-2'].includes(id)) ||
                  (pk.crit.includes('vector') && c.world === 3 && c.n >= 9))
                  ? 2
                  : 1,
              n = Math.min(crit, need[stage] - hits);
            hits += n;
            hp -= n;
            draw('hurt');
            me.classList.add('strike');
            art.classList.add('hit');
          } else {
            hearts--;
            lost++;
            draw();
            me.classList.add('hit');
          }
          setTimeout(() => {
            me.classList.remove('strike', 'hit');
            art.classList.remove('hit');
          }, 500);
        },
      });
      fill(q, card.el);
    }
    function end(won) {
      over = true;
      card?.destroy();
      const first = won && !S().bosses[id]?.wins,
        clean = won ? 1 - lost / maxH : 0;
      progress(x => {
        const b = (x.bosses[id] ??= { tries: 0, wins: 0, best: 0 });
        b.tries++;
        if (won) {
          b.wins++;
          b.won ??= Date.now();
          b.best = Math.max(b.best, clean);
        }
      });
      fill(
        el,
        h(
          '.sheet.duel-intro',
          h('span', { html: won ? relic(c, true, 190) : sprite(c, 220) }),
          h(
            'div.stack',
            h('h1', won ? 'Victory' : 'Driven back'),
            h(
              'p.big',
              won ? c.boss.defeat : `${c.boss.name} still stands, with ${hp} of ${max} strength left.`,
            ),
            h(
              'p',
              won
                ? `${lost ? `You lost ${plural(lost, 'heart')} along the way.` : 'You did not lose a single heart.'}${first ? ' The relic of this place is now in your satchel.' : ''}`
                : 'Every question you missed is in your mistake book with its explanation. Work through those, then return.',
            ),
            h(
              '.row',
              won
                ? link('Back to the map', `#region--${c.world}`)
                : btn('Try again', () => {
                    fill(el);
                    boss(el, id);
                  }),
              won
                ? link('View the chapter', `#chapter--${id}`, 'alt')
                : link('Open the mistake book', '#mistakes', 'alt'),
            ),
          ),
        ),
      );
      scrollTo(0, 0);
    }
    ask();
  }
  return () => card?.destroy();
}
