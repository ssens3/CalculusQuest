/** Lesson markup -> HTML. Everything is escaped first, so notes and tutor replies are safe to pass through it too. */
import katex from 'katex';
import { esc } from './dom.js';
const cache = new Map();
export function math(src, display = false) {
  const k = (display ? 'D' : 'I') + src;
  let v = cache.get(k);
  if (v === undefined) {
    try {
      v = katex.renderToString(src, {
        displayMode: display,
        throwOnError: true,
        strict: false,
        macros: {
          '\\R': '\\mathbb{R}',
          '\\vv': '\\mathbf{#1}',
          '\\dd': '\\,d',
          '\\unit': '\\hat{\\mathbf{#1}}',
          '\\pd': '\\frac{\\partial #1}{\\partial #2}',
          '\\inner': '\\left\\langle #1\\right\\rangle',
        },
      });
    } catch {
      v = `<code>${esc(src)}</code>`;
    }
    if (cache.size > 3000) cache.clear();
    cache.set(k, v);
  }
  return v;
}
const inlineMd = s =>
  s
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>')
    .replace(/\[\[l:([\w-]+)\|([^\]]+)\]\]/g, '<a href="#lesson--$1">$2</a>')
    .replace(
      /\[\[f:([\w-]+)\|([^\]]+)\]\]/g,
      '<button type="button" class="link" data-formula="$1">$2</button>',
    )
    .replace(/\[\[p:([\w-]+)\|([^\]]+)\]\]/g, '<a href="#play--$1">$2</a>');
function hold(src) {
  const m = [];
  const put = html => `\u0001${m.push(html) - 1}\u0002`;
  const s = String(src)
    .replace(/\\\$/g, '\u0003')
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => put(math(t.trim(), true)))
    .replace(/\$([^$\n]+?)\$/g, (_, t) => put(math(t)));
  return [esc(s), h => h.replace(/\u0001(\d+)\u0002/g, (_, i) => m[i]).replace(/\u0003/g, '$')];
}
export function inline(src) {
  const [s, back] = hold(src ?? '');
  return back(inlineMd(s).replace(/\n/g, '<br>'));
}
export function md(src) {
  const [s, back] = hold(src ?? '');
  const out = [];
  for (const block of s.split(/\n\s*\n/)) {
    const lines = block.split('\n').filter(l => l.trim());
    let buf = [],
      mode = null;
    const flush = () => {
      if (!buf.length) return;
      if (mode === 'ul' || mode === 'ol')
        out.push(`<${mode}>${buf.map(l => `<li>${inlineMd(l)}</li>`).join('')}</${mode}>`);
      else if (mode === 'quote')
        out.push(`<div class="theorem">${buf.map(l => `<p>${inlineMd(l)}</p>`).join('')}</div>`);
      else if (mode === 'table') {
        const rows = buf
          .filter(l => !/^\s*\|?[\s:|-]+\|?\s*$/.test(l))
          .map(l =>
            l
              .replace(/^\s*\||\|\s*$/g, '')
              .split('|')
              .map(c => inlineMd(c.trim())),
          );
        out.push(
          `<div class="scroll"><table><tr>${rows[0].map(c => `<th>${c}</th>`).join('')}</tr>${rows
            .slice(1)
            .map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`)
            .join('')}</table></div>`,
        );
      } else out.push(`<p>${inlineMd(buf.join(' '))}</p>`);
      buf = [];
    };
    for (const l of lines) {
      const ul = /^\s*- (.*)$/.exec(l),
        ol = /^\s*\d+\. (.*)$/.exec(l),
        q = /^&gt; ?(.*)$/.exec(l),
        hd = /^#### (.*)$/.exec(l);
      const m = ul ? 'ul' : ol ? 'ol' : q ? 'quote' : l.trim().startsWith('|') ? 'table' : 'p';
      if (hd) {
        flush();
        out.push(`<h4>${inlineMd(hd[1])}</h4>`);
        mode = null;
        continue;
      }
      if (m === 'p' && (mode === 'ul' || mode === 'ol') && /^\s{2,}/.test(l)) {
        buf[buf.length - 1] += ' ' + l.trim();
        continue;
      }
      if (m !== mode) {
        flush();
        mode = m;
      }
      buf.push((ul ?? ol ?? q)?.[1] ?? l);
    }
    flush();
  }
  return back(out.join('')).replace(
    /<p>(\s*<span class="katex-display">[\s\S]*?<\/span>\s*)<\/p>/g,
    '<div>$1</div>',
  );
}
