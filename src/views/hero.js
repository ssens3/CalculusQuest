import { h, btn, link, meter, plural, put } from '../ui/dom.js';
import { person, ROBES, SKINS, HATS } from '../ui/art.js';
import { S, P, cur, store, go } from '../app.js';
export default function hero(el, fresh) {
  const s = S(),
    art = h('.hero-art'),
    draw = () => {
      art.innerHTML = person(S().profile, 260);
    },
    set = (k, v) => {
      store.update(x => {
        x.profile[k] = v;
      });
      draw();
    },
    name = h('input', {
      'type': 'text',
      'maxlength': 24,
      'value': s.profile.name,
      'placeholder': 'What should people call you?',
      'aria-label': 'Name',
      'oninput': () => set('name', name.value.trim()),
    }),
    sw = (label, list, k) =>
      h(
        'fieldset.swatches',
        h('legend', label),
        list.map((c, i) =>
          h(
            'label',
            { title: label },
            h('input', { type: 'radio', name: k, checked: s.profile[k] === i, onchange: () => set(k, i) }),
            c.startsWith('#') ? h('span.sw', { style: { background: c } }) : h('span.sw-t', c),
          ),
        ),
      ),
    L = P.levelInfo(P.totalXp(s));
  draw();
  put(
    el,
    h('h1', fresh ? 'Who is setting out?' : 'Character'),
    h(
      '.hero-lay',
      h(
        '.sheet',
        art,
        h('p.big', `Level ${L.level}, ${P.rank(L.level)}`),
        meter(L.frac, 'Progress to next level'),
        h('p.soft', `${L.need - L.into} XP to level ${L.level + 1}`),
      ),
      h(
        '.sheet.stack',
        h('label.field', h('span', 'Name'), name),
        sw('Robe', ROBES, 'robe'),
        sw('Skin', SKINS, 'skin'),
        sw('Hat', HATS, 'hat'),
        fresh
          ? h(
              '.stack',
              h(
                'p',
                'If you know some algebra or calculus already, a placement test opens the matching gates. Otherwise start at the first lesson.',
              ),
              h(
                '.row',
                btn('Start at the beginning', () => go(`lesson--${cur.all[0].id}`)),
                link('Take the placement test', '#placement', 'alt'),
              ),
            )
          : h(
              '.row',
              link('Skill trees', '#skills', 'alt'),
              link('Satchel', '#satchel', 'alt'),
              link('Progress', '#progress', 'alt'),
            ),
      ),
    ),
  );
  if (fresh) name.focus();
}
