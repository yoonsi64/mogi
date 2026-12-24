#!/usr/bin/env node
// 文型クイズ › 接続: makes gramconn.*.js from the examples of the 文型さくいん (gramidx.*.js).
//   node tools/gramconn.js            what it would write, and what it left out
//   node tools/gramconn.js --write    writes gramconn.*.js (same file name: re-fingerprint it afterwards)
//   node tools/gramconn.js --list     every question, to read through
//
// A 接続 question takes an example in which a verb stands right before the pattern, takes that verb out and offers
// four of its forms:  娘は家に（　　）なり、自分の部屋に閉じこもってしまった。 帰る ・ 帰り ・ 帰って ・ 帰らない
// Nothing here is automatic judgment. A question is made only
//   - for a pattern in PATTERNS, where each form offered as wrong has been checked by hand to be wrong before that
//     pattern in any reading (so 〜なり never offers 帰った: 〜たなり is a pattern too);
//   - with a verb in VERBS, whose forms have been read and are right;
//   - from an example not in SKIP.
// A new pattern, verb or example in the index is reported and left out until it is added here.
const fs = require('fs'), path = require('path'), vm = require('vm');
const R = path.join(__dirname, '..');
const fileOf = p => { const f = fs.readdirSync(R).find(x => new RegExp('^' + p + '\\.[0-9a-f]+\\.js$').test(x)); return f ? path.join(R, f) : null; };

// ---- the patterns (d 辞書形, t た形, m ます形, e て形, n ない形) ----
//   ok: the forms that may stand before the pattern; wrong: three forms that never can. n stands in where one of the
//   four basic forms would also be right or would make another pattern (〜うえで / 〜たうえで, 〜てはじめて / 〜しはじめて,
//   〜そうもない / 終わってそう). g5: only 五段 verbs (〜まい: 食べまい, しまい are right too).
// Left out on purpose: patterns whose 接続 is 普通形, and those with fewer than three surely wrong forms
// (〜ばかりだ: 減ったばかりだ, 減ってばかりだ; 〜ことはある; 〜たつもりが; 〜まま（に）; 〜までだ; 〜も同然だ; 〜てまで …).
const PATTERNS = {};
const pat = (ok, wrong, names, extra) => names.forEach(n => { PATTERNS[n] = Object.assign({ ok, wrong }, extra || {}); });
pat('d', 'tme', ['〜（の）かたわら', '〜くらいなら', '〜こと＋数量', '〜ことだ', '〜ことなく／〜ことなしに', '〜ことなど（なんて）できない', '〜しかあるまい', '〜しかない', '〜始末だ',
  '〜だに／〜だにしない', '〜ためには', '〜どころではない', '〜ともなく／〜ともなしに', '〜にあたって', '〜に至って（も）', '〜にいたる', '〜に及んで', '〜に限る', '〜に際して', '〜にたえない',
  '〜に足る／〜に足りない', '〜につけ', '〜につれて', '〜に伴って／〜に伴う', '〜には', '〜には及ばない', '〜はめになる', '〜べからず／〜べからざる', '〜べきか否か', '〜べきだ',
  '〜べきだった', '〜べきではない', '〜べきではないだろうか', '〜べく', '〜べくして', '〜べくもない', '〜までに至らない', '〜までになる', '〜までもない／〜までもなく',
  '〜や／〜や否や', '〜わけにもいかない', 'VるだけVる']);
pat('d', 'men', ['〜うえで', '〜なり', '〜のがやっとだ']);
pat('d', 'tme', ['〜まい'], { g5: 1 });
pat('dt', 'men', ['〜が早いか', '〜そばから', '〜ついでに', '〜限りでは']);
pat('t', 'dme', ['〜（た）きり', '〜末（に）', '〜たあげく', '〜させられたあげく', '〜たが最後／〜たら最後', '〜たとたん（に）']);
pat('t', 'men', ['〜たうえで', '〜たところ', '〜たところで']);
pat('m', 'dte', ['〜得る', '〜かけたまま', '〜がちな', '〜かねない', '〜きる', '〜きれない', '〜こそすれ', '〜さえ〜ば', '〜次第', '〜すぎる', '〜そびれる', '〜っこない', '〜つつある', '〜つつも',
  '〜っぱなしだ', '〜でもしたら', '〜ながら', '〜ながらでも', '〜ながらも', '〜ぬく', '〜はしない', '〜もしないうちに（うちから）', '〜もしないで／〜もせずに', '〜ようがない／〜ようもない',
  '〜ようによっては', '〜ようもある']);
