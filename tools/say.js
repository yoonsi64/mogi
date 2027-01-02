#!/usr/bin/env node
// Which words with furigana the speech voice is given in kanji: ttssafe.*.js (window.MogiSay).
// Every other word with furigana is given to it in kana, and in the middle of a sentence a voice may cut kana in the wrong place:
// 東京のふくとしんの一つ was read ふく・と・しん. This looks for such words in the word books (the card's word in its 例文), in the
// furigana of the texts and in the dictionary, and puts them in kanji where the kanji is read right in every place, has one
// reading only (in the app, in the furigana of furi.*.js, in the dictionary of kuromoji.js), and is not in DENY.
//
//   node tools/say.js <a clone of github.com/takuyaa/kuromoji.js>            says what it would add
//   node tools/say.js <…> --write                                            writes it (same file name: re-fingerprint it afterwards)
// Run it after a word book has been added. What is in the list already stays; a word that a voice says wrong in kanji: DENY.
const fs = require('fs'), path = require('path'), vm = require('vm'), R = path.join(__dirname, '..'), dir = process.argv[2], WRITE = process.argv.includes('--write');
if (!dir || !fs.existsSync(path.join(dir, 'dict'))) { console.log('node tools/say.js <a clone of github.com/takuyaa/kuromoji.js> [--write]'); process.exit(1); }

// never in kanji: a voice may know the other reading, or a rule of its own is there for it (君, 行って, 拝聴)
const DENY = /[^諸主]君$|行っ|拝聴|異者|^(?:二重|一日|末期|日向|甲板|曲水|無有|異情|烏城|一便|見|安|十代|最近風邪|一見紳士的)$/;
// in kanji although the search finds a second reading: nobody says 推移 おしうつり or 娘 こ there; or the analyser is wrong (図形 づけい)
const KANJI = ('危害:きがい 逆上:ぎゃくじょう 秩序:ちつじょ 手当:てあて 支度:したく 容易:ようい 気配:けはい 見当:けんとう 時間割:じかんわり 中継:ちゅうけい 円安:えんやす 大声:おおごえ 区分:くぶん 制御:せいぎょ ' +
  '奥行:おくゆき 強情:ごうじょう 気合:きあい 炎:ほのお 湖:みずうみ 精神:せいしん 図形:ずけい 長年:ながねん 正義:せいぎ 試着:しちゃく 大西洋:たいせいよう 日本画:にほんが 生得的:せいとくてき 顔写真:かおじゃしん 労働力不足:ろうどうりょくぶそく ' +
  '日本学生支援機構:にほんがくせいしえんきこう 仲間:なかま 盗撮:とうさつ 日本列島:にほんれっとう 東日本:ひがしにほん 北日本:きたにほん 平常心:へいじょうしん 電力会社:でんりょくがいしゃ 料理人:りょうりにん 送り仮名:おくりがな ' +
  '一発逆転:いっぱつぎゃくてん 駐輪:ちゅうりん 酎ハイ:ちゅうはい 侍:さむらい 波力発電:はりょくはつでん 遺伝子組換え:いでんしくみかえ 年休:ねんきゅう 一か八か:いちかばちか 昼間部:ちゅうかんぶ 親兄弟:おやきょうだい 細工:さいく ' +
  '品揃え:しなぞろえ 夜更かし:よふかし 欲深い:よくぶかい 頑なな:かたくなな 依り代:よりしろ 魔除け:まよけ 負の側面:ふのそくめん 日中:にっちゅう 無沙汰:ぶさた 味噌:みそ 日本家屋:にほんかおく 車上荒らし:しゃじょうあらし ' +
  '半端:はんぱ 無遠慮:ぶえんりょ 軽んじる:かろんじる ざあざあ降り:ざあざあぶり かんかん照り:かんかんでり にわか仕込み:にわかじこみ 生もの:なまもの 父母:ふぼ 日付変更線:ひづけへんこうせん 心停止:しんていし 就活:しゅうかつ ' +
  '生協:せいきょう 厳密:げんみつ 誤作動:ごさどう 愛猫:あいびょう 体脂肪:たいしぼう 貴学:きがく 梅雨前線:ばいうぜんせん 暴露本:ばくろぼん 高潮:たかしお 読書三昧:どくしょざんまい 贅沢三昧:ぜいたくざんまい 打ち明け話:うちあけばなし ' +
  '八つ当たり:やつあたり 瞬く間:またたくま 運動靴:うんどうぐつ 大掃除:おおそうじ 山村:さんそん 白鳥:はくちょう 人徳:じんとく 前世:ぜんせ 水鳥:みずどり 腹痛:ふくつう 酒屋:さかや 鶏肉:とりにく 一週間:いっしゅうかん 数日:すうじつ ' +
  '降灰:こうはい 風流:ふうりゅう 三角形:さんかくけい 苦笑:くしょう 平地:へいち 実体験:じったいけん ' +
  '近眼:きんがん 高低:こうてい 推移:すいい 大衆:たいしゅう 音色:ねいろ 初心:しょしん 腕:うで 外見:がいけん 各国:かっこく 書物:しょもつ 生物:せいぶつ 生命:せいめい 男女:だんじょ 弟子:でし 肌:はだ 空手:からて 裁判所:さいばんしょ ' +
  '大柄:おおがら 大手:おおて 空間:くうかん 小柄:こがら 孤児:こじ 前方:ぜんぽう 天地:てんち 粘土:ねんど 一段落:いちだんらく 弱音:よわね 足取り:あしどり 腹筋:ふっきん 正気:しょうき 後払い:あとばらい 見出し:みだし 母音:ぼいん ' +
  '餓死:がし 終日:しゅうじつ 河川敷:かせんしき 前日:ぜんじつ 冊子:さっし 翌年:よくねん 大雪:おおゆき 日数:にっすう 塩:しお 幾度:いくど 娘:むすめ 日本語:にほんご 現場:げんば 男:おとこ 毎年:まいとし 兄弟:きょうだい 朝:あさ 夫婦:ふうふ ' +
  '人前:ひとまえ 文書:ぶんしょ 畑:はたけ 相殺:そうさい 新手:あらて 高台:たかだい 形相:ぎょうそう 初孫:はつまご 宿主:しゅくしゅ 海鳥:うみどり 強力:きょうりょく 言語:げんご 人形:にんぎょう 出場:しゅつじょう 市内:しない 両手:りょうて ' +
  '四方:しほう 夕飯:ゆうはん 風通し:かぜとおし 三角:さんかく 国公立:こっこうりつ 外壁:がいへき 思惑:おもわく 工夫:くふう 雷:かみなり 国境:こっきょう 食物:しょくもつ 酸味:さんみ 余波:よは 水面:すいめん 田畑:たはた 牧場:ぼくじょう ' +
  '人体:じんたい 尿:にょう 無人:むじん 私語:しご 恐れ:おそれ 攻め:せめ 船便:ふなびん 朝夕:あさゆう ' +
  '諸君:しょくん 君主:くんしゅ 君主制:くんしゅせい 源:みなもと 魂:たましい 粉:こな 敵:てき 布:ぬの 城:しろ 裏:うら 板:いた 財:ざい 雑:ざつ 情:じょう 鼓:つづみ 年中行事:ねんちゅうぎょうじ 順序:じゅんじょ 処方:しょほう 歴然:れきぜん 梅干:うめぼし 公教育:こうきょういく ' +
  '蓄養:ちくよう 作問:さくもん 節句:せっく 遠方:えんぽう 故事:こじ 100円ショップ:ひゃくえんしょっぷ ヒトES細胞:ひといーえすさいぼう SF小説:えすえふしょうせつ 一都一道二府四十三県:いっといちどうにふよんじゅうさんけん 至れり尽くせり:いたれりつくせり 我ながら:われながら').split(' ');
