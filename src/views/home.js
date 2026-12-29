import { h, link, btn, icon, plural, put } from '../ui/dom.js';
import { scene, person } from '../ui/art.js';
import { S, P, cur, regionNow, go } from '../app.js';
import { WORLDS } from '../ui/pool.js';
export default function home(el) {
  const s = S(),
    started = Object.keys(s.lessons).length > 0,
    r = started ? regionNow() : 0,
    next = P.recommend(s, cur, 1)[0],
    done = cur.all.filter(l => P.cleared(s, l.id)).length,
    due = P.reviewQueue(s, cur).length;
  put(
    el,
    h(
      'section.title',
      h('.title-art', { html: scene(r, { road: false, slice: true }) }),
      h('.title-hero', { html: person(s.profile, 150) }),
      h(
        '.title-in',
        h('h1', 'Calculus Quest'),
        h(
          'p',
          h('span.title-hero', { html: person(s.profile, 104) }),
          'Walk from first fractions to Stokes’ theorem across four worlds. Every road is a graph, and every gate opens when you understand what is behind it.',
        ),
        h(
          '.title-menu',
          started && next
            ? link(`Continue: ${next.title}`, `#lesson--${next.id}`)
            : btn('Begin the quest', () => go('hero--new')),
          link('World map', '#map', 'alt'),
          started
            ? link(
                due ? `Review ${plural(due, 'topic')}` : 'Practice',
                due ? '#progress' : '#practice',
                'alt',
              )
            : link('Test what I already know', '#placement', 'alt'),
        ),
      ),
    ),
  );
  put(
    el,
    h(
      'section.worlds',
      WORLDS.map((w, i) => {
        const p = P.worldProgress(s, cur, i);
        return h(
          'a.world-card',
          { 'href': `#region--${i}`, 'data-region': i },
          h('span.wc-art', { html: scene(i, { road: false, slice: true }) }),
          h(
            'span.wc-t',
            h('b', w.name),
            h('span', w.course),
            h('span.soft', p.done ? `${p.done} of ${p.total} lessons` : plural(p.total, 'lesson')),
          ),
        );
      }),
    ),
  );
  put(
    el,
    h(
      'p.home-foot',
      `${cur.all.length} lessons in ${cur.chapters.length} chapters. ${done ? `You have finished ${done}. ` : ''}No account needed. Progress stays in this browser unless you turn on sync.`,
    ),
  );
}