pat('m', 'dtn', ['〜そうになる', '〜そうもない', '〜たいものだ']);
pat('e', 'dtm', ['たとえ〜ても', '〜ていては', '〜ていなければ', '〜ておけばいい', '〜て（は）かなわない', '〜てからでないと', '〜てからでは遅い', '〜てからというもの', '〜てきた', '〜てくれてもいいだろうに',
  '〜てくれればよかったのに', '〜てこそ（はじめて）', '〜て仕方ない', '〜てしかるべきだ', '〜てしまう', '〜てでも', '〜てならない', '〜てなるものか', '〜てのことだ', '〜ては', '〜てはばからない', '〜てほしい',
  '〜てみせる', '〜てみてはどうだろうか', '〜てみるもんだ', '〜てもさしつかえない', '〜ても始まらない', '〜てもよさそうなものだ', '〜てもよろしいでしょうか', '〜てやまない',
  '〜ていらっしゃる／〜ておいでになる', '〜ていただく', '〜てまいる', '〜ておる', '〜てございます', '〜ていただけませんか／〜ていただけないでしょうか', '〜ていただきたい', '〜てやってください']);
pat('e', 'dtn', ['〜て以来', '〜てはじめて']);

// ---- examples left out (pattern | place of the example), and why ----
const SKIP = {
  '〜だに／〜だにしない|1': '考え is a noun, and 〜だに takes nouns',
  '〜てもさしつかえない|2': 'なさる (honorific)',
  '〜ておる|1': 'お〜して (humble)'
};
// ---- a verb the rules below cannot find: { the verb, its class, how it stands, how many letters before the pattern } ----
const FIX = { '〜でもしたら|0': { dict: 'なくす', cls: 'v5', surf: 'なくし', take: 3 } };

// ---- the verbs whose forms have been read (辞書形 / class) ----
const VERBS = new Set(('くる/kuru 来る/kuru する/suru 確認する/suru 感謝する/suru 感心する/suru 研究する/suru 後悔する/suru 交代する/suru 合意する/suru 合格する/suru 合併する/suru 失敗する/suru ' +
  '出場する/suru 信頼する/suru 心配する/suru 説明する/suru 想像する/suru 相談する/suru 遅刻する/suru 挑戦する/suru 徹夜する/suru 入院する/suru 拝見する/suru 判断する/suru 勉強する/suru ' +
  '魅了する/suru 明言する/suru 優勝する/suru 用意する/suru 理解する/suru 留学する/suru 旅行する/suru 連絡する/suru 和解する/suru ' +
  'あきらめる/v1 くれる/v1 できる/v1 みる/v1 やめる/v1 回復させる/v1 悔やまれる/v1 覚える/v1 起きる/v1 見る/v1 考える/v1 始める/v1 辞める/v1 失われる/v1 受ける/v1 出かける/v1 出る/v1 ' +
  '上げられる/v1 上げる/v1 触れる/v1 食べる/v1 寝る/v1 尋ねる/v1 生まれる/v1 騒がれる/v1 続ける/v1 待たされる/v1 調べる/v1 伝える/v1 読める/v1 納得させる/v1 評価される/v1 負ける/v1 ' +
  '聞かせる/v1 片づける/v1 信じる/v1 ' +
  'ある/v5 とる/v5 なくす/v5 なくなる/v5 なる/v5 もらう/v5 やる/v5 営む/v5 越す/v5 解く/v5 壊す/v5 願う/v5 帰る/v5 祈る/v5 起こす/v5 起こる/v5 休む/v5 及ぶ/v5 許す/v5 教わる/v5 近づく/v5 ' +
  '結ぶ/v5 減る/v5 言う/v5 広がる/v5 行く/v5 合う/v5 座る/v5 作る/v5 撮る/v5 思う/v5 謝る/v5 取る/v5 守る/v5 手伝う/v5 終わる/v5 習う/v5 出す/v5 書く/v5 勝つ/v5 上がる/v5 乗る/v5 進む/v5 ' +
  '走る/v5 送る/v5 続く/v5 待つ/v5 貸す/v5 断る/v5 知る/v5 着く/v5 直す/v5 転ぶ/v5 働く/v5 動く/v5 読む/v5 届く/v5 入る/v5 分かる/v5 聞く/v5 並ぶ/v5 閉まる/v5 変わる/v5 保つ/v5 歩く/v5 ' +
  '暮らす/v5 迷う/v5 鳴る/v5 戻る/v5 養う/v5 頼む/v5 話す/v5').split(' '));

