#!/usr/bin/env node
// Checks that every question has everything the app shows for it. Run before committing new material:
//   node tools/check-data.js          → prints OK, or lists what is missing and exits with code 1
// What every question needs:
//   - a difficulty rating: Q_DIFF[id] (meta.*.js); a 文章の文法 passage is rated once, on its own id
//   - every reading passage: P_DIFF['p' + id] for a one-question passage, P_DIFF[group] for a group
//   - a 解説 shown after answering: MOCK_EX[id] (模擬試験 問1〜25) or EXPLAIN[id] (explain.*.js);
//     a 文章の文法 passage needs EXPLAIN[id + '_' + i] for every blank i
//   - every 読解 question: READ_EX[id] (readex.*.js) with why, one opts note per choice ("" for the answer), and READ_TRAP[id] (traps.*.js) as those notes say
//     and hl spans quoted exactly from the passage
//   - a 模擬試験 (LIBRARIES practiceTest) also needs MOCK_EX for 問1〜25
//   - written the way its type is written everywhere (tools/format.js; README › How a question is written):
//     `node tools/format.js --write` rewrites what a rule can; a missing underline or slot is added by hand
//   - every card of a word book (WORD_DECKS in words.*.js) has its letter in the book's pos string: what kind of word it is
//     (tools/word-types.js fills in the missing ones)
//   - and a short meaning in Japanese (wordja.*.js, else wordDefinitions)
//   - an entry of wordDefinitions has a Japanese meaning (jp), and its reading (r), where it has one, in ひらがな
//   - every question of the 文字・語彙クイズ (wordbank.*.js) rests on a card of a word book and has all the app shows for it
//   - a foreign word of the word books and of that quiz has its origin (gairai.*.js); one in katakana that is no foreign word goes into NOT_GAIRAI below
//   - a 用法 question whose meaning is the very word that belongs in a wrong sentence has a ポイント that says what sets the two apart
//   - a word of two readings (tworead.*.js): readings in ひらがな, the usual one first and without a pattern, the others with one,
//     a Korean meaning wherever there is a Japanese one, no word twice
//   - 君 without furigana after a word in kanji: a name must be in KUN_NAME (app.*.js), or the voice may say きみ for くん;
//     any other word (主君, 今日君に) goes into KUN_NOT below
// 漢検 questions (types starting with "Kanken") carry their explanation in q.note and their word in q.kkw; the rest is not asked of them.
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..');
const file = p => { const f = fs.readdirSync(R).find(x => x.startsWith(p + '.') && x.endsWith('.js')); if (!f) throw new Error('no ' + p + '.*.js'); return path.join(R, f); };
const g = { console, window: {}, navigator: {}, document: { addEventListener() {} } }; g.self = g; vm.createContext(g);
for (const p of ['quiz', 'meta', 'explain', 'readex', 'traps']) vm.runInContext(fs.readFileSync(file(p), 'utf8'), g, { filename: p });
const get = n => vm.runInContext('typeof ' + n + ' !== "undefined" ? ' + n + ' : undefined', g);
const Q = get('quizData'), LIBS = get('LIBRARIES'), QD = get('Q_DIFF') || {}, PD = get('P_DIFF') || {}, MX = get('MOCK_EX') || {}, EX = get('EXPLAIN') || {}, RX = get('READ_EX') || {}, TR = get('READ_TRAP') || {}, trap = require('./traps.js');
const plain = h => String(h || '').replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').replace(/[\s|]/g, '');
const mock = new Set(LIBS.filter(l => l.practiceTest).map(l => l.id));
const name = {}; LIBS.forEach(l => name[l.id] = l.short || l.title);
const out = [];
const bad = (q, msg) => out.push((name[q.lib] || q.lib) + ' ' + (q.label || q.id) + ' [' + q.id + ']: ' + msg);
const fmt = require('./format.js'); let offStandard = 0;
for (const q of Q) {
  if (/^Kanken/.test(q.type)) {          // (its word, whole, with reading, meaning and Korean: shown on the 解説)
    const w = q.kkw, a = String(q.options[q.correct]); if (q.type !== 'Kanken Radical' && !(w && w.length === 4 && /^[ぁ-ゖー]+$/.test(w[1]) && w[2] && /[가-힣]/.test(w[3]) && (q.type === 'Kanken Reading' ? w[1] : w[0]).includes(a))) bad(q, 'a 漢検 question needs kkw [the whole word, its reading, meaning, Korean]');
    continue;
  }
  fmt.structure(q).forEach(m => bad(q, m));
  fmt.rules(q).forEach(c => { offStandard++; bad(q, c.path.join('.') + ' is not written to the standard (' + fmt.RULE_NAME[c.rule] + '): ' + JSON.stringify(c.old).slice(0, 60)); });
  if (!QD[q.id]) bad(q, 'no difficulty rating (Q_DIFF in meta.*.js)');
  if (q.type === 'Comprehension') {
    const pk = q.group || 'p' + q.id;
    if (!PD[pk]) bad(q, 'no passage rating (P_DIFF["' + pk + '"] in meta.*.js)');
    const r = RX[q.id];
    if (!r) { bad(q, 'no 読解 help (READ_EX in readex.*.js)'); continue; }
    if (!r.why) bad(q, 'READ_EX has no why');
    if (!r.opts || r.opts.length !== q.options.length) bad(q, 'READ_EX opts must have one note per choice');
    else if (r.opts[q.correct] !== '' || r.opts.filter(o => o === '').length !== 1) bad(q, 'READ_EX opts: "" must be the answer\'s note, and only it');
    const text = plain(q.passage);
    (r.hl || []).forEach(h => { if (text.indexOf(plain(h)) < 0) bad(q, 'READ_EX hl not found in the passage: ' + h); });
    if (!(r.hl || []).length) bad(q, 'READ_EX has no hl');
    if (r.opts && r.opts.length === q.options.length && (TR[q.id] || '') !== trap.entry(q, r)) bad(q, 'READ_TRAP does not fit the notes: node tools/traps.js --write, then re-fingerprint traps.*.js');
  } else if (q.type === 'Text Grammar') {
    q.blanks.forEach((b, i) => { if (!EX[q.id + '_' + i]) bad(q, '空欄' + ((q.blankBase || 0) + i + 1) + ' has no 解説 (EXPLAIN["' + q.id + '_' + i + '"] in explain.*.js)'); });
  } else {
    const e = MX[q.id] || EX[q.id];
    if (!e) bad(q, 'no 解説 (EXPLAIN in explain.*.js' + (mock.has(q.lib) ? ', or MOCK_EX for 問1〜25' : '') + ')');
    else if (e.opts && q.options && (e.opts.length !== q.options.length || e.opts[q.correct] !== '')) bad(q, '解説 opts must have one note per choice, "" for the answer');
    if (mock.has(q.lib) && /^問(\d+)$/.test(q.label || '') && +q.label.slice(1) <= 25 && !MX[q.id]) bad(q, '模擬試験 問1〜25 need MOCK_EX (meta.*.js)');
  }
}
const types = require('./word-types.js'), decks = types.load(fs.readFileSync(path.join(R, fs.readdirSync(R).find(x => /^words\.[0-9a-f]+\.js$/.test(x))), 'utf8'));
decks.forEach(d => {
  const p = d.pos || '';
  if (p.length !== d.words.length || [...p].some(c => !types.KINDS.includes(c))) out.push(d.title + ' (words.*.js): pos has ' + p.length + ' letters for ' + d.words.length + ' cards → node tools/word-types.js --write');
});
const WD = get('wordDefinitions') || {};
// every card of a word book (but the 漢検 characters) has a short meaning in Japanese (wordja.*.js, else wordDefinitions)
{
  const g2 = { window: {} }; vm.createContext(g2); vm.runInContext(fs.readFileSync(file('wordja'), 'utf8'), g2); const J = g2.window.MogiWordJa, used = new Set();
  decks.filter(d => !/^k/.test(d.pos || '')).forEach(d => d.words.forEach(w => {
    const k = ['#' + w.id, w.word + '@' + w.reading, w.word].find(k => J[k] !== undefined); if (k) used.add(k);
    const j = k ? J[k] : (WD[w.word] || {}).jp || '';
    if (!j.trim() || /[가-힣]/.test(j)) out.push(d.title + ' 「' + w.word + '」 [' + w.id + ']: no meaning in Japanese → wordja.*.js');
  }));
  Object.keys(J).forEach(k => { if (!used.has(k)) out.push('wordja.*.js 「' + k + '」: no card has it'); else if (/。$/.test(J[k]) || J[k].length > 40) out.push('wordja.*.js 「' + k + '」: at most 40 characters, no 。 at the end'); });
}
Object.keys(WD).forEach(w => {
  const d = WD[w] || {};
  if (!String(d.jp || '').trim()) out.push('wordDefinitions["' + w + '"] has no meaning (jp)');
  if (d.r !== undefined && !/^[ぁ-ゖー]+$/.test(d.r)) out.push('wordDefinitions["' + w + '"]: r is not in ひらがな: ' + d.r);
});
// 文型クイズ › 接続 (gramconn.*.js, made by tools/gramconn.js): every question belongs to a pattern of the index and is whole
{
  const load = p => { const g = { window: {} }; vm.createContext(g); vm.runInContext(fs.readFileSync(file(p), 'utf8'), g); return g.window; };
  let conn = null; try { conn = load('gramconn').MogiGramConn; } catch (e) { out.push('gramconn.*.js does not load: ' + e.message); }
  if (conn) {
    const names = new Set(load('gramidx').MogiGramIdx.e.map(a => a[0]));
    Object.keys(conn.s || {}).forEach(n => {
      if (!names.has(n)) out.push('gramconn: 「' + n + '」 is not a pattern of the index (renamed? → node tools/gramconn.js --write)');
      conn.s[n].forEach((r, k) => {
        const at = 'gramconn 「' + n + '」 ' + (k + 1) + ': ';
        if (!Array.isArray(r) || r.length !== 9) { out.push(at + 'not [0, sentence, right, wrong ×3, Korean, readings, forms]'); return; }
        if (String(r[1]).split('（　　）').length !== 2) out.push(at + 'the sentence needs one （　　）');
        if (new Set(r.slice(2, 6).map(String)).size !== 4 || r.slice(2, 6).some(c => !String(c).trim())) out.push(at + 'four different choices are needed');
        if (!/^[dtmen]{4}$/.test(r[8]) || new Set(r[8]).size !== 4) out.push(at + 'forms must name the four choices, each a different one of d t m e n');
      });
    });
  }
}
// 文字・語彙クイズ (wordbank.*.js; its head says how a row is laid out): every question rests on a card of a word book and is whole
{
  let W = null; try { const g = { window: {} }; vm.createContext(g); vm.runInContext(fs.readFileSync(file('wordbank'), 'utf8'), g); W = g.window.MogiWordBank; } catch (e) { out.push('wordbank.*.js does not load: ' + e.message); }
  if (W) {
    const card = {}; decks.forEach(d => d.words.forEach(w => { card[w.id] = w; }));
    const hira = x => String(x || '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
    // a row may bring its own sentence and its Korean (last field), in place of the card's
    const mine = (c, own, bad) => { if (!c || !own) return c; if (!Array.isArray(own) || own.length !== 2 || !/[。？！」]$/.test(own[0]) || !/[가-힣]/.test(own[1])) bad('its own sentence is written [sentence。, Korean]'); return Object.assign({}, c, { context: own[0], ctxTr: own[1] }); };
    // the Korean of a choice, shown beside it in the 解説
    const gloss = (w, bad) => { const k = (W.ko || {})[w]; if (!k || !/[가-힣]/.test(k)) bad('no Korean for 「' + w + '」 in MogiWordBank.ko'); };
    // a sense of its own (word@kind:cardId) names a question that notes the word
    { const noted = {}; [['y', 7], ['b', 6], ['i', 7], ['u', 4]].forEach(([t, f]) => (W[t] || []).forEach(r => { noted[t + ':' + r[2]] = JSON.stringify(r[f]); }));
      Object.keys(W.ko || {}).forEach(k => { const m = /^(.+)@(.+)$/.exec(k); if (m && (!(noted[m[2]] || '').includes(m[1]) || !W.ko[m[1]])) out.push('MogiWordBank.ko: 「' + k + '」 names no question that notes the word, or the word has no usual sense'); }); }
    // 外来語の語源
    const NOT_GAIRAI = /^(?:〜?[ァ-ヴー]|ポタリ|鼻クソ|ガサツ|ダチョウ|コツ|ハッと|バラバラ|アクをすくう|アクとり|ダシ|裏ワザ|ボケる|マグロ|トウモロコシ|サトウキビ|タテ社会|アジャパー|[ラサイ]抜き|サ入れ|レ足す|キットカット|コケコッコー|ワンワン|絵に描いたモチ|ボソリ|ヒヤリ|モテる|ムラ|ヒトES細胞|キレる|ヤバい|夏バテ|逆ギレ|ツキ|ツケ|カン|バテる|コマ|ノミ|クワ|ハサミ|ズサン|キザ|チグハグ|トントン|ヒリリ|ヒラリ|ピリリ)/;
    const gg = { window: {} }; vm.createContext(gg); vm.runInContext(fs.readFileSync(file('gairai'), 'utf8'), gg); const G = gg.window.MogiGairai, lone = new Set();
    for (const w in G) { const e = G[w]; if (!Array.isArray(e) || e.length !== 4 || !e[0] || !e[1] || (!/^和製/.test(e[0]) && !e[2]) || (/^和製/.test(e[0]) && !e[3]) || /。$/.test(e[2]) || (e[3] && !/。$/.test(e[3]))) out.push('gairai.*.js: 「' + w + '」 is written [language, source word, its meaning there (not for 和製), why。]'); }
    const origin = w => { w = String(w || ''); if (!/[ァ-ヴ]{1}[ァ-ヴー]/.test(w) || lone.has(w) || NOT_GAIRAI.test(w) || G[w] || (w.match(/[ァ-ヴ][ァ-ヴー]*(?:・[ァ-ヴ][ァ-ヴー]*)*/g) || []).some(x => x.length > 1 && G[x])) return; lone.add(w); out.push('gairai.*.js: no origin for 「' + w + '」'); };
    decks.forEach(d => d.words.forEach(w => origin(w.word))); ['y', 'b', 'i'].forEach(t => (W[t] || []).forEach(r => [].concat(r[3], r[4], r[5]).forEach(x => { if (typeof x === 'string' && x.length < 20) origin(x); })));
    (W.u || []).forEach(r => { const m = String(r[6]).split(/[。、・（）]/); if (!r[5] && r[4].some(x => m.includes(x[1]))) out.push('wordbank u (' + r[2] + ' ' + r[3] + '): its meaning says 「' + r[6] + '」 and a note says that word belongs elsewhere: a ポイント must tell them apart'); });
    ['y', 'b'].forEach(t => {
      const seen = new Set();
      W[t].forEach((r, k) => {
        const at = 'wordbank ' + t + ' ' + (k + 1) + ' (' + r[2] + ' ' + r[3] + '): ', y = t === 'y', bad = m => out.push(at + m);
        const own = r[y ? 9 : 8];
        if (r.length !== (y ? 9 : 8) + (own ? 1 : 0)) { bad('has ' + r.length + ' fields'); return; }
        const c = mine(card[r[2]], own, bad), opts = y ? [r[4]].concat(r[5]) : [r[3]].concat(r[4]), pt = r[y ? 6 : 5], why = r[y ? 7 : 6];
        if (!c) { bad('no word book has this card'); return; }
        if (seen.has(r[2])) bad('this card is asked twice'); seen.add(r[2]);
        if (![1, 2, 3, 4, 5].includes(r[0]) || ![1, 2].includes(r[1])) bad('the difficulty is 1-5 and the level 1 or 2');
        if (String(c.context || '').split(r[3]).length !== 2) bad('the word must stand in the card\'s sentence exactly once, as written here (was the card corrected?)');
        if (!c.ctxTr || !c.meaning) bad('the card has no Korean for its sentence or its word');
        if (opts.length !== 4 || opts.some(o => !String(o).trim()) || new Set(opts).size !== 4) bad('four different choices are needed');
        if (y && opts.some(o => !/^[ぁ-ゖー]+$/.test(o))) bad('readings are in ひらがな');
        if (y && c.word === r[3] && hira(c.reading) !== r[4]) bad('the card reads it ' + c.reading);
        if ((y && !pt) || !String(r[y ? 8 : 7]).trim() || /[가-힣]/.test(r[y ? 8 : 7]) || !Array.isArray(why) || why.length !== 3 || why.some(x => !String(x).trim())) bad('needs its meaning in Japanese, a note on each wrong choice and (漢字読み) its ポイント');
        if (!y && why.some(x => !/^[^（＝]+(?:（[^）]*）)?＝./.test(x))) bad('the notes are written word（reading）＝meaning');
        else if (!y) why.forEach(x => gloss(/^[^（＝]+/.exec(x)[0], bad));
        if (/選択肢|も合う|も正しい|[1-4１-４]番/.test([pt].concat(why).join())) bad('a note names the choices by place, or calls a wrong one right');
      });
    });
    // 言い換え類義 (i) and 用法 (u)
    ['i', 'u'].forEach(t => {
      const seen = new Set();
      (W[t] || []).forEach((r, k) => {
        const at = 'wordbank ' + t + ' ' + (k + 1) + ' (' + r[2] + ' ' + r[3] + '): ', bad = m => out.push(at + m), u = t === 'u', own = r[u ? 7 : 9], c = mine(card[r[2]], own, bad), jp = String(r[u ? 6 : 8] || '');
        if (r.length !== (u ? 7 : 9) + (own ? 1 : 0)) { bad('has ' + r.length + ' fields'); return; }
        if (!c) { bad('no word book has this card'); return; }
        if (seen.has(r[2])) bad('this card is asked twice'); seen.add(r[2]);
        if (![1, 2, 3, 4, 5].includes(r[0]) || ![1, 2].includes(r[1])) bad('the difficulty is 1-5 and the level 1 or 2');
        if (String(c.context || '').split(r[3]).length !== 2) bad('the word must stand in the card\'s sentence exactly once, as written here (was the card corrected?)');
        if (!c.ctxTr || !c.meaning) bad('the card has no Korean for its sentence or its word');
        if (!jp.trim() || /[가-힣]/.test(jp)) bad('needs its meaning in Japanese');
        if (u) {
          if (!Array.isArray(r[4]) || r[4].length !== 3 || new Set(r[4].map(s => s[1])).size !== 3) { bad('needs three wrong sentences, each with its own proper word'); return; }
          r[4].forEach(s => {
            gloss(s[1], bad);
            const m = /^[^【】]*【([^【】]+)】[^【】]*$/.exec(s[0]);
            if (!m || !/[。？！」]$/.test(s[0])) bad('a wrong sentence has its word once between 【 】 and ends with 。: ' + s[0]);
            else if (s[1] === m[1]) bad('the proper word is the word itself: ' + s[0]);
            if (/[一-鿿]/.test(s[1]) && !/^[ぁ-ゖァ-ヺー]+$/.test(s[2] || '')) bad('the proper word needs its reading: ' + s[1]);
          });
        } else {
          const o = [r[4]].concat(r[5]);
          if (o.length !== 4 || o.some(x => !String(x).trim()) || new Set(o).size !== 4) bad('four different choices are needed');
          if (!Array.isArray(r[7]) || r[7].length !== 3 || r[7].some(x => !/^[^（）]+(?:（[ぁ-ゖァ-ヺー]+）)?$/.test(x))) bad('each wrong choice needs the word it paraphrases, written word（reading）');
          else if (r[7].some((x, n) => x.replace(/（.*/, '') === r[5][n] || x.replace(/（.*/, '') === c.word)) bad('the word noted with a choice is the choice or the asked word itself');
          else if (r[7].some(x => /[一-鿿]/.test(x.replace(/（.*/, '')) && !/（/.test(x))) bad('a noted word needs its reading: ' + r[7].join('、'));
        }
      });
    });
  }
}
{
  const src = fs.readFileSync(file('tworead'), 'utf8'), w = {}; vm.runInNewContext(src, { window: w });
  const T = w.MOGI_TWO, keys = (src.match(/'[^'\n]+': \[\[/g) || []).map(k => k.slice(1, -5));
  keys.filter((k, i) => keys.indexOf(k) !== i).forEach(k => out.push('tworead.*.js ' + k + ': there twice'));
  for (const k in T) T[k].forEach((s, i) => {
    const bad = m => out.push('tworead.*.js ' + k + ' ' + s[0] + ': ' + m);
    if (!/^[ぁ-ゖー]+$/.test(s[0])) bad('the reading must be in ひらがな');
    if (!i && s[3]) bad('the usual reading comes first and has no pattern');
    if (i && !s[3] && T[k].slice(0, i).every(x => x[0] !== s[0]) && k !== '世論') bad('the pattern that chooses it is missing');
    if (!s[1] !== !s[2]) bad('the Japanese and the Korean meaning go together');
    if (/~$/.test(k) && !s[4]) bad('its 辞書形 is missing');
  });
}
// the Korean of the wrong choices of 文法 (gramko.*.js; the parts of a choice as gkoParts in app.*.js makes them)
{
  const load = p => { const g = { window: {} }; vm.createContext(g); vm.runInContext(fs.readFileSync(file(p), 'utf8'), g); return g.window; };
  const K = load('gramko').MogiGramKo.ko, seen = new Set(), ids = new Set(), bare = h => String(h || '').replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '');
  const parts = w => bare(w).replace(/&nbsp;/g, ' ').split(/／|…+|\//).map(p => p.trim().replace(/^[ab]\s+/, '').replace(/\s+/g, '').replace(/^[〜～]|。$/g, '')).filter(Boolean);
  const need = (w, at) => { const P = parts(w), all = P.join('／'); if (P.length > 1) { ids.add(all + '@' + at); ids.add(all); if (/[가-힣]/.test(K[all] || '')) return; } P.forEach(p => { ids.add(p + '@' + at); if (!/[가-힣]/.test(K[p] || '') && !seen.has(p)) { seen.add(p); out.push('gramko.*.js: no Korean for the choice 「' + p + '」 (' + at + ')'); } }); };
  Q.forEach(q => { if (q.type === 'Grammar') q.options.forEach((o, i) => i !== q.correct && need(o, q.id)); if (q.type === 'Text Grammar') q.blanks.forEach((b, k) => b.options.forEach((o, i) => i !== b.correct && need(o, q.id + '_' + k))); });
  const B = load('grambank').MogiGramBank.f; Object.keys(B).forEach(n => B[n].forEach((r, k) => [3, 4, 5].forEach(i => need(r[i], '穴うめ ' + n + ' ' + (k + 1)))));
  load('grampass').MogiGramPass.p.forEach((p, a) => p[3].forEach((b, k) => [1, 2, 3].forEach(i => need(b[i], 'p' + a + '_' + k))));
  Object.keys(K).forEach(k => { if ((k.includes('@') || k.includes('／')) && !/@[0-9a-z]{4,}$/.test(k) && !ids.has(k)) out.push('gramko.*.js: 「' + k + '」 names no wrong choice'); });
}
// the Korean of the wrong choices of 文字・語彙 in the 教材 (vocko.*.js: its head says what is kept how)
{
  const g = { window: {} }; vm.createContext(g); vm.runInContext(fs.readFileSync(file('vocko'), 'utf8'), g);
  const K = g.window.MogiVocKo, han = /[가-힣]/, seen = new Set(), at = new Set(), bare = h => String(h || '').replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  const say = m => { if (!seen.has(m)) { seen.add(m); out.push('vocko.*.js: ' + m); } };
  Q.forEach(q => (q.options || []).forEach((o, i) => {
    if (i === q.correct || !/^(?:Context|Paraphrases|Word Formation|Usage|Kanji Reading|Orthography)$/.test(q.type)) return;
    const w = bare(o), k = q.id + '_' + i, note = ((MX[q.id] || EX[q.id] || {}).opts || [])[i] || ''; at.add(k);
    if (/^(?:Context|Paraphrases)$/.test(q.type) && !(K.ko[w] === '' || han.test(K.ko[w] || ''))) say('no Korean for the choice 「' + w + '」 (' + k + '; ko, or \'\' when there is no such word)');
    if (q.type === 'Word Formation' && !han.test(K.f[w] || '')) say('no Korean for the choice 「' + w + '」 (' + k + '; f)');
    if (q.type === 'Usage' && !(K.n[k] === '' || han.test(K.n[k] || ''))) say('no Korean for what belongs in the sentence (' + k + '; n)');
    if (q.type === 'Kanji Reading' && !K.r[k] && new RegExp('^' + w + '[：＝]「[^」]*[一-鿿][^」]*」の読み(?:方)?$').test(note)) say('no Korean for the reading 「' + w + '」, a word of its own (' + k + '; r)');
    if (K.n[k] && K.n[k].split('|')[0] && !note.includes(K.n[k].split('|')[0])) say('the word 「' + K.n[k].split('|')[0] + '」 does not stand in the note (' + k + ')');
  }));
  for (const m of ['r', 'n']) Object.keys(K[m]).forEach(k => { if (!at.has(k)) say(m + ' ' + k + ' names no wrong choice'); else if (K[m][k] && !han.test(K[m][k])) say(m + ' ' + k + ' has no Korean'); });
}
// (the files that hold spoken text, as text: what stands before each 君 that has no furigana of its own)
const KUN_NAME = vm.runInNewContext((/var KUN_NAME = (\/.*\/);/.exec(fs.readFileSync(file('app'), 'utf8')) || [])[1] || '/^/');
const KUN_NOT = /(?:^|[^一-鿿々])[主細姫父母若貴暴名大今皆私僕俺彼誰何時前後間度人]$|(?:諸|同|立憲|今日|昨日|明日|先日|今度|今回|大体|結局|当時|以前|今後|実際|正直|本当|将来|最近|最後|最初|全部|全然|絶対|当然|自分|彼女)$/, kunSeen = new Set();
for (const p of ['quiz', 'words', 'readings', 'gramidx', 'grambank', 'applybank', 'wordbank', 'story']) {
  const t = fs.readFileSync(file(p), 'utf8');
  for (let i = t.indexOf('君'); i >= 0; i = t.indexOf('君', i + 1)) {
    if (/^[^<>{}|]*(?:<rt|\|)/.test(t.slice(i + 1, i + 20))) continue;
    const b = t.slice(Math.max(0, i - 160), i).replace(/<rt>.*?<\/rt>/g, '').replace(/\{(?:r\|)?([^{}|]*)\|[^{}]*\}/g, '$1').replace(/<[^>]*>/g, '').slice(-12), w = (/[一-鿿々]+$/.exec(b) || [])[0];
    if (!w || KUN_NAME.test(b) || KUN_NOT.test(b) || kunSeen.has(w)) continue;
    kunSeen.add(w); out.push(p + '.*.js: 「' + b + '君' + t.slice(i + 1, i + 6) + '」: is ' + w + ' a name? → KUN_NAME in app.*.js (the voice then says くん); no name → KUN_NOT in tools/check-data.js');
  }
}
// 庭師の手帳 (story.*.js): see README.md › The story in thirty parts
{
  const g = { window: {}, READING_BOOKS: [], READINGS: {}, localStorage: { getItem: () => null, setItem() {} } }; vm.createContext(g); vm.runInContext(fs.readFileSync(file('story'), 'utf8'), g);
  const N = {}, gi = { window: {} }; vm.createContext(gi); vm.runInContext(fs.readFileSync(file('gramidx'), 'utf8'), gi); gi.window.MogiGramIdx.e.forEach(e => { N[e[0]] = e; });
  const bare = l => l.replace(/\{r\|([^|{}]+)\|[^{}]+\}/g, '$1');
  g.window.MogiStory.parts.forEach((x, i) => {
    const at = 'story.*.js: part ' + (i + 1) + ': ', T = bare(x.l.join(''));
    x.l.forEach(l => { const b = bare(l); if (/^\{>/.test(b)) return; if (b.length > 29) out.push(at + 'a line of ' + b.length + ' characters 「' + b + '」'); if (/^[、。」』）？！ーゃゅょっ]/.test(b)) out.push(at + 'the line begins with 「' + b[0] + '」'); });
    x.w.forEach(w => { if (w.length !== 4 || !w[2] || !/[가-힣]/.test(w[3]) || (/[一-鿿]/.test(w[0]) && !w[1])) out.push(at + 'the word 「' + w[0] + '」 needs its reading, meaning and Korean'); });
    x.b.forEach(b => { const e = N[b[0]]; if (!e) out.push(at + '「' + b[0] + '」 is not in 文型さくいん'); else if (e[2] !== b[2] || e[3] !== b[1]) out.push(at + '「' + b[0] + '」 is explained another way in gramidx.*.js'); if (!T.includes(b[3].replace(/<[^>]+>/g, '').replace(/。$/, ''))) out.push(at + 'the quote 「' + b[3] + '」 is not in the text'); });
    const o = [x.q[1]].concat(x.q[2]), L = o.map(s => s.length); if (o.length !== 4 || new Set(o).size !== 4 || !x.q[3]) out.push(at + 'the question needs four choices and its reason'); if (Math.max(...L) - Math.min(...L) > 9) out.push(at + 'the choices differ in length: ' + L.join());
  });
}
if (out.length) { console.log(out.length + ' problem(s):\n' + out.join('\n') + (offStandard ? '\n→ node tools/format.js --write rewrites the ' + offStandard + ' string(s) off the standard' : '')); process.exit(1); }
console.log('OK — ' + Q.length + ' questions checked');
