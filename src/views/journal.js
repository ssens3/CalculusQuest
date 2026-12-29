import { h, link, plural, put } from '../ui/dom.js';
import { S, P, cur } from '../app.js';
import { questCard } from './chapter.js';
export default function journal(el) {
  const s = S(),
    live = cur.chapters.filter(c => P.chapterOpen(s, c)),
    all = live.flatMap(c => P.chapterQuests(s, c).map(q => ({ ...q, c }))),
    now = all.filter(q => !q.done && (q.have > 0 || q.c.id === s.position)),
    done = all.filter(q => q.done),
    rest = all.filter(q => !q.done && !now.includes(q)),
    group = L => {
      const by = new Map();
      L.forEach(q => (by.get(q.c) ?? by.set(q.c, []).get(q.c)).push(q));
      return [...by].map(([c, qs]) =>
        h(
          'section',
          h('h3', h('a', { href: `#chapter--${c.id}` }, `${c.num} ${c.title}`)),
          h('.quests', qs.map(questCard)),
        ),
      );
    };
  put(
    el,
    h('h1', 'Quest journal'),
    h('p.lead', `${plural(done.length, 'quest')} finished, ${now.length} under way.`),
    h('h2', 'Under way'),
    now.length
      ? h('.stack', group(now))
      : h('.sheet', h('p', 'Nothing started yet. Pick a chapter on the map, or begin one below.')),
    h('details.sheet', h('summary', `Available (${rest.length})`), h('.stack', group(rest))),
    h(
      'details.sheet',
      h('summary', `Finished (${done.length})`),
      done.length ? h('.stack', group(done)) : h('p', 'Finished quests are kept here.'),
    ),
    h('.row', link('Open the map', '#map')),
  );
}