// two readings in use, or one that the analyser does not know: the voice would say the other (大家 おおや), and in kana it cuts it. In katakana it is one word; ー where the vowel is long
const KATA = ('共存:きょうぞん:キョーゾン 共存:きょうそん:キョーソン 経緯:けいい:ケーイ 大家:たいか:タイカ 大家:おおや:オーヤ 粒状:つぶじょう:ツブジョー 人気:ひとけ:ヒトケ 宝物:たからもの:タカラモノ 既存:きぞん:キゾン 保育所:ほいくじょ:ホイクジョ ' +
  '床板張り:ゆかいたばり:ユカイタバリ 世論:よろん:ヨロン 世論調査:よろんちょうさ:ヨロンチョーサ 歳神様:としがみさま:トシガミサマ 最中:さいちゅう:サイチュー 目下:めした:メシタ 玩具:がんぐ:ガング 気質:きしつ:キシツ 対:つい:ツイ 角:つの:ツノ ' +
  '手数:てすう:テスー 主:ぬし:ヌシ 風車:ふうしゃ:フーシャ 靄:もや:モヤ 万人:ばんにん:バンニン 万人向き:ばんにんむき:バンニンムキ 分別:ふんべつ:フンベツ 分別:ぶんべつ:ブンベツ 心中:しんちゅう:シンチュー 心中:しんじゅう:シンジュー ' +
  '青物市場:あおものいちば:アオモノイチバ 市場:しじょう:シジョー 市場:いちば:イチバ 十中八九:じゅっちゅうはっく:ジュッチューハック 十人十色:じゅうにんといろ:ジューニントイロ 五十歩百歩:ごじっぽひゃっぽ:ゴジッポヒャッポ 節:せつ:セツ ' +
  '依存:いそん:イソン 情緒:じょうちょ:ジョーチョ 重宝:ちょうほう:チョーホー 世帯:せたい:セタイ 問屋:とんや:トンヤ 苦味:にがみ:ニガミ 古今:ここん:ココン 足跡:あしあと:アシアト 直筆:じきひつ:ジキヒツ 作物:さくもつ:サクモツ 横道:よこみち:ヨコミチ ' +
  '寒気:さむけ:サムケ 片時:かたとき:カタトキ 掌:てのひら:テノヒラ 一夜:いちや:イチヤ 片言:かたこと:カタコト 黄金:おうごん:オーゴン 旅客機:りょかくき:リョカクキ 逆手:さかて:サカテ 仮名:かめい:カメー 早急:そうきゅう:ソーキュー ' +
  '花弁:はなびら:ハナビラ 花弁:かべん:カベン 山積:さんせき:サンセキ 道程:みちのり:ミチノリ 奥義:おくぎ:オクギ 楔形文字:せっけいもじ:セッケーモジ 農作物:のうさくぶつ:ノーサクブツ 町工場:まちこうば:マチコーバ ' +
  '公:おおやけ:オーヤケ 獣:けもの:ケモノ 縁:えん:エン 表:おもて:オモテ 質:しつ:シツ 質:しち:シチ 実:じつ:ジツ 札:ふだ:フダ 便:べん:ベン 的:まと:マト 溝:どぶ:ドブ 暇:いとま:イトマ 霰:あられ:アラレ 渚:なぎさ:ナギサ 不治:ふじ:フジ 大口:おおぐち:オーグチ ' +
  '愛想:あいそう:アイソー 診療所:しんりょうじょ:シンリョージョ 研究所:けんきゅうじょ:ケンキュージョ 借り控え:かりびかえ:カリビカエ 在家:ざいけ:ザイケ').split(' ');

