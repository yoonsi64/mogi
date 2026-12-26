#!/usr/bin/env node
// How each type of question is written (README › How a question is written), as rules that can be checked and applied.
//   node tools/format.js            lists every string that is not written to the standard, and what it would become
//   node tools/format.js --write    rewrites those strings in quiz.*.js (same file name: re-fingerprint it afterwards)
// tools/check-data.js uses the same rules, so a commit with a string off the standard is refused.
//
// --write replaces each string literal in place and then loads the file again: nothing is written unless the data is the
// old data with exactly the listed changes. A string it cannot find as one literal (built in a variable, say) is listed
// as "not placed" and is fixed by hand.
const fs = require('fs'), path = require('path'), vm = require('vm');

const JA = '\\u3040-\\u30ff\\u4e00-\\u9fff々';
const KEEP = '⇔→≒＝=↔←';                       // a space next to these stays (耳から覚える: 「主食 ⇔ [    ]」)
const PUNCT_BEFORE = '、。「『（';              // no space between these and a slot that follows
const PUNCT_AFTER = '、。」』）';               // no space between a slot and these
const count = (s, re) => (String(s).match(re) || []).length;

// 文脈規定・語形成・文法: the blank is [    ] (four spaces) and nothing stands between it and the words
function blankSpacing(s) {
  s = s.replace(/\([ \u3000]{2,}\)/g, '[    ]');                                   // a blank typed with ( )
  s = s.replace(/\[[ \u3000]*\]/g, '[    ]');
  s = s.replace(/([^ \u3000]?)([ \u3000]+)(\[    \])/g, (a, c, sp, b) => KEEP.includes(c) && c ? c + ' ' + b : c + b);
  s = s.replace(/(\[    \])([ \u3000]+)([^ \u3000]?)/g, (a, b, sp, c) => KEEP.includes(c) && c ? b + ' ' + c : b + c);
  return s;
}
// （場面） before a sentence and the source line under a passage are in full-width parentheses
function fullParens(s) {
  return s.replace(/<[^>]+>|\(((?:[^()<>]|<\/?ruby>|<rt>[^<]*<\/rt>)*)\)/g, (a, inner) => inner !== undefined && new RegExp('[' + JA + ']').test(inner) ? '（' + inner + '）' : a);
}
// a speaker's name is plain (not bold) and 「 follows it directly: 部長「…」<br>安田「…」
function dialogue(s) {
  s = s.replace(/<b>((?:[^<]|<\/?ruby>|<rt>[^<]*<\/rt>){1,40})<\/b>(?=「)/g, '$1');
  s = s.replace(/(^|<br>|\n)((?:[^<「」：:、。\s]|<\/?ruby>|<rt>[^<]*<\/rt>){1,30})：(?=「)/g, '$1$2');
  return s;
}
// 文の組み立て・文章の文法: one space between words and a slot, none next to 、。「」 or at the start or end of a line
function slotSpacing(s, SL) {
  const S = '(?:' + SL + ')';
  s = s.replace(new RegExp('[ \\u3000]*(' + S + ')[ \\u3000]*', 'g'), ' $1 ').replace(new RegExp('(' + S + ') {2,}(?=' + S + ')', 'g'), '$1 ');
  s = s.replace(new RegExp('([' + PUNCT_BEFORE + ']) (' + S + ')', 'g'), '$1$2').replace(new RegExp('(' + S + ') ([' + PUNCT_AFTER + '])', 'g'), '$1$2');
  s = s.replace(new RegExp('(^|\\n|<br>) (' + S + ')', 'g'), '$1$2').replace(new RegExp('(' + S + ') ($|\\n|<br>)', 'g'), '$1$2');
  return s;
}

