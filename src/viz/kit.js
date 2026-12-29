/** Shared controls for the interactive tools: layout, sliders, formula fields, readouts, animation loop. */
import { h } from '../ui/dom.js';
import { math, inline } from '../ui/markdown.js';
import { parse, compile, symbols, toTex, evaluate, normalize } from '../math/parser.js';
import { fmt } from '../math/numeric.js';
export { h, fmt, math, inline };
export const num = (v, d) => {
  if (v === undefined || v === true) return d;
  try {
    const x = evaluate(v);
    return Number.isNaN(x) ? d : x;
  } catch {
    return d;
  }
};

export function frame(el, { compact, tall } = {}) {
  const stage = h('.v-stage', { class: tall ? 'tall' : '' }),
    panel = h('.v-panel'),
    read = h('.v-read', { 'aria-live': 'polite' });
  el.append(h('.viz', { class: compact ? 'compact' : '' }, stage, h('.v-side', panel, read)));
  return { stage, panel, read };
}
/** rows: [label, value or {tex}] */
export const readout = (el, rows) => {
  el.innerHTML = rows
    .filter(Boolean)
    .map(
      ([k, v, cls]) =>
        `<div class="${cls ?? ''}"><span>${inline(k)}</span><b>${typeof v === 'number' ? fmt(v) : v?.tex !== undefined ? math(v.tex) : inline(String(v))}</b></div>`,
    )
    .join('');
};
export function slider(panel, { label, min, max, step = 'any', value, on, show = fmt, id }) {
  const out = h('output', show(value)),
    inp = h('input', {
      'type': 'range',
      'min': String(min),
      'max': String(max),
      'step': String(step),
      'value': String(value),
      'aria-label': label.replace(/\$/g, ''),
      'oninput': () => {
        api.value = +inp.value;
        out.textContent = show(api.value);
        on?.(api.value);
      },
    });
  const el = h('label.v-slider', h('span', { html: inline(label) }), out, inp);
  panel?.append(el);
  const api = {
    el,
    inp,
    value,
    set(v, quiet) {
      api.value = v;
      inp.value = v;
      out.textContent = show(v);
      if (!quiet) on?.(v);
    },
    range(a, b) {
      inp.min = a;
      inp.max = b;
    },
  };
  return api;
}
export function toggle(panel, label, value, on) {
  const i = h('input', {
    type: 'checkbox',
    onchange: () => {
      api.value = i.checked;
      on(i.checked);
    },
  });
  i.checked = value;
  const el = h('label.v-toggle', i, h('span', { html: inline(label) })),
    api = {
      el,
      value,
      set(v) {
        i.checked = api.value = v;
        on(v);
      },
    };
  panel?.append(el);
  return api;
}
export function choose(panel, label, options, value, on) {
  const s = h(
    'select',
    {
      'aria-label': label,
      'onchange': () => {
        api.value = s.value;
        on(s.value);
      },
    },
    options.map(o => {
      const [v, t] = Array.isArray(o) ? o : [o, o];
      return h('option', { value: v }, t);
    }),
  );
  s.value = value;
  const el = h('label.v-choose', h('span', label), s),
    api = {
      el,
      value,
      set(v) {
        s.value = api.value = v;
        on(v);
      },
    };
  panel?.append(el);
  return api;
}
export function tabs(panel, options, value, on) {
  const el = h('.v-tabs', { role: 'group' });
  const draw = () =>
    [...el.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === api.value)));
  const api = { el, value };
  options.forEach(([v, t]) =>
    el.append(
      h(
        'button',
        {
          'type': 'button',
          'data-v': v,
          'onclick': () => {
            api.value = v;
            draw();
            on(v);
          },
        },
        t,
      ),
    ),
  );
  draw();
  panel?.append(el);
  return api;
}
/**
 * Formula field. Letters that are not in `vars` become slider parameters held in `scope`.
 * onok receives the AST each time the text becomes valid.
 */
