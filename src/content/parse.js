/**
 * Curriculum file format -> structured data. See docs/CONTENT.md for the authoring guide.
 * Runs at build time (vite plugin) and in tests, so the app only ever receives plain objects.
 */
const kv = (line, target) => {
  const m = /^([a-z][\w-]*):\s*(.*)$/i.exec(line);
  if (m) target[m[1]] = m[2].trim();
  return !!m;
};
const list = (s, sep = ';') =>
  (s ?? '')
    .split(sep)
    .map(x => x.trim())
    .filter(Boolean);

/** "plot f=x^2; xmin=-3 | caption" -> {tool, params, caption} */
export function parseViz(s) {
  if (!s) return null;
  const [main, ...cap] = s.split(' | '),
    m = /^(\S+)\s*(.*)$/.exec(main.trim()),
    params = {};
  for (const p of list(m[2])) {
    const i = p.indexOf('=');
    if (i < 0) params[p] = true;
    else params[p.slice(0, i).trim()] = p.slice(i + 1).trim();
  }
  return { tool: m[1], params, caption: cap.join(' | ').trim() || undefined };
}
const choice = s => {
  const [t, why] = s.split(' :: ');
  return { t: t.trim(), why: why?.trim() };
};
function newQuestion(head) {
  const m = /^(\w+)\s*(\d)?\s*\|\s*([\s\S]*)$/.exec(head);
  if (!m) throw new Error(`Bad question header: ${head}`);
  return { type: m[1], d: +(m[2] ?? 1), prompt: m[3].trim() };
}
export function parseQuestions(text, idBase, ctx = {}) {
  const out = [];
  let q = null,
    part = null,
    last = null;
  const push = (k, v) => {
    const t = part ?? q;
    (t[k] ??= []).push(v);
    last = [t[k], t[k].length - 1];
  };
  for (const raw of text.split('\n')) {
    const line = raw.trimEnd();
    if (!line.trim()) continue;
    let m;
    if ((m = /^Q\s+(.*)$/.exec(line))) {
      q = newQuestion(m[1]);
      part = null;
      q.id = `${idBase}-q${out.length + 1}`;
      Object.assign(q, ctx);
      out.push(q);
      last = [q, 'prompt'];
    } else if (!q) throw new Error(`Text outside a question in ${idBase}: ${line}`);
    else if ((m = /^P\s+(.*)$/.exec(line))) {
      part = newQuestion(m[1]);
      (q.parts ??= []).push(part);
      last = [part, 'prompt'];
    } else if ((m = /^\+ (.*)$/.exec(line))) push('choices', { ...choice(m[1]), ok: true });
    else if ((m = /^- (.*)$/.exec(line))) push('choices', { ...choice(m[1]), ok: false });
    else if ((m = /^= (.*)$/.exec(line)))
      push(
        'answers',
        m[1].split(' ;; ').map(s => s.trim()),
      );
    else if ((m = /^~ (.*)$/.exec(line))) push('hints', m[1]);
    else if ((m = /^! (.*)$/.exec(line))) {
      (part ?? q).explain = m[1];
      last = [part ?? q, 'explain'];
    } else if ((m = /^% (.*)$/.exec(line))) (part ?? q).verify = [...((part ?? q).verify ?? []), m[1]];
    else if ((m = /^@ (.*)$/.exec(line))) {
      const o = ((part ?? q).opts ??= {});
      for (const t of m[1].split(/\s+/)) {
        const [k, v] = t.split('=');
        o[k] = v === undefined ? true : isNaN(+v) ? v : +v;
      }
    } else if ((m = /^>! (.*)$/.exec(line))) {
      const c = choice(m[1]);
      push('steps', c.t);
      q.bad = q.steps.length - 1;
      q.why = c.why;
    } else if ((m = /^x> (.*)$/.exec(line))) push('distractors', choice(m[1]));
    else if ((m = /^> (.*)$/.exec(line))) push('steps', m[1]);
    else if ((m = /^viz (.*)$/.exec(line))) (part ?? q).viz = parseViz(m[1]);
    else if (line.includes(' <=> '))
      push(
        'pairs',
        line.split(' <=> ').map(s => s.trim()),
      );
    else if (last) {
      const [o, k] = last;
      if (typeof o[k] === 'string') o[k] += '\n' + line;
      else if (o[k]?.t) o[k].t += ' ' + line;
    }
  }
  return out;
}
function parseExample(head, body) {
  const [, level, , title] = /^example\s+(\w+)(\s*\|\s*(.*))?$/.exec(head) ?? [];
  if (!level) throw new Error(`Bad example header: ${head}`);
  const verify = [];
  const lines = body.split('\n').filter(l => {
    const m = /^% (.*)$/.exec(l);
    if (m) verify.push(m[1]);
    return !m;
  });
  const [problem, ...sol] = lines.join('\n').split(/\n---\n/);
  return {
    level,
    title: title?.trim() || undefined,
    problem: problem.trim(),
    solution: sol.join('\n').trim(),
    verify,
  };
}
const XP = { 1: 40, 2: 55, 3: 70 };
export function parseChapter(src) {
  const parts = src.replace(/\r/g, '').split(/^## lesson /m),
    headLines = parts[0].split('\n');
  const m = /^# chapter (\d)\.(\d+) \| (.*)$/.exec(headLines[0]);
  if (!m) throw new Error(`Bad chapter header: ${headLines[0]}`);
  const ch = { id: `c${m[1]}-${m[2]}`, world: +m[1], n: +m[2], num: `${m[1]}.${m[2]}`, title: m[3].trim() },
    meta = {};
  const secs = parts[0].split(/^### /m);
  for (const l of secs[0].split('\n').slice(1)) kv(l, meta);
  ch.place = meta.place;
  ch.blurb = meta.blurb;
  {
    const [name, role, ...lines] = (meta.npc ?? '').split(' | ');
    ch.npc = { name, role, lines };
  }
  {
    const [name, taunt, defeat] = (meta.boss ?? '').split(' | ');
    ch.boss = { name, taunt, defeat, tag: meta.bossTag };
  }
  for (const s of secs.slice(1)) {
    const i = s.indexOf('\n'),
      h = s.slice(0, i).trim(),
      body = s.slice(i + 1);
    if (h.startsWith('explore')) {
      ch.explore = {
        title: h.split('|')[1]?.trim(),
        ...parseQuestions(body, `${ch.id}-explore`, { chapter: ch.id })[0],
      };
    } else if (h.startsWith('hidden')) {
      ch.hidden = {
        title: h.split('|')[1]?.trim(),
        ...parseQuestions(body, `${ch.id}-hidden`, { chapter: ch.id })[0],
      };
    } else if (h.startsWith('boss'))
      ch.bossQuestions = parseQuestions(body, `${ch.id}-boss`, { chapter: ch.id });
    else throw new Error(`Unknown chapter section ${h}`);
  }
  ch.lessons = parts.slice(1).map((p, k) => parseLesson(p, ch, k));
  return ch;
}
function parseLesson(src, ch, k) {
  const secs = src.split(/^### /m),
    lines = secs[0].split('\n'),
    [id, title] = lines[0].split(' | ').map(s => s.trim()),
    meta = {};
  lines.slice(1).forEach(l => kv(l, meta));
  const d = +(meta.difficulty ?? 1);
  const L = {
    id,
    title,
    world: ch.world,
    course: ch.world,
    chapter: ch.id,
    order: k + 1,
    topics: list(meta.topics),
    prereq: list(meta.prereq, ','),
    goals: list(meta.goals),
    formulas: list(meta.formulas, ','),
    difficulty: d,
    minutes: +(meta.minutes ?? 15),
    xp: +(meta.xp ?? XP[d]),
    mastery: { proficient: 0.7, mastered: 0.88, minAttempts: 8 },
    viz: parseViz(meta.viz),
    gens: list(meta.gens, ','),
    sections: {},
    examples: [],
    questions: [],
  };
  for (const s of secs.slice(1)) {
    const i = s.indexOf('\n'),
      h = s.slice(0, i).trim(),
      body = s.slice(i + 1).trim();
    if (h.startsWith('example')) L.examples.push(parseExample(h, body));
    else if (h === 'check') L.questions = parseQuestions(body, id, { lesson: id });
    else L.sections[h] = body;
  }
  return L;
}
/** Formula library file: blocks starting with "@ id | name | category". */
export function parseFormulas(src) {
  return src
    .replace(/\r/g, '')
    .split(/^@ /m)
    .slice(1)
    .map(b => {
      const [head, ...rest] = b.trim().split('\n'),
        [id, name, cat] = head.split(' | ').map(s => s.trim()),
        f = { id, name, cat };
      let key = null;
      for (const l of rest) {
        const m = /^(tex|sym|when|why|ex|rel):\s*(.*)$/.exec(l);
        if (m) {
          key = m[1];
          f[key] = m[2];
        } else if (key && l.trim()) f[key] += '\n' + l;
      }
      f.sym = list(f.sym);
      f.rel = list(f.rel, ',');
      return f;
    });
}
/** Missions and proofs: "# id | title | ..." blocks with metadata lines and one question. */
export function parseItems(src, kind) {
  return src
    .replace(/\r/g, '')
    .split(/^# /m)
    .slice(1)
    .map(b => {
      const [head, ...rest] = b.trim().split('\n'),
        [id, title, a, c] = head.split(' | ').map(s => s.trim()),
        meta = {};
      const qi = rest.findIndex(l => /^Q /.test(l)),
        pre = rest.slice(0, qi);
      const body = [];
      for (const l of pre)
        if (!/^(lesson|world|objectives|given|statement|final|related):/.test(l) || !kv(l, meta))
          body.push(l);
      const q = parseQuestions(rest.slice(qi).join('\n'), `${kind}-${id}`, { lesson: meta.lesson })[0];
      return { id, title, a, c, ...meta, objectives: list(meta.objectives), body: body.join('\n').trim(), q };
    });
}

/* ---------- Validation: used by the test-suite ---------- */
export const TYPES = [
  'mc',
  'multi',
  'tf',
  'blank',
  'num',
  'expr',
  'match',
  'order',
  'error',
  'graph',
  'steps',
  'proof',
];
export function validateQuestion(q, where = q.id) {
  const e = [],
    bad = m => e.push(`${where}: ${m}`);
  if (!TYPES.includes(q.type)) bad(`unknown type ${q.type}`);
  if (!q.prompt) bad('no prompt');
  const oks = q.choices?.filter(c => c.ok).length ?? 0;
  if (q.type === 'mc' && (oks !== 1 || q.choices.length < 3))
    bad(`mc needs exactly one correct of 3+, has ${oks}`);
  if (q.type === 'multi' && (oks < 1 || q.choices.length < 3)) bad('multi needs 1+ correct of 3+');
  if (['mc', 'multi'].includes(q.type) && q.choices.some(c => !c.why)) bad('every choice needs a reason');
  if (q.choices && new Set(q.choices.map(c => c.t)).size !== q.choices.length) bad('duplicate choices');
  if (q.type === 'tf' && !/^(true|false)$/.test(q.answers?.[0]?.[0])) bad('tf needs = true|false');
  if (['num', 'expr'].includes(q.type) && !q.answers?.length) bad('needs an answer');
  if (q.type === 'blank' && (q.prompt.match(/___/g) ?? []).length !== q.answers?.length)
    bad('blank count mismatch');
  if (q.type === 'match' && !(q.pairs?.length >= 3)) bad('match needs 3+ pairs');
  if (q.type === 'match' && q.pairs && new Set(q.pairs.map(p => p[1])).size !== q.pairs.length)
    bad('match has duplicate right sides');
  if (['order', 'proof'].includes(q.type) && !(q.steps?.length >= 3)) bad('needs 3+ steps');
  if (q.type === 'error' && (q.bad === undefined || !q.why)) bad('error needs a marked line with a reason');
  if (q.type === 'graph' && (!q.viz || (!q.choices && !q.answers))) bad('graph needs viz and an answer');
  if (q.type === 'steps') {
    if (!(q.parts?.length >= 2)) bad('steps needs 2+ parts');
    q.parts?.forEach((p, i) => e.push(...validateQuestion(p, `${where}.${i + 1}`)));
  }
  if (!q.explain && !['error', 'steps'].includes(q.type) && !where.includes('.')) bad('no explanation');
  return e;
}
export function validateLesson(L) {
  const e = [],
    bad = m => e.push(`${L.id}: ${m}`);
  for (const s of ['intro', 'intuition', 'formal', 'mistakes'])
    if (!(L.sections[s]?.length > 60)) bad(`section ${s} missing or too thin`);
  for (const lv of ['basic', 'intermediate', 'advanced', 'application'])
    if (!L.examples.some(x => x.level === lv)) bad(`no ${lv} example`);
  L.examples.forEach((x, i) => {
    if (!x.problem || !x.solution) bad(`example ${i + 1} incomplete`);
  });
  if (L.questions.length < 4) bad(`only ${L.questions.length} questions`);
  if (!L.topics.length) bad('no topics');
  if (!L.goals.length) bad('no goals');
  if (!L.formulas.length) bad('no formulas');
  if (!L.viz) bad('no interactive demo');
  L.questions.forEach(q => e.push(...validateQuestion(q)));
  return e;
}
