#!/usr/bin/env node
// What kind of word (品詞) each card of the word books is: one letter per card in the book's pos string (WORD_DECKS[].pos in
// words.*.js), in the order of its words. The word quizzes take their wrong choices from cards with the same letter.
//   n 名詞 (カタカナ語 too)  v 動詞  i い形容詞  a な形容詞  d 副詞  r 連体詞  c 接続詞
//   f 接頭語  b 接尾語  p 慣用句・語句  s あいさつ・決まった文  g 文型 (〜に従って)  k 漢字 (漢検)
//
//   node tools/word-types.js            lists the cards that have no letter yet, with a proposal for each
//   node tools/word-types.js --write    writes them into words.*.js (same file name: re-fingerprint it afterwards)
// Run it after a word book has been added or built again. A card that had a letter in the last commit gets it back; a new card
// gets the letter of the same word in the other books, else one judged from its form and its Korean meaning: those are marked ?
// in the list. Read them: a letter that is wrong is put right by hand in the string.
// tools/check-data.js refuses a book whose string is missing, too short or too long.
const fs = require('fs'), path = require('path'), vm = require('vm'), { execSync } = require('child_process');
const KINDS = 'nviadrcfbpsgk';
const R = path.join(__dirname, '..');
const isWords = f => /^words\.[0-9a-f]+\.js$/.test(f);
const load = src => { const g = { window: {} }; vm.createContext(g); vm.runInContext(src, g); return vm.runInContext('WORD_DECKS', g); };
const bare = t => { t = String(t || ''); for (let k = 0; k < 3; k++) t = t.replace(/[(（\[［〈][^()（）\[\]［］〈〉]*[)）\]］〉]/g, ''); return t; };

// from the form of the word and its meaning alone
function guess(w) {
  const t = String(w.word || ''), m = bare(w.meaning).split(/[,、;；\/·・]/).map(x => x.trim()).filter(Boolean), first = m[0] || '';
  const pred = m.some(x => /다$/.test(x) && !/(?:바다|마다|베란다|판다|소다)$/.test(x)), adverb = m.some(x => /(?:하게|스럽게|롭게|있게|없이|히|껏|듯이|적으로|대로)$/.test(x));
  if (/^[〜～].+[ぁ-ゖ]{2}/.test(t) && !/^[〜～][ぁ-ゖ]{1,4}[るうくすむ]$/.test(t)) return 'g';
  if (/^[〜～]/.test(t)) return 'b';
  if (/[〜～]$/.test(t)) return 'f';
  if (/[。、]$/.test(t)) return 's';
  if (w.wtype === 'な') return adverb && !/(?:함|임|한)$/.test(first) ? 'd' : 'a';
  if (pred && /[ぁ-ゖ]$/.test(t)) return /.を.|[^ぁ-ゖ](?:が|に|も)[^ぁ-ゖ]/.test(t) ? 'p' : /い$/.test(t) ? 'i' : /[うくぐすつぬぶむる]$/.test(t) ? 'v' : /だ$/.test(t) ? 'a' : 'p';
  if (/的$/.test(t) || /[ぁ-ゖ一-鿿]な$/.test(t) && /(?:한|은|는|운|적인)$/.test(first)) return 'a';
  if (adverb || /^([ぁ-ゖ]{2,})\1$/.test(t) || /^[ぁ-ゖ]*(?:っ|ん)[ぁ-ゖ]り$/.test(t) || /(?:に|と)$/.test(t) && /[ぁ-ゖ]/.test(t) && !w.wtype && !/人$/.test(first)) return 'd';
  if (/〈접속사〉/.test(w.meaning)) return 'c';
  if (/〈연체사〉/.test(w.meaning) || /(?:の|たる|なる)$/.test(t) && /(?:한|의|는)$/.test(first)) return 'r';
  return 'n';
}
// the decks with every letter filled in, and the list of the cards that had none
function fill(decks, before) {
  const had = {}, word = {}, add = [];
  const note = (d, full) => d.words.forEach((w, i) => { const p = (d.pos || '')[i]; if (!p || !KINDS.includes(p)) return; had[w.id] = had[w.id] || p; if (full) { const m = word[w.word] = word[w.word] || {}; m[p] = (m[p] || 0) + 1; } });
  decks.forEach(d => { if ((d.pos || '').length === d.words.length) note(d, true); });
  (before || []).forEach(d => { if ((d.pos || '').length === d.words.length) note(d, !decks.some(x => x.id === d.id && (x.pos || '').length === x.words.length)); });
  const pos = {};
  decks.forEach(d => {
    if ((d.pos || '').length === d.words.length && [...d.pos].every(p => KINDS.includes(p))) return;
    pos[d.id] = d.words.map(w => {
      if (had[w.id]) return had[w.id];
      const m = word[w.word], best = m && Object.keys(m).sort((a, b) => m[b] - m[a])[0], p = best || guess(w);
      add.push({ deck: d.id, word: w.word, meaning: w.meaning, p, sure: !!best }); return p;
    }).join('');
  });
  return { pos, add };
}
module.exports = { KINDS, load, fill, guess };

if (require.main === module) {
  const name = fs.readdirSync(R).find(isWords), file = path.join(R, name); let src = fs.readFileSync(file, 'utf8');
  let before = null;
  try { const old = execSync('git ls-tree --name-only HEAD', { cwd: R }).toString().split('\n').find(isWords); before = load(execSync('git show HEAD:' + old, { cwd: R, maxBuffer: 1 << 28 }).toString()); } catch (e) {}
  const { pos, add } = fill(load(src), before), ids = Object.keys(pos);
  add.forEach(a => console.log((a.sure ? '  ' : '? ') + a.p + '  ' + a.word + '  ' + a.meaning + '  [' + a.deck + ']'));
  if (!ids.length) { console.log('OK — every card has its letter'); process.exit(0); }
  console.log(ids.map(id => id + ': ' + pos[id].length + ' cards').join(', ') + '; new letters: ' + add.length + ', of which judged by form alone: ' + add.filter(a => !a.sure).length);
  if (process.argv.includes('--write')) {
    ids.forEach(id => {
      const at = '{"id": "' + id + '", '; if (src.split(at).length !== 2) throw new Error('book not found once: ' + id);
      const i = src.indexOf(at) + at.length, rest = src.slice(i).replace(/^"pos": "[^"]*", /, ''); src = src.slice(0, i) + '"pos": "' + pos[id] + '", ' + rest;
    });
    if (load(src).some(d => (d.pos || '').length !== d.words.length)) throw new Error('not written: a string has the wrong length');
    fs.writeFileSync(file, src); console.log('written to ' + name + ' — now give it its new fingerprint');
  }
}