// ---- forms of a verb { dict, cls: v1 一段 / v5 五段 / suru / kuru } ----
const G5 = { 'う': ['った', 'い', 'って', 'わ'], 'く': ['いた', 'き', 'いて', 'か'], 'ぐ': ['いだ', 'ぎ', 'いで', 'が'], 'す': ['した', 'し', 'して', 'さ'], 'つ': ['った', 'ち', 'って', 'た'],
  'ぬ': ['んだ', 'に', 'んで', 'な'], 'ぶ': ['んだ', 'び', 'んで', 'ば'], 'む': ['んだ', 'み', 'んで', 'ま'], 'る': ['った', 'り', 'って', 'ら'] };
function forms(v) {
  const w = v.dict;
  if (v.cls === 'v1') { const s = w.slice(0, -1); return { d: w, t: s + 'た', m: s, e: s + 'て', n: s + 'ない' }; }
  if (v.cls === 'suru') { const s = w.slice(0, -2); return { d: w, t: s + 'した', m: s + 'し', e: s + 'して', n: s + 'しない' }; }
  if (v.cls === 'kuru') {          // 来る → 来た・来・来て・来ない ; くる → きた・き・きて・こない
    if (/くる$/.test(w)) { const p = w.slice(0, -2); return { d: w, t: p + 'きた', m: p + 'き', e: p + 'きて', n: p + 'こない' }; }
    const s = w.slice(0, -1); return { d: w, t: s + 'た', m: s, e: s + 'て', n: s + 'ない' };
  }
  const s = w.slice(0, -1), g = G5[w.slice(-1)]; if (!g) throw new Error('not a verb: ' + w);
  if (/行く$|^いく$/.test(w)) return { d: w, t: s + 'った', m: s + 'き', e: s + 'って', n: s + 'かない' };
  if (/^(問|請|乞)う$/.test(w)) return { d: w, t: s + 'うた', m: s + 'い', e: s + 'うて', n: s + 'わない' };
  if (w === 'ある') return { d: w, t: 'あった', m: 'あり', e: 'あって', n: 'ない' };
  return { d: w, t: s + g[0], m: s + g[1], e: s + g[2], n: s + g[3] + 'ない' };
}

// ---- finding the verb before the pattern ----
// 五段 verbs that end in -iru / -eru, and the 五段 verbs behind 〜った・〜って (う, つ; the rest る) and 〜んだ・〜んで (ぶ, ぬ; the rest む)
const G5_IRU = ['帰る', '入る', '走る', '知る', '切る', '要る', '減る', '限る', '握る', '参る', '滑る', '蹴る', '焦る', '照る', '練る', '散る', '遮る', '混じる', '交じる', '喋る', '茂る', '湿る', '罵る', '嘲る', '陥る', '覆る', '翻る', '蘇る', '甦る', '捻る', '耽る', '返る'];
const TT_U = ['買', '会', '言', '思', '使', '習', '歌', '笑', '洗', '払', '失', '違', '向か', '手伝', '迷', '従', '伴', '戦', '争', '願', '誘', '拾', '救', '奪', '養', '補', '扱', '狙', '疑', '敬', '味わ', '祝', '競', '担', '負', '追', '合', '遭', '飼', '吸', '縫', '舞', '酔', '沿', '添', '食', '整', '叶', '構', '雇', '償', '襲', '漂', '装', '慕', '嫌', '誓', '揃', '費', '伺', '損な', '行な', '逆ら', '戸惑', 'もら', 'しま'];
const TT_TSU = ['待', '持', '立', '勝', '打', '育', '経', '建', '絶', '断', '保', '放', '撃', '討', '発', '分か'];
const ND_BU = ['並', '遊', '呼', '飛', '学', '選', '運', '喜', '結', '叫', '転', '及', '浮か', '滅', '忍', '尊'];
const SURU1 = ['察', '達', '接', '適', '属', '反', '関', '対', '愛', '害', '熱', '発', '略', '訳', '課', '期', '有', '要', '称', '処', '徹', '制', '脱', '罰', '欲', '託', '面', '即', '服', '屈', '決', '絶', '比', '評'];
const KANA_V = [['する', 'suru'], ['くる', 'kuru'], ['なる', 'v5'], ['ある', 'v5'], ['いる', 'v1'], ['できる', 'v1'], ['やる', 'v5'], ['おく', 'v5'], ['いく', 'v5'], ['みる', 'v1'], ['しまう', 'v5'], ['もらう', 'v5'], ['くれる', 'v1'], ['あげる', 'v1'],
  ['わかる', 'v5'], ['かかる', 'v5'], ['かける', 'v1'], ['つく', 'v5'], ['つける', 'v1'], ['とる', 'v5'], ['いう', 'v5'], ['やめる', 'v1'], ['なくなる', 'v5'], ['あきらめる', 'v1']];
