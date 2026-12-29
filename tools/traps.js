// The trap in each wrong choice of a 読解 question, read from the note on it in readex.*.js (READ_EX.opts), written to traps.*.js.
//   node tools/traps.js            counts, and the questions without an entry
//   node tools/traps.js --write    writes traps.*.js anew (then re-fingerprint it, and sw.js / app.js that name it)
// A capital letter: the kind is beyond doubt, and the チューター may ask for it (どうして答えにならないか).
// Kinds: x 本文と食いちがう (the text says otherwise, or who, what or why was exchanged) · n 本文にない · s 言いすぎ ·
//        z 本文にあるが答えではない (an example, the background, the other of A and B, half of the answer) ·
//        j 条件に合わない (情報検索) · - none (合っている／違っている, "which does NOT fit", what goes into a blank) · . the right answer
const fs = require('fs'), path = require('path'), vm = require('vm'), dir = path.join(__dirname, '..');
const file = p => fs.readdirSync(dir).filter(f => new RegExp('^' + p + '\\.[0-9a-f]{8}\\.js$').test(f))[0];
const strip = s => String(s || '').replace(/<rt>.*?<\/rt>/g, '').replace(/<[^>]+>/g, '');
const NOT = /((合|当|あ)(って|た|て)?(はま)?(い|ら)?|当てはまら|あてはまら|合わ|述べてい|含まれ(てい)?|関係の|正しく|適切で|適当で|ふさわしく|一致し|なら|言え)な(い|かった)(もの|の|こと|内容)|誤って|間違って|関連性が弱い|異なるもの|関係が薄い|(言及|説明|指摘|紹介)されていない|触れられていない|書かれていない(もの|こと)|不適切|間違い|誤り/;
const SAYS = '(述べて(は)?いない|述べられて(は)?いない|述べておらず[^。]*|書かれて(は)?いない|書いて(は)?いない|触れて(は)?いない|触れられて(は)?いない|言って(は)?いない|言及(は)?(ない|していない|されていない)|(話|内容|記述|説明|情報|根拠)は(本文に)?(は)?(ない|出てこない|書かれていない)|話はしていない|本文にない|出てこない|示されていない|挙げられていない|読み取れない)';
const ALL = /だけ|のみ|しか|必ず|すべて|全て|まったく|全く|絶対|いつも|常に|誰でも|誰もが|だれも|全員|一切|最も|一番|どんな|唯一|完全|みんな/g;
const PART = /(述べ|言って|言っ|挙げ|書かれ|書いて|触れ|紹介し|認め|出て|とあ|ではある|説明し|指摘し)[^。、]{0,8}(が|ものの|だけ)|(は|の)(話|説明|例|場合|段階|部分|段落|場面|意見|考え|特徴|こと)(である|であり|で、|。)|について(の|述べた)(話|説明|もの)|部分的|一面|抜けて/;
const PASS = /(例|結果|背景|前提|理由|原因|手段|話題|きっかけ|一部|一例|比喩|たとえ)(である|で、|であり|であって|にすぎ|に過ぎ|として(述べ|挙げ|出)|の一つ)|(理由|原因|目的|答え|結論|主張|中心|言いたいこと)(では|とは|に(は)?)(ない|言え|なら)|本文にある内容だが|言いたい(の|こと)は|主張の中心|問われているのは/;
function info(q) {          // 情報検索: conditions, prices, dates in a notice
    const s = strip(q.sentence), p = strip(q.passage);
    if (/筆者|とはどう|どういう|言いたい|なぜ|下線|[①②③④⑤]|とあるが|何を知らせて|目的|タイトル|共通|AとB|ＡとＢ/.test(s)) return false;
    return /(どれか|いくら|いつ|何を|どうすれば|どうしたら|しなければならない|必要|できる|申し込|参加|料金|応募|いくつ|どの)/.test(s) &&
        (p.match(/円|時間|月\d|日（|日\(|：|:|※|■|●|◆|○|〒|TEL|電話|締め切り|締切|申込|申し込み|定員|料金|受付|対象/g) || []).length >= 9;
}
function kind(q, k, note) {
    const n = strip(note), o = strip(q.options[k]), s = strip(q.sentence); if (!n) return '-';
    if (/^(合っている|違っている)$/.test(o) || NOT.test(s.slice(-34)) || /^(Ａ|A|①|Ⅰ|ア)[：:　 ]/.test(o) || /入れる|入る(言葉|もの)|に入る/.test(s.slice(-40))) return '-';
    if (info(q)) return 'j';
    if (/言いすぎ|言い過ぎ|とまでは|までは言って|とは限らない/.test(n)) return 's';
    if ((o.match(ALL) || []).some(x => new RegExp(x + '[^。]{0,24}(わけではない|とは(述べて|言って|書かれて|書いて)いない|ではない)').test(n))) return 's';
    if (/(反対|逆)(である|だ[。と]|の内容|になる|になって|。|の説明|のこと)|正反対/.test(n) && !/反対の立場/.test(n)) return 'x';
    const first = n.split('。')[0];
    if (new RegExp(SAYS + '$').test(first) && !/理由|原因/.test(first.slice(-22))) return 'n';
    if (/(A|B|Ａ|Ｂ)(の筆者)?だけ/.test(n) || PASS.test(n)) return 'z';
    if (/書かれておらず|述べておらず|どちらにも(ない|出てこ)|触れておらず|話(は)?ない|出てこない|とは(述べて|言って|書かれて|書いて)(は)?(いない|おらず)/.test(n) && !/が、|だけ/.test(n)) return 'n';
    if (PART.test(n) && !(/ではなく|のではない|話ではない/.test(first) && !/が、|だけ/.test(first))) return 'z';
    return 'x';
}
// Is the kind beyond doubt? Only such a choice is asked about in the チューター (どうして答えにならないか); a doubtful one is only named.
function sure(q, k, note, t) {
    const n = strip(note), S = n.split('。').map(x => x.trim()).filter(Boolean), first = S[0] || '', rest = S.slice(1).join('。');
    if (t === 'x') return /(反対|逆)(である|だ|の内容|になる|になって|。|の説明|のこと)|正反対/.test(n) ? !/が、.*(だけ|触れて)/.test(n) : /(のではなく|ではなく|のではない|わけではなく|よりも?むしろ)/.test(first) && !/だけ|答え|理由|原因|目的|中心|指す|指して|述べていない|書かれていない|触れて|一部|例/.test(n);
    if (t === 'n') return /(本文に(は)?(ない|出てこない|書かれていない)|(話|内容|記述|説明)は(本文に)?(は)?(ない|出てこない|書かれていない)|書かれていない|触れて(は)?いない|述べられて(は)?いない|述べて(は)?いない|言及(は)?していない|出てこない)$/.test(first) && !/が、|だけ|ものの|ではなく|とまで/.test(first) && !/だけ|出てくる|例|の説明|の話|述べているが|むしろ|逆|反対|ではなく|である|とある/.test(rest) && !/どちらか|一方/.test(n);
    if (t === 's') return !/逆|反対|ではなく|ためのものではない/.test(n) && (/言いすぎ|言い過ぎ|とまでは|までは言って/.test(n) || ((strip(q.options[k]).match(ALL) || []).length > 0 && /とは限らない|わけではない/.test(n)));
    if (t === 'z') return /(述べ|挙げ|書かれ|触れ|出て|とあ|言って)[^。]{0,14}が、[^。]*([^け]ではない|(理由|点|答え|目的)として[^。]*わけではない|答え|中心|主張|理由|言いたい)|(例|背景|前提|きっかけ|一部|手段|話題)(に(すぎ|過ぎ)|である|で、|であり|であって|として(述べ|挙げ|出))|(だけで|だけであ|にすぎ|に過ぎ)|言いたい(の|こと)は|(の一つ|一部)で(ある|あり|、)/.test(n) && !/ではなく|逆|反対|とは(述べて|言って|書かれて|書いて)いない/.test(n);
    return false;
}
// (read by hand, where the note alone misleads: question, place of the choice, kind)
const HAND = {"218":{"0":"Z"},"274":{"3":"n"},"10071":{"1":"z"},"27063":{"0":"z"},"27160":{"3":"x"},"27359":{"1":"n"},"27753":{"2":"S"},"28456":{"3":"X"},"31017":{"0":"n"},"31303":{"2":"X"},"97151":{"0":"z"},"110591":{"0":"x"}};
// the entry of a question: a letter for each choice, in the book's order; a capital one when the kind is beyond doubt
function entry(q, r) {
    const t = q.options.map((o, k) => { if (k === q.correct) return '.'; const h = (HAND[q.id] || {})[k]; if (h) return h; const x = kind(q, k, r.opts[k]); return sure(q, k, r.opts[k], x) ? x.toUpperCase() : x; }).join('');
    return /[a-z]/i.test(t) ? t : '';
}
module.exports = { kind, sure, entry };
if (require.main === module) {
    const ctx = { window: {}, document: {} }; vm.createContext(ctx);
    ['quiz', 'readex'].forEach(f => vm.runInContext(fs.readFileSync(path.join(dir, file(f)), 'utf8').replace(/^(const|let) /gm, 'var '), ctx));
    const out = {}, c = {}, miss = [];
    ctx.quizData.filter(q => q.type === 'Comprehension').forEach(q => {
        const r = ctx.READ_EX[q.id]; if (!r) { miss.push(q.id); return; }
        const t = entry(q, r); if (t) out[q.id] = t; t.replace(/[a-z-]/gi, x => { c[x] = (c[x] || 0) + 1; return x; });
    });
    console.log(c, Object.keys(out).length + ' questions', miss.length ? 'without READ_EX: ' + miss.join(' ') : '');
    if (process.argv[2] === '--write') {
        const name = file('traps') || 'traps.00000000.js';
        fs.writeFileSync(path.join(dir, name), '// 読解: the trap in each wrong choice, in the book\'s order of the choices. Made by tools/traps.js from the notes of readex.*.js (the kinds are listed there).\nvar READ_TRAP = ' + JSON.stringify(out) + ';\n');
        console.log('written', name);
    }
}