export function formula(panel, { label, value, vars, onok, scope, params, allowEmpty }) {
  const inp = h('input', {
      'type': 'text',
      value,
      'spellcheck': 'false',
      'autocomplete': 'off',
      'autocapitalize': 'off',
      'aria-label': label.replace(/\$/g, ''),
    }),
    pv = h('.v-tex');
  const run = () => {
    const v = inp.value.trim();
    if (!v && allowEmpty) {
      pv.textContent = '';
      inp.classList.remove('no');
      onok(null, '');
      return;
    }
    try {
      const src = v.includes('=') && !/[xyz]\s*,/.test(v) ? v.split('=').pop() : v,
        a = parse(src);
      params?.need(symbols(a), vars);
      compile(a)(scope ?? {});
      pv.innerHTML = math(toTex(a));
      inp.classList.remove('no');
      onok(a, src);
    } catch (e) {
      pv.textContent = e.message;
      inp.classList.add('no');
    }
  };
  inp.addEventListener('input', run);
  const el = h('label.v-formula', h('span', { html: inline(label) }), inp, pv);
  panel?.append(el);
  return {
    el,
    inp,
    run,
    set(v) {
      inp.value = v;
      run();
    },
  };
}
/** Creates a slider for every free letter that appears in the formulas. */
export class Params {
  constructor(panel, on, given = {}) {
    this.box = h('.v-params');
    panel?.append(this.box);
    this.scope = {};
    this.sl = {};
    this.on = on;
    this.given = given;
  }
  need(set, vars) {
    for (const s of set)
      if (!vars.includes(s) && !(s in this.sl)) {
        const g = this.given[s],
          [v, lo, hi] = g ? String(g).split(':').map(Number) : [1, -5, 5];
        this.scope[s] = v;
        this.sl[s] = slider(this.box, {
          label: `$${s.length > 1 ? '\\' + s : s}$`,
          min: lo ?? -5,
          max: hi ?? 5,
          step: 0.05,
          value: v,
          on: x => {
            this.scope[s] = x;
            this.on();
          },
        });
      }
  }
  prune(used) {
    for (const s in this.sl)
      if (!used.has(s)) {
        this.sl[s].el.remove();
        delete this.sl[s];
        delete this.scope[s];
      }
  }
}
/** "x+1 @ -5,1 // 3 @ 1,1 // x^2 @ 1,4": pieces own [from,to), and a piece with from = to is a single point. */
export function pieces(src, scope = {}) {
  const list = String(src)
    .split('//')
    .map(p => {
      const [e, d] = p.split('@'),
        f = compile(parse(e)),
        r = d ? d.split(',').map(s => num(s, 0)) : [-Infinity, Infinity];
      return { f, lo: r[0], hi: r[1], src: e.trim() };
    });
  const s = { ...scope };
  const fn = x => {
    let y = NaN;
    s.x = x;
    for (const p of list) if (p.lo === p.hi ? x === p.lo : x >= p.lo && x < p.hi) y = p.f(s);
    return y;
  };
  fn.pieces = list;
  fn.isPiecewise = list.length > 1 || Number.isFinite(list[0].lo);
  return fn;
}
export function animator(step) {
  let id = 0,
    last = 0;
  const f = t => {
    if (!id) return;
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    step(dt);
    if (id) id = requestAnimationFrame(f);
  };
  return {
    get on() {
      return !!id;
    },
    start() {
      if (!id) {
        last = performance.now();
        id = requestAnimationFrame(f);
      }
    },
    stop() {
      cancelAnimationFrame(id);
      id = 0;
    },
    toggle() {
      id ? this.stop() : this.start();
    },
  };
}
export const reduced = () =>
  matchMedia('(prefers-reduced-motion:reduce)').matches || document.documentElement.dataset.motion === 'off';
export function playButton(panel, anim, label = 'Play') {
  const b = h(
    'button.btn.small',
    {
      type: 'button',
      onclick: () => {
        anim.toggle();
        b.textContent = anim.on ? 'Pause' : label;
      },
    },
    label,
  );
  panel.append(b);
  return b;
}
export const more = (panel, title = 'Change the function') => {
  const d = h('details.v-more', h('summary', title));
  panel.append(d);
  return d;
};
export const asNote = (el, s) => el.append(h('p.v-note', { html: inline(s) }));
