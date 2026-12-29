import { h, icon, btn, plural, toast, fill } from '../ui/dom.js';
import { S, P, cur, progress } from '../app.js';
import { TREES, SKILLS } from '../game/skills.js';
export default function skills(el) {
  const draw = () => {
    const s = S(),
      pts = P.skillPoints(s);
    fill(
      el,
      h('h1', 'Skill trees'),
      h(
        'p.lead',
        `You have ${plural(pts, 'skill point')}. Each level gives one. A skill opens when you are Proficient in its lessons and have learned the skill above it.`,
      ),
      h(
        '.trees',
        TREES.map(t => {
          const N = SKILLS.filter(k => k.tree === t.id),
            depth = k =>
              k.parents.length ? 1 + Math.max(...k.parents.map(p => depth(SKILLS.find(x => x.id === p)))) : 0,
            rows = [];
          N.forEach(k => (rows[depth(k)] ??= []).push(k));
          return h(
            'section.tree',
            { 'data-region': t.world },
            h('h2', t.title),
            rows.map((r, i) =>
              h(
                '.tier',
                { class: i ? 'linked' : '' },
                r.map(k => {
                  const st = P.skillStatus(s, k);
                  return h(
                    'article.skill',
                    { class: st.state },
                    icon(st.state === 'learned' ? 'check' : st.state === 'locked' ? 'lock' : 'star'),
                    h('b', k.title),
                    h('p', k.text),
                    st.state === 'learned'
                      ? h('span.soft', 'Learned')
                      : st.state === 'ready'
                        ? btn(
                            'Learn',
                            () => {
                              progress(x => P.learnSkill(x, k.id));
                              toast(`Skill learned: ${k.title}`, k.text, 'star');
                              draw();
                            },
                            'small',
                          )
                        : st.state === 'unaffordable'
                          ? h('span.soft', 'Needs a skill point')
                          : h(
                              'span.soft',
                              st.parents?.length
                                ? `After ${st.parents.map(p => SKILLS.find(x => x.id === p).title).join(', ')}. `
                                : '',
                              st.weak?.length
                                ? [
                                    'Become Proficient in ',
                                    st.weak.map((l, j) => [
                                      j ? ', ' : '',
                                      h('a', { href: `#lesson--${l}` }, cur.lessons.get(l)?.title ?? l),
                                    ]),
                                  ]
                                : null,
                            ),
                  );
                }),
              ),
            ),
          );
        }),
      ),
    );
  };
  draw();
}