const KJ = /[\u3400-\u9fff々〆ヶ]/, K1 = /[\u3400-\u9fff々]/, hira = s => String(s || '').replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60)).replace(/[\s　]/g, '');
const names = fs.readdirSync(R), file = p => path.join(R, names.find(f => new RegExp('^' + p + '\\.[0-9a-f]{8}\\.js$').test(f)));
const cutter = () => new Promise((res, rej) => {
  class XHR { open(m, u) { this.u = u; } send() { try { const b = fs.readFileSync(path.join(dir, 'dict', path.basename(this.u))); this.status = 200; this.response = b.buffer.slice(b.byteOffset, b.byteOffset + b.length); setImmediate(() => this.onload()); } catch (e) { this.onerror && this.onerror(e); } } }
  const g = { XMLHttpRequest: XHR, console, setTimeout, clearTimeout, setImmediate, Uint8Array, Int8Array, Int16Array, Int32Array, Uint32Array, Uint16Array, ArrayBuffer, DataView }; g.window = g; g.self = g; g.global = g; vm.createContext(g);
  vm.runInContext(fs.readFileSync(path.join(dir, 'build', 'kuromoji.js'), 'utf8'), g, { filename: 'kuromoji.js' }); g.kuromoji.builder({ dicPath: 'dict/' }).build((e, t) => e ? rej(e) : res(t)); });

// the places where a word stands with its reading: 'word:reading' → [before, after]
const U = new Map(), APP = {}, add = (w, r, a, z) => { const k = w + ':' + r, L = U.get(k) || []; if (!L.length) U.set(k, L); if (L.length < 60) L.push([a, z]); (APP[w] = APP[w] || new Set()).add(r); };
const G = { window: {} }; vm.createContext(G); vm.runInContext(fs.readFileSync(file('words'), 'utf8'), G);
vm.runInContext('WORD_DECKS', G).forEach(d => (d.words || []).forEach(e => {
  const w = String(e.word || ''), r = hira(e.reading), s = String(e.context || ''), i = s.indexOf(w); if (!KJ.test(w) || !/^[ぁ-ゖー]+$/.test(r)) return;
  (APP[w] = APP[w] || new Set()).add(r);
  if (i < 0 || K1.test(w[0]) && K1.test(s[i - 1] || '') || K1.test(w.slice(-1)) && K1.test(s[i + w.length] || '')) return;
  add(w, r, s.slice(0, i), s.slice(i + w.length)); }));
