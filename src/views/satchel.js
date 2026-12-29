import { h, icon, plural, put } from '../ui/dom.js';
import { relic } from '../ui/art.js';
import { S, P, cur, ITEMS, itemCount } from '../app.js';
import { WORLDS } from '../ui/pool.js';
export default function satchel(el) {
  const s = S(),
    got = P.ACHIEVEMENTS.filter(a => s.achievements[a.id]).length;
  put(
    el,
    h('h1', 'Satchel'),
    h(
      '.grid',
      Object.entries(ITEMS).map(([k, i]) =>
        h('.sheet.item', icon(i.icon), h('div', h('b', `${i.name}, ${itemCount(k)}`), h('p.soft', i.text))),
      ),
    ),
    h('p.soft', 'Quests refill these.'),
    h('h2', 'Relics'),
    h('p', 'Each boss guards one.'),
    WORLDS.map((w, i) =>
      h(
        'section',
        h('h3', w.name),
        h(
          '.relics',
          cur.chapters
            .filter(c => c.world === i)
            .map(c => {
              const won = s.bosses[c.id]?.wins;
              return h(
                'a.relic',
                { href: `#chapter--${c.id}`, title: `${c.boss.name}, ${c.title}` },
                h('span', { html: relic(c, won) }),
                h('small', won ? c.boss.name : 'Not yet won'),
              );
            }),
        ),
      ),
    ),
    h('h2', `Achievements, ${got} of ${P.ACHIEVEMENTS.length}`),
    h(
      '.grid',
      P.ACHIEVEMENTS.map(a =>
        h(
          '.sheet.item',
          { class: s.achievements[a.id] ? '' : 'faint' },
          icon(s.achievements[a.id] ? 'star' : 'lock'),
          h(
            'div',
            h('b', a.title),
            h('p.soft', a.text),
            s.achievements[a.id] ? h('small', new Date(s.achievements[a.id]).toLocaleDateString()) : null,
          ),
        ),
      ),
    ),
  );
}
