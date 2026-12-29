import { h, link, btn, icon, meter, plural, put, fill } from '../ui/dom.js';
import { scene, SPOTS, HIDDEN, person, npc } from '../ui/art.js';
import { S, P, cur, store, go } from '../app.js';
import { WORLDS } from '../ui/pool.js';
export function map(el) {
  const s = S();
  put(
    el,
    h('h1', 'World map'),
    h(
      '.atlas',
      WORLDS.map((w, i) => {
        const p = P.worldProgress(s, cur, i),
          ch = cur.chapters.filter(c => c.world === i),
          open = ch.some(c => P.chapterOpen(s, c)),
          won = ch.filter(c => s.bosses[c.id]?.wins).length;
        return h(
          'a.atlas-card',
          { 'href': `#region--${i}`, 'data-region': i, 'class': open ? '' : 'shut' },
          h('.a-art', { html: scene(i, { slice: true }) }),
          h(
            '.a-text',
            h('h2', w.name),
            h('p', h('b', w.course), '. ', w.text),
            meter(p.frac, `${w.course} progress`),
            h(
              'p.soft',
              `${p.done} of ${p.total} lessons, ${won} of ${plural(ch.length, 'boss', 'bosses')} beaten`,
            ),
            open
              ? null
              : h(
                  'p.lock',
                  icon('lock'),
                  'You can look around. Its first gate opens once you know the earlier material.',
                ),
          ),
        );
      }),
    ),
    h(
      '.sheet.row.between',
      h('p', 'Already know some of this? A placement test opens the right gates.'),
      link('Take the placement test', '#placement', 'alt'),
    ),
  );
}
export function region(el, id = '0') {
  const w = +id || 0,
    s = S(),
    chapters = cur.chapters.filter(c => c.world === w);
  document.documentElement.dataset.region = w;
  store.update(
    x => {
      x.lastRegion = w;
    },
    { silent: true },
  );
  const spots = SPOTS[w],
    pc = ([x, y]) => ({ left: `${x / 12}%`, top: `${y / 7.2}%` }),
    here = chapters.findIndex(c => c.id === s.position),
    at0 =
      here >= 0
        ? here
        : Math.max(
            0,
            chapters.findIndex(c => P.chapterOpen(s, c) && !P.chapterProgress(s, c).complete),
          );
  const hero = h('.map-hero', { html: person(s.profile, 78), style: pc(spots[at0]) }),
    card = h('aside.sheet.place', { 'aria-live': 'polite' }),
    nodes = [];
  function visit(i, quiet) {
    const c = chapters[i],
      p = P.chapterProgress(s, c),
      open = P.chapterOpen(s, c);
    Object.assign(hero.style, pc(spots[i]));
    nodes.forEach((n, k) => n.toggleAttribute('aria-current', k === i));
    if (!quiet)
      store.update(
        x => {
          x.position = c.id;
        },
        { silent: true },
      );
    const need = open
      ? []
      : [...new Set(c.lessons[0].prereq.filter(q => !P.cleared(s, q)))].map(q => cur.lessons.get(q));
    fill(
      card,
      h(
        '.place-head',
        h('div', h('h2', c.place ?? c.title), h('p.big', `${c.num} ${c.title}`)),
        h(
          '.row',
          link(open ? 'Enter' : 'Look inside', `#chapter--${c.id}`),
          p.complete && !s.bosses[c.id]?.wins ? link('Face the boss', `#boss--${c.id}`, 'hot') : null,
        ),
      ),
      h(
        '.place-body',
        h('p', c.blurb),
        h(
          '.row.place-npc',
          h('span', { html: npc(c.npc.name, 64) }),
          h('p', h('b', c.npc.name), h('br'), h('span.soft', c.npc.role)),
        ),
        h(
          'div',
          meter(p.frac, 'Chapter progress'),
          h(
            'p.soft',
            `${p.done} of ${plural(p.total, 'lesson')}. ${s.bosses[c.id]?.wins ? `${c.boss.name} is beaten.` : `${c.boss.name} guards the way out.`}`,
          ),
        ),
      ),
      need.length
        ? h(
            'p.lock',
            icon('lock'),
            h(
              'span',
              'Finish first: ',
              need.map((l, k) => [k ? ', ' : '', h('a', { href: `#lesson--${l.id}` }, l.title)]),
            ),
          )
        : null,
    );
  }
  const stage = h(
    '.map-stage',
    { html: scene(w) },
    chapters.map((c, i) => {
      const p = P.chapterProgress(s, c),
        open = P.chapterOpen(s, c),
        won = s.bosses[c.id]?.wins,
        n = h(
          'button.node',
          {
            'type': 'button',
            'style': pc(spots[i]),
            'class': [open ? 'open' : 'shut', p.complete ? 'full' : '', won ? 'won' : ''].join(' '),
            'aria-label': `Chapter ${c.num}, ${c.title}, ${open ? `${p.done} of ${p.total} lessons` : 'locked'}`,
            'onclick': () => visit(i),
            'ondblclick': () => go(`chapter--${c.id}`),
          },
          h('span.flag', won ? icon('star') : open ? c.n : icon('lock')),
          h('span.name', c.title),
        );
      nodes.push(n);
      return n;
    }),
    chapters.map((c, i) =>
      c.hidden && P.chapterOpen(s, c) && HIDDEN[w][i]
        ? h(
            'a.glint',
            {
              'href': `#hidden--${c.id}`,
              'style': pc(HIDDEN[w][i]),
              'class': s.hidden[c.id] ? 'done' : '',
              'aria-label': s.hidden[c.id] ? `Solved: ${c.hidden.title}` : 'Something glints off the path',
            },
            icon('star'),
          )
        : null,
    ),
    hero,
  );
  stage.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key],
      i = nodes.indexOf(document.activeElement);
    if (d && i >= 0 && nodes[i + d]) {
      e.preventDefault();
      nodes[i + d].focus();
      visit(i + d);
    }
  });
  const scroller = h('.map-scroll', { 'tabindex': 0, 'aria-label': 'Region map' }, stage);
  put(
    el,
    h(
      '.row.between',
      h('h1', WORLDS[w].name),
      h(
        '.row',
        w ? link('Previous region', `#region--${w - 1}`, 'alt small') : null,
        w < 3 ? link('Next region', `#region--${w + 1}`, 'alt small') : null,
        link('All regions', '#map', 'alt small'),
      ),
    ),
    h('.map-wrap', scroller, card),
  );
  visit(at0, true);
  requestAnimationFrame(() => {
    scroller.scrollLeft = (spots[at0][0] / 1200) * scroller.scrollWidth - scroller.clientWidth / 2;
  });
}
