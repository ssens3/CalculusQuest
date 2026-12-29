/** Answer field: plain typing with a live typeset preview, a small keypad, and an optional equation editor (MathLive). */
import { h, icon, fill } from './dom.js';
import { math } from './markdown.js';
import { previewTex } from '../math/evaluator.js';
import { store } from '../app.js';
const KEYS = [
  ['π', 'pi'],
  ['√', 'sqrt('],
  ['xⁿ', '^'],
  ['÷', '/'],
  ['( )', '()'],
  ['|x|', '||'],
  ['eˣ', 'e^('],
  ['ln', 'ln('],
  ['sin', 'sin('],
  ['cos', 'cos('],
  ['tan', 'tan('],
  ['arctan', 'arctan('],
  ['θ', 'theta'],
  ['∞', 'inf'],
  ['⟨ ⟩', '<>'],
  ['!', '!'],
];
export function MathInput({
  placeholder = 'Type your answer',
  label = 'Your answer',
  onenter,
  value = '',
  oninput,
} = {}) {
  const preview = h('.mi-preview', { 'aria-live': 'polite' }),
    input = h('input', {
      'type': 'text',
      placeholder,
      'aria-label': label,
      'autocomplete': 'off',
      'autocapitalize': 'off',
      'spellcheck': 'false',
      value,
    });
  let field = null,
    rich = false;
  const box = h('.mi-box', input);
  const get = () => (rich && field ? field.getValue('latex') : input.value);
  function show() {
    const v = get();
    oninput?.(v);
    if (rich) {
      preview.textContent = '';
      return;
    }
    const t = v.trim() ? previewTex(v) : '';
    preview.innerHTML = t ? math(t) : v.trim() ? '<span class="soft">Keep typing…</span>' : '';
  }
  input.addEventListener('input', show);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      onenter?.();
    }
  });
  const insert = t => {
    if (rich && field) {
      field.insert(
        t === '^'
          ? '#@^{#?}'
          : t === '/'
            ? '\\frac{#@}{#?}'
            : t === 'sqrt('
              ? '\\sqrt{#0}'
              : t === 'pi'
                ? '\\pi'
                : t === 'theta'
                  ? '\\theta'
                  : t === 'inf'
                    ? '\\infty'
                    : t === '||'
                      ? '|#0|'
                      : t === 'e^('
                        ? 'e^{#0}'
                        : t === '<>'
                          ? '\\langle #0\\rangle'
                          : t === '()'
                            ? '(#0)'
                            : /^[a-z]+\($/.test(t)
                              ? `\\${t.slice(0, -1)}(`
                              : t,
      );
      field.focus();
      return;
    }
    const a = input.selectionStart ?? input.value.length,
      b = input.selectionEnd ?? a;
    input.value = input.value.slice(0, a) + t + input.value.slice(b);
    const c = a + t.length - (/^(\(\)|\|\||<>)$/.test(t) ? 1 : 0);
    input.focus();
    input.setSelectionRange(c, c);
    show();
  };
  async function toggle() {
    if (!rich && !field) {
      sw.disabled = true;
      try {
        const { MathfieldElement } = await import('mathlive');
        MathfieldElement.fontsDirectory = null;
        MathfieldElement.soundsDirectory = null;
        field = new MathfieldElement();
        field.mathVirtualKeyboardPolicy = 'manual';
        field.setAttribute('aria-label', label);
        field.addEventListener('input', show);
        field.addEventListener('keydown', e => {
          if (e.key === 'Enter') onenter?.();
        });
      } catch {
        sw.textContent = 'Editor unavailable';
        return;
      }
      sw.disabled = false;
    }
    rich = !rich;
    if (rich) {
      const t = previewTex(input.value);
      if (t) field.setValue(t);
    }
    fill(box, rich ? field : input);
    sw.textContent = rich ? 'Plain typing' : 'Equation editor';
    store.update(
      s => {
        s.settings.keypad = rich ? 'rich' : 'text';
      },
      { silent: true },
    );
    show();
    (rich ? field : input).focus();
  }
  const sw = h('button.link', { type: 'button', onclick: toggle }, 'Equation editor');
  const keys = h(
    '.mi-keys',
    { hidden: true },
    KEYS.map(([t, v]) => h('button', { type: 'button', onclick: () => insert(v) }, t)),
  );
  const kb = h(
    'button.link',
    {
      'type': 'button',
      'aria-expanded': 'false',
      'onclick': () => {
        keys.hidden = !keys.hidden;
        kb.setAttribute('aria-expanded', String(!keys.hidden));
      },
    },
    'Symbols',
  );
  const el = h('.mi', box, h('.row.mi-tools', preview, h('span.mi-sp'), kb, sw), keys);
  show();
  return {
    el,
    get value() {
      return get();
    },
    set value(v) {
      input.value = v;
      if (field) field.setValue(previewTex(v) ?? '');
      show();
    },
    focus: () => (rich ? field : input).focus(),
    disable(d) {
      input.disabled = d;
      if (field) field.readOnly = d;
      keys.querySelectorAll('button').forEach(b => {
        b.disabled = d;
      });
    },
  };
}
