import { h, btn, ask, toast, link, put, fill } from '../ui/dom.js';
import { store, S } from '../app.js';
import { applySettings } from '../main.js';
import { PROVIDERS } from '../ai/providers.js';
import { sync, signIn, signOut } from '../store/sync.js';
import { migrate, mergeStates } from '../store/store.js';
export default function options(el) {
  const s = S().settings,
    set = (k, v) => {
      store.update(x => {
        x.settings[k] = v;
      });
      applySettings();
    },
    pick = (label, k, opts, note) => {
      const e = h(
        'select',
        { onchange: () => set(k, typeof opts[0][0] === 'number' ? +e.value : e.value) },
        opts.map(([v, t]) => h('option', { value: v }, t)),
      );
      e.value = s[k];
      return h('label.field', h('span', label), e, note ? h('span.soft.note', note) : null);
    },
    box = h('textarea', {
      'rows': 4,
      'aria-label': 'Backup text',
      'placeholder': 'Paste a backup here to restore it',
    }),
    cloud = h('.stack');
  const free = h('input', {
      type: 'checkbox',
      checked: s.freeRoam,
      onchange: () => set('freeRoam', free.checked),
    }),
    end = h('input', {
      type: 'url',
      value: s.aiEndpoint,
      placeholder: 'https://your-function.example.workers.dev',
      oninput: () => set('aiEndpoint', end.value.trim()),
    });
  function drawCloud() {
    const b = sync.backend;
    fill(
      cloud,
      h(
        'p',
        !b
          ? 'Progress is saved in this browser. Cloud sync is not set up on this copy of the game. The README explains how to connect a free Firebase project.'
          : sync.status === 'on'
            ? `Progress is also kept in ${b.name}${sync.last ? `, last saved ${new Date(sync.last).toLocaleTimeString()}` : ''}.`
            : `Sign in to keep progress in ${b.name} and use it on other devices.`,
      ),
      sync.error ? h('p.err', sync.error) : '',
      b?.signIn
        ? sync.status === 'on'
          ? btn('Sign out', signOut, 'alt small')
          : btn('Sign in with Google', signIn, 'small')
        : '',
    );
  }
  sync.listeners.add(drawCloud);
  drawCloud();
  const file = () => JSON.stringify(S());
  const save = async () => {
    const name = 'calculus-quest-backup.json',
      dl = await window.claude?.use?.('downloads');
    if (dl) {
      try {
        await dl.save({ filename: name, data: file() });
      } catch {
        /* declined */
      }
      return;
    }
    const a = h('a', {
      href: URL.createObjectURL(new Blob([file()], { type: 'application/json' })),
      download: name,
    });
    put(document.body, a);
    a.click();
    a.remove();
  };
  const restore = async text => {
      let d;
      try {
        d = JSON.parse(text);
        if (!d.ledger) throw 0;
      } catch {
        toast('That is not a Calculus Quest backup', 'Check that you copied all of it.', 'cross');
        return;
      }
      store.replace(mergeStates(S(), migrate(d)));
      toast('Backup restored', 'It was merged with the progress already here.', 'check');
      applySettings();
    },
    up = h('input', {
      'type': 'file',
      'accept': '.json,application/json',
      'aria-label': 'Backup file',
      'onchange': async () => {
        if (up.files[0]) restore(await up.files[0].text());
      },
    });
  put(
    el,
    h('h1', 'Options'),
    h(
      '.two',
      h(
        '.sheet.stack',
        h('h2', 'Look and feel'),
        pick('Theme', 'theme', [
          ['auto', 'Match my device'],
          ['light', 'Light'],
          ['dark', 'Dark'],
        ]),
        pick('Text size', 'textSize', [
          [0.9, 'Small'],
          [1, 'Normal'],
          [1.15, 'Large'],
          [1.3, 'Extra large'],
        ]),
        pick('Motion', 'motion', [
          ['auto', 'Match my device'],
          ['off', 'Turn animation off'],
        ]),
      ),
      h(
        '.sheet.stack',
        h('h2', 'Learning'),
        h('label.v-toggle', free, h('span', 'Free roam')),
        h(
          'p.soft',
          'Opens every lesson and boss in any order. XP and mastery still come only from your answers.',
        ),
        h('.row', link('Placement test', '#placement', 'alt small')),
      ),
    ),
    h(
      '.two',
      h(
        '.sheet.stack',
        h('h2', 'Saving'),
        cloud,
        h('h3', 'Backup'),
        h(
          '.row',
          btn('Download backup', save, 'small'),
          btn(
            'Copy backup',
            async () => {
              try {
                await navigator.clipboard.writeText(file());
                toast('Backup copied', 'Paste it somewhere safe.', 'check');
              } catch {
                box.value = file();
                box.select();
                toast('Copy it from the box', 'This browser blocks automatic copying.', 'pen');
              }
            },
            'small alt',
          ),
        ),
        h('label.field', h('span', 'Restore from a file'), up),
        box,
        btn('Restore from text', () => restore(box.value), 'small alt'),
      ),
      h(
        '.sheet.stack',
        h('h2', 'AI tutor, optional'),
        pick(
          'Provider',
          'aiProvider',
          Object.values(PROVIDERS).map(p => [p.id, p.name]),
        ),
        h('label.field', h('span', 'Address of your server function'), end),
        h(
          'p.soft',
          'Never paste an API key into this page. Keys belong in the server function, which the serverless folder of the project shows how to deploy on a free plan. Your messages go to the provider you choose.',
        ),
      ),
    ),
    h(
      '.sheet.stack',
      h('h2', 'Start over'),
      h('p', 'Erases your character, XP, notes and mistakes from this browser.'),
      btn(
        'Erase everything',
        async () => {
          if (
            await ask(
              'Erase all progress?',
              'This cannot be undone unless you have a backup.',
              'Erase everything',
              true,
            )
          ) {
            store.reset();
            applySettings();
            location.hash = 'home';
          }
        },
        'hot small',
      ),
    ),
  );
  return () => sync.listeners.delete(drawCloud);
}