for (const p of ['quiz', 'explain', 'readings', 'karuta', 'season']) { const s = fs.readFileSync(file(p), 'utf8').replace(/\\"/g, '"'), cl = x => x.replace(/<rt>[^<]*<\/rt>/g, '').replace(/<[^<>]*>/g, '');
  const re = /<ruby[^>]*>([^<]*)(?:<rp>[^<]*<\/rp>)?<rt>([^<]+)<\/rt>(?:<rp>[^<]*<\/rp>)?<\/ruby>/g; let m;
  while ((m = re.exec(s))) if (KJ.test(m[1]) && /^[ぁ-ゖー]+$/.test(hira(m[2]))) add(m[1], hira(m[2]), cl(s.slice(Math.max(0, m.index - 160), m.index)).split(/[。！？"\n\\]|^[^<]*>/).pop().slice(-30), cl(s.slice(re.lastIndex, re.lastIndex + 120)).split(/[。！？"\n\\]|<[^>]*$/)[0].slice(0, 20)); }
const gd = { console, window: {}, navigator: {}, document: { addEventListener() {} } }; gd.self = gd; vm.createContext(gd);
for (const p of ['quiz', 'meta', 'explain']) vm.runInContext(fs.readFileSync(file(p), 'utf8'), gd); const WD = vm.runInContext('typeof wordDefinitions !== "undefined" ? wordDefinitions : {}', gd);
for (const w in WD) { const r = hira(WD[w].r); if (r && KJ.test(w) && /^[ぁ-ゖー]+$/.test(r) && !U.has(w + ':' + r)) add(w, r, 'その', 'について話す。'); }
{ const s = fs.readFileSync(file('furi'), 'utf8'), i = s.indexOf("words: '") + 8; s.slice(i, s.lastIndexOf("'")).split(';').forEach(x => { const j = x.lastIndexOf(':'), a = x.slice(0, j).match(/[\u3400-\u9fff々〆ヶ]+/g) || [], b = x.slice(j + 1).split('.'); if (a.length === b.length) a.forEach((w, n) => (APP[w] = APP[w] || new Set()).add(b[n])); }); }

const head = fs.readFileSync(file('ttssafe'), 'utf8'), HAVE = /MogiSay="([^"]*)"/.exec(head)[1].split(',').filter(x => x.split(':').length === 2), had = new Set(HAVE.map(x => x.split(':')[0]));
cutter().then(t => {
  const trie = t.viterbi_builder.trie, TD = t.token_info_dictionary;
  const other = (w, r) => trie.commonPrefixSearch(w).some(h => h.k === w && (TD.target_map[h.v] || []).some(id => { const f = TD.getFeatures(id).split(','); return !/固有名詞/.test(f.join()) && f[8] && hira(f[8]) !== r; }));
  const look = (s, at, len) => { let p = 0, L = [], a = null, z = null; for (const x of t.tokenize(s)) { const q = p + x.surface_form.length; if (q > at && p < at + len) { if (a === null) a = p; z = q; L.push(x); } p = q; } return { L, whole: a === at && z === at + len, r: hira(L.map(x => x.reading || x.surface_form).join('')) }; };
  const cuts = (L, f) => { let n = 0; return L.map(x => n += f(x).length); };
  const add1 = [];
  U.forEach((P, k) => { const i = k.indexOf(':'), w = k.slice(0, i), r = k.slice(i + 1); if (had.has(w) || DENY.test(w) || APP[w].size > 1 || other(w, r)) return;
    const one = look(w, 0, w.length); if (!one.whole || one.r !== r) return; let cut = false;
    for (const [a, z] of P) { const A = look(a + w + z, a.length, w.length); if (!A.whole || A.r !== r) return;
      const B = look(a + r + z, a.length, r.length), ka = cuts(A.L, x => hira(x.reading || x.surface_form)), kb = cuts(B.L, x => x.surface_form); if (!B.whole || kb.some(n => ka.indexOf(n) < 0)) cut = true; }
    if (!cut && one.L.length === 1) cut = [['その', 'について話す。'], ['これが', 'の問題だ。']].some(x => { const B = look(x[0] + r + x[1], x[0].length, r.length); return !B.whole || B.L.length > 1; });
    if (cut) add1.push(k); });
  const all = [...new Set(HAVE.concat(add1, KANJI))].filter(x => !DENY.test(x.split(':')[0]) || HAVE.includes(x)).sort((a, b) => a < b ? -1 : 1).concat(KATA);
  console.log('in the list', HAVE.length, '· found', add1.length, '· by hand', KANJI.length, 'and in katakana', KATA.length, '· now', all.length); if (!WRITE) return console.log(add1.join(' '));
  fs.writeFileSync(file('ttssafe'), head.slice(0, head.indexOf('window.MogiSay=')) + 'window.MogiSay="' + all.join(',') + '";\n'); });
