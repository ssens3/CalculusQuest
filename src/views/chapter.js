import { h, link, icon, meter, plural, put } from '../ui/dom.js';
import { inline } from '../ui/markdown.js';
import { npc, boss } from '../ui/art.js';
import { S, P, cur, store } from '../app.js';
export const questCard = q =>
  h(
    '.quest',
    { class: q.done ? 'done' : '' },
    icon({ main: 'flag', practice: 'sword', side: 'eye', explore: 'graph', boss: 'flame' }[q.kind]),
    h(
      'div',
      h('b', q.title),
      h('div', q.goal),
      q.done
        ? h('span.soft', `Done, +${q.xp} XP`)
        : h(
            'div',
            meter(q.have / q.need, q.title),
            h('span.soft', `${q.have} of ${q.need}, worth ${q.xp} XP`),
          ),
    ),
    q.done ? icon('check') : h('a.btn.small.alt', { href: `#${q.link}` }, 'Go'),
  );
export default function chapter(el, id) {
  const c = cur.chapter(id),
    s = S();
  if (!c) {
    location.hash = 'map';
    return;
  }
  document.documentElement.dataset.region = c.world;
  store.update(
    x => {
      x.position = c.id;
      x.lastRegion = c.world;
    },
    { silent: true },
  );
  const line =
      c.npc.lines[
        Math.min(c.npc.lines.length - 1, P.chapterProgress(s, c).complete ? c.npc.lines.length - 1 : 0)
      ],
    ready = P.bossOpen(s, c),
    won = s.bosses[c.id]?.wins;
  put(
    el,
    h('p', h('a', { href: `#region--${c.world}` }, 'Back to the map')),
    h('h1', c.title),
    h('p.lead', c.blurb),
    h(
      '.talk',
      h('span', { html: npc(c.npc.name, 110) }),
      h('.bubble', h('b', `${c.npc.name}, ${c.npc.role}`), h('p', { html: inline(line) })),
    ),
    h(
      '.two',
      h(
        'section',
        h('h2', 'Lessons'),
        h(
          'ol.lessons',
          c.lessons.map(l => {
            const open = P.isUnlocked(s, l),
              st = s.lessons[l.id],
              m = P.masteryLevel(s, l.id),
              miss = P.missingPrereqs(s, l);
            return h(
              'li',
              { class: st?.done ? 'done' : open ? '' : 'shut' },
              h(
                'a',
                { href: `#lesson--${l.id}` },
                h('span.l-i', icon(st?.done ? 'check' : open ? 'book' : 'lock')),
                h(
                  'span',
                  h('b', l.title),
                  h('span.soft', l.topics.join(', ')),
                  !open
                    ? h('span.soft', `Needs ${miss.map(x => cur.lessons.get(x)?.title).join(', ')}`)
                    : null,
                ),
                h(
                  'span.l-r',
                  h('span.tag', { class: `m${m}` }, P.MASTERY[m]),
                  h('span.soft', `${l.minutes} min, ${l.xp} XP`),
                ),
              ),
            );
          }),
        ),
        h(
          '.row',
          link('Practise this chapter', `#practice--${c.id}`),
          P.chapterProgress(s, c).complete ? null : link('I know this already', `#placement--${c.id}`, 'alt'),
        ),
      ),
      h(
        'section',
        h('h2', 'Quests'),
        P.chapterQuests(s, c).map(questCard),
        h(
          '.sheet.boss-card',
          h('span', { html: boss(c, 150, won ? 'hurt' : 'calm') }),
          h(
            'div',
            h('h3', c.boss.name),
            h('p', won ? c.boss.defeat : `“${c.boss.taunt}”`),
            ready
              ? link(won ? 'Rematch' : 'Fight', `#boss--${c.id}`, 'hot')
              : h(
                  'p.lock',
                  icon('lock'),
                  `Opens when all ${plural(c.lessons.length, 'lesson')} are complete.`,
                ),
          ),
        ),
      ),
    ),
  );
}