// 文章の文法: the source is the passage's last line, a paragraph of its own class (small, on the right, broken by the app)
function sourceLine(s) {
  return s.replace(/\n+[ \u3000]*(（(?:(?!\[\[)[^\n])*）)\s*$/, '\n<p class="reading-source">$1</p>');
}
// furigana: one word, one <ruby> with its whole reading. 中[ちゅう]堅[けん] typed as two words is fitted as two, with space between
// them; side by side stay only two words (3年[ねん]住[す]んで): Intl.Segmenter tells, with the text around them
const SEG = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('ja', { granularity: 'word' }) : null;
const plain = h => h.replace(/<rt>[^<]*<\/rt>/g, '').replace(/<[^>]+>/g, '');
function oneRuby(s) {
  if (!SEG || !s.includes('</ruby><ruby>')) return s;
  return s.replace(/(?:<ruby>[\u4e00-\u9fff々]<rt>[^<]*<\/rt><\/ruby>){2,}/g, (run, at) => {
    const w = [...run.matchAll(/<ruby>(.)<rt>([^<]*)<\/rt><\/ruby>/g)].map(m => [m[1], m[2]]), before = plain(s.slice(0, at)).slice(-12);
    const cuts = new Set([...SEG.segment(before + w.map(x => x[0]).join('') + plain(s.slice(at + run.length)).slice(0, 12))].map(g => g.index - before.length)), words = [];
    w.forEach((x, i) => { if (!i || cuts.has(i)) words.push(['', '']); const last = words[words.length - 1]; last[0] += x[0]; last[1] += x[1]; });
    return words.map(x => '<ruby>' + x[0] + '<rt>' + x[1] + '</rt></ruby>').join('');
  });
}

// rules(q) → [{ path, old, new, rule }]: the strings of one question that are not written to the standard
function rules(q) {
  const out = []; const add = (p, old, nw, rule) => { if (typeof old === 'string' && old !== nw) out.push({ path: p, old, new: nw, rule }); };
  const t = q.type, s = q.sentence;
  ['options', 'fragments'].forEach(k => (q[k] || []).forEach((o, i) => { if (typeof o === 'string') add([k, i], o, oneRuby(o), 'ruby'); }));
  if (typeof q.passage === 'string') add(['passage'], q.passage, oneRuby(q.passage), 'ruby');
  if (typeof s !== 'string') return out;
  if (oneRuby(s) !== s) { add(['sentence'], s, oneRuby(s), 'ruby'); return out; }          // (one rule at a time for one string; the next run applies the others)
  if (t === 'Context' || t === 'Word Formation' || t === 'Grammar') {
    let n = blankSpacing(s); if (t === 'Grammar') n = dialogue(fullParens(n));
    add(['sentence'], s, n, 'blank');
    // two blanks: the choice names both parts as 「といい / といい」
    if (t === 'Grammar' && count(n, /\[    \]/g) >= 2) (q.options || []).forEach((o, i) => add(['options', i], o, o.replace(/<[^>]+>|[ \u3000]*[\/／][ \u3000]*/g, a => a.charAt(0) === '<' ? a : ' / '), 'pair'));
  } else if (t === 'Composition') {
    add(['sentence'], s, slotSpacing(dialogue(fullParens(s)), '\\[[ \\u3000]*\\]|\\[★\\]').replace(/\[[ \u3000]*\]/g, '[  ]'), 'slots');
    if (typeof q.direction === 'string') add(['direction'], q.direction, q.direction.replace(/＿☆＿/g, '＿★＿'), 'star');       // the screen draws ★
  } else if (t === 'Text Grammar') {
    add(['sentence'], s, slotSpacing(sourceLine(fullParens(s.replace(/(^|\n)\u3000+/g, '$1'))), '\\[\\[\\d+[a-c]?\\]\\]'), 'passage');   // paragraphs start at the margin
  }
  return out;
}

// structure(q) → [message]: what a rule cannot repair (the underline or the slots themselves are missing)
function structure(q) {
  const out = [], t = q.type, s = String(q.sentence || '');
  if (t === 'Kanji Reading' || t === 'Orthography' || t === 'Paraphrases' || t === 'Usage') {
    if (count(s, /<u>/g) !== 1) out.push('the word in question is underlined once in the sentence (<u>…</u>): found ' + count(s, /<u>/g));
  }
  if (t === 'Usage') (q.options || []).forEach((o, i) => { if (count(o, /<u>/g) !== 1) out.push('用法 choice ' + (i + 1) + ': the word as it is used there is underlined once (<u>…</u>)'); });
  if ((t === 'Context' || t === 'Word Formation') && count(blankSpacing(s), /\[    \]/g) !== 1) out.push('one blank [    ] in the sentence: found ' + count(blankSpacing(s), /\[    \]/g));
  if (t === 'Composition' && (count(s, /\[[ \u3000]*\]/g) !== 3 || count(s, /\[★\]/g) !== 1 || (q.fragments || []).length !== 4)) out.push('文の組み立て is three [  ], one [★] and four fragments');
  // 文章の文法: a blank with a second (third) place, [[5]] … [[5b]], has choices of as many parts, written a／b: each part is shown in its own place
  if (t === 'Text Grammar') (q.blanks || []).forEach((b, i) => {
    const places = count(s, new RegExp('\\[\\[' + (i + 1) + '[bc]?\\]\\]', 'g')); if (places < 2) return;
    if (!b.ab) out.push('blank ' + (i + 1) + ' has ' + places + ' places: it needs ab: true');
    (b.options || []).forEach((o, k) => { if (String(o).split('／').length !== places) out.push('blank ' + (i + 1) + ', choice ' + (k + 1) + ': ' + places + ' parts, written 「a／b」'); });
  });
  return out;
}
const RULE_NAME = { blank: 'the blank is [    ] with no space beside it; （場面） full-width; speakers not bold', pair: 'a two-part choice is written 「a / b」',
  slots: 'one space between words and a slot, none beside 、。', star: 'the direction says ★', passage: 'no leading 　; one space between words and a marker, none beside 、。; the source at the end in <p class="reading-source">',
  ruby: 'one word, one <ruby> with its whole reading' };

module.exports = { rules, structure, RULE_NAME };
if (require.main !== module) return;

// ---- command line: list, or rewrite quiz.*.js ----
const R = path.join(__dirname, '..');
const qfile = path.join(R, fs.readdirSync(R).find(x => /^quiz\.[0-9a-f]+\.js$/.test(x)));
function load(text) {
  const g = { console, window: {}, navigator: {}, document: { addEventListener() {} } }; g.self = g; vm.createContext(g);
  vm.runInContext(text, g, { filename: 'quiz' });
  const get = n => vm.runInContext('typeof ' + n + ' !== "undefined" ? ' + n + ' : undefined', g);
  return { Q: JSON.parse(JSON.stringify(get('quizData'))), rest: JSON.stringify([get('LIBRARIES'), get('wordDefinitions')]) };
}
const text0 = fs.readFileSync(qfile, 'utf8'), before = load(text0);
const changes = []; before.Q.forEach(q => rules(q).forEach(c => changes.push(Object.assign({ id: q.id }, c))));
if (!changes.length) { console.log('OK — every question is written to the standard'); process.exit(0); }
const setAt = (o, p, v) => { p.slice(0, -1).reduce((x, k) => x[k], o)[p[p.length - 1]] = v; };
// a string as it may stand in the file: "…" (JSON), '…' or `…`
const forms = s => { const j = JSON.stringify(s), body = j.slice(1, -1), un = body.replace(/\\"/g, '"'); const enc = x => JSON.stringify(x).slice(1, -1).replace(/\\"/g, '"');
  return [[j, JSON.stringify], ["'" + un.replace(/'/g, "\\'") + "'", x => "'" + enc(x).replace(/'/g, "\\'") + "'"], ['`' + un.replace(/`/g, '\\`') + '`', x => '`' + enc(x).replace(/`/g, '\\`') + '`'],
    ['`' + s.replace(/\\/g, '\\\\').replace(/`/g, '\\`') + '`', x => '`' + x.replace(/\\/g, '\\\\').replace(/`/g, '\\`') + '`']].filter((f, i, a) => a.findIndex(g => g[0] === f[0]) === i); };
// where each question starts in the file (for a short string that also stands elsewhere, e.g. in a meaning)
const idPos = new Map(), idAll = []; { const re = /(?:\bid|"id")\s*:\s*(\d+)\s*,/g; let m; while ((m = re.exec(text0))) { idAll.push(m.index); if (!idPos.has(+m[1])) idPos.set(+m[1], m.index); } }
const nextId = a => { let lo = 0, hi = idAll.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (idAll[mid] <= a) lo = mid + 1; else hi = mid; } return lo < idAll.length ? idAll[lo] : text0.length; };
const groups = new Map();
changes.forEach(c => { const g = groups.get(c.old) || { news: new Set(), list: [] }; g.news.add(c.new); g.list.push(c); groups.set(c.old, g); });
const edits = [], failed = [];
for (const [old, g] of groups) {
  if (g.news.size !== 1) { failed.push(['two results for one string', g.list]); continue; }
  const nw = [...g.news][0], hits = [];
  forms(old).forEach(([lit, enc]) => { let i = -1; while ((i = text0.indexOf(lit, i + 1)) >= 0) { if (/^\s*:/.test(text0.slice(i + lit.length, i + lit.length + 4))) continue;      // an object key, not a value
    hits.push({ at: i, len: lit.length, rep: enc(nw) }); } });
  if (hits.length === g.list.length) { hits.forEach(h => edits.push(h)); continue; }
  const local = g.list.map(c => { const a = idPos.get(c.id); if (a === undefined) return null; const b = nextId(a), h = hits.filter(x => x.at > a && x.at < b); return h.length === 1 ? h[0] : null; });
  if (hits.length && local.every(Boolean) && new Set(local).size === local.length) local.forEach(h => edits.push(h));
  else failed.push([hits.length ? 'stands ' + hits.length + ' times in the file for ' + g.list.length + ' change(s)' : 'not found as one literal', g.list]);
}
edits.sort((a, b) => b.at - a.at);
for (let i = 1; i < edits.length; i++) if (edits[i].at + edits[i].len > edits[i - 1].at) throw new Error('overlapping edits');
let text = text0; edits.forEach(e => { text = text.slice(0, e.at) + e.rep + text.slice(e.at + e.len); });
const skip = new Set(); failed.forEach(f => f[1].forEach(c => skip.add(c.id + '|' + c.path.join('.'))));
const expected = JSON.parse(JSON.stringify(before.Q)), byId = new Map(expected.map(q => [q.id, q]));
changes.forEach(c => { if (!skip.has(c.id + '|' + c.path.join('.'))) setAt(byId.get(c.id), c.path, c.new); });
const after = load(text), same = JSON.stringify(after.Q) === JSON.stringify(expected) && after.rest === before.rest;
const write = process.argv.includes('--write');
changes.slice(0, write ? 0 : 60).forEach(c => console.log('#' + c.id + ' ' + c.path.join('.') + ' (' + RULE_NAME[c.rule] + ')\n  - ' + c.old.slice(0, 160) + '\n  + ' + c.new.slice(0, 160)));
if (!write && changes.length > 60) console.log('… and ' + (changes.length - 60) + ' more');
failed.forEach(f => console.log('not placed — ' + f[0] + ': ' + f[1].map(c => '#' + c.id + ' ' + c.path.join('.')).join(', ') + '  ' + JSON.stringify(f[1][0].old).slice(0, 80)));
console.log(changes.length + ' string(s) off the standard; ' + edits.length + ' can be rewritten in place' + (failed.length ? ', ' + (changes.length - edits.length) + ' by hand' : ''));
if (!same) { console.log('The rewritten file would not load as the old data plus these changes: nothing written.'); process.exit(1); }
if (write) { fs.writeFileSync(qfile, text); console.log('written ' + path.basename(qfile) + ' — give it its new fingerprint (see README › Files)'); }
else console.log('run with --write to rewrite them');
process.exit(write && !failed.length ? 0 : 1);