const endsIn = (list, s) => list.some(x => s.endsWith(x));
const ROWS = { i: 'いきぎしじちぢにひびぴみり', e: 'えけげせぜてでねへべぺめれ' };
const row = ch => Object.keys(ROWS).find(k => ROWS[k].includes(ch)) || '';
// an example as stored → its pieces: { t text, r reading (null for a letter outside {漢字|よみ}), at }
function units(s) { const u = []; let i = 0; while (i < s.length) { if (s[i] === '{') { const j = s.indexOf('}', i), p = s.slice(i + 1, j).split('|'); u.push({ t: p[0], r: p[1], at: i }); i = j + 1; } else if (s[i] === '<') i = s.indexOf('>', i) + 1; else { u.push({ t: s[i], r: null, at: i }); i++; } } return u; }
// the verb behind kanji `head` (read headR) + okurigana `oku` standing in form f
function lemma(head, headR, oku, f) {
  const w = head + oku;
  if (f === 'd') {
    if (/する$/.test(oku)) return { dict: w, cls: 'suru' };
    if (head.endsWith('来') && oku === 'る') return { dict: w, cls: 'kuru' };
    const last = oku.slice(-1); if (!G5[last]) return null;
    if (last !== 'る') return { dict: w, cls: 'v5' };
    const rw = row(oku.length > 1 ? oku.slice(-2, -1) : (headR || '').slice(-1));
    return { dict: w, cls: (rw === 'i' || rw === 'e') && !endsIn(G5_IRU, w) ? 'v1' : 'v5' };
  }
  let stem = oku, tail = '';
  if (f === 't' || f === 'e') { tail = oku.slice(-1); stem = oku.slice(0, -1); if (!(f === 't' ? 'ただ' : 'てで').includes(tail)) return null; }
  const S = head + stem, sl = stem.slice(-1), voiced = tail === 'だ' || tail === 'で', suru = stem === 'し' && (head.length >= 2 || SURU1.includes(head));
  if (head.endsWith('来') && stem === '') return { dict: head + 'る', cls: 'kuru' };
  if (suru) return { dict: head + 'する', cls: 'suru' };
  if (f === 'm') {
    const map = { 'い': 'う', 'き': 'く', 'ぎ': 'ぐ', 'し': 'す', 'ち': 'つ', 'に': 'ぬ', 'び': 'ぶ', 'み': 'む', 'り': 'る' };
    if (row(sl || (headR || '').slice(-1)) === 'e' || stem === '' || sl === 'じ') return { dict: S + 'る', cls: 'v1' };          // (〜じる is 一段: 信じる)
    return map[sl] ? { dict: S.slice(0, -1) + map[sl], cls: 'v5' } : null;
  }
  const b = S.slice(0, -1);
  if (sl === 'し' && !voiced) return { dict: b + 'す', cls: 'v5' };
  if (sl === 'い') return { dict: b + (voiced ? 'ぐ' : 'く'), cls: 'v5' };
  if (sl === 'ん' && voiced) return { dict: b + (endsIn(ND_BU, b) ? 'ぶ' : b.endsWith('死') ? 'ぬ' : 'む'), cls: 'v5' };
  if (sl === 'っ' && !voiced) {
    if (/行$/.test(head) && stem === 'っ') return { dict: head + (/おこな$/.test(headR || '') ? 'う' : 'く'), cls: 'v5' };
    return { dict: b + (endsIn(TT_U, b) ? 'う' : endsIn(TT_TSU, b) ? 'つ' : 'る'), cls: 'v5' };
  }
  return voiced ? null : { dict: S + 'る', cls: 'v1' };
}
const isKana = ch => /[ぁ-ゖー]/.test(ch);
// r: { before (the example up to its pattern), f, inb (the pattern's own first letter, て or た, when the verb form ends in it) }
// → { v, surf (the verb as it stands), start (where it begins in before) }
function findVerb(r, key) {
  const U = units(r.before); let j = U.length; const K = [];
  while (j > 0 && U[j - 1].r === null && isKana(U[j - 1].t)) { K.unshift(U[j - 1]); j--; }
  const L = j > 0 && U[j - 1].r !== null ? U[j - 1] : null, k = K.map(u => u.t).join('') + (r.inb || ''), f = r.f;
  const back = n => { const m = n - (r.inb ? 1 : 0); return m > 0 ? K[K.length - m].at : r.before.length; };          // where the last n letters of k begin
  if (FIX[key]) return { v: { dict: FIX[key].dict, cls: FIX[key].cls }, surf: FIX[key].surf, start: back(FIX[key].take) };
  if (L && k === { d: 'する', t: 'した', m: 'し', e: 'して' }[f] && (L.t.length >= 2 || f === 'd')) return { v: { dict: L.t + 'する', cls: 'suru' }, surf: L.t + k, start: L.at };
  // a kana verb after a particle (…になる, …ている): the longest that fits (でき is できる, not で＋くる)
  const KV = KANA_V.map(([d, cls]) => [d, cls, forms({ dict: d, cls })[f]]).sort((a, b) => b[2].length - a[2].length);
  for (const [d, cls, fm] of KV) if (k.endsWith(fm) && k.length > fm.length && 'にがをはもとでへてく'.includes(k[k.length - fm.length - 1])) return { v: { dict: d, cls }, surf: fm, start: back(fm.length) };
  if (L && k.length <= 4) { const v = lemma(L.t, L.r, k, f); if (v) return { v, surf: L.t + k, start: L.at }; }
  for (const [d, cls, fm] of KV) if (k.endsWith(fm)) return { v: { dict: d, cls }, surf: fm, start: back(fm.length) };
  return null;
}

