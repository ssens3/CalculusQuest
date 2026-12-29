import { h, link, btn, put, fill } from '../ui/dom.js';
import { S, P, cur } from '../app.js';
import { WORLDS } from '../ui/pool.js';
/** The prerequisite graph itself: rows are distance from the first lesson, so lines always run downwards. */
export default function concepts(el, focus) {
  const s = S();
  let w = focus && cur.lessons.has(focus) ? cur.lessons.get(focus).world : (s.lastRegion ?? 0),
    sel = cur.lessons.has(focus) ? focus : null;
  const tabs = h('.chips'),
    wrap = h('.graph-wrap', { 'tabindex': 0, 'aria-label': 'Concept graph' }),
    info = h('aside.sheet.stack.g-info', { 'aria-live': 'polite' });
  const up = (id, a = new Set()) => {
      cur.lessons.get(id).prereq.forEach(p => {
        if (!a.has(p)) {
          a.add(p);
          up(p, a);
        }
      });
      return a;
    },
    down = (id, a = new Set()) => {
      cur.unlocks(id).forEach(p => {
        if (!a.has(p)) {
          a.add(p);
          down(p, a);
        }
      });
      return a;
    };
  function draw() {
    [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === w)));
    document.documentElement.dataset.region = w;
    const nodes = cur.all.filter(l => l.world === w),
      inside = new Set(nodes.map(l => l.id)),
      own = new Map(),
      level = l => {
        if (!own.has(l.id)) {
          const ps = l.prereq.filter(p => inside.has(p)).map(p => level(cur.lessons.get(p)) + 1);
          own.set(l.id, Math.max(0, ...ps));
        }
        return own.get(l.id);
      },
      // An arrow is drawn only when no longer chain of arrows already implies it.
      direct = l =>
        l.prereq.filter(p => inside.has(p) && !l.prereq.some(q => q !== p && inside.has(q) && up(q).has(p))),
      col = new Map(),
      pos = new Map();
    nodes.forEach(l => {
      const c = level(l);
      (col.get(c) ?? col.set(c, []).get(c)).push(l);
    });
    const cols = [...col.keys()].sort((a, b) => a - b),
      CW = 200,
      RH = 96,
      W = Math.max(...[...col.values()].map(a => a.length)) * CW,
      H = cols.length * RH;
    cols.forEach((c, i) => {
      const a = col.get(c);
      if (i)
        a.sort((x, y) => {
          const m = l => {
            const p = l.prereq.map(q => pos.get(q)?.[0]).filter(v => v !== undefined);
            return p.length ? p.reduce((u, v) => u + v, 0) / p.length : W / 2;
          };
          return m(x) - m(y);
        });
      const off = (W - a.length * CW) / 2;
      a.forEach((l, k) => pos.set(l.id, [off + k * CW + 8, i * RH + 10]));
    });
    const U = sel ? up(sel) : new Set(),
      Dn = sel ? down(sel) : new Set(),
      edges = nodes
        .flatMap(l =>
          direct(l).map(p => {
            const [a, b] = pos.get(p),
              [c, d] = pos.get(l.id),
              on =
                sel &&
                (((l.id === sel || U.has(l.id)) && (U.has(p) || p === sel)) ||
                  ((p === sel || Dn.has(p)) && (Dn.has(l.id) || l.id === sel)));
            return `<path d="M${a + 92} ${b + 60}C${a + 92} ${b + 86} ${c + 92} ${d - 28} ${c + 92} ${d}" class="${sel ? (on ? 'on' : 'off') : ''}"/>`;
          }),
        )
        .join('');
    fill(
      wrap,
      h(
        '.graph',
        { style: { width: `${W}px`, height: `${H}px` } },
        h('div', {
          html: `<svg width="${W}" height="${H}" aria-hidden="true">${edges}</svg>`,
        }),
        nodes.map(l => {
          const [x, y] = pos.get(l.id),
            m = P.masteryLevel(s, l.id);
          return h(
            'button.g-node',
            {
              type: 'button',
              style: { left: `${x}px`, top: `${y}px` },
              class: [
                `m${m}`,
                l.prereq.some(p => !inside.has(p)) ? 'ext' : '',
                sel === l.id ? 'sel' : sel && !U.has(l.id) && !Dn.has(l.id) ? 'dim' : '',
                P.cleared(s, l.id) ? 'clr' : '',
              ].join(' '),
              onclick: () => {
                sel = l.id;
                draw();
              },
            },
            l.title,
          );
        }),
      ),
    );
    if (!sel) wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) / 2;
    if (!sel)
      fill(
        info,
        h('h2', WORLDS[w].course),
        h(
          'p',
          'Every line is a real dependency: the lower lesson uses the one above it. A dashed edge marks lessons that also use an earlier course. Select a concept to trace everything it rests on and everything it opens.',
        ),
        h(
          'p',
          h('span.tag.m0', 'Unfamiliar'),
          ' ',
          h('span.tag.m1', 'Learning'),
          ' ',
          h('span.tag.m2', 'Proficient'),
          ' ',
          h('span.tag.m3', 'Mastered'),
        ),
      );
    else {
      const l = cur.lessons.get(sel),
        miss = [...U]
          .filter(p => !P.cleared(s, p))
          .map(p => cur.lessons.get(p))
          .sort((a, b) => a.index - b.index),
        li = ids =>
          ids.length
            ? h(
                'ul',
                ids.map(p =>
                  h(
                    'li',
                    h(
                      'button.link',
                      {
                        type: 'button',
                        onclick: () => {
                          sel = p;
                          w = cur.lessons.get(p).world;
                          draw();
                        },
                      },
                      cur.lessons.get(p).world === w
                        ? cur.lessons.get(p).title
                        : `${cur.lessons.get(p).title} (${WORLDS[cur.lessons.get(p).world].course})`,
                    ),
                  ),
                ),
              )
            : h('p.soft', 'None'),
        sib = cur.all
          .filter(
            x => x.id !== sel && !l.prereq.includes(x.id) && x.formulas.some(f => l.formulas.includes(f)),
          )
          .map(x => x.id);
      fill(
        info,
        h('h2', l.title),
        h('p.soft', l.topics.join(', ')),
        h('div', h('h4', 'Needs'), li(l.prereq)),
        h('div', h('h4', 'Leads to'), li(cur.unlocks(sel))),
        sib.length ? h('div', h('h4', 'Shares formulas with'), li(sib.slice(0, 5))) : null,
        miss.length
          ? h(
              '.warn',
              h('b', `Missing background: ${miss.length}`),
              h('p', 'Start with ', h('a', { href: `#lesson--${miss[0].id}` }, miss[0].title), '.'),
            )
          : h('p.good', 'You have all the background for this.'),
        h(
          '.row',
          link('Open lesson', `#lesson--${sel}`),
          btn(
            'Clear',
            () => {
              sel = null;
              draw();
            },
            'alt',
          ),
        ),
      );
      requestAnimationFrame(() =>
        wrap.querySelector('.sel')?.scrollIntoView({ block: 'nearest', inline: 'center' }),
      );
    }
  }
  WORLDS.forEach((x, i) =>
    put(
      tabs,
      h(
        'button',
        {
          type: 'button',
          onclick: () => {
            w = i;
            sel = null;
            draw();
          },
        },
        x.course,
      ),
    ),
  );
  put(el, h('h1', 'Concept map'), tabs, h('.g-lay', wrap, info));
  draw();
}