// ---- readings, as the app's gidxFuri takes them: one per run of kanji, "2よみ" when the reading ends inside the run ----
const KANJI = /[㐀-䶿一-鿿豈-﫿々〆]/;
function gidxFuri(html, fu) {          // (as in app.*.js)
  const toks = String(fu).split(' '); let ti = 0, out = '', i = 0; const n = html.length;
  while (i < n) {
    const ch = html[i];
    if (ch === '<') { let j = html.indexOf('>', i); if (j < 0) j = n - 1; out += html.slice(i, j + 1); i = j + 1; continue; }
    if (ti >= toks.length || !KANJI.test(ch)) { out += ch; i++; continue; }
    const t = toks[ti++], m = /^(\d)(.+)$/.exec(t), need = m ? +m[1] : 99, s = i;
    while (i < n && i - s < need && KANJI.test(html[i])) i++;
    out += '<ruby>' + html.slice(s, i) + '<rt>' + (m ? m[2] : t) + '</rt></ruby>';
  }
  return out;
}
const ruby = x => String(x).replace(/\{([^|{}]+)\|([^{}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>');
const plain = x => String(x).replace(/\{([^|{}]+)\|[^{}]+\}/g, '$1').replace(/<[^>]*>/g, '');
function readings(x) {          // the example (no tags) → its readings, or '' when they cannot be written that way
  const s = x.replace(/<[^>]*>/g, ''), U = units(s), toks = [];
  for (let i = 0; i < U.length; i++) {
    const u = U[i]; if (u.r === null) { if (KANJI.test(u.t)) return ''; continue; }
    if (![...u.t].every(c => KANJI.test(c))) return '';
    const nx = U[i + 1]; toks.push((nx && KANJI.test(nx.t[0]) ? u.t.length : '') + u.r);
  }
  const fu = toks.join(' ');
  return gidxFuri(plain(s), fu) === ruby(s) ? fu : '';
}

// ---- the questions ----
const g = { window: {}, console }; g.self = g; vm.createContext(g);
vm.runInContext(fs.readFileSync(fileOf('gramidx'), 'utf8'), g);
const E = g.window.MogiGramIdx.e;
const out = {}, left = [], counts = { d: 0, t: 0, m: 0, e: 0 }; let total = 0, noFu = 0;
const note = (why, key, more) => left.push(why + ': ' + key + (more ? '  ' + more : ''));
E.forEach(a => {
  const name = a[0], P = PATTERNS[name]; if (!P) return;
  (a[11] || []).forEach((tag, k) => {
    let x = a[4][k]; if (!tag || !x) return;
    // a pattern that opens with its own adverb (たとえ〜ても) has the adverb marked too: the form asked is the one before the last mark
    if (!/^〜/.test(name) && (x.match(/<b>/g) || []).length === 2) x = x.replace(/<b>([\s\S]*?)<\/b>/, '$1');
    const at = x.indexOf('<b>'); if (at < 0 || x.indexOf('<b>', at + 1) >= 0) return;
    const head = tag.split('|')[0].split(':').slice(0, 2).join(':'), bold = /<b>([\s\S]*?)<\/b>/.exec(x)[1];
    let f = { Vd: 'd', 'X:た': 't', Vm: 'm' }[head], inb = '';
    if (!f && /^Vta:[td]$/.test(head) && 'てでただ'.includes(bold[0])) { inb = bold[0]; f = 'てで'.includes(inb) ? 'e' : 't'; }          // the pattern's own て・た ends the verb form
    if (!f) return;
    const key = name + '|' + k; if (SKIP[key]) return;
    const rest = plain(x.slice(at)).slice(inb ? 1 : 0);
    if (inb && /^[らり]/.test(rest)) return;                                  // 〜たら, 〜たり: that letter belongs to た
    if (!P.ok.includes(f)) { note('an example in a form the table does not allow (' + f + ')', key); return; }
    const before = x.slice(0, at), h = findVerb({ before, f, inb }, key);
    if (!h) { note('no verb found', key, plain(before).slice(-12)); return; }
    const F = forms(h.v);
    if (F[f] !== h.surf) { note('the verb found does not give the form in the example', key, h.surf + ' / ' + F[f]); return; }
    if (!VERBS.has(h.v.dict + '/' + h.v.cls)) { note('a verb not yet read (add to VERBS once its forms are checked: ' + [F.d, F.t, F.m, F.e, F.n].join('・') + ')', key); return; }
    if (P.g5 && h.v.cls !== 'v5') return;
    const ch = [F[f]].concat(P.wrong.split('').map(c => F[c]));
    if (new Set(ch).size !== 4) { note('two choices alike', key, ch.join('・')); return; }
    const fu = readings(x); if (!fu) noFu++;
    (out[name] = out[name] || []).push([0, plain(before.slice(0, h.start)) + '（　　）' + rest].concat(ch, [(a[13] || [])[k] || '', fu, f + P.wrong]));
    counts[f]++; total++;
  });
});
Object.keys(PATTERNS).forEach(n => { if (!E.some(a => a[0] === n)) note('a pattern of the table is not in the index (renamed?)', n); else if (!out[n]) note('no question for', n); });

const HEAD = '// 文型クイズ › 接続: the verb before the pattern is taken out of an example of the 文型さくいん and four of its forms are offered.\n' +
  '// Made by tools/gramconn.js (the patterns, the verbs and the forms offered as wrong are decided there by hand): do not edit here.\n' +
  '// s: { pattern: [[0, sentence with （　　）, right, wrong ×3, Korean, readings (see gidxFuri), the forms of the four choices\n' +
  '//      (d 辞書形, t た形, m ます形, e て形, n ない形)]] }\n';
const text = HEAD + 'window.MogiGramConn={"v":1,"s":{\n' + Object.keys(out).map(n => JSON.stringify(n) + ':' + JSON.stringify(out[n])).join(',\n') + '\n}};\n';
const arg = process.argv[2];
if (arg === '--list') Object.keys(out).forEach(n => out[n].forEach(r => console.log(r[8] + ' ｜' + r[1] + '｜ ' + r.slice(2, 6).join(' ・ ') + '  ⟨' + n + '⟩')));
console.log(total + ' questions for ' + Object.keys(out).length + ' patterns (right form: 辞書形 ' + counts.d + ', た形 ' + counts.t + ', ます形 ' + counts.m + ', て形 ' + counts.e + ')' + (noFu ? '; ' + noFu + ' without readings' : ''));
left.forEach(l => console.log('  left out — ' + l));
const cur = fileOf('gramconn'), same = cur && fs.readFileSync(cur, 'utf8') === text;
if (arg === '--write') { const f = cur || path.join(R, 'gramconn.00000000.js'); fs.writeFileSync(f, text); console.log(same ? 'unchanged ' + path.basename(f) : 'written ' + path.basename(f) + ' — give it its new fingerprint (README › Files)'); }
else console.log(same ? 'gramconn.*.js is up to date' : cur ? 'gramconn.*.js differs: run with --write' : 'no gramconn.*.js yet: run with --write');
