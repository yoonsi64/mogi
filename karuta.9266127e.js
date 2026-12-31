// ===== 正月かるた: a game for the New Year only (window.MogiKaruta) =====
// Twelve words of a word book lie on the tatami. A card is read aloud (what a word means, or a sentence with まるまる in its place) and written out as it is
// read; whoever touches its card first takes it, you or one of five animals, each quicker than the one before (and two who come only in the 本番, from 元日,
// by a win there over the one before: たか, then ほうおう, who comes only to those who have the town's 金の羽; a win over it fills the feather, featherCharge in app.*.js). Ten are read, two never (空札).
// Open from 元日 to 15 January (小正月): a win against each of the five in those days is the badge 正月かるた of that year (cat 'event', one-off); from 28 December
// as 稽古, whose wins open the next opponent but do not count for the badge.
// Kept in jlptKaruta: { v: 2, y: { 2027: { g: games, w: { tanuki: games won … }, p: { the same, won in 稽古 }, t, b, c: the 大会 } }, miss: { card id: times lost }, deck, opp }.
// Pictures (made by script, not photographs): art/tatami, paper, byobu (a gold screen with pine and plum), mizuhiki (mizugold: for a win over the last one), mochi (鏡餅 from the front), mochis (the same in 40 views,
// 9 degrees apart, 8 in a row: it is turned with the finger) kagami (small, for ホーム) kao (the animals'
// faces, in wool, and おにの子's, in clay; kao2: six more moods), te (their paws, wings and the clay hand that take a card, eight columns in the order of FACES), kr-ote (the stamp on a card touched by mistake), zabuton (your place at the 大会), kr-sho (the sheet of its 賞状: raised gold leaf on washi) and kr-in (its seal; the brush letters are art/yuji-syuku, a part of the font). All but the last were path traced. The cards are HTML over them. Sounds: audio/karuta-calls, every animal's calls one after another, the hawk's in audio/karuta-hawk, the rabbit's in audio/karuta-usagi, those of おにの子 in audio/karuta-koni (CALLS says where each
// begins; cut from real recordings, see README › The sounds of 正月かるた), and audio/karuta-koto, the music (made by script). Calls follow 設定 › 効果音, the music has its own button (S.mu).
window.MogiKaruta = (function() {
    var KEY = 'jlptKaruta', FIELD = 12, READ = 10, SLOW = 0.85,          // SLOW: the cards are read at this part of the speed chosen in 設定 (they are short), and written out and waited for to match
        view = null, G = null, timers = [];
    // hear: how much of the reading it needs, add ± var: seconds after that, doze: how often it looks away (seconds more), slip: how often it
    // touches a wrong card itself, and sits still for two seconds as you do; ahead: the same as doze, once it leads by two (the hare that sleeps before the tortoise)
    var OPP = [
        { id: 'tanuki', name: 'たぬき', say: 'のんびり待ってくれる', hear: 1, add: 8, vary: 2, doze: [0.3, 4], slip: 0.12 },
        { id: 'koni', name: 'おにの子', say: 'あわてんぼうで、すぐに泣く', hear: 1, add: 6, vary: 2.4, doze: [0.12, 4], slip: 0.2, snd: 'koni' },
        { id: 'neko', name: 'ねこ', say: '気まぐれで、時々よそ見をする', hear: 1, add: 4, vary: 1.6, doze: [0.25, 7], slip: 0.18 },
        { id: 'usagi', name: 'うさぎ', say: 'すばやいが、勝っていると寝る', hear: 1, add: 2.6, vary: 1.4, doze: [0.06, 4], ahead: [0.5, 7], slip: 0.16, snd: 'usagi' },
        { id: 'kitsune', name: 'きつね', say: '耳がよく、手も早い', hear: 1, add: 2, vary: 1, doze: [0, 0], slip: 0.07 },
        { id: 'tsuru', name: 'つる', say: '聞き終わる前に動く名人', hear: 0.72, add: 0.9, vary: 0.8, doze: [0, 0], slip: 0.05 },
        // secret: not in the list until the one before is beaten in this year's 本番 (feather: and the 金の羽 is there), and not needed for the badge; strict: one お手つき gives the card away
        { id: 'taka', name: 'たか', say: '半分聞けば取る。お手つき厳禁', hear: 0.5, add: 0.8, vary: 0.5, doze: [0, 0], slip: 0.03, strict: 1, secret: 1, snd: 'taka', come: '<span class="nobr">一富士、二鷹、三茄子。</span><span class="nobr">たかが舞い降りました。</span>' },
        { id: 'hoou', name: 'ほうおう', say: '一言で動く。お手つき厳禁', hear: 0.36, add: 0.75, vary: 0.4, doze: [0, 0], slip: 0.02, strict: 1, secret: 1, feather: 1, come: 'ほうおうが姿を現しました。' }
    ], NEED = OPP.filter(function(o) { return !o.secret; }), FACES = ['tanuki', 'neko', 'kitsune', 'tsuru', 'taka', 'hoou', 'usagi', 'koni'];          // FACES: their columns in art/kao, kao2 and kao3
    function md(d) { return (d.getMonth() + 1) * 100 + d.getDate(); }
    // From the 開発者メニュー it can be played on any day: everything it would keep goes into FREE instead of the storage, and is gone when it is closed
    var FREE = null;
    function endFree() { if (FREE) try { saveTime(); } catch (e) {} FREE = null; }          // (the clock of 学習時間 is set again without counting this)
    function real(f) { var k = FREE; FREE = null; try { return f(); } finally { FREE = k; } }          // (what ホーム and the badges ask is about the real days)
    function phase() { if (FREE) return 'on'; var m = md(new Date()); return m >= 1228 ? 'pre' : m <= 115 ? 'on' : ''; }
    function year() { var d = new Date(); return d.getFullYear() + (d.getMonth() === 11 ? 1 : 0); }
    function load() { if (FREE) return FREE; var S = loadJSON(KEY, null) || {}; if (!S.y) S.y = {}; if (!S.miss) S.miss = {}; if (!S.v) { S.v = 2; if (phase() === 'pre') Object.keys(S.y).forEach(function(y) { S.y[y].p = S.y[y].w || {}; S.y[y].w = {}; }); } return S; }
    function save(S) { if (FREE) { FREE = S; return; } try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
    function rec(S) { var y = year(), R = S.y[y] || (S.y[y] = { g: 0, w: {}, p: {} }); if (!R.p) R.p = {}; return R; }
    function beaten(R) { return NEED.filter(function(o) { return (R.w || {})[o.id]; }).length; }
    function comes(i, S) { var o = OPP[i]; return !!o && (!!FREE || !o.secret || (phase() === 'on' && !!((rec(S).w || {})[OPP[i - 1].id] || (rec(S).w || {})[o.id]) && (!o.feather || !!featherRec()))); }          // is it in the list?
    function everWon(S, id) { return !!FREE || Object.keys(S.y).some(function(y) { return (S.y[y].w || {})[id] || (S.y[y].p || {})[id]; }); }
    function later(f, ms) { var t = setTimeout(function() { timers.splice(timers.indexOf(t), 1); f(); }, ms); timers.push(t); return t; }
    function hush() { timers.forEach(clearTimeout); timers = []; }
    function esc(s) { return escapeHtml(String(s == null ? '' : s)); }
    function kao(o, m) { return '<i class="kr-kao" style="--k:' + FACES.indexOf(o.id) + (m ? ';--m:' + m : '') + '"' + (m ? ' data-m="' + m + '"' : '') + ' aria-hidden="true"></i>'; }          // its face (art/kao, kao2: the eight in a row, 1.05 wide for 1 high; a row for each mood)
    // 0 as it is, 1 it got a card, 2 it lost one, 3 it touched a wrong one, 4 it listens, 5 it dozes or takes its ease, 6 it laughs at you, 7 it is in a corner, 8 it has won, 9 it has lost: each animal in its own way
    function mood(m) { var k = view && view.querySelector('.kr-op .kr-kao'); if (!k) return; k.classList.remove('bl'); k.style.setProperty('--m', m); k.setAttribute('data-m', m); }
    function calm() { return G.me === 5 && G.op < 5 ? 7 : G.op - G.me >= 3 && !G.o.doze[0] ? 5 : 4; }          // how it listens

    // ----- what they say: each in its own voice. {漢字|かな} = furigana (only on words that need it), {w} = the word it has just taken -----
    // greetings: hello (ny: 1–3 January, late, early, rev: you won the last one, again: it won), memo: while the cards are learnt; got / lost a card (got3, lost3: three running),
    // word: it took a word from you, fast: you took one before it was read out, back: you have caught up, lead / trail: half-way, corner: one more and you have won, edge: one more and it has;
    // slip its own お手つき, laugh yours (laugh2: again), doze it looks away (or, far ahead, takes its ease), poke: its face is touched, pick: it is chosen (at most 13 letters), cup / fin: before a match of the 大会, before its final;
    // win / lose / even the match, rout: lost by far, crush: won by far, near: lost by a hair. At most 24 letters
    var SAY = {
        tanuki: {
            hello: ['よろしくなあ。のんびりやろうよ', 'おなか、いっぱいだぞ。かかってこーい', 'お茶でも飲みながら、どう？', '今日は、おなかを引っこめてきたぞ', '葉っぱ、頭にのってる？よし、始めよう', 'おいらの出番だね。よっこらしょ', '取った札、食べちゃだめだからね', '負けても、おこらないでね'],
            ny: ['あけましておめでとう、ポン！', 'お{雑煮|ぞうに}、もう三杯も食べちゃったよ', 'お年玉、もらった？おいらはまだ…', '{七草|ななくさ}がゆの前に、もうひと勝負'],
            rev: ['この前は負けたけど、今日は違うぞ', 'おいら、あれから特訓したんだ', '夢にまで出てきたよ、あの負け', '今日は、おにぎりを三つ食べてきた'],
            again: ['また来てくれたの？うれしいなあ', 'この前のは、まぐれだったのかなあ', 'おいら、強くなったのかも', '今度は、手加減しないからね？'],
            got: ['やったあ、ポンポコポン！', 'おいらにも取れたよ', 'えへへ、{腹鼓|はらつづみ}を打っちゃおう', 'これは、おいらのだぞ', '見て見て、おいらの札', 'ポンッ！といい音がしたなあ', 'おなかで{拍子|ひょうし}をとってたんだ', 'たまには、いいところも見せなきゃ', '早い者勝ちだよ、ごめんね', 'これで、おだんご一本ぶん'],
            got3: ['あれれ、今日のおいら、さえてる？', 'おなかの調子がいいからかなあ', 'おいら、天才だったのか', '山のみんなに自慢しなくちゃ'],
            word: ['「{w}」、おいらも覚えたよ', '「{w}」って、おいしいの？', '「{w}」は、おなかに書いておこう', '「{w}」って、ばあちゃんが言ってた'],
            lost: ['ああっ、今、取ろうとしたのにい', 'は、早いよう…', 'ぐすん。そこにあったのかあ', 'おいらの札があ…', 'おだんごのことを考えてた…', '手が短いんだよう', '見えてたのに、体が動かないんだ', 'もう。おなかがつかえちゃって', 'そんなに急がなくてもいいのに', 'しっぽで取っても、いい？'],
            lost3: ['ちょ、ちょっとは手加減してよう', 'もしかして、化けた名人なんじゃ…？', 'おいらの分も、残しといてよう', 'ひょっとして、きつねの{親戚|しんせき}？'],
            slip: ['わわっ、これじゃなかった！', 'まちがえちゃったあ', 'おだんごに見えたんだよう', '葉っぱが目に入ったんだ', '今のは、練習、練習', 'おてつき、いただきました…'],
            laugh: ['あははは、おいらとおんなじだ！', 'どんまい、どんまい。ぷっ', 'そそっかしいなあ、もう', 'その札、おいらも気になってた', 'あるある。気持ちはわかるよう', 'びっくりして、葉っぱが落ちたよ', '肩の力をぬいて、ね？'],
            doze: ['ぐう…ぐう…', 'むにゃ…もう食べられないよう', 'すぴー…', 'あったかいなあ、この部屋…', '…はっ。寝てないよ、寝てない'],
            corner: ['ま、まずいぞ。おなかが痛くなってきた', 'たいへんだ、あとがないよう', 'おなかの音が、聞こえちゃう', 'こういうとき、化けて逃げたいなあ'],
            edge: ['もしかして、勝てちゃう？', '夢みたいだなあ', 'あと一枚で、おもち食べ放題！', 'ど、どうしよう。手がふるえる'],
            win: ['勝った勝った！今夜はごちそうだぞう', 'へへん、たぬき寝入りも、わざのうち', 'たぬきだって、やるときはやるんだ', '記念に、葉っぱを一枚あげるよ', 'まぐれじゃないぞ。たぶん'],
            lose: ['うわあん、負けちゃったよう', 'くやしいから、おもち、やけ食いだ！', 'もう一回。ねえ、もう一回だけ！', 'しくしく。おなかもすいたよう', '強いなあ。弟子にしてよう', 'でも、楽しかったなあ'],
            even: ['なかよく引き分けだね', '半分こ、だね', 'じゃあ、おだんごも半分こ'],
            fast: ['ええっ、もう？まだ聞いてる途中だよ', '今、手が見えなかったよう', 'は、はやっ！風が来たぞ'],
            back: ['ああ、追いつかれちゃった', '待って待って、置いてかないで'],
            lead: ['半分で勝ってる…ほんとに？', 'ここらで、お茶にしない？'],
            trail: ['まだ半分あるもんね。ね？', 'おなかが重いのが、いけないのかなあ'],
            memo: ['うーん、どれもおもちに見える', '覚えるの、苦手なんだよなあ', 'すみっこの札は、おいらに任せて'],
            laugh2: ['二回目！おいらより多いぞ', '今日は、おてつきの日だね'],
            poke: ['くすぐったいよう', 'おなかは、もっとさわっていいよ', '葉っぱ、とらないでね', 'ポン！…って、鳴った？', 'なあに？おなかすいた？'],
            late: ['こんな夜ふけに…眠くない？'],
            early: ['早起きだねえ。朝ごはん食べた？'],
            rout: ['ひとつも覚えてない…まぶしいくらい強い', 'おいら、いた意味あったかなあ'],
            crush: ['え、おいらがこんなに？夢かなあ'],
            near: ['おしかったあ！もう少しだったのに', 'はらはらして、おなかが鳴ったよ'],
            cup: ['おだんごを食べてから出たかったなあ', '大会って、お弁当は出るの？'], fin: ['け、決勝！おなかが鳴っちゃう'],
            pick: ['おいらと遊んでくれるの？', 'ポン！', 'わあい、よろしくなあ'] },
        koni: {
            hello: ['ぼく、おに。こわい？…こわいよね？', 'がおー！…いまの、どうだった？', 'お父さんは、もっと大きいんだよ', '豆、持ってないよね？手、見せて', 'お昼寝したから、今日は強いよ', 'ひらがななら、ぜんぶ読めるもん', '泣かないって、約束してきたんだ', '{金棒|かなぼう}は、重いから置いてきちゃった'],
            ny: ['あけまして、おめで…とう！言えた！', 'お年玉、もう落としちゃった…', 'お{雑煮|ぞうに}の、にんじんだけ残したの', '来年の話はだめ。笑っちゃうから'],
            rev: ['この前は、ねむかっただけだもん', 'お父さんに、教わってきたからね', 'ひとりで、いっぱい練習したよ', '今日は、泣かない。…たぶん'],
            again: ['また来た！ぼくのこと、すき？', '今日も、ぼくが勝っちゃうよ', 'えへへ。この前のつづき、しよ', '待ってたよ。ずっと、門のところで'],
            got: ['とったー！見た？ねえ、見た？', 'がおー！ぼくの札だ！', 'えいっ。…あ、合ってた！', 'おにの手は、早いんだぞ', 'お父さんに、見せてくる！', 'これ、持って帰っていい？', 'ぼくにも、わかったもん', 'やった、やった、やったー！', '角が、ぴんって、したんだ', '{鬼|おに}に{金棒|かなぼう}、ぼくに札！'],
            got3: ['ぼく、天才おにかもしれない', 'みっつ！まだ、手で数えられるよ', 'つよい？ねえ、ぼく、つよい？', 'もう、赤おにさまって呼んでいいよ'],
            word: ['「{w}」！…って、なあに？', '「{w}」、お父さんに教えてあげる', '「{w}」は、もう、ぼくのだよ', '「{w}」。字は、まだ書けないけど'],
            lost: ['ああっ、ぼくのー！', 'うっ…な、泣いてないもん', 'ずるい。手が長い', 'いま、まばたきしてたの', 'やだやだ、それがよかった', 'お父さんに、言いつけるからね', 'もうちょっとで、届いたのに', '鼻が、つんとしただけ…', 'おに！…あ、おには、ぼくだ', 'ひどい。まだ、子どもなのに'],
            lost3: ['う、うえっ…がまん、がまん', 'ねえ、一枚だけ、ちょうだい？', 'きみのほうが、おにだよ…', 'なみだで、札が見えない…'],
            slip: ['あっ。さわっただけだもん', 'ちがった。…見てた？', 'しゃっくりが、出ちゃって…', 'つめが、ひっかかったの', 'ひらがな、まちがえた…', 'いまの、なしにして？'],
            laugh: ['きゃはは！まちがえたー！', 'ぼくも、さっき、それ思った', 'だいじょうぶ？泣いてもいいよ', 'おてつき、いけないんだー', 'わーい、おそろいだ', 'きゃっきゃっ。もう一回やって', '来年の話より、おもしろい'],
            doze: ['すう…すう…お父さん…', '…むにゃ。豆、いらない…', 'ねむくない…ねむく、な…', 'すぴー…ひっく', '…はっ。よだれ、出てた？'],
            corner: ['ど、どうしよう。どうしよう', 'いま泣いたら、負けちゃう…', 'お父さん、まだ来ないかな…', 'ううっ…おにだもん、こわくない'],
            edge: ['あといっこ！あといっこ！', 'お父さん、見ててよ！', '勝ったら、{肩車|かたぐるま}してもらうんだ', 'どきどきして、角がかゆい'],
            win: ['勝ったー！おにの勝ちー！', 'お父さーん！勝ったよー！', 'もう、泣き虫って言わせないよ', 'きみも強かったよ。えらいえらい', 'お山のみんなに、いばってくる'],
            lose: ['うわああん！お父さーん！', 'えーん。豆、ぶつけてやるー！', '泣いてない。目から、汗が出たの', 'もう一回！ぼくが勝つまでやる！', 'ひっく…ひっく…つよいね…', '次は、お父さんを連れてくるから'],
            even: ['おんなじ？じゃあ、なかよしだね', 'はんぶんこ。大きいほうが、ぼくね', '引き分けって、泣いていいの？'],
            fast: ['えっ、えっ？いま、なに？', 'まだ、最初の字を考えてるのに！', '手が、びゅんって、した…'],
            back: ['わっ、うしろにいる！', 'こないで、こないでー！'],
            lead: ['ぼくのほうが、多いよね？数えて', 'おやつにしても、いい？'],
            trail: ['まだ半分だもん。半分って、なに？', 'ここから、本気のおにになるよ'],
            memo: ['これ、なんて読むの？…うそうそ', 'じーっと見ると、目がぱちぱちする', 'あっちのが、ぼくの札。決めたの'],
            laugh2: ['きゃはは、二回目ー！', 'おてつきおにだ！おなかま！'],
            poke: ['ほっぺ、つんつんしないで', '角は、だめ！のびなくなっちゃう', 'くるくるの毛、さわりたい？', 'きゃっ。もう一回！', '高い高い、して？'],
            late: ['まだ起きてるの？おにが来るよ'],
            early: ['おはよう。ぼく、ひとりで起きたよ'],
            rout: ['…う、うう、うわああああん！', 'きみ、ほんとは{閻魔|えんま}さま？'],
            crush: ['やりすぎた？なでてあげるね'],
            near: ['あといっこだったのにー！', 'いまの、ぼくが勝ったことにして'],
            cup: ['みんな、大きい…。帰っていい？', 'お{弁当|べんとう}、もう食べちゃった'], fin: ['け、決勝？それ、食べられる？'],
            pick: ['ぼく？ほんとに？', 'がおー！', 'だっこ！'] },
        neko: {
            hello: ['ふああ…。で、何するの？', 'ひまだから、遊んであげる', 'こたつから出てきてあげたのよ', 'いいわよ。ひざの上、あけといて', '今日の気分は…まあまあね', '札って、ひっかきたくなるのよね', '先に言っとくけど、手は早いわよ', 'お昼寝のあとだから、強いわよ'],
            ny: ['おめでと。お年玉は、かつおぶしでいいわ', 'こたつとみかんがあれば、いいお正月', '初のびをしてきたところよ'],
            rev: ['この前のは、本気じゃなかったし', 'べ、別に気にしてないから', 'きょうは、つめをといできたの', '根に持つ性格なの、あたし'],
            again: ['また負けに来たの？', 'いい遊び相手ができたわ', 'また来ると思ってたわ', 'なつかれちゃったかしら'],
            got: ['いただきっ', 'にゃふふ、ちょろいちょろい', 'ごめんね、手が勝手に', 'ねこの手も、早いのよ', 'しっぽで取ったようなものね', '見てるだけで、手が動くの', 'これ、つめとぎにちょうどいいわ', 'あら、ほしかった？', 'ねらった{獲物|えもの}は、逃がさないの', '音がしたから、つい'],
            got3: ['じゃれてるだけなのに', 'あら、止まらなくなっちゃった', '遊びのつもりだったのに、悪いわね', '今日のあたし、ひげがぴんとしてる'],
            word: ['「{w}」？それくらい知ってるわ', '「{w}」、もらっていくわね', '「{w}」ね。はい、覚えた？', '「{w}」。二度は言わないわよ'],
            lost: ['むっ。今、よそ見してただけ', 'フーッ！それ、あたしの！', '…おもしろくない', 'つめ、出してもいい？', '今の、あたしのひげにさわった', 'ちょっと、毛が抜けたじゃない', '…ゆずってあげたの', 'いま、まばたきしてたのよ', 'その札、あとで返してもらうから', 'なによ、その顔'],
            lost3: ['ちょっと、調子に乗らないで', 'もう、しっぽがふくらんできた！', 'かつおぶしで、手を打たない？', 'あんた、ほんとはねこでしょ'],
            slip: ['…さわっただけよ', '毛づくろいしてただけ', 'い、今のは肉球がすべったの', '影が動いたから、つい', '…見た？見てないわよね', '準備運動よ、準備運動'],
            laugh: ['にゃはは、おっちょこちょい', 'あらあら、どこ見てるの', 'ぷぷっ。顔、赤いわよ', 'そそっかしいのは、きらいじゃないわ', 'あせると、しっぽをふまれるわよ', 'そこじゃないにゃ。…今のなし', 'ひとの札より、耳をすませなさい'],
            doze: ['ふああ…', 'あ、ちょうちょ…', '日なたが、あったかいの…', 'のびー…っと', '毛玉が気になって…'],
            corner: ['ちょっと、本気出すわよ？', 'べ、別に、あせってないし', 'しっぽが、勝手にふくらんでる…', '高いところに登りたくなってきた'],
            edge: ['あと少しで、あたしの勝ちね', 'ほら、がんばりなさいよ', 'もう、のどを鳴らしちゃいそう', 'あと一枚。目をつぶってても取れるわ'],
            win: ['当然でしょ。なでてもいいわよ', 'ねこをかぶってたの、気づかなかった？', 'おやつは？勝ったら出るって聞いたけど', 'また遊んであげる。気が向いたらね', '負けた顔も、かわいいじゃない'],
            lose: ['ふん！もう知らない！', '負けてない。あきただけ！', '…あっち行って', 'いまのは、ねこパンチの練習よ', '…ちょっとだけ、見直したわ', 'こたつに帰る'],
            even: ['引き分け？じゃ、あたしの勝ちで', '今日はこれくらいにしてあげる', 'まあ、ひざに乗ってあげてもいいわ'],
            fast: ['ちょっと、ねこより早いってどういうこと', '…今、ひげが風でゆれたわ', 'なに今の。ねずみ？'],
            back: ['ふうん、追いかけっこは好きよ', 'あら、起きたの？'],
            lead: ['半分寝ててもこの差ね', '後半は、しっぽだけで相手するわ'],
            trail: ['ね、ねこは後半に強いのよ', 'まだ、つめを出してないだけ'],
            memo: ['覚えるより、飛びかかるほうが得意', 'あの札、においがするわ', '…あっちの札、もう決めたから'],
            laugh2: ['また？肉球、貸してあげましょうか', 'あんた、毛づくろいでもしたら？'],
            poke: ['気安くさわらないで', '…もうちょっと、右', 'ごろごろ…って、鳴ってないわよ', 'そこは、だめ', 'なに？おやつ？'],
            late: ['夜はこれからよ。目がさえてきた'],
            early: ['朝は苦手なの。小さい声でお願い'],
            rout: ['ありえない…。あたし、今日は毛並みが悪いの', '…ねこの前で、やりすぎじゃない？'],
            crush: ['あら、ねずみと遊んでるのかと思った'],
            near: ['ひげ一本の差ね', 'いまの、もう一回やったらわからないわ'],
            cup: ['大会？ひざかけが出るって聞いて', '勝ち抜きなんて、あくびが出るわ'], fin: ['ここまで来たら、ゆずらないわよ'],
            pick: ['…呼んだ？', 'にゃに？', 'ひまなの？いいわよ'] },
        usagi: {
            hello: ['おそいおそい！待ちくたびれたよ', '早く始めよう。足がむずむずする', '耳は長いよ。手は、もっと早いよ', '月から、ひとっとびで来たんだ', '{餅|もち}つきの手を止めて来たよ', 'かけっこでも、かるたでも、どうぞ', '今日は寝ないよ。…たぶんね', 'ぴょんと行って、さっと取る。以上！'],
            ny: ['あけまして…はい、おめでとう！次！', 'つきたてのおもち、持ってきたよ', '初日の出も、ぼくが一番に見たよ', 'お年玉は、にんじんでもいいよ'],
            rev: ['この前は、昼寝が長すぎただけ', '今日は、目覚ましを三つ持ってきた', 'あれから、かめに教わったんだ', '走りこみをしてきた。かるたなのに'],
            again: ['また？いいよ、すぐやろう！', '足あとを追ってきたの？やるね', 'この前の続き、続き！', '今日は、追いつけるかな？'],
            got: ['ぴょん！はい、いただき', 'もう取っちゃった', 'ひと足お先に！', '聞こえたときには、とんでたよ', 'おそい、おそい', 'この耳は、かざりじゃないよ', '次の札、まだ？早く早く', 'ぺったん！いい音でしょ', 'にんじん一本ぶんの札だね', '風かと思った？ぼくだよ'],
            got3: ['ちょっと休んでも、勝てそうだね', '止まらない、止まらない！', 'あれ、後ろにだれもいないや', 'この調子なら、昼寝ができるな'],
            word: ['「{w}」！聞いてすぐ、とんだよ', '「{w}」、月でも使うよ', '「{w}」ね。はい、次、次！', '「{w}」は、耳の奥にしまったよ'],
            lost: ['ええっ、ぼくより早いの？', 'いま、とぼうとしてたのに', 'だんっ！…足が勝手に鳴っただけ', '耳がからまったんだ', 'くうう、足がすべった', '足音なんか、聞こえなかったぞ', '待って、今のもう一回！', 'ぼくが二番？うそでしょ', '早すぎて、通りすぎちゃった', 'まばたきしてたら、なくなってた'],
            lost3: ['きみ、足にばねでも入ってるの？', 'こんなに走らされるの、初めてだ', 'ちょっと、息が切れてきた…', 'もしかして、かめのお弟子さん？'],
            slip: ['あっ、早とちり！', 'とびすぎた！', 'ブレーキ、ブレーキ！', 'せっかちって、よく言われる…', '今のは、準備運動のジャンプ', '足が先に出ちゃった'],
            laugh: ['あはは、ぼくよりせっかちだ！', 'あわてんぼう仲間だね', '着地したら、ちがう札だったね', 'いいジャンプ。方向以外はね', 'ぴょんと外れ！', '急がば回れ、だってさ', '耳、貸そうか？'],
            doze: ['すう…すう…', 'ちょっとだけ…五分だけ…', 'かめさん、まだあんなところ…', 'むにゃ…おもち、つけたよ…', '…はっ！いま、何枚目？'],
            corner: ['た、大変。かめが見えてきた！', '耳が、ぴんぴん立っちゃう', 'あわてない、あわてない…むり！', '昼寝なんか、するんじゃなかった'],
            edge: ['ゴールが見えた！', 'あと一枚。寝ない、寝ないぞ', 'ここで寝たら、昔話になっちゃう', 'はい、あとひとっとび！'],
            win: ['一等賞！にんじん、ちょうだい', 'ゴール！…かめ、来てないよね？', 'ね、寝なければ勝てるんだよ', 'もう一回？今すぐ？いいよ！', '勝った勝った。月まで聞こえた？'],
            lose: ['また、昔話のとおりだ…', '寝てないのに、負けた…', 'かめにだけは、言わないで', 'くやしい！だん、だん、だん！', '耳まで、しおれちゃった', '今度は、最後まで走るからね'],
            even: ['同時にゴール！写真判定だね', '引き分けって、もどかしい！', 'じゃあ、決着は次！今すぐ！'],
            fast: ['えっ、まだ一文字しか聞いてない！', 'ぼくの前を、何か通った？', 'は、早い。月までとべるよ'],
            back: ['うわっ、足音が近い！', 'え、もう追いついたの？'],
            lead: ['半分か。お昼寝の時間かな', '楽勝、楽勝。ふああ…'],
            trail: ['まだ半分。ここから全力！', '後半の上り坂は、得意なんだ'],
            memo: ['もう覚えた！まだ始まらないの？', '札までの道を、頭で走ってるんだ', 'じっとしてるのが、一番むずかしい'],
            laugh2: ['二回目！足、しばっておく？', 'せっかち大会なら、優勝だね'],
            poke: ['耳はだめ！くすぐったい', 'なに？もう始まる？', 'しっぽは丸いよ。見る？', 'びっくりして、とんじゃった', 'なでるなら、三秒だけね'],
            late: ['月がきれいだね。実家が見えるよ'],
            early: ['早起きだね。ぼくは三時に起きたよ'],
            rout: ['見えなかった…ぼくが、かめなの？', '月に帰って、おもちをついてくる…'],
            crush: ['あれ、まだスタートのところ？'],
            near: ['うう、鼻の差だ！', 'あと半歩、あと半歩だった！'],
            cup: ['早く優勝して、月に帰るんだ！', '待ち時間が、一番つらかった…'], fin: ['決勝だ！今日は、昼寝ぬき！'],
            pick: ['早く早く！', 'ぴょん！', 'いつでもいいよ'] },
        kitsune: {
            hello: ['お手やわらかにお願いしますね', 'この耳から、逃げられますかな', 'お待ちしておりました、コン', '今日も、よいつやの札ですね', 'お{稲荷|いなり}さんに、お参りしてきました', '何が{賭|か}かっているんです？あ、何も？', 'ずるはしませんよ。ええ、今日は', 'お顔の色で、だいたいわかりますよ'],
            ny: ['{謹|つつし}んで新年のお喜びを、コン', 'お正月は、油揚げの{値|ね}が上がりまして', '{初詣|はつもうで}は、ぜひ私の神社へ'],
            rev: ['先日の借りは、お返ししますよ', '同じ手は、二度と食いません', 'あの夜から、耳をみがいてきました', '研究させていただきましたよ、あなたを'],
            again: ['おや、また化かされに？', '{懲|こ}りない方は、好きですよ', 'おや、あなたも負けず嫌いですね', 'いらっしゃると思っていました'],
            got: ['お先に失礼', '聞こえておりましたよ', 'ふふ、いただきました', '油断も{隙|すき}もない、とは私のこと', '最初の一音で、わかりました', 'あなたの目線が、教えてくれました', '尾の先ほどの差でしたね', '失礼、足音も立てずに', '私のしっぽ、何本に見えます？', 'まずは、ごあいさつ代わりに'],
            got3: ['おやおや、私ばかり、すみません', 'きつねにつままれたようなお顔ですね', 'おや、{種明|たねあ}かしは、いたしませんよ', '今日は、耳の調子がよすぎまして'],
            word: ['「{w}」、確かにいただきました', '「{w}」は、私の得意札でして', '「{w}」。試験に出ますよ、きっと', '「{w}」、お忘れ物ですよ'],
            lost: ['…ちっ。いえ、何でもありません', 'むう、出し抜かれました', '今のは、まぐれですよね？', 'お見事、とは言いませんよ', 'ほう。そう来ましたか', '計算では、私の札でしたのに', '今、葉っぱでも使いました？', '…今のは、{譲|ゆず}ったことにしましょう', '耳は聞いていたのですが、手がね', 'なるほど、これは手ごわい'],
            lost3: ['まさか、耳が四つあるのでは', '何か、たねがあるんでしょう？', 'あなた、人間に化けていません？', '{尾|お}が一本、増えそうなくらい悔しい'],
            slip: ['し、しまった！', '私としたことが…', '見なかったことにしてください', '化かすつもりが、化かされました', '今のは、あなたを試したのです', '…笑いましたね？'],
            laugh: ['コンコンコン！失礼、つい', '引っかかりましたね', '{油揚|あぶらあ}げにでも見えましたか', 'その札、昨日は合っていましたよ', '私の{暗示|あんじ}が、効いたようですね', 'おやおや、早とちりさん', '似ていますものね。ええ、とても'],
            doze: ['おや、まだですか', '（口笛）', 'お先に、お茶をいただいても？', 'あくびが移りますよ'],
            corner: ['こ、これは計算違いです', '冷や汗が止まりません…', 'ここで化ければ、逃げられますが…', 'お、落ち着きましょう。私が'],
            edge: ['勝負あったようですね', 'そろそろ、お開きでしょうか', '油揚げの準備を、お願いします', '次で、おひらきですね'],
            win: ['化かし合いは、私の勝ちですね', 'いや、いい勝負でした。本当ですよ？', 'また、だまされにいらしてください', '勝って{兜|かぶと}の{緒|お}をしめよ、と申します', 'お礼は、油揚げ二枚で結構です'],
            lose: ['目、目が回る…', '{策|さく}におぼれるとは、このこと…', 'きつねが、つままれました…', '参りました。{尻尾|しっぽ}を巻いて帰ります', '種も仕掛けも、ありませんでした…', '次は、分身して来ますから'],
            even: ['痛み分け、ですね', 'この続きは、また今度', '化かし合いは、五分と五分ですね'],
            fast: ['ま、まだ読み終わっていませんよ！', '今、私の耳より早かったですね？', 'ほう…先読みですか'],
            back: ['おや、背中に足音が', '追いつくとは、お人が悪い'],
            lead: ['後半は、少し手をゆるめましょうか', 'ここまでは、{筋書|すじが}きどおり'],
            trail: ['前半は、わざとですよ。わざと', '策は、後半にとってあります'],
            memo: ['場所は、もう覚えました。あなたは？', '右から二番目が、あやしいですね', '目ではなく、耳で覚えるのです'],
            laugh2: ['二度あることは、三度ありますよ', '手のほうが、お先に走りますね'],
            poke: ['しっぽは、おさわり禁止です', 'おや、何かご用で？', '耳は、やめてください。耳は', '…油揚げなら、いただきます', '化けの皮は、はがれませんよ'],
            late: ['{丑三|うしみ}つ時は、私の時間ですよ'],
            early: ['朝もやの勝負とは、いきですね'],
            rout: ['手も足も、しっぽも出ませんでした', '夢ですね。私、化かされていますね？'],
            crush: ['少々、化かしすぎましたか'],
            near: ['毛一本の差。いや、しびれました', '最後の一枚が、効きました…'],
            cup: ['くじには、{細工|さいく}しておりませんよ', 'お相手があなたとは、{奇遇|きぐう}ですね'], fin: ['決勝ですか。化けるなら、今ですね'],
            pick: ['コン。お呼びで？', 'おや、私でよろしいので？', 'ふふ、ご指名ですね'] },
        tsuru: {
            hello: ['どうぞ、お手やわらかに', '千年のわざを、お見せしましょう', '静かに、聞き入るのですよ', '雪の庭から、まいりました', '背筋をのばして。よい姿勢ですこと', '一枚一枚、心をこめて取りましょう', '今日は、どんな言葉に会えるでしょう', 'かるたは、礼に始まり礼に終わります'],
            ny: ['あらたまの年の始め、おめでとう存じます', 'つるは千年、今年もよろしくね', '{初日|はつひ}が、羽にまぶしゅうございました'],
            rev: ['あなたの腕前、忘れておりませんよ', '今日は、羽を休めるひまもなさそう', 'あの日から、朝の稽古を増やしました', '負けて知る、耳の浅さですわ'],
            again: ['まあ、よくいらっしゃいました', 'くり返すことこそ、上達の道です', 'その熱心さ、見習いたいものです', '昨日より、よいお顔ですよ'],
            got: ['ごめんあそばせ', '一声で、十分ですわ', 'はやる心を、しずめるのです', '音の前の、息を聞くのです', '羽ばたき一つで、足りました', '静けさの中に、答えはあるのです', '恐れ入ります', '考えるより先に、羽が動きましたの', '昔、よく取った札ですわ', 'ふふ。年の功、ですかしら'],
            got3: ['つるの一声、と申しますでしょう', '少し、大人げなかったかしら', 'あら、わたくしとしたことが、つい', '{目移|めうつ}りしては、いけませんよ'],
            word: ['「{w}」、もう覚えましたね？', '「{w}」、次はお取りなさいね', '「{w}」。声に出して、三度おっしゃい', '「{w}」。例文も、覚えておきましょう'],
            lost: ['まあ！', '今のは、お見事でした', 'あら、わたくしより先に…', '目が覚めましたわ', 'ほんに、素早いお手ですこと', 'わたくしの羽が、重くなったかしら', 'よく稽古なさっていますのね', 'その一枚は、{譲|ゆず}れませんでしたのに', 'お若い方には、かないませんわ', '拍手を。羽ですけれど'],
            lost3: ['すばらしい耳をお持ちですこと', 'これは、うかうかできませんわね', '千年生きて、初めてですわ、こんなこと', 'あなたに、羽を一枚差し上げたい'],
            slip: ['お、お恥ずかしい…', 'まあ、わたくしとしたことが', '…ご{内密|ないみつ}に、お願いしますね', '今のは、羽がすべりまして', '…お茶を、いただいてきますわ', '{弘法|こうぼう}にも筆の誤り、ですわね'],
            laugh: ['うふふ、あせりは{禁物|きんもつ}ですよ', '落ち着いて、もう一度', 'まあ、かわいらしい', '手より先に、心を置くのです', '急いては事を{仕損|しそん}じますよ', 'あらあら。深く息をなさって', '間違いも、よい先生ですわ'],
            doze: ['（うとうと…）', '羽づくろいでも、いたしましょう', '片足で、少し休みます', '雪の音が、聞こえますわ…'],
            corner: ['胸が高鳴ってまいりました', 'まあ、どうしましょう', '羽の先まで、冷たくなって…', '首を長くして、待ちすぎましたか'],
            edge: ['{名残惜|なごりお}しいですが、そろそろ', '最後まで、気を抜かずに', '次の一枚、心静かに', '花も、散りぎわが大切です'],
            win: ['よい一番でした。またお相手を', '年の功、ということにしておきます', 'お顔を上げて。よい勝負でした', '悔しさは、明日の力になりますよ', '千年かけて覚えましたもの'],
            lose: ['参りました。お見事です', 'わたくしも、まだまだ{修業|しゅぎょう}が足りません', 'よいものを見せていただきました', '胸がすくような取り方でした', '頭が下がります。ええ、本当に', '今日の札、忘れませんわ'],
            even: ['{互角|ごかく}でしたね。よい勝負でした', '{甲乙|こうおつ}つけがたい、とはこのこと', '{双方|そうほう}、見事な取り合いでした'],
            fast: ['まあ、まだ{上|かみ}の{句|く}も終わらぬうちに', '目にも留まらぬ、とはこのこと', 'あなた、羽をお持ちなの？'],
            back: ['まあ、息を吹き返しましたね', '追い風が、そちらに吹きましたわ'],
            lead: ['折り返しです。お背中をのばして', '前半は、わたくしの舞でしたね'],
            trail: ['これは、本気で舞いませんと', '後半こそ、かるたの花ですわ'],
            memo: ['札の並びを、絵のように{眺|なが}めて', '目を閉じて、もう一度思い出すのです', '近い札から、覚えましょうね'],
            laugh2: ['二度目ですわね。お水を一口どうぞ', '札は、逃げませんのよ'],
            poke: ['まあ、羽が乱れますわ', 'なにか、お困りごとかしら', '頭の赤いのは、生まれつきです', 'お{行儀|ぎょうぎ}よく、ね？', 'ふふ、くすぐったい'],
            late: ['{夜更|よふ}けの稽古、感心ですけれど…'],
            early: ['朝の空気は、耳によいのですよ'],
            rout: ['{脱帽|だつぼう}です。この赤いのは、脱げませんが', 'もう、わたくしが習う番ですわね'],
            crush: ['少し、{厳|きび}しすぎましたかしら'],
            near: ['最後まで、息ができませんでした', '紙一重の、よい勝負'],
            cup: ['晴れの場です。背筋をのばして', '一枚の札にも、礼を尽くしましょう'], fin: ['決勝の席です。悔いのないように'],
            pick: ['お呼びでしょうか', 'まあ、うれしいこと', 'はい、こちらに'] },
        taka: {
            hello: ['いざ、{尋常|じんじょう}に勝負', '手加減はせぬぞ', 'この目から、逃れられると思うな', '空から見ていた。来ると思っていた', '油断すれば、一枚も残らんぞ', '音を立てるな。集中しろ', '{獲物|えもの}は、十枚か', '手を、{膝|ひざ}の上に置け'],
            ny: ['初夢には、もう出てやったぞ', '年が明けても、勝負は勝負だ', '{一富士|いちふじ}より高く、飛んできた', '正月だろうと、{爪|つめ}はといである'],
            rev: ['先日の{雪辱|せつじょく}、果たさせてもらう', '二度は負けん', 'お前の手筋は、もう見切った', '借りは、返すためにある'],
            again: ['その心意気や、よし', '{懲|こ}りずに来たか。見上げたものだ', '何度でも来い。それでいい', '目つきが、変わったな'],
            got: ['遅い', '甘い', 'もらった', '{能|のう}あるたかも、時には爪を出す', '影しか、見えなかったろう', '三里先からでも、見える', '迷ったな', '{一撃|いちげき}だ', '獲物は、待ってはくれん', '聞く前に、もう飛んでいる'],
            got3: ['どうした、その程度か', '一瞬の迷いが、{命取|いのちと}りだ', '羽を休める間もない', '立て。まだ終わっていない'],
            word: ['「{w}」。胸に刻んでおけ', '「{w}」、聞こえたか', '「{w}」。次は、お前が取れ', '「{w}」。逃した獲物は、よく見ておけ'],
            lost: ['ぬうっ…！', '{見切|みき}られたか', 'おのれ、次は逃さん', '…やるな', '{獲物|えもの}を、さらわれたか', 'なに…？', 'その爪、隠していたな', '風向きが変わったか', '…目で追えなかった', 'その一枚、高くつくぞ'],
            lost3: ['ば、ばかな。この私が', '久しぶりに、血が騒ぐ', '何者だ、お前は', '面白い。羽が、鳴っている'],
            slip: ['ふ、{不覚|ふかく}…！', '早まったか', '…忘れろ', '…太陽が、まぶしかった', '{勇|いさ}み足だ。笑うな', 'この爪が、すべるとは'],
            laugh: ['{隙|すき}だらけだ', '{功|こう}をあせったな', 'ふっ。青いな', '{狙|ねら}いを定めてから、飛べ', '{空振|からぶ}りだな', '{焦|あせ}る者から、落ちていく', '目を開け。耳もだ'],
            doze: ['片目で、十分だ', '…あくびが出る', '風を、待っている', '…遅いな。{巣|す}を作れそうだ'],
            corner: ['{背水|はいすい}の{陣|じん}、か', 'この程度で、動じはせぬ…', '{崖|がけ}の上に、立った気分だ', '…追われる側とはな'],
            edge: ['勝負は、見えたな', 'とどめだ', '{爪|つめ}は、もう掛かっている', '{覚悟|かくご}しろ'],
            win: ['出直してまいれ', 'よい目をしていた。また来い', 'お前は、まだ高く飛べる', '負けを、{翼|つばさ}に変えろ', '空で待つ。上がってこい'],
            lose: ['…{完敗|かんぱい}だ。見事', 'この負け、胸に刻んでおく', '師と呼ばせてもらおう', '{潔|いさぎよ}く、{兜|かぶと}を脱ごう', 'その目、{鷹|たか}の目だ', '上には上がいる、か'],
            even: ['勝負は、預けた', '{互角|ごかく}か。面白い', '同じ高さを、飛んだな'],
            fast: ['速い…！', '今の{踏|ふ}み込み、{只者|ただもの}ではないな', '…羽音も、しなかった'],
            back: ['背後を取られたか', 'ほう、上がってきたな'],
            lead: ['半分だ。息が上がっているぞ', '気を抜くな。私は抜かん'],
            trail: ['ここからが、{狩|か}りだ', '高度を、上げる'],
            memo: ['配置を、目に焼きつけろ', '上空から見ろ。全体をだ', '…もう、覚えた'],
            laugh2: ['二度目は、{命取|いのちと}りだと言ったはずだ', '{爪|つめ}を、収めろ'],
            poke: ['…気安く触るな', '{噛|か}むぞ', '羽を、逆なでするな', '用があるなら、言え', '…少しだけだぞ'],
            late: ['{夜目|よめ}も、利くほうでな'],
            early: ['{朝駆|あさが}けか。悪くない'],
            rout: ['言葉もない。{完敗|かんぱい}だ', 'この私を、{地|ち}に落としたか'],
            crush: ['飛ぶ前に、終わったな'],
            near: ['紙一重だった。認めよう', '最後まで、目が離せなかった'],
            cup: ['勝ち残るのは、ひとりだ', 'どの山から来た。…まあ、座れ'], fin: ['{頂|いただき}に立つのは、ひとりだけだ'],
            pick: ['…呼んだか', '{命知|いのちし}らずめ', 'よかろう'] },
        hoou: {
            hello: ['よくぞ、ここまで参った', '翼なき身で、どこまで飛べるかのう', '百年ぶりの客じゃ', 'ほう、金の羽の持ち主か', '静まれ。言葉が降ってくるぞ', '雲の上は、ひまでのう', 'そなたの声、町まで届いておったぞ', 'さあ、舞うとするかのう'],
            ny: ['{瑞兆|ずいちょう}じゃ。よい年になるぞ', '天も、そなたに{年賀|ねんが}を述べておる', 'めでたい日には、余が降りるものじゃ'],
            rev: ['そなたの名、空にも届いておるぞ', '余を負かした者の顔、よう見せよ', '雲の上で、{噂|うわさ}になっておるぞ'],
            again: ['まだ、心は折れておらぬな', 'また{挑|いど}むか。よい心がけじゃ', '{懲|こ}りぬのう。それでこそじゃ', '前より、光って見えるぞ'],
            got: ['聞くまでもない', 'ほほ、風が教えてくれたわ', '音より先に、心が動くのじゃ', 'そこにあると、知っておった', '光は、音より速いのでな', '羽一枚、{揺|ゆ}らしたまでじゃ', 'その札は、余を呼んでおった', '気づいたか？今のが、余じゃ', 'まばたきは、{禁物|きんもつ}じゃぞ', '千年前にも、取った札よ'],
            got3: ['これも定めと思うがよい', '案ずるな。{挑|いど}むことに意味がある', '手をのばせ。届くやもしれぬ', '{退屈|たいくつ}させるでないぞ'],
            word: ['「{w}」…忘れるでないぞ', '「{w}」か。よい札じゃ', '「{w}」、そなたに{授|さず}けよう', '「{w}」…よい{響|ひび}きじゃのう'],
            lost: ['なんと…！', '見えなんだ…', 'ほう、今のは見事じゃ', '千年ぶりに、おどろいたぞ', '余の羽より、速いとな', '今、風が止まったわ', '…面白い。実に面白い', '人の手とは、{侮|あなど}れぬものよ', 'それは、余の好きな札じゃったのに', 'ほほ、{久方|ひさかた}ぶりの負けじゃ'],
            lost3: ['そなた、まことに人の子か？', '羽が{逆立|さかだ}つわ', '{天変地異|てんぺんちい}の前ぶれかのう', 'そなた、{翼|つばさ}を隠しておらぬか'],
            slip: ['む…？これは、したり', '天も、{過|あやま}つことはある', '…雲が、目に入ったのじゃ', '忘れよ。今のは忘れよ', 'ほほ、手ならぬ羽がすべったわ'],
            laugh: ['ほほほ、{愛|う}いやつじゃ', 'あわてるでない。札は逃げぬ', '人の子は、せわしないのう', 'ほほ。札が驚いておるぞ', '迷いも、また道じゃ', '目で追うな。耳で待て'],
            doze: ['{退屈|たいくつ}しのぎには、なるかのう', '…少し、眠るかのう', '雲が、よう流れるのう', '…百年ほど、寝てもよいか'],
            corner: ['この胸騒ぎは、何じゃ', 'まさか、この{余|よ}が…', '羽の先が、震えておる', 'こんな心地は、初めてじゃ'],
            edge: ['終わりは、静かに来るものじゃ', 'あと一枚。空が開くぞ', '別れの時が、近いのう'],
            win: ['また{挑|いど}むがよい。空で待っておる', '{励|はげ}めよ。まだまだ高く飛べる', 'そなたの火、確かに見えたぞ', '泣くでない。星も一度は{沈|しず}む', '千回{挑|いど}め。余は待つのが得意じゃ'],
            lose: ['見事じゃ。空も、そなたを祝うておる', '{余|よ}に勝つ者が、現れようとは', '今日より、そなたは空の友じゃ', 'ほほ、負けて心地よいとはのう', '町の空で、自慢してまわるぞ'],
            even: ['天と地が、{釣|つ}り合うたか', '雲も、月も、{譲|ゆず}らぬのう'],
            fast: ['なっ…今のは、{稲妻|いなずま}か', '余が、まだ聞いておらぬぞ', '時を、止めたのか？'],
            back: ['ほう、{昇|のぼ}ってきたのう', '炎が、強うなったな'],
            lead: ['{半|なか}ばじゃ。息は続くか？', '空は、まだまだ高いぞ'],
            trail: ['ほほ、血がたぎるのう', '余も、羽を広げるとするか'],
            memo: ['札の声に、耳を澄ませよ', '見るのではない。{映|うつ}すのじゃ', '余は、目を閉じておるぞ'],
            laugh2: ['二度も転ぶとは、元気じゃのう', '落ち着け。空は逃げぬ'],
            poke: ['これ、{尾羽|おばね}に触れるでない', 'ほほ、{大胆|だいたん}なやつじゃ', '熱いぞ。気をつけよ', '…今日は許そう', 'なんじゃ、願いごとか？'],
            late: ['夜の空も、明るうしてやろう'],
            early: ['朝日と、{共|とも}に参ったぞ'],
            rout: ['…天が、ひっくり返ったわ', '余の千年は、何じゃったのか'],
            crush: ['火が、少し強すぎたかのう'],
            near: ['星一つの差じゃった', '久しぶりに、息を{呑|の}んだわ'],
            cup: ['{余|よ}が大会に出るのは、百年ぶりじゃ', 'くじとは、おもしろいものじゃのう'], fin: ['決勝で会えるとは、{天晴|あっぱ}れじゃ'],
            pick: ['{余|よ}を、呼んだか', 'ほほ、よい{度胸|どきょう}じゃ', '{面|おもて}を上げよ'] }
    };
    var said = {}, sayT = 0;
    function line(o, k) {          // the next of its lines for k; none comes again before all have been said
        var L = SAY[o.id][k], q = o.id + k; if (!said[q] || !said[q].length) said[q] = shuffleInPlace(L.slice()); return said[q].pop();
    }
    function ruby(t, w) { return esc(t).replace(/\{w\}/g, function() { return esc(w); }).replace(/\{([^|{}]+)\|([^{}]+)\}/g, '<ruby>$1<rt>$2</rt></ruby>'); }
    function snug(b) { var e = b.firstChild, r = document.createRange(); r.selectNodeContents(e); e.style.width = Math.ceil(r.getBoundingClientRect().width) + 25 + 'px'; }          // no wider than its lines
    function point(b) {          // the result: what it says stands under its face, the bubble's point below it
        var e = b.querySelector('.kr-res .kr-say > span'), f = b.querySelector('.kr-score .kr-kao').getBoundingClientRect(), q = e.getBoundingClientRect(), x = f.left + f.width / 2, d = Math.max(0, Math.min(x + 24 - q.right, window.innerWidth - 12 - q.right));
        e.style.left = Math.round(d) + 'px'; e.style.setProperty('--tx', Math.round(Math.min(q.width - 20, x - q.left - d - 5)) + 'px');
    }
    function say(k, ms, w) {
        var b = view && view.querySelector('.kr-say'); if (!b) return; clearTimeout(sayT);
        b.innerHTML = '<span>' + ruby(line(G.o, k), w) + '</span>'; b.classList.remove('on'); snug(b); void b.offsetWidth; b.classList.add('on'); b.parentNode.classList.add('talk'); sayT = setTimeout(function() { b.classList.remove('on'); b.parentNode.classList.remove('talk'); }, ms || 2300);
    }

    // ----- the animals' calls and the music -----
    var CALLS = {'tanuki':{'hello':[0.12,1.33],'got':[1.57,0.95],'lost':[2.64,0.836],'slip':[3.596,0.64],'doze':[4.356,2.739],'laugh':[7.215,1.15],'corner':[8.485,0.875],'win':[9.479,2.05],'lose':[11.649,1.66],'got2':[13.429,1.05],'lost2':[14.599,0.761]},'neko':{'hello':[15.48,0.927],'got':[16.528,0.915],'lost':[17.563,1.323],'slip':[19.006,0.484],'doze':[19.61,2.85],'laugh':[22.58,1.016],'corner':[23.716,1.004],'win':[24.84,2.7],'lose':[27.66,1.32],'got2':[29.1,0.939],'lost2':[30.158,0.812]},'kitsune':{'hello':[31.09,0.696],'got':[31.907,0.593],'lost':[32.619,0.576],'slip':[33.315,0.291],'doze':[33.726,1.0],'laugh':[34.846,0.976],'corner':[35.943,0.709],'win':[36.772,1.59],'lose':[38.481,1.24],'got2':[39.841,0.38],'lost2':[40.342,0.714]},'tsuru':{'hello':[41.176,0.96],'got':[42.256,0.685],'lost':[43.061,0.428],'slip':[43.609,0.63],'doze':[44.359,1.119],'laugh':[45.598,0.804],'corner':[46.522,0.617],'win':[47.259,1.39],'lose':[48.769,1.537],'got2':[50.426,0.69],'lost2':[51.236,0.439]},'koni':{'hello':[0.12,0.685],'got':[0.925,0.645],'got2':[1.69,0.99],'lost':[2.8,0.885],'lost2':[3.805,0.675],'slip':[4.6,0.515],'slip2':[5.235,0.325],'doze':[5.68,2.37],'laugh':[8.17,1.325],'laugh2':[9.615,1.075],'corner':[10.81,0.74],'win':[11.67,2.47],'lose':[14.26,2.075]},'usagi':{'hello':[0.12,0.9],'got':[1.14,0.59],'lost':[1.85,0.72],'slip':[2.69,1.15],'doze':[3.96,1.556],'laugh':[5.636,0.935],'corner':[6.691,1.144],'win':[7.955,2.22],'lose':[10.295,1.34],'got2':[11.755,0.9],'lost2':[12.775,0.78],'slip2':[13.675,1.32],'slip3':[15.115,0.45]},'taka':{'hello':[0.12,1.229],'got':[1.469,0.929],'lost':[2.518,0.823],'slip':[3.461,0.577],'doze':[4.159,1.133],'laugh':[5.412,0.953],'corner':[6.485,1.042],'win':[7.646,2.175],'lose':[9.942,1.75],'got2':[11.812,0.709],'lost2':[12.642,0.657]},'hoou':{'hello':[51.794,1.14],'got':[53.055,0.95],'lost':[54.125,0.92],'slip':[55.165,0.79],'doze':[56.075,1.04],'laugh':[57.235,1.14],'corner':[58.496,1.12],'win':[59.736,2.32],'lose':[62.176,1.74],'got2':[64.036,0.86],'lost2':[65.017,0.94]}}, SN = { b: {}, w: {} };
    function sound(n, url, then) {          // a sound file, fetched and decoded once
        if (SN.b[n]) { then(SN.b[n]); return; } if (SN.w[n]) { SN.w[n].push(then); return; }
        var c = omkCtx(true); if (!c || !window.fetch) return; SN.w[n] = [then];
        fetch(url).then(function(r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function(a) { return new Promise(function(ok, no) { c.decodeAudioData(a, ok, no); }); }).then(function(b) { SN.b[n] = b; var L = SN.w[n]; SN.w[n] = null; L.forEach(function(f) { f(b); }); }).catch(function() { SN.w[n] = null; });
    }
    function call(o, k, v) {          // (a little higher or lower each time)
        try {
            var c = omkCtx(), b = SN.b[o.snd || 'calls'], L = [k, k + '2', k + '3'].filter(function(x) { return CALLS[o.id][x]; }), p = CALLS[o.id][L[Math.floor(Math.random() * L.length)]]; if (!c || !b || !p) return; hushCall(); var s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = 0.95 + Math.random() * 0.11; g.gain.value = v || 0.8; s.connect(g); g.connect(c.destination); s.start(0, Math.max(0, p[0] - 0.01), p[1] + 0.05); SN.c = [s, g];
        } catch (e) {}
    }
    function cry(id, k, v) { if (!getSetting('omikujiSound', true)) return; var o = OPP.filter(function(x) { return x.id === id; })[0], n = o.snd || 'calls'; sound(n, { calls: 'audio/karuta-calls-a15a950a.mp3', taka: 'audio/karuta-hawk-096b0596.mp3', usagi: 'audio/karuta-usagi-c4e5e1db.mp3', koni: 'audio/karuta-koni-7b23677a.mp3' }[n], function() { if (k) call(o, k, v); }); }          // for another game: one of its calls (without `k` they are only fetched)
    function hushCall() { try { if (SN.c) { var c = omkCtx(true); SN.c[1].gain.setTargetAtTime(0, c.currentTime, 0.04); SN.c[0].stop(c.currentTime + 0.2); } } catch (e) {} SN.c = null; }
    // the music: on unless it was turned off (or 効果音 is off and it was never turned on); soft, and softer still while a card is read
    function musicOn() { var m = load().mu; return m === undefined ? !!getSetting('omikujiSound', true) : !!m; }
    function music() {
        if (!isOn() || document.hidden || !musicOn()) { musicStop(); return; }
        sound('koto', 'audio/karuta-koto-cc8598b3.mp3', function(b) {
            if (SN.m || !isOn() || document.hidden || !musicOn()) return; try { var c = omkCtx(true), s = loopSource(c, b, 89.52381), g = c.createGain(), at = SN.at || LOOP_PRE; g.gain.value = 0; s.connect(g); g.connect(c.destination); s.start(0, at); SN.m = { s: s, g: g, t: c.currentTime - at, d: 89.52381 }; level(SN.v || 0.18, 0.8); } catch (e) {}
        });
    }
    function musicStop() { var m = SN.m; if (!m) return; SN.m = null; try { var c = omkCtx(true); SN.at = loopAt(c.currentTime - m.t, m.d); m.g.gain.setTargetAtTime(0, c.currentTime, 0.18); m.s.stop(c.currentTime + 0.9); } catch (e) {} }
    function level(v, s) { SN.v = v; try { if (SN.m) SN.m.g.gain.setTargetAtTime(v, omkCtx(true).currentTime, s || 0.25); } catch (e) {} }
    var NOTE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.2 17.6V5.4l9.6-1.9v12.2"/><ellipse cx="6.6" cy="17.7" rx="2.7" ry="2.1" transform="rotate(-16 6.6 17.7)" fill="currentColor"/><ellipse cx="16.2" cy="15.8" rx="2.7" ry="2.1" transform="rotate(-16 16.2 15.8)" fill="currentColor"/><path class="kr-off" d="M3.5 3.5l17 17.5"/></svg>';
    function musicBtn() { var b = view.querySelector('.kr-mu'), on = musicOn(); b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on); }

    // They blink, each every few seconds (art/kao3: the eyes alone, shut and half shut, laid over the face; there for the moods 0, 4 and 7, whose eyes are open)
    var blT = 0, BL = { '': 0, '0': 0, '4': 2, '7': 4 };
    function blink() {
        clearTimeout(blT); if (!isOn() || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
        var L = [].slice.call(view.querySelectorAll('.kr-kao')).filter(function(k) { return !k.closest(':disabled'); });
        blT = setTimeout(function() {
            var k = L[Math.floor(Math.random() * L.length)]; if (k && k.isConnected && !document.hidden) { lids(k); if (Math.random() < 0.18) setTimeout(function() { lids(k); }, 290); } blink();
        }, (2200 + Math.random() * 3000) / Math.max(1, L.length));
    }
    function lids(k) {
        var r = BL[k.style.getPropertyValue('--m').trim()]; if (r === undefined || !k.isConnected) return;
        k.style.setProperty('--b', r + 1); k.classList.add('bl'); setTimeout(function() { k.style.setProperty('--b', r); }, 45); setTimeout(function() { k.style.setProperty('--b', r + 1); }, 125); setTimeout(function() { k.classList.remove('bl'); }, 170);
    }

    // ----- the words -----
    function deckIdNow(S) {
        if (S.deck === '' || (S.deck && deckById(S.deck))) return S.deck;
        try { var P = loadJSON('jlptStudyPath', null); if (P && P.deck && deckById(P.deck)) return P.deck; } catch (e) {}
        return activeDeck || (myWords().length >= FIELD ? '' : WORD_DECKS[1].id);
    }
    function entries(id) { var d = id && deckById(id); return !d ? myWords() : id === activeDeck ? wordList : loadDeckWords(d); }
    // Does t say the word itself: as it is written, its core (without する, な …) or as it is read? (税金 for 減税 is no such case)
    function names(e, t) {
        var w = String(e.word), c = w.replace(/(?:する|した|な|に|と|的|だ)$/, ''), h = hiraOf(t), r = hiraOf(e.furigana ? String(e.furigana).replace(/[一-鿿々]+\[([^\]]*)\]/g, '$1') : e.reading || ''), k = w.replace(/[ぁ-ゖ]+$/, '');
        if (c.length < 2) c = w;
        var rc = r.replace(/(?:する|した|な|に|と|てきな|だ|らしい)$/, ''), neg = /(?:って|いて|んで|して|った|いた|んだ|[らかたまさばなわ]ない)$/, rs = neg.test(rc) ? rc.replace(neg, '') : /[いうくぐすつぬぶむるきぎしちびみり]$/.test(rc) ? rc.slice(0, -1) : rc;          // its reading without its ending
        if (rs.length > 2 && h.indexOf(rs) >= 0) return true;
        return h.indexOf(hiraOf(w)) >= 0 || t.indexOf(c) >= 0 || (k.length > 0 && hasKanji(k) && t.indexOf(k) >= 0) || (r.length > 2 && h.indexOf(r) >= 0) || (r.length > 3 && /(?:って|いて|んで|して|った|いた|んだ|した)$/.test(r) && h.indexOf(r.slice(0, -2)) >= 0) || (r.length === 2 && h.split(/[^ぁ-ん]+/).indexOf(r) >= 0) ||
            (!hasKanji(w) && /[うくぐすつぬぶむるい]$/.test(w) && w.length > 3 && t.indexOf(w.slice(0, -1)) >= 0);
    }
    function hiraOf(t) { return String(t || '').replace(/[ァ-ヶ]/g, function(c) { return String.fromCharCode(c.charCodeAt(0) - 96); }); }
    // the parts of a meaning that say the word are left out （「まめ」：, （なつく）, なごり、）; if it is said all the same, the meaning is not used
    function unsaid(e, t) {
        var f = []; t = t.replace(/「([^」]*)」：/g, function(a, q) { var k = hasKanji(q); if (/[ぁ-ゖ]$/.test(q) && q.length > (k ? 1 : 3)) q = q.slice(0, -1); if (k || q.length > 2) f.push(q); return ''; }).replace(/（([^（）]*)）/g, function(a, q) { return names(e, q) ? '' : a; });          // 「極めて」：, （なつく）
        var L = t.match(/[^、。]+[、。]?/g) || [], bare = function(x) { return x.replace(/[、。]/g, '').trim(); };
        if (f.length) L = (L.join('').match(/[^。]+。?/g) || []).filter(function(x) { return !f.some(function(q) { return x.indexOf(q) >= 0; }); }).join('').match(/[^、。]+[、。]?/g) || [];          // (the spelling that stood there comes no more in what follows)
        L = L.filter(function(x, i) { return !(names(e, x) && (!i || /。$/.test(L[i - 1])) && (/。$/.test(x) || i === L.length - 1 || hiraOf(bare(x)).length <= Math.max(String(e.word).length, (e.reading || '').length) + 1)); });          // (whole sentences, or a mere other spelling at the head)
        t = L.join('').replace(/^(?:また|さらに)、/, '').replace(/、$/, '').trim(); return names(e, t) ? '' : t;
    }
    // What is read out is short: a meaning of at most 20 letters (of a longer one its first sentence, or as many as fit; else it is not read), a sentence of at most 24
    function clue(e) {
        var t = jpMean(e); if (t.length <= 20) return t;
        var L = t.replace(/（[^）]*）/g, '').split('／')[0].match(/[^。]+。?/g) || [], r = '';
        for (var i = 0; i < L.length && (r + L[i]).replace(/。$/, '').length <= 20; i++) r += L[i];
        return r.length >= 5 ? r : '';
    }
    function jpMean(e) {          // a meaning in Japanese that does not name the word
        var d = wordDefinitions[e.word], t = d && d.jp || (/[ぁ-ゖ]/.test(e.meaning || '') && !/[가-힣]/.test(e.meaning) ? e.meaning : ''), k = String(e.word).replace(/[ぁ-ゖ]+$/, '');
        t = unsaid(e, String(t).split(/[\n]/)[0].replace(/^（[^）]*）/, '').trim());
        return t && t.length >= 5 && t.length <= 46 && t.indexOf(e.word) < 0 && !(k.length && hasKanji(k) && t.indexOf(k) >= 0) ? t : '';
    }
    function sentence(e) {
        var c = clozeContexts(e).filter(function(s) { return s.length >= 9 && s.length <= 24 + e.word.length && s.split(e.word).length === 2 && !/[（）()]/.test(s) && !names(e, s.replace(e.word, '＿')); });
        return c.length ? c[Math.floor(Math.random() * c.length)] : '';
    }
    function bits(e) { return String((e.meaning || '') + ' ' + (e.ko || '')).split(/[^가-힣ぁ-んァ-ヶ一-鿿]+/).filter(function(x) { return x.length > 1; }); }
    function deal(S) {
        var id = deckIdNow(S), all = entries(id).filter(function(e) { return e.word && e.word.length <= 6 && !/[〜～\s／\/（(・]/.test(e.word) && hasLetters(e.word); }), out = [], seen = {}, said = {};
        // the ones lost before, then those being learnt, then learnt, then new
        var L = all.map(function(e) { var w = S.miss[e.id] ? 6 : wordStudied(e) ? isLearned(e) ? 1.6 : 3 : 0.35; return [Math.pow(Math.random(), 1 / w), e]; }).sort(function(a, b) { return b[0] - a[0]; });
        for (var i = 0; i < L.length && out.length < FIELD; i++) {
            var e = L[i][1], m = clue(e), s = sentence(e); if ((!m && !s) || seen[e.word]) continue;
            var b = bits(e); if (b.some(function(x) { return said[x]; })) continue;          // (two cards with one meaning: which is read would be a guess)
            if (s && out.some(function(o) { return s.indexOf(o.e.word) >= 0 || (o.s && o.s.indexOf(e.word) >= 0); })) s = '';
            if (!m && !s) continue;
            seen[e.word] = 1; b.forEach(function(x) { said[x] = 1; }); out.push({ e: e, m: m, s: s });
        }
        return out.length === FIELD ? out : null;
    }
    function hasLetters(w) { return /[ぁ-ゖァ-ヶ一-鿿]/.test(w); }

    // ----- sounds: a card slapped away, wood clappers at the start (設定 › 効果音) -----
    function slap(st) {
        try {
            var c = omkCtx(); if (!c) return; var t = c.currentTime + 0.005, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), o = c.createOscillator(), h = c.createGain();
            n.buffer = omkNoise; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 0.7; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.55 * st, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
            n.connect(f); f.connect(g); g.connect(c.destination); n.start(t, Math.random(), 0.12);
            o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(75, t + 0.08); h.gain.setValueAtTime(0.0001, t); h.gain.exponentialRampToValueAtTime(0.5 * st, t + 0.004); h.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
            o.connect(h); h.connect(c.destination); o.start(t); o.stop(t + 0.14);
        } catch (e) {}
    }
    function clap() { try { omkSound('bell', 0.6, false, 'hyoshigi'); } catch (e) {} }
    function buzz(p) { if (navigator.vibrate && getSetting('vibrate', true)) try { navigator.vibrate(p); } catch (e) {} }

    // ----- the screen -----
    function open() { FREE = null; show(); }
    function free() { var S = real(load); FREE = { v: 2, y: {}, miss: Object.assign({}, S.miss), last: {}, deck: S.deck, opp: S.opp || OPP[0].id, mu: S.mu }; show(); }
    function show() {
        if (!view) {
            view = document.createElement('div'); view.id = 'kr-view'; view.setAttribute('role', 'dialog'); view.setAttribute('aria-label', '正月かるた');
            view.innerHTML = '<div class="kr-head"><button class="flash-close kr-x" aria-label="閉じる"></button><b>正月かるた</b><span class="kr-left"></span><button class="kr-mu" aria-label="音楽">' + NOTE + '</button></div><div class="kr-body"></div>';
            view.querySelector('.kr-mu').addEventListener('click', function() { var S = load(); S.mu = musicOn() ? 0 : 1; save(S); musicBtn(); music(); });
            document.addEventListener('visibilitychange', music);
            view.querySelector('.kr-x').addEventListener('click', close); document.body.appendChild(view);
            document.addEventListener('visibilitychange', function() { if (!isOn() || !G || G.over) return; if (document.hidden) { hush(); voiceStop0(); G.away = 1; } else if (G.away) { G.away = 0; if (G.stage === 'learn') learn(); else if (G.stage === 'read') read(true); else if (G.stage === 'between') next(); } });
        }
        view.classList.add('on'); document.body.classList.add('kr-on'); kaPaper(); setup();
        musicBtn(); SN.v = 0.18; music(); if (getSetting('omikujiSound', true)) { sound('calls', 'audio/karuta-calls-a15a950a.mp3', function() {}); sound('taka', 'audio/karuta-hawk-096b0596.mp3', function() {}); sound('usagi', 'audio/karuta-usagi-c4e5e1db.mp3', function() {}); sound('koni', 'audio/karuta-koni-7b23677a.mp3', function() {}); } (new Image()).src = 'art/kao3-b54cc0ad.webp'; (new Image()).src = 'art/kao2-4f071a71.webp';
    }
    function isOn() { return !!(view && view.classList.contains('on')); }
    function voiceStop0() { try { speechSession++; window.speechSynthesis.cancel(); } catch (e) {} }
    function close() { hush(); voiceStop0(); hushCall(); clearTimeout(sayT); G = null; if (view) { view.classList.remove('on'); musicStop(); SN.at = 0; view.querySelector('.kr-body').innerHTML = ''; } voiceStop0(); document.body.classList.remove('kr-on'); endFree(); if (navActiveTab() === 'home') { returnHome(); } }
    function body(h, cls) { var b = view.querySelector('.kr-body'); b.className = 'kr-body' + (cls ? ' ' + cls : ''); b.innerHTML = h; b.scrollTop = 0; blink(); return b; }
    function left(t) { view.querySelector('.kr-left').textContent = t || ''; }
    function daysLeft() { var d = new Date(), e = new Date(d.getFullYear(), 0, 15); return Math.round((e - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }
    function when() { var p = phase(), n = daysLeft(); return FREE ? '開発者メニューから開いています。<span class="nobr">記録は残りません。</span>' : p === 'pre' ? '元日からの本番にそなえて、いまは稽古です。' : n > 0 ? '1月15日まで、あと' + n + '日です。' : '今日が最後の日です。'; }
    function badge(y, R) { var k = beaten(R); return { id: 'karuta' + y, cat: 'event', icon: '🎴', name: '正月かるた ' + y, ok: k === NEED.length, progress: k + '/' + NEED.length + '人', hint: y + '年の元日から1月15日までに、' + NEED.map(function(o) { return o.name; }).join('・') + 'のみんなに勝つともらえます。この年だけのバッジです' }; }
    function badgeLine(R) {
        if (FREE) return '';
        var k = beaten(R), b = badge(year(), R), n = NEED.length;
        return '<div class="kr-badge"><span class="kr-medal">' + badgeMedal(b, b.ok ? 1 : 0, true) + '</span><span><b>' + b.name + '</b><small>' + (b.ok ? n + '人みんなに勝ちました' : phase() === 'pre' ? '元日から、' + n + '人みんなに勝つともらえます' : n + '人みんなに勝つともらえます　あと' + (n - k) + '人') + '</small></span></div>';
    }
    function setup() {
        hush(); voiceStop0(); G = null; page = ''; left(''); level(0.18, 0.6);
        var S = load(), R = rec(S), dk = deckIdNow(S), won = function(i) { return everWon(S, OPP[i].id); };
        var pick = OPP.map(function(o) { return o.id; }).indexOf(S.opp); if (pick < 0 || !comes(pick, S)) { pick = 0; while (won(pick) && comes(pick + 1, S)) pick++; }
        var books = (myWords().length >= FIELD ? [''] : []).concat(deckOrdered().map(function(d) { return d.id; }).filter(function(id) { return !/kanken/.test(id); }));
        var b = body('<div class="kr-cover"><div class="kr-byobu"></div><div class="kr-mat"></div><i class="kr-cv c1"></i><i class="kr-cv c2"></i><i class="kr-cv c3"></i><div class="kr-mochi" role="img" aria-label="鏡餅"><img src="art/mochi-ecf09f22.webp" alt="" draggable="false"></div></div>' +
            '<div class="kr-sheet"><p class="kr-lead">読まれる札を聞いて、合う言葉の札を<span class="nobr">相手より先に取ります。</span></p><p class="kr-when">' + when() + '</p>' + badgeLine(R) + cupLine(S, R) +
            '<h3>相手</h3><div class="kr-opps">' + OPP.map(function(o, i) {
                if (!comes(i, S)) return '';
                var ok = i === 0 || won(i - 1) || won(i) || S.opp === o.id, w = (phase() === 'pre' ? R.p : R.w)[o.id] || 0;
                return '<button class="kr-opp' + (i === pick ? ' on' : '') + '" data-i="' + i + '"' + (ok ? '' : ' disabled') + ' aria-pressed="' + (i === pick) + '">' + kao(o) + '<span><b>' + o.name + '</b><small>' + (ok ? o.say : OPP[i - 1].name + 'に勝つと、相手をしてくれます') + '</small></span><em>' + (w ? w + '勝' : '') + '</em></button>';
            }).join('') + '</div>' +
            '<h3>札</h3><div class="kr-shelf"><div class="bs"><div class="bs-track" role="group" aria-label="単語帳">' + shelfBooks(books) + '</div></div><div class="bs-say" aria-live="polite"></div></div>' +
            '<p class="kr-note">学習中の言葉と、前に取れなかった言葉が<span class="nobr">多めに出ます。</span></p></div>' +
            '<div class="kr-foot"><button class="kr-go">始める</button></div>', 'kr-set');
        turn(b.querySelector('.kr-cover')); b.querySelector('.kr-cupgo').addEventListener('click', function() { cup(); });
        b.querySelectorAll('.kr-opp').forEach(function(x) { x.addEventListener('click', function() { S = load(); S.opp = OPP[+x.getAttribute('data-i')].id; save(S); b.querySelectorAll('.kr-opp').forEach(function(y) { var on = y === x; y.classList.toggle('on', on); y.setAttribute('aria-pressed', on); }); nod(x); pick = +x.getAttribute('data-i'); call(OPP[pick], 'hello'); var f = x.querySelector('.kr-kao'); f.style.setProperty('--m', 1); setTimeout(function() { f.style.setProperty('--m', 0); }, 1100); var t = x.querySelector('small'); t.innerHTML = '「' + ruby(line(OPP[pick], 'pick')) + '」'; clearTimeout(x._t); x._t = setTimeout(function() { t.textContent = OPP[+x.getAttribute('data-i')].say; }, 2600); }); });
// the word book: the shelf of 単語 › 単語帳, swiped; the one in the middle is played with
        var says = b.querySelector('.kr-shelf .bs-say'), tell = function(id) {
            var d = id ? deckById(id) : null, n = d ? d.words.length : myWords().length; says.innerHTML = '<b>' + (d ? esc(d.title) : 'マイ単語帳') + '</b><p>学んだ言葉 ' + deckStudyStats(d ? deckSavedList(d) : myWords()).seen.toLocaleString() + ' / ' + n.toLocaleString() + '</p>';
        };
        var sh = shelfBind({ ids: books, el: b.querySelector('.bs-track'), at: Math.max(0, books.indexOf(dk)), held: false, timer: 0, raf: 0, say: tell, pick: function(id) { S = load(); S.deck = id; save(S); } });
        tell(books[sh.at]); sh.el.scrollLeft = shelfX(sh, sh.at); shelfTurn(sh);
        b.querySelector('.kr-go').addEventListener('click', function() { start(pick); });
    }
    function start(i, T, k) {          // T, k: the k-th match of a 大会
        hush(); voiceStop0(); var S = load(), D = deal(S);
        if (!D) { showToast('この単語帳には、かるたに使える言葉が足りません'); return; }
        var order = shuffleInPlace(D.slice()).slice(0, READ);
        G = { o: OPP[i], i: i, run: 0, field: shuffleInPlace(D.slice()), order: order, at: -1, me: 0, op: 0, lost: [], ote: 0, stage: 'learn', t0: Date.now(), T: T, k: k };
        var fs = function(w) { var n = w.length; return n <= 2 ? 1.75 : n === 3 ? 1.7 : n === 4 ? 1.46 : n === 5 ? 1.2 : 1; };
        body('<div class="kr-top"><div class="kr-op">' + kao(G.o) + '<b>' + G.o.name + '</b><i class="kr-n" data-n="op">0</i><span class="kr-pile" data-p="op"></span><div class="kr-say" aria-hidden="true"></div></div>' +
            '<div class="kr-read"><div class="kr-yomi"><div class="kr-face"><div class="kr-txt" aria-live="polite"></div></div></div></div></div>' +
            '<div class="kr-field deal">' + G.field.map(function(c, k) { return '<button class="kr-card" data-k="' + k + '" style="--r:' + (Math.random() * 3 - 1.5).toFixed(2) + 'deg;--x:' + (Math.random() * 4 - 2).toFixed(1) + 'px;--y:' + (Math.random() * 4 - 2).toFixed(1) + 'px;--fs:' + fs(c.e.word) + 'rem;--d:' + k * 45 + 'ms"><span>' + esc(c.e.word) + '</span></button>'; }).join('') + '</div>' +
            '<div class="kr-me"><b>あなた</b><i class="kr-n" data-n="me">0</i><span class="kr-pile" data-p="me"></span></div>', 'kr-play');
        var op = view.querySelector('.kr-op'), nr = op.querySelector('.kr-n').getBoundingClientRect(); op.style.setProperty('--sx', Math.round(nr.right - op.getBoundingClientRect().left + 9) + 'px');          // where its words begin: after its number
        view.querySelectorAll('.kr-card').forEach(function(el) { el.addEventListener('pointerdown', function(ev) { ev.preventDefault(); touch(+el.getAttribute('data-k'), el); }); });
        setTimeout(function() { var f = view.querySelector('.kr-field'); if (f) f.classList.remove('deal'); }, 1000);
        left('あと' + READ + '枚'); clap(); level(0.12); learn();
        var l = (S.last || {})[G.o.id], m = md(new Date()); later(function() {
            var hr = new Date().getHours(), z = Math.random; call(G.o, 'hello'); nod(view.querySelector('.kr-op')); mood(1);
            say(m <= 103 && z() < 0.4 ? 'ny' : (hr >= 22 || hr < 4) && z() < 0.35 ? 'late' : hr >= 4 && hr < 8 && z() < 0.35 ? 'early' : l && z() < 0.55 ? l === 'w' ? 'rev' : 'again' : 'hello', 3600);
        }, 750); later(function() { mood(0); }, 3200); later(function() { mood(4); say('memo', 3400); }, 5600);
        view.querySelector('.kr-op .kr-kao').addEventListener('pointerdown', function() {          // touched, it answers (while a card is read, without a sound)
            if (!G || G.over || G.poked > Date.now() - 900) return; G.poked = Date.now(); nod(view.querySelector('.kr-op')); say('poke', 2200); if (G.stage !== 'read') call(G.o, 'hello', 0.5);
        });
    }
    // 暗記時間: ten seconds to look the cards over, as before a real match
    function learn() {
        G.stage = 'learn'; var n = 10, t = view.querySelector('.kr-txt'), y = view.querySelector('.kr-yomi'); y.classList.add('up');
        var say = function() { t.innerHTML = '<span class="kr-learn">札の場所を覚えましょう<b>' + n + '</b></span><button class="kr-skip">すぐに始める</button>'; t.querySelector('.kr-skip').addEventListener('click', function() { hush(); next(); }); };
        (function tick() { if (n <= 0) { next(); return; } say(); n--; later(tick, 1000); })();
    }
    function next() {
        G.at++; if (G.at >= G.order.length) { if (G.T && G.me === G.op) fate(); else finish(); return; }
        G.stage = 'read'; G.kind = 0; mood(calm()); left('あと' + (G.order.length - G.at) + '枚'); read(false);
    }
    function read(again) {          // again: the same card from the beginning (the app had been left)
        var c = G.order[G.at], y = view.querySelector('.kr-yomi'), t = view.querySelector('.kr-txt'), rate = (+getSetting('ttsRate', 0.95) || 0.95) * SLOW, m = !c.s || (c.m && Math.random() < 0.5), txt = m ? c.m : c.s;
        if (again && G.txt) { m = G.m; txt = G.txt; } G.m = m; G.txt = txt; G.cur = c; G.lock = 0; G.open = 1;
        G.tr = Date.now() + 500; pawOff(); warn(); y.classList.remove('up', 'got', 'lost'); t.textContent = ''; level(0.045, 0.2);
        later(function() {
            y.classList.add('up');
            var show = m ? txt : txt.replace(c.e.word, '\u0001'), n = 0, dur = Math.max(1500, show.replace(/[、。「」]/g, '').length * 158 / rate + (m ? 0 : 420)), L = show.length, step = dur / L;
            speakText(esc(m ? txt : txt.replace(c.e.word, 'まるまる')), SLOW);
            var html = function(k) { return '<span class="kr-kind">' + (m ? '意味' : '文') + '</span>' + esc(show.slice(0, k)).replace('\u0001', '<span class="kr-blank kr-fill">（　　　）</span>') + '<span class="kr-rest">' + esc(show.slice(k)).replace('\u0001', '<span class="kr-fill">（　　　）</span>') + '</span>'; };
            (function type() { if (!G || G.cur !== c || !G.open) return; t.innerHTML = html(++n); if (n < L) later(type, step); })();
            var o = G.o, dz = o.ahead && G.op - G.me >= 2 ? o.ahead : o.doze, nap = Math.random() < dz[0], d = dur * o.hear + (o.add + (Math.random() * 2 - 1) * o.vary) * 1000 + (nap ? dz[1] * 1000 : 0);
            if (nap) later(function() { if (G && G.open && G.cur === c && !G.lock) { mood(5); say('doze', 2600); call(o, 'doze', 0.5); } }, 1300 + Math.random() * 900);
            if (!again && Math.random() < o.slip) { var at = Math.max(1000, d * (0.5 + Math.random() * 0.3)); later(function() { if (G && G.open && G.cur === c) slip(c); }, at); d = at + 2000 + Math.random() * 800; }
            d = Math.max(1400, d); later(function() { if (G && G.open && G.cur === c) paw(); }, d - (o.strict ? 260 : o.hear < 1 ? 340 : 900)); later(function() { if (G && G.open && G.cur === c) take(false); }, d);
        }, again ? 200 : 420);
    }
    function cardOf(c) { return view.querySelector('.kr-card[data-k="' + G.field.indexOf(c) + '"]'); }
    function touch(k, el) {
        if (!G || G.stage !== 'read' || !G.open || G.lock || el.classList.contains('gone')) return;
        if (G.field[k] === G.cur) { take(true); return; }
        // お手つき: two seconds with the hands on the knees; a second one on the same card gives it away (against the strict, the first)
        G.ote++; G.lock = 1; el.classList.add('no', 'ote'); buzz([30, 40, 30]); var f = view.querySelector('.kr-field'); f.classList.add('wait'); G.ck = (G.ckFor === G.cur ? G.ck : 0) + 1; G.ckFor = G.cur;
        mood(6); nod(view.querySelector('.kr-op')); say(G.ote > 1 && Math.random() < 0.7 ? 'laugh2' : 'laugh', 2000); call(G.o, 'laugh', 0.6); later(function() { mood(calm()); }, 2000);
        var c = G.cur, gone = G.ck >= 2 || G.o.strict; warn(gone ? '札は、' + G.o.name + 'へ' : 'もう一度で、' + G.o.name + 'の札'); if (gone) { later(function() { if (G && G.open && G.cur === c) take(false); }, 500); }
        later(function() { el.classList.remove('no', 'ote'); warn(); if (!G) return; G.lock = 0; f.classList.remove('wait'); }, 2000);
    }
    function warn(t) {          // the words on the reading card after an お手つき, with a line that runs out in the two seconds of waiting
        var f = view && view.querySelector('.kr-face'), e = f && f.querySelector('.kr-otm'); if (e) e.remove(); if (!f || !t) return; e = document.createElement('div'); e.className = 'kr-otm'; e.innerHTML = '<b>お手つき</b><span>' + t + '</span><i></i>'; f.appendChild(e);
    }
    // ----- its paw: it comes in under the gold screen and hovers (without showing which card it wants), strikes, and takes the card with it; when you were quicker, it draws back -----
    var PW = 92, PH = 552;          // its size on the screen; its tip is the point it is moved by
    function still() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
    function pawAt(x, y, r) { return 'translate(' + (x - PW / 2).toFixed(1) + 'px,' + (y - PH + 14).toFixed(1) + 'px) rotate(' + r.toFixed(1) + 'deg)'; }
    function pawOff(ms) {
        var h = view && view.querySelector('.kr-te'); if (!h) return; if (!ms) { h.remove(); return; } h.classList.add('off'); var a = h.animate([{ transform: getComputedStyle(h).transform }, { transform: pawAt(h.px, -190, h.pr) }], { duration: ms, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'forwards' }); a.onfinish = function() { h.remove(); };
    }
    function paw() {
        var f = view.querySelector('.kr-field'), h = f.querySelector('.kr-te:not(.off)'), up = f.offsetTop - view.querySelector('.kr-top').offsetHeight - view.querySelector('.kr-top').offsetTop; if (h || still()) return h; h = document.createElement('i'); h.className = 'kr-te'; h.setAttribute('aria-hidden', 'true'); h.style.setProperty('--k', FACES.indexOf(G.o.id));
        h.px = f.clientWidth * (0.32 + Math.random() * 0.36); h.py = 46 - Math.max(0, up) * 0.6; h.pr = Math.random() * 10 - 5; f.appendChild(h); h.style.transform = pawAt(h.px, h.py, h.pr);
        h.animate([{ transform: pawAt(h.px, -150, h.pr) }, { transform: pawAt(h.px, h.py + 7, h.pr), offset: 0.75 }, { transform: pawAt(h.px, h.py, h.pr) }], { duration: 300, easing: 'ease-out' }); var w = 9 + Math.random() * 6; h.animate([{ translate: '0 0' }, { translate: w + 'px 3px' }, { translate: '0 -1px' }, { translate: -w + 'px 3px' }, { translate: '0 0' }], { duration: 760, delay: 300, iterations: Infinity, easing: 'ease-in-out' }); return h;
    }
    function strike(el, hit, got) {          // on the card el; hit(): when it lands; got: it takes the card along
        var h = paw(); if (!h) { hit(); return false; } var f = el.parentNode, x = el.offsetLeft + el.offsetWidth / 2, y = el.offsetTop + el.offsetHeight * 0.66, r = Math.max(-13, Math.min(13, (h.px - x) * -0.06)), st = getComputedStyle(h), from = (/px/.test(st.translate) ? 'translate(' + st.translate.split(' ').join(',') + ') ' : '') + st.transform; h.getAnimations().forEach(function(a) { a.cancel(); }); h.px = x; h.pr = r; h.style.transform = pawAt(x, y, r);
        var up = el.offsetTop + el.offsetHeight + 60, T = got ? 760 : 130, k = 130 / T; h.animate(got ? [{ transform: from, easing: 'cubic-bezier(.5,0,1,.6)' }, { transform: pawAt(x, y, r), offset: k }, { transform: pawAt(x, y + 2, r), offset: k + 0.12, easing: 'cubic-bezier(.5,0,.8,.7)' }, { transform: pawAt(x, y - up, r) }] : [{ transform: from, easing: 'cubic-bezier(.5,0,1,.6)' }, { transform: pawAt(x, y, r) }], { duration: T, fill: 'forwards' }).onfinish = function() { if (got) h.remove(); };
        if (got) { var c = 'translate(var(--x), var(--y)) rotate(var(--r))'; el.animate([{ opacity: 1, transform: c }, { opacity: 1, transform: c + ' scale(.97)', offset: k + 0.12, easing: 'cubic-bezier(.5,0,.8,.7)' }, { opacity: 1, transform: 'translate(var(--x), ' + -up + 'px) rotate(calc(var(--r) + 5deg))' }], { duration: T }); }
        later(function() { f.animate([{ translate: '0 0' }, { translate: '0 2.5px' }, { translate: '0 -1px' }, { translate: '0 0' }], { duration: 150 }); hit(); }, 125); return true;
    }
    function slip(c) {          // the other one's お手つき: its paw comes down on a wrong card, and steals away
        var L = [].slice.call(view.querySelectorAll('.kr-card:not(.gone)')).filter(function(x) { return x !== cardOf(c); }), el = L[Math.floor(Math.random() * L.length)]; if (!el) return;
        var go = function() { if (!G || !G.open || G.cur !== c) return; strike(el, function() { el.classList.add('no'); slap(0.3); mood(3); nod(view.querySelector('.kr-op')); say('slip', 2000); call(G.o, 'slip', 0.7); later(function() { el.classList.remove('no'); }, 600); later(function() { pawOff(620); }, 420); later(function() { mood(calm()); }, 2000); }); }; if (paw()) later(go, 420); else go();
    }
    function take(mine) {
        var c = G.cur, el = cardOf(c), y = view.querySelector('.kr-yomi'), t = view.querySelector('.kr-txt'), S = load(); G.open = 0; G.stage = 'between'; hush(); view.querySelector('.kr-field').classList.remove('wait'); G.lock = 0; warn(); view.querySelectorAll('.kr-card.ote').forEach(function(x) { x.classList.remove('ote'); });
        if (mine) { pawOff(170); G.me++; voiceStop0(); slap(1); buzz(28); if (S.miss[c.e.id] && --S.miss[c.e.id] <= 0) delete S.miss[c.e.id]; }
        else { G.op++; G.lost.push({ e: c.e, s: G.m ? '' : G.txt }); S.miss[c.e.id] = Math.min(3, (S.miss[c.e.id] || 0) + 2); }
        save(S);
        G.run = mine ? Math.max(1, G.run + 1) : Math.min(-1, G.run - 1); level(0.12, 0.5); var end = G.at + 1 >= G.order.length;
        var z = Math.random, d = G.me - G.op, half = G.at === 4 && d !== 0,
            k = mine ? G.me === 5 && G.op < 5 && !end ? 'corner' : Date.now() - G.tr < 2300 && (G.quick = (G.quick || 0) + 1) % 4 === 1 ? 'fast' : d === 0 && G.op > 1 || d === 1 && G.op > 2 && G.run > 1 ? 'back' : half && z() < 0.7 ? d > 0 ? 'trail' : 'lead' : G.run >= 3 && G.run % 2 ? 'lost3' : 'lost'
                : G.op === 5 && G.me < 5 && !end ? 'edge' : half && z() < 0.7 ? d > 0 ? 'trail' : 'lead' : G.run <= -3 && G.run % 2 ? 'got3' : z() < 0.3 ? 'word' : 'got';
        say(k, mine ? 2300 : 3000, c.e.word); var six = mine && G.me === 6; later(function() { call(G.o, six ? 'corner' : mine ? 'lost' : 'got', 0.75); }, mine ? 180 : 60);          // (your sixth card: the match is decided, and it trembles)
        view.querySelectorAll('.kr-card.no').forEach(function(x) { x.classList.remove('no'); }); mood(six ? 7 : mine ? 2 : 1); el.classList.add('gone', mine ? 'mine' : still() ? 'theirs' : 'taken'); if (!mine) strike(el, function() { slap(0.5); }, true);
        y.classList.add(mine ? 'got' : 'lost');
        var w = '<b>' + entryWordHtml(c.e) + '</b>', full = G.m ? '<span class="kr-kind">意味</span>' + esc(G.txt) + '<span class="kr-ans">' + w + '</span>' : '<span class="kr-kind">文</span>' + esc(G.txt.replace(c.e.word, '\u0001')).replace('\u0001', '<span class="kr-fill">' + w + '</span>');          // (it stands as wide as the gap was, so that no line breaks anew)
        var rg = document.createRange(); rg.selectNodeContents(t); var one = rg.getBoundingClientRect().height < 40;          // (all on one line: nothing can break anew, and the word takes only the room it needs)
        t.innerHTML = full + '<span class="kr-who">' + (mine ? '取りました' : G.o.name + 'が取りました') + '</span>';
        t.classList.toggle('one', one); pile(mine ? 'me' : 'op', mine ? G.me : G.op); if (!mine) nod(view.querySelector('.kr-op'));
        later(next, mine ? 1700 : 2900);
    }
    function nod(el) { var k = el && el.querySelector('.kr-kao'); if (!k) return; k.classList.remove('nod'); void k.offsetWidth; k.classList.add('nod'); setTimeout(function() { k.classList.remove('nod'); }, 520); }
    // 鏡餅: turned with the finger; the forty views come after the page, and with them a small turn that shows it can be done
    function turn(cv) {
        var m = cv.querySelector('.kr-mochi'), N = 40, at = 0, v = 0, run = 0, d = null, im = new Image(), still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, sh = null;
        function show() { var f = ((Math.round(at) % N) + N) % N; sh.style.backgroundPosition = (f % 8) / 7 * 100 + '% ' + Math.floor(f / 8) / 4 * 100 + '%'; }
        function spin() { if (run) return; run = 1; (function go() { if (!m.isConnected || d) { run = 0; return; } at += v; v *= 0.95; show(); if (Math.abs(v) < 0.02) { run = 0; return; } requestAnimationFrame(go); })(); }
        im.onload = function() {
            if (!m.isConnected) return; sh = document.createElement('i'); sh.style.backgroundImage = 'url(' + im.src + ')'; show(); m.appendChild(sh); m.classList.add('all');
            if (still) return; var t0 = 0; run = 1;
            requestAnimationFrame(function sway(t) { t0 = t0 || t; var p = Math.min(1, (t - t0) / 2600); if (!m.isConnected || d) { run = 0; return; } at = Math.sin(p * Math.PI * 2) * 4 * (1 - p * 0.5); show(); if (p < 1) requestAnimationFrame(sway); else { at = 0; show(); run = 0; } });
        };
        im.src = 'art/mochis-fe8b7094.webp';
        cv.addEventListener('pointerdown', function(ev) { if (!sh) return; d = { x: ev.clientX, a: at, l: ev.clientX, t: ev.timeStamp }; v = 0; try { cv.setPointerCapture(ev.pointerId); } catch (e) {} });
        cv.addEventListener('pointermove', function(ev) { if (!d) return; var dt = Math.max(1, ev.timeStamp - d.t); v = v * 0.6 + (ev.clientX - d.l) / 7 * (16 / dt) * 0.4; d.l = ev.clientX; d.t = ev.timeStamp; at = d.a + -(ev.clientX - d.x) / 7; show(); });
        var up = function(ev) { if (!d) return; var old = ev.timeStamp - d.t > 90; d = null; v = old || still ? 0 : Math.max(-1.6, Math.min(1.6, -v)); if (v) { run = 0; spin(); } };
        cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    }
    function pile(p, n) {
        var el = view.querySelector('.kr-pile[data-p="' + p + '"]'), h = ''; for (var i = 0; i < n; i++) h += '<i style="--k:' + i + ';--t:' + ((i * 37) % 9 - 4) + 'deg"></i>';
        el.innerHTML = h; view.querySelector('.kr-n[data-n="' + p + '"]').textContent = n;
    }
    function leaf() {          // 金箔: a few flakes of gold leaf come down over a win
        var h = ''; for (var i = 0; i < 26; i++) h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;--w:' + (3 + Math.random() * 6).toFixed(1) + 'px;--h:' + (3 + Math.random() * 5).toFixed(1) + 'px;--s:' + (Math.random() * 46 - 23).toFixed(0) + 'px;--q:' + (Math.random() * 1.6).toFixed(2) + 's;--v:' + (3.4 + Math.random() * 2.4).toFixed(2) + 's;--p:' + Math.round(Math.random() * 40) + '%"></i>'; return '<div class="kr-leaf" aria-hidden="true">' + h + '</div>';
    }
    function finish() {
        hush(); voiceStop0(); G.over = 1; clap();
        var S = load(), R = rec(S), on = phase() === 'on', win = G.me > G.op, even = G.me === G.op, o = G.o, first = !everWon(S, o.id), firstW = !(R.w || {})[o.id], top = o.id === 'hoou', W = on ? R.w : R.p;
        R.g++; if (win) W[o.id] = (W[o.id] || 0) + 1; if (!S.last) S.last = {}; S.last[o.id] = win ? 'w' : even ? '' : 'l'; var T = G.T, k = G.k; if (T) { var sd = sides(T, k), l0 = T.o[sd[0]] === 'me'; T.m[k] = [win === l0 ? sd[0] : sd[1], l0 ? G.me : G.op, l0 ? G.op : G.me]; others(T, k); if (R.t && R.t.o.join() === T.o.join()) R.t = T; if (win && on && !T.p) { R.b = Math.max(R.b || 0, roundOf(k) + 1); if (k === 6) R.c = (R.c || 0) + 1; } } save(S); left(''); level(0.18, 0.8); var tale = ruby(line(o, win ? G.me >= 8 && Math.random() < 0.6 ? 'rout' : G.me === 6 && Math.random() < 0.6 ? 'near' : 'lose' : even ? 'even' : G.op >= 8 && Math.random() < 0.5 ? 'crush' : 'win')); setTimeout(function() { if (isOn() && view.querySelector('.kr-res')) call(o, win ? 'lose' : even ? 'hello' : 'win', 0.8); }, 700);
        var i = G.i, nx = comes(i + 1, S) ? OPP[i + 1] : null, me = G.me, op = G.op, lost = G.lost.slice(), kor = getSetting('showKorean', true);
        var b = body('<div class="result-hero kr-res"><div class="kr-mark ' + (win ? 'win' + (top ? ' gold' : '') : even ? 'even' : 'lose') + '">' + (win ? '勝ち' : even ? '引き分け' : '負け') + '</div>' + (win ? '<div class="kr-mizu' + (top ? ' gold' : '') + '"></div>' + leaf() : '') + '<div class="kr-score"><span><small>あなた</small><b>' + me + '</b></span><i>対</i><span><small>' + o.name + '</small><b>' + op + '</b>' + kao(o, win ? 9 : even ? 4 : 8) + '</span></div><div class="kr-say on"><span>' + tale + '</span></div>' +
            (win && top ? '<p>これより上の相手はいません。' + (FREE ? '' : '<br>' + (featherCharge() ? '町の金の羽に、力が満ちました。' : '町の金の羽は、もう力に満ちています。')) + '</p>' : win && nx && !FREE && (nx.secret ? firstW : first && !T) ? '<p class="kr-new">' + kao(nx) + '<span>' + (nx.come || 'つぎは、' + nx.name + 'が相手です。') + '</span></p>' : '<p>' + (G.ote ? 'お手つき ' + G.ote + '回' : 'お手つきなし') + '</p>') + (T ? '<p>' + ROUND[roundOf(k)] + (win ? k === 6 ? 'に勝って、優勝です。' : 'を勝ち抜きました。' : 'で敗れました。') + '</p>' : '') + '</div>' +
            '<div class="kr-sheet">' + (T ? '' : badgeLine(R)) + (FREE ? '<p class="kr-note">開発者メニューからの対戦なので、<span class="nobr">記録は残りません。</span></p>' : on ? '' : '<p class="kr-note">稽古なので、バッジの勝ちには数えません。<span class="nobr">元日から数えます。</span></p>') +
            (lost.length ? '<h3>取られた札<small>' + lost.length + '枚</small></h3><ul class="kr-lost">' + lost.map(function(l) { var e = l.e, j = jpMean(e); return '<li><b>' + entryWordHtml(e) + '</b><span>' + (j ? esc(j) : l.s ? esc(l.s.replace(e.word, '\u0001')).replace('\u0001', '<em>' + esc(e.word) + '</em>') : '') + (kor || !j ? '<small lang="ko">' + esc(String(e.ko || e.meaning || '').split('\n')[0]) + '</small>' : '') + '</span></li>'; }).join('') + '</ul>' + (FREE ? '' : '<p class="kr-note">次に多めに出ます。</p>') : '<p class="kr-note">一枚も取られませんでした。</p>') + '</div>' +
            (T ? '<div class="kr-foot"><button class="kr-go">組み合わせ表へ</button></div>' : '<div class="kr-foot two"><button class="kr-back">相手をえらぶ</button><button class="kr-go">もう一番</button></div>'), 'kr-set');
        snug(b.querySelector('.kr-say')); point(b); if (T) b.querySelector('.kr-go').addEventListener('click', function() { cup(T); }); else { b.querySelector('.kr-back').addEventListener('click', setup); b.querySelector('.kr-go').addEventListener('click', function() { start(i); }); }
        if (!FREE) try { checkNewBadges(); } catch (e) {}
    }
    // ----- 新春かるた大会: a knock-out of eight, you and the seven animals (たか and ほうおう from 元日 on, beaten yet or not, but ほうおう only where the 金の羽 is; whoever would have met a missing one goes through) -----
    // Kept as R.t: { o: the eight places from the left ('me', an animal or ''), m: the seven matches (0–3 一回戦, 4–5 準決勝, 6 決勝): null, [the place that goes through] without a match,
    // or [the place that won, cards of the left one, of the right one], n: which of them the table has already shown, p: 1 drawn as 稽古 }; R.c: titles won in the 本番, R.b: the most matches won there in one 大会.
    // The others' matches are drawn by lot, weighted by POW, when yours of the same round is over; when you are out, all that is left. A 5–5 is settled by one card more (fate).
    var POW = { tanuki: 1, koni: 1.5, neko: 2, usagi: 2.7, kitsune: 3.4, tsuru: 4.6, taka: 6, hoou: 8 }, ROUND = ['一回戦', '準決勝', '決勝'], page = '';
    function enters(o) { return !!FREE || !o.secret || (phase() === 'on' && (!o.feather || !!featherRec())); }
    function oppOf(id) { return OPP.filter(function(o) { return o.id === id; })[0]; }
    function whoIs(T, s) { return T.o[s] === 'me' ? 'あなた' : oppOf(T.o[s]).name; }
    function roundOf(k) { return k < 4 ? 0 : k < 6 ? 1 : 2; }
    function sides(T, k) { if (k < 4) return [2 * k, 2 * k + 1]; var a = T.m[(k - 4) * 2], b = T.m[(k - 4) * 2 + 1]; return [a ? a[0] : -1, b ? b[0] : -1]; }
    function mine(T) { var me = T.o.indexOf('me'); for (var k = 0; k < 7; k++) if (!T.m[k] && sides(T, k).indexOf(me) >= 0) return k; return -1; }          // the match that waits for you
    function beatenBy(T) { var me = T.o.indexOf('me'); for (var k = 0; k < 7; k++) if (T.m[k] && T.m[k][0] !== me && sides(T, k).indexOf(me) >= 0) return k; return -1; }
    function done(T) { return T.m.every(function(m, j) { return m && (m.length < 2 || T.n.indexOf(j) >= 0); }) && (T.o[T.m[6][0]] !== 'me' || !!T.a); }          // nothing more to show
    function lay() {
        var L = lots(), T = { o: [], m: [null, null, null, null, null, null, null], n: [], p: phase() === 'pre' ? 1 : 0 }, gone = SEATS - 1 - L.length, P = shuffleInPlace([0, 1, 2, 3]), at = P[3];
        P.forEach(function(k, i) { var a = k === at ? 'me' : L.pop(), b = i < gone ? '' : L.pop(), q = Math.random() < 0.5; T.o[2 * k] = q ? a : b; T.o[2 * k + 1] = q ? b : a; if (!b) T.m[k] = [2 * k + (q ? 0 : 1)]; });
        return T;
    }
    // ほうおう sits in the other half of the table, so one meets it in the final or not at all; たか is never the first opponent
    function fair(T) { var me = T.o.indexOf('me'), h = T.o.indexOf('hoou'), t = T.o.indexOf('taka'); return (h < 0 || h > 3 !== me > 3) && (t < 0 || t >> 1 !== me >> 1); }
    function draw() { var S = load(), T, n = 0; do T = lay(); while (!fair(T) && ++n < 400); rec(S).t = T; save(S); return T; }
    var SEATS = 8;
    // who takes part: there are seven places beside yours. When all eight could come, one of the regular ones, by lot, stays at home
    function lots() { var L = shuffleInPlace(OPP.filter(enters)); while (L.length > SEATS - 1) L.splice(L.map(function(o) { return !o.secret; }).indexOf(true), 1); return shuffleInPlace(L.map(function(o) { return o.id; })); }
    function keep(T) { var S = load(), R = rec(S); if (R.t && R.t.o.join() === T.o.join()) { R.t = T; save(S); } }
    function duel(T, k) {          // (0.25: ほうおう wins four 大会 in ten that you do not, たぬき three in a hundred; more makes the strong surer)
        var s = sides(T, k), d = POW[T.o[s[0]]] - POW[T.o[s[1]]], w = Math.random() < 1 / (1 + Math.exp(-d * 0.25)), up = (d > 0) === w, n = Math.random() < 0.14 ? 0 : Math.min(9, 6 + Math.floor(Math.random() * (up ? 1 + Math.min(3, Math.abs(d)) : 1.6)));
        var x = n ? [n, 10 - n] : [6, 5]; T.m[k] = [w ? s[0] : s[1], x[w ? 0 : 1], x[w ? 1 : 0]];
    }
    function others(T, k) {          // yours (k) is over: the rest of the round, or of the whole 大会 when you are out
        var last = beatenBy(T) >= 0 ? 6 : [3, 5, 6][roundOf(k)]; for (var j = 0; j <= last; j++) if (!T.m[j]) duel(T, j);
    }
    function kanji(n) { var D = '〇一二三四五六七八九'; return n < 11 ? D[n] || '十' : (n < 20 ? '' : D[Math.floor(n / 10)]) + '十' + (n % 10 ? D[n % 10] : ''); }
    function reiwa(y) { return '令和' + kanji(y - 2018) + '年'; }
    function cupBadge(y, R) { var b = R.b || 0; return { id: 'karutacup' + y, cat: 'event', icon: '🏵️', name: 'かるた大会 ' + y, ok: !!R.c, progress: b + '/3勝', hint: y + '年の元日から1月15日までに、新春かるた大会で優勝するともらえます。この年だけのバッジです' }; }
    function cupLine(S, R) {          // the way in, on the first page
        var T = R.t && !(R.t.p && phase() === 'on') ? R.t : null, k = T ? mine(T) : -1, b = cupBadge(year(), R), n = Math.min(SEATS, OPP.filter(enters).length + 1), s;
        if (k >= 0) { s = sides(T, k); s = 'つぎは' + ROUND[roundOf(k)] + '、相手は' + whoIs(T, T.o[s[0]] === 'me' ? s[1] : s[0]); }
        else s = kanji(n) + '人の勝ち抜き戦' + (FREE ? '' : R.c ? '　優勝' + R.c + '回' : phase() === 'pre' ? '　元日までは稽古' : '');
        return '<button class="kr-badge kr-cupgo"><span class="kr-medal">' + badgeMedal(b, b.ok ? 1 : 0, true) + '</span><span><b>新春かるた大会</b><small>' + s + '</small></span><em>' + (k >= 0 ? '続ける' : '出る') + '<u>›</u></em></button>';
    }
    // the table of the matches: names and lines in ink on a sheet before the gold screen, the way of whoever goes through in red; the eight sit before it
    function cup(T) {
        hush(); voiceStop0(); hushCall(); G = null; page = 'cup'; var S = load(), R = rec(S); if (!T) { T = R.t; if (!T || (T.p && phase() === 'on') || done(T) || (!fair(T) && !T.m.some(function(m) { return m && m.length > 1; }))) T = draw(); }          // (a table drawn before `fair` and not yet played on is drawn again)
        left(T.p ? '稽古' : ''); level(0.18, 0.6);
        var W = Math.min(view.clientWidth, 480) - 28, H = T.o.map(function(o, s) { return s; }).filter(function(s) { return T.o[s]; }), cw = W / H.length, X = {}, V = Math.max(188, Math.min(272, view.clientHeight - 588)), Y = [V, Math.round(30 + (V - 30) * 0.72), Math.round(30 + (V - 30) * 0.43), Math.round(30 + (V - 30) * 0.15), 30],          // (as high as the screen allows)
             me = T.o.indexOf('me'), out = beatenBy(T), k = mine(T), N = [], fresh = !T.f; T.f = 1;
        H.forEach(function(s, i) { X[s] = (i + 0.5) * cw; });
        var bye = function(j) { return j < 4 && (!T.o[2 * j] || !T.o[2 * j + 1]); }, f = function(n) { return Math.round(n * 10) / 10; };
        for (var j = 0; j < 7; j++) N[j] = j < 4 ? (T.o[2 * j] ? T.o[2 * j + 1] ? (X[2 * j] + X[2 * j + 1]) / 2 : X[2 * j] : X[2 * j + 1]) : (N[(j - 4) * 2] + N[(j - 4) * 2 + 1]) / 2;
        var ink = '', red = '', num = '', show = [], D = 0;
        for (j = 0; j < 7; j++) {
            var r = roundOf(j), y = Y[r + 1], y2 = Y[r + 2], a = j < 4 ? X[2 * j] : N[(j - 4) * 2], b = j < 4 ? X[2 * j + 1] : N[(j - 4) * 2 + 1];
            if (bye(j)) { ink += 'M' + f(N[j]) + ' ' + Y[0] + 'V' + y2; continue; }
            ink += (r ? 'M' + f(a) + ' ' + y + 'H' + f(b) : 'M' + f(a) + ' ' + Y[0] + 'V' + y + 'H' + f(b) + 'V' + Y[0]) + 'M' + f(N[j]) + ' ' + y + 'V' + y2;
            var m = T.m[j]; if (!m || m.length < 2) continue; var s = sides(T, j), w = m[0], c = r ? (j - 4) * 2 + (w === s[0] ? 0 : 1) : 0, x0 = r ? N[c] : X[w], old = T.n.indexOf(j) >= 0, d = old ? 0 : 0.35 + 0.75 * D++;
            if (!old) show.push([j, d, w === s[0] ? s[1] : s[0], w]);
            red += '<path pathLength="1"' + (old ? '' : ' class="nw" style="animation-delay:' + d + 's"') + ' d="M' + f(x0) + ' ' + (!r || bye(c) ? Y[0] : y) + 'V' + y + 'H' + f(N[j]) + 'V' + y2 + '"/>';
            num += [0, 1].map(function(i) { return '<text class="' + (s[i] === w ? 'w' : '') + (old ? '' : ' nw" style="animation-delay:' + (d + 0.1) + 's') + '" x="' + f(i ? b - (m[2] > 9 ? 13 : 9) : a + (m[1] > 9 ? 13 : 9)) + '" y="' + (y + 16) + '">' + m[i + 1] + '</text>'; }).join('');
        }
        var mid = (X[H.filter(function(s) { return s < 4; }).pop()] + X[H.filter(function(s) { return s > 3; })[0]]) / 2, all = 0.35 + 0.75 * D, champ = T.m[6];
        var lost = function(s) { return T.m.some(function(m, j) { return m && m.length > 1 && m[0] !== s && sides(T, j).indexOf(s) >= 0 && T.n.indexOf(j) >= 0; }); };
        var P = shuffleInPlace(H.slice()), bd = body('<div class="kr-hall' + (fresh ? ' fresh' : '') + '"><div class="kr-table" style="width:' + (W + 12) + 'px"><h2>新春かるた大会</h2><p>' + reiwa(year()) + '正月</p><svg width="' + W + '" height="' + Y[0] + '" viewBox="0 0 ' + W + ' ' + Y[0] + '" role="img" aria-label="組み合わせ表"><path class="ink" d="' + ink + '"/><g class="red">' + red + '</g>' + num +
            '<text class="r" x="' + f(mid) + '" y="' + (Y[1] + 4) + '">一回戦</text><text class="r" x="' + f(mid) + '" y="' + (Y[2] + 4) + '">準決勝</text><text class="r" x="' + f(N[6]) + '" y="' + (Y[3] + 17) + '">決勝</text>' +
            '<text class="top' + (champ ? T.n.indexOf(6) < 0 ? ' won nw" style="animation-delay:' + all + 's' : ' won' : '') + '" x="' + f(Math.max(52, Math.min(W - 52, N[6]))) + '" y="21">優勝' + (champ ? '　' + whoIs(T, champ[0]) : '') + '</text></svg><div class="kr-names">' +
            H.map(function(s) { return '<b' + (s === me ? ' class="me"' : '') + ' style="width:' + cw + 'px;--d:' + (P.indexOf(s) * 0.13).toFixed(2) + 's">' + whoIs(T, s) + '</b>'; }).join('') + '</div></div><div class="kr-seats" style="width:' + W + 'px;--w:' + Math.min(cw - 1, 58).toFixed(1) + 'px">' +
            H.map(function(s) { return '<span data-s="' + s + '"' + (lost(s) ? ' class="out"' : '') + ' style="width:' + cw + 'px;--d:' + (P.indexOf(s) * 0.13).toFixed(2) + 's">' + (s === me ? '<img src="art/zabuton-52041253.webp" alt="">' : kao(oppOf(T.o[s]), lost(s) ? 9 : champ && champ[0] === s && !show.length ? 8 : 0)) + '</span>'; }).join('') + '</div></div>' +
            '<div class="kr-sheet kr-next' + (show.length ? ' wait" style="--t:' + (all + 0.1).toFixed(2) + 's' : fresh ? ' wait" style="--t:1.5s' : '') + '">' + cupText(T, k, out) + '</div><div class="kr-foot two"><button class="kr-back">戻る</button><button class="kr-go">' + (k >= 0 ? ROUND[roundOf(k)] + 'を始める' : champ && champ[0] === me ? '表彰へ' : 'もう一度出る') + '</button></div>', 'kr-set kr-cup');
        var seat = function(s) { return bd.querySelector('.kr-seats [data-s="' + s + '"]'); }, face = function(s, m) { var i = seat(s).querySelector('.kr-kao'); if (i) { i.style.setProperty('--m', m); i.setAttribute('data-m', m); } };
        show.forEach(function(q) { later(function() { seat(q[2]).classList.add('out'); face(q[2], 9); face(q[3], q[0] === 6 ? 8 : 1); if (q[0] === 6 && T.o[q[3]] !== 'me') call(oppOf(T.o[q[3]]), 'win', 0.7); if (q[0] < 6) later(function() { if (!seat(q[3]).classList.contains('out')) face(q[3], 0); }, 1500); }, q[1] * 1000 + 550); });
        T.n = T.n.concat(show.map(function(q) { return q[0]; })); keep(T);
        if (fresh) later(clap, 1300);
        var sy = bd.querySelector('.kr-next .kr-say'); if (sy) { snug(sy); var fc = bd.querySelector('.kr-vs .kr-kao').getBoundingClientRect(), bq = sy.firstChild.getBoundingClientRect(); sy.firstChild.style.setProperty('--tx', Math.round(Math.max(12, Math.min(bq.width - 22, fc.left + fc.width / 2 - bq.left - 5))) + 'px'); }
        bd.querySelectorAll('.kr-seats .kr-kao').forEach(function(i) { i.addEventListener('click', function() { var o = oppOf(T.o[+i.parentNode.getAttribute('data-s')]); nod(i.parentNode); call(o, i.parentNode.classList.contains('out') ? 'lost' : 'hello', 0.6); }); });
        bd.querySelector('.kr-back').addEventListener('click', setup);
        bd.querySelector('.kr-go').addEventListener('click', function() { if (k < 0) { if (champ && champ[0] === me) award(T); else cup(draw()); return; } var s = sides(T, k); start(OPP.indexOf(oppOf(T.o[T.o[s[0]] === 'me' ? s[1] : s[0]])), T, k); });
    }
    function cupText(T, k, out) {
        var S = load(), d = deckIdNow(S), bk = d && deckById(d);
        if (k >= 0) {
            var s = sides(T, k), o = oppOf(T.o[T.o[s[0]] === 'me' ? s[1] : s[0]]);
            return '<div class="kr-vs">' + kao(o) + '<span><small>' + ROUND[roundOf(k)] + 'の相手</small><b>' + o.name + '</b><small>' + o.say + '</small></span></div><div class="kr-say on"><span>' + ruby(line(o, k === 6 ? 'fin' : 'cup')) + '</span></div>' +
                '<p class="kr-note">札は「' + (bk ? esc(bk.title) : 'マイ単語帳') + '」から出ます。<span class="nobr">五対五なら、もう一枚で決めます。</span></p>';
        }
        var c = oppOf(T.o[T.m[6][0]]); if (!c) return '<p class="kr-lead">三番を勝ち抜いて、<span class="nobr">優勝しました。</span></p>';
        var s2 = sides(T, out), by = whoIs(T, T.m[out][0]);
        return '<div class="kr-vs">' + kao(c, 8) + '<span><small>優勝</small><b>' + c.name + '</b><small>あなたは' + (out === 6 ? '決勝で敗れて、準優勝' : ROUND[roundOf(out)] + 'で、' + by + 'に敗れました') + '</small></span></div><div class="kr-say on"><span>' + ruby(line(c, 'win')) + '</span></div>';
    }
    // 運命戦: five to five after ten. One of the two cards that were left over decides
    function fate() {
        var L = G.field.filter(function(c) { return G.order.indexOf(c) < 0; }), t = view.querySelector('.kr-txt'), y = view.querySelector('.kr-yomi'); G.order.push(L[Math.floor(Math.random() * L.length)]); G.at--; G.stage = 'between'; y.classList.remove('got', 'lost'); y.classList.add('up'); left('運命戦'); clap();
        t.innerHTML = '<span class="kr-fate"><b>運命戦</b>五対五。つぎの一枚で決まります。</span>'; mood(7); later(next, 3200);
    }
    // 表彰: the sheet of honour, read from the right
    function award(T) {
        hush(); hushCall(); G = null; page = 'award'; left(''); var S = load(), R = rec(S), nm = String(getSetting('nickname', '') || '').trim(), d = new Date(), n = T.p || FREE ? 0 : R.c || 0, me = T.o.indexOf('me'), F = []; T.a = 1; keep(T);
        for (var k = 0; k < 7; k++) if (T.m[k] && T.m[k].length > 1 && T.m[k][0] === me) { var s = sides(T, k); F.push(oppOf(T.o[s[0] === me ? s[1] : s[0]])); }
        var b = body('<div class="kr-stage"><div class="kr-cert"><div class="v"><b class="t">賞状</b><span class="g">優勝' + (n > 1 ? '　' + kanji(n) + '回目' : '') + '</span><b class="n" style="--c:' + Math.max(6, (nm || 'あなた').length + 2) + '">' + esc(nm || 'あなた') + '　殿</b><span class="p">あなたは新春かるた大会において三番を勝ち抜き頭書の成績を収められました</span><span class="p">よってその栄誉をたたえこれを賞します</span><span class="d">' + reiwa(d.getFullYear()) + kanji(d.getMonth() + 1) + '月' + kanji(d.getDate()) + '日</span><span class="h">新春歌留多大会</span></div><img src="art/kr-in-986b61fc.webp" alt=""></div>' + leaf() + '</div>' +
            '<div class="kr-sheet"><div class="kr-foes">' + F.map(function(o) { return '<span>' + kao(o, 1) + '<small>' + o.name + '</small></span>'; }).join('') + '</div><p class="kr-lead">' + F.map(function(o) { return o.name; }).join('、') + 'に勝って、<span class="nobr">優勝しました。</span></p>' + (FREE ? '<p class="kr-note">開発者メニューからの大会なので、<span class="nobr">記録は残りません。</span></p>' : T.p ? '<p class="kr-note">稽古の大会なので、バッジには数えません。<span class="nobr">元日から数えます。</span></p>' : '') + '</div>' +
            '<div class="kr-foot two"><button class="kr-back">戻る</button><button class="kr-go">もう一度出る</button></div>', 'kr-set');
        clap(); b.querySelector('.kr-back').addEventListener('click', setup); b.querySelector('.kr-go').addEventListener('click', function() { cup(draw()); });
    }
    // ----- ホーム: one line while it can be played -----
    function home() {
        var p = phase(); if (!p) return '';
        var R = rec(load());
        return '<div class="hm-lines kr-home"><button class="hm-line" id="home-karuta"><b>正月かるた</b><img class="kr-ic" src="art/kagami-b77cec61.webp" alt="" width="37" height="34"><span>' + (p === 'pre' ? '元日から小正月まで' : daysLeft() > 0 ? '1月15日まで あと' + daysLeft() + '日' : '今日まで') + '</span><i>' + (p === 'pre' ? '稽古' : beaten(R) === NEED.length ? '獲得' : beaten(R) + '/' + NEED.length + '人') + '</i><u>›</u></button></div>';
    }
    function bindHome() { var b = document.getElementById('home-karuta'); if (b) b.addEventListener('click', open); }
    // the badges: one for each New Year it was played in, and this one's while it lasts
    function badges() {
        var S = load(), y0 = phase() ? year() : 0; if (y0) rec(S);
        return Object.keys(S.y).filter(function(y) { return +y === y0 || beaten(S.y[y]) === NEED.length; }).sort().map(function(y) { return badge(y, S.y[y]); }).concat(Object.keys(S.y).filter(function(y) { return +y === y0 || S.y[y].c; }).sort().map(function(y) { return cupBadge(y, S.y[y]); }));
    }
    var CSS = "body.kr-on { overflow: hidden; }\n#kr-view { position: fixed; inset: 0; z-index: 1200; display: none; flex-direction: column; background: var(--bg-paper, #fff); color: var(--text-main); --kei: #dcdfe4; --ai: #24507f; --shu: #c0392b; }\nhtml.dark #kr-view { --kei: #363b44; --ai: #8fb8e6; --shu: #ef8a7c; }\n#kr-view.on { display: flex; }\n#kr-view * { box-sizing: border-box; } #kr-view, #kr-view b, #kr-view button, #kr-view span, #kr-view h2, #kr-view h3, #kr-view p, #kr-view i, #kr-view em, #kr-view ruby, #kr-view select, #kr-view .kr-txt, #kr-view .kr-learn, #kr-view .kr-ans { font-family: var(--mincho, serif); } #kr-view rt, #kr-view small, #kr-view .kr-kind { font-family: var(--sans, sans-serif); }\n.kr-head { flex: none; display: flex; align-items: center; gap: 14px; height: calc(54px + env(safe-area-inset-top, 0px)); padding: env(safe-area-inset-top, 0px) 16px 0; border-bottom: 1px solid var(--kei); }\n.kr-x { background: none; color: inherit; }\n.kr-head b { font-size: 1.05rem; font-weight: 600; } .kr-left { margin-left: auto; font-size: .92rem; color: var(--text-sub); font-variant-numeric: tabular-nums; }\n.kr-body { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; }\n/* the setup and the result: the app's own page */\n.kr-set { display: flex; flex-direction: column; } .kr-sheet { width: 100%; max-width: 480px; margin: 0 auto; padding: 0 16px 20px; flex: 1 0 auto; }\n.kr-cover { position: relative; flex: none; height: 236px; overflow: hidden; background: #c9a050; }\n.kr-byobu { position: absolute; left: 0; right: 0; top: 0; height: 172px; background: url(art/byobu-19f12e8b.webp) center top / max(100%, 400px) auto; border-bottom: 7px solid #1d1714; box-shadow: inset 0 -1.5px 0 #c9a24e; } .kr-byobu::after { content: ''; position: absolute; left: 0; right: 0; bottom: -4.5px; height: 1px; background: #a98238; }\n.kr-mat { position: absolute; left: 0; right: 0; top: 172px; bottom: 0; background: url(art/tatami-1fc92714.webp) center top / 240px; } .kr-mat::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 15px; background: linear-gradient(rgba(45,34,8,.5), transparent); }\n.kr-cover { touch-action: pan-y; }\n.kr-mochi { position: absolute; left: 50%; bottom: 2px; width: 190px; height: 202px; margin-left: -95px; } .kr-mochi img, .kr-mochi i { position: absolute; inset: 0; display: block; width: 100%; height: 100%; -webkit-user-select: none; user-select: none; pointer-events: none; } .kr-mochi i { background-size: 800% 500%; } .kr-mochi.all img { visibility: hidden; }\n.kr-cv { position: absolute; bottom: 9px; width: 34px; height: 44px; border-radius: 3px; border: 1.5px solid #8f2a22; background: #f7f0e0 url(art/paper-80cca92e.webp) center / 120px; box-shadow: 0 2px 0 #6d1d17, 0 4px 4px rgba(40,34,10,.4); } .c1 { left: calc(50% + 86px); transform: perspective(300px) rotateX(38deg) rotate(-11deg); } .c2 { left: calc(50% + 122px); bottom: 14px; transform: perspective(300px) rotateX(38deg) rotate(8deg); } .c3 { left: calc(50% - 128px); bottom: 11px; transform: perspective(300px) rotateX(38deg) rotate(15deg); }\n.kr-lead { margin: 18px 0 0; font-size: 1rem; line-height: 1.85; text-align: center; } .kr-when { margin: 2px 0 14px; font-size: .9rem; text-align: center; color: var(--shu); } .kr-lead + .kr-when + .kr-badge { border-top: 1px solid var(--kei); }\n.hm-line > .kr-ic { flex: none; width: 37px; height: 34px; margin: -7px -4px -5px -6px; filter: drop-shadow(0 0 .6px rgba(70,55,30,.55)); } html.dark .hm-line > .kr-ic { filter: none; }\n.kr-sheet h3 { display: flex; align-items: baseline; gap: 10px; margin: 24px 0 0; padding-bottom: 8px; border-bottom: 1px solid var(--kei); font-size: 1.05rem; font-weight: 600; } .kr-sheet h3 small { font-size: .8rem; font-weight: normal; color: var(--text-sub); }\n.kr-badge { display: flex; align-items: center; gap: 14px; padding: 14px 0; border-bottom: 1px solid var(--kei); } .kr-badge b { display: block; font-size: 1rem; font-weight: 600; } .kr-badge small { font-size: .84rem; color: var(--text-sub); } .kr-medal { flex: none; width: 60px; } .kr-medal > * { width: 60px !important; height: 60px !important; margin: 0 !important; }\n.kr-opp { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 64px; padding: 6px 0; border: 0; border-bottom: 1px solid var(--kei); border-radius: 0; background: none; color: inherit; text-align: left; } .kr-opp > span { flex: 1; min-width: 0; }\n.kr-opp b { display: block; font-size: 1.02rem; font-weight: normal; } .kr-opp small { font-size: .8rem; color: var(--text-sub); } .kr-opp em { font-style: normal; font-size: .84rem; color: var(--text-sub); }\n.kr-kao { flex: none; display: block; width: 63px; height: 60px; background: url(art/kao-6981b767.webp) calc(var(--k) * 100% / 7) calc(var(--m, 0) * 100% / 3) / 800% 400% no-repeat, url(art/kao2-4f071a71.webp) calc(var(--k) * 100% / 7) calc((var(--m, 0) - 4) * 100% / 5) / 800% 600% no-repeat; }\n@keyframes kr-nod { 30% { transform: translateY(-4px) rotate(-5deg); } 62% { transform: translateY(1px) rotate(4deg); } } .kr-kao { position: relative; transition: transform .25s; } .kr-kao::after { content: ''; position: absolute; inset: 0; opacity: 0; background: url(art/kao3-b54cc0ad.webp) calc(var(--k) * 100% / 7) calc(var(--b, 0) * 100% / 5) / 800% 600% no-repeat; } .kr-kao.bl::after { opacity: 1; } .kr-kao[data-m='2'] { transform: translateY(3px) rotate(4deg); } .kr-kao[data-m='5'] { animation: kr-nap 2.6s ease-in-out infinite; } .kr-kao[data-m='6'] { animation: kr-haha .34s ease-in-out 5; } .kr-kao[data-m='7'] { animation: kr-brr .16s linear infinite; } .kr-kao[data-m='8'] { animation: kr-hop .62s ease-in-out 6; } .kr-kao[data-m='9'] { animation: kr-sob 1.5s ease-in-out infinite; } @keyframes kr-nap { 50% { transform: translateY(2px) rotate(3deg); } } @keyframes kr-haha { 50% { transform: translateY(-2.5px) rotate(-3deg); } } @keyframes kr-brr { 25% { transform: translateX(-.7px); } 75% { transform: translateX(.7px); } } @keyframes kr-hop { 40% { transform: translateY(-7px) rotate(-3deg); } } @keyframes kr-sob { 50% { transform: translateY(1.5px); } }\n.kr-opp small rt { font-size: .5em; } .kr-shelf .bs { border-bottom-width: 1px; } .kr-shelf .bs-track { height: 170px; } .kr-shelf .bs-say { margin-top: 12px; } .kr-shelf .bs-say b { display: block; font-size: 1.02rem; font-weight: 600; line-height: 1.45; } #kr-view .kr-shelf .bs-say p { min-height: 0; margin-top: 2px; font-family: var(--sans, sans-serif); } .kr-op { position: relative; } .kr-op .kr-pile { transition: opacity .18s; } .kr-op.talk .kr-pile { opacity: 0; } .kr-say { opacity: 0; transition: opacity .18s; } .kr-say.on { opacity: 1; } .kr-op .kr-say { position: absolute; right: 12px; top: 5px; bottom: 3px; left: var(--sx, 132px); display: flex; align-items: center; pointer-events: none; } .kr-op .kr-say.on { animation: kr-pop .22s ease-out; } @keyframes kr-pop { from { transform: translateX(-6px) scale(.94); } } .kr-say > span { position: relative; box-sizing: border-box; max-width: 100%; padding: 4px 11px; border: 1px solid #a98a4e; border-radius: 4px; background: #fffaf0; color: #1f1c18; font-size: .92rem; line-height: 1.5; text-align: left; word-break: auto-phrase; text-wrap: balance; box-shadow: 0 1px 3px rgba(60,40,5,.28); } .kr-say > span::before { content: ''; position: absolute; width: 8px; height: 8px; left: -5px; top: calc(50% - 4px); background: inherit; border: 1px solid #a98a4e; border-width: 0 0 1px 1px; transform: rotate(45deg); } .kr-say rt { font-size: .5em; } .kr-res .kr-say { display: flex; justify-content: center; margin: 14px 0 2px; } .kr-res .kr-say > span { font-size: 1rem; box-shadow: none; } .kr-res .kr-say > span::before { left: var(--tx, 70%); top: -5px; border-width: 1px 0 0 1px; } html.dark .kr-res .kr-say > span { background: #23262d; color: var(--text-main); border-color: #5d5338; } html.dark .kr-res .kr-say > span::before { border-color: #5d5338; }\n.kr-mu { flex: none; display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; margin-right: -8px; padding: 0; border: 0; background: none; color: var(--ai); } .kr-mu .kr-off { display: none; } .kr-mu.off { color: var(--text-sub); } .kr-mu.off .kr-off { display: inline; }\n .kr-score > span { position: relative; } .kr-score .kr-kao { position: absolute; left: calc(100% + 2px); bottom: 2px; } .kr-kao.nod { animation: kr-nod .5s ease-out; transform-origin: 50% 80%; } @media (prefers-reduced-motion: reduce) { .kr-kao.nod { animation: none; } }\n.kr-opp.on b { font-weight: 600; color: var(--ai); } .kr-opp.on em::after { content: '✓'; margin-left: 10px; color: var(--ai); font-family: var(--sans, sans-serif); font-weight: bold; } .kr-opp:disabled { opacity: 1; } .kr-opp:disabled .kr-kao { opacity: .34; filter: grayscale(1); } .kr-opp:disabled b { color: var(--text-sub); }\n\n\n.kr-note { margin: 10px 0 0; font-size: .82rem; line-height: 1.7; color: var(--text-sub); }\n.kr-shelf { position: relative; z-index: 0; isolation: isolate; } .kr-foot { position: sticky; z-index: 5; bottom: 0; flex: none; display: flex; border-top: 1px solid var(--kei); background: var(--bg-paper, #fff); padding-bottom: env(safe-area-inset-bottom, 0px); } .kr-foot button { flex: 1; min-height: 62px; border: 0; border-radius: 0; background: none; color: var(--ai); font-size: 1.16rem; font-weight: 600; letter-spacing: .06em; } .kr-foot.two .kr-back { flex: .8; border-right: 1px solid var(--kei); color: var(--text-main); font-weight: normal; font-size: 1rem; }\n.kr-res.result-hero { flex: none; margin: 0; padding: 26px 16px 20px; border-top: 0; } .kr-res p { margin: 8px 0 0; font-size: .9rem; color: var(--text-sub); }\n.kr-mark { font-size: 2.1rem; font-weight: 600; letter-spacing: .16em; text-indent: .16em; } .kr-mark.win { color: var(--shu); } .kr-mark.win.gold { width: max-content; margin-left: auto; margin-right: auto; background: linear-gradient(168deg, #8a6114 8%, #cf9f38 30%, #946a17 47%, #ddb853 63%, #86600f 92%); -webkit-background-clip: text; background-clip: text; color: transparent; } html.dark .kr-mark.win.gold { background-image: linear-gradient(168deg, #b98a2c 8%, #f3d888 30%, #c4983a 47%, #fbe9ae 63%, #b58728 92%); } .kr-mizu { height: 96px; margin: 2px -16px 0; background: url(art/mizuhiki-5d479101.webp) center / max(100%, 400px) auto no-repeat; } @media (min-width: 440px) { .kr-mizu { background-size: 400px auto; -webkit-mask: linear-gradient(90deg, transparent calc(50% - 200px), #000 calc(50% - 150px), #000 calc(50% + 150px), transparent calc(50% + 200px)); mask: linear-gradient(90deg, transparent calc(50% - 200px), #000 calc(50% - 150px), #000 calc(50% + 150px), transparent calc(50% + 200px)); } } .kr-mizu.gold { background-image: url(art/mizugold-479d046d.webp); } .kr-mizu + .kr-leaf + .kr-score { margin-top: 0; }\n.kr-leaf { position: absolute; inset: 0; overflow: hidden; pointer-events: none; } .kr-leaf i { position: absolute; top: -12px; width: var(--w); height: var(--h); background: linear-gradient(135deg, #fbe9a8, #d3a53c 55%, #9d7420); clip-path: polygon(0 var(--p), 38% 0, 100% 22%, 84% 100%, 20% 84%); opacity: 0; animation: kr-leaf var(--v) var(--q) ease-in-out forwards; } @keyframes kr-leaf { 6% { opacity: 1; } 50% { transform: translate(var(--s), 170px) rotateX(400deg) rotateZ(120deg); } 88% { opacity: 1; } 100% { opacity: 0; transform: translate(calc(var(--s) * -.4), 330px) rotateX(860deg) rotateZ(260deg); } } .kr-mark.lose { color: var(--text-sub); }\n.kr-score { display: flex; justify-content: center; align-items: flex-end; gap: 22px; margin-top: 6px; } .kr-score span { min-width: 72px; } .kr-score small { display: block; font-size: .8rem; color: var(--text-sub); } .kr-score b { font-size: 2.5rem; line-height: 1.15; font-weight: 500; font-variant-numeric: tabular-nums; } .kr-score i { padding-bottom: 12px; font-style: normal; color: var(--text-sub); }\n.kr-lost { margin: 0; padding: 0; list-style: none; } .kr-lost li { display: grid; grid-template-columns: 7em 1fr; align-items: baseline; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--kei); } .kr-lost b { font-size: 1.08rem; font-weight: 600; } .kr-lost span { font-size: .9rem; line-height: 1.6; } .kr-lost em { font-style: normal; color: #a52c1f; } html.dark .kr-lost em { color: #ef8a7c; } .kr-lost small { display: block; font-size: .82rem; color: var(--text-sub); } .kr-lost b * { font-family: inherit; }\n/* the match, on the tatami */\n.kr-play { display: flex; flex-direction: column; overflow: hidden; color: #20281f; background: url(art/tatami-1fc92714.webp) center top / 240px; touch-action: manipulation; user-select: none; -webkit-user-select: none; padding-bottom: env(safe-area-inset-bottom, 0px); }\nhtml.dark .kr-play, html.dark .kr-mat { background-blend-mode: multiply; background-color: #8d8b84; } html.dark .kr-top, html.dark .kr-byobu { background-blend-mode: multiply; background-color: #a39c8c; } html.dark .kr-me { color: #f3ecd8; } html.dark .kr-mochi { filter: brightness(.88); }\n.kr-top { position: relative; z-index: 6; flex: none; background: url(art/byobu-19f12e8b.webp) center top / max(100%, 400px) auto; border-bottom: 7px solid #1d1714; box-shadow: inset 0 -1.5px 0 #c9a24e, 0 7px 9px rgba(45,34,8,.42); } .kr-top::after { content: ''; position: absolute; left: 0; right: 0; bottom: -4.5px; height: 1px; background: #a98238; }\n.kr-op, .kr-me { flex: none; display: flex; align-items: center; gap: 11px; height: 50px; padding: 0 16px; } .kr-op { height: 64px; } .kr-op .kr-kao { width: 52.5px; height: 50px; margin: 0 -2px 0 -6px; } .kr-new { display: flex; align-items: center; justify-content: center; gap: 12px; } .kr-new > span { flex: 0 1 auto; min-width: 0; text-align: left; } .kr-new .nobr { display: block; } .kr-op b, .kr-me b { font-size: 1rem; font-weight: 600; } .kr-n { min-width: 1.4em; font-style: normal; font-size: 1.5rem; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }\n.kr-pile { position: relative; flex: 1; height: 34px; } .kr-pile i { position: absolute; left: calc(var(--k) * 15px); top: 2px; width: 22px; height: 31px; border-radius: 2px; border: 1px solid #8f2a22; background: #f6efdf; box-shadow: 0 1px 0 #6d1d17, 0 2px 3px rgba(40,34,10,.35); transform: rotate(var(--t)); }\n.kr-read { flex: none; height: 142px; padding: 0 16px 14px; perspective: 900px; }\n.kr-yomi { position: relative; height: 100%; border-radius: 4px; background: #f7f0e0 url(art/paper-80cca92e.webp) center / 120px; border: 1.5px solid #8f2a22; box-shadow: 0 3px 0 #6d1d17, 0 6px 8px rgba(40,34,10,.42); color: #1f1c18; transform: rotateX(86deg); opacity: 0; transform-origin: 50% 100%; transition: transform .3s ease-out, opacity .12s; }\n.kr-yomi.up { transform: none; opacity: 1; }\n.kr-face { position: absolute; inset: 5px; border: 1px solid #b08a3e; border-radius: 2px; } \n.kr-txt { position: absolute; inset: 0; display: block; padding: 9px 13px; font-size: 1.12rem; line-height: 1.68; word-break: auto-phrase; overflow: hidden; } .kr-rest { color: transparent; } .kr-kind { display: inline-block; margin-right: 9px; padding: 0 6px; border: 1px solid #b9382a; border-radius: 3px; color: #b9382a; font-size: .7rem; line-height: 1.5; vertical-align: 2px; }\n.kr-txt b { font-weight: 600; color: #a52c1f; } .got .kr-txt b { color: #24507f; } .kr-fill { display: inline-block; min-width: 5em; text-align: center; } .got .kr-txt.one .kr-fill, .lost .kr-txt.one .kr-fill { display: inline; } .kr-ans { display: block; margin-top: 7px; font-size: 1.3rem; line-height: 1.6; } .kr-otm { position: absolute; left: 13px; right: 11px; bottom: 7px; display: flex; align-items: baseline; gap: 12px; padding-bottom: 5px; color: #b9382a; font-size: .86rem; line-height: 1.4; } .kr-otm b { font-weight: 600; font-size: 1rem; color: #b9382a; } .kr-otm i { position: absolute; left: 0; right: 0; bottom: 0; height: 2px; background: #b9382a; transform-origin: 0 50%; animation: kr-out 2s linear forwards; } @keyframes kr-out { to { transform: scaleX(0); } } .kr-who { position: absolute; right: 11px; bottom: 5px; font-size: .8rem; color: #6b6458; }\n.kr-learn { display: flex; align-items: center; justify-content: center; gap: 16px; height: 62%; } .kr-learn b { min-width: 1.3em; color: #b9382a; font-size: 1.9rem; font-variant-numeric: tabular-nums; text-align: right; } .kr-skip { display: block; margin: 0 auto; min-height: 40px; padding: 0 16px; border: 0; background: none; color: #24507f; font-size: .98rem; font-weight: 600; }\n.kr-field { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(3, minmax(0, 1fr)); gap: 9px 11px; max-width: 460px; width: 100%; max-height: 452px; margin: auto; padding: 12px 14px 8px; }\n.kr-card { position: relative; min-width: 0; min-height: 0; padding: 0; border: 1.5px solid #8f2a22; border-radius: 4px; background: #f7f0e0 url(art/paper-80cca92e.webp) center / 120px; box-shadow: 0 3px 0 #6d1d17, 0 5px 6px rgba(40,34,10,.42); color: #1c1a18; transform: translate(var(--x), var(--y)) rotate(var(--r)); touch-action: none; -webkit-tap-highlight-color: transparent; } .kr-field.deal .kr-card { animation: kr-deal .34s ease-out var(--d) backwards; }\n.kr-card span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; writing-mode: vertical-rl; -webkit-writing-mode: vertical-rl; font-size: var(--fs); line-height: 1; letter-spacing: .08em; }\n@keyframes kr-deal { from { opacity: 0; transform: translate(var(--x), -40px) rotate(9deg); } }\n.kr-field { position: relative; } .kr-field.wait .kr-card:not(.gone):not(.ote) { filter: brightness(.86); } .kr-card.ote { border-color: #c42e22; box-shadow: 0 0 0 1.5px #c42e22, 0 3px 0 1px #8f1f16, 0 5px 6px rgba(40,34,10,.42); } .kr-card.ote::after { content: ''; position: absolute; right: -4px; top: 50%; width: 24px; height: 93px; margin-top: -46px; background: url(art/kr-ote-1f169a7c.webp) center / contain no-repeat; transform: rotate(4deg); animation: kr-stamp .2s ease-out; } @keyframes kr-stamp { from { opacity: 0; transform: rotate(4deg) scale(1.7); } } .kr-te { position: absolute; left: 0; top: 0; z-index: 5; width: 92px; height: 552px; pointer-events: none; transform-origin: 50% 100%; background: url(art/kr-te-41c3fd77.webp) calc(var(--k) * 100% / 7) 0 / 800% 100% no-repeat; filter: drop-shadow(0 9px 7px rgba(40,34,10,.42)); } .kr-card.no { animation: kr-no .32s; border-color: #b9382a; } @keyframes kr-no { 25% { transform: translate(-5px, 0) rotate(-2deg); } 60% { transform: translate(5px, 0) rotate(2deg); } }\n.kr-card.gone { z-index: 5; pointer-events: none; opacity: 0; } .kr-card.mine { animation: kr-mine .42s cubic-bezier(.2,.7,.4,1); } .kr-card.theirs { animation: kr-theirs .7s ease-in; }\n@keyframes kr-mine { from { opacity: 1; transform: translate(var(--x), var(--y)) rotate(var(--r)); } 70% { opacity: 1; } to { opacity: 0; transform: translate(230px, -46px) rotate(74deg); } }\n@keyframes kr-theirs { from { opacity: 1; transform: translate(var(--x), var(--y)) rotate(var(--r)); } 30% { opacity: 1; transform: translate(var(--x), -8px) rotate(0); } to { opacity: 0; transform: translate(0, -330px) scale(.6); } }\n#quiz-container .kr-home { margin: 0 0 14px; }\n@media (max-height: 700px) { .kr-op { height: 50px; } .kr-op .kr-say { top: 2px; bottom: 0; } .kr-op .kr-say > span { padding: 2px 9px; font-size: .84rem; line-height: 1.42; } .kr-op .kr-kao { width: 44px; height: 42px; } .kr-read { height: 122px; } .kr-txt { font-size: 1rem; line-height: 1.65; } .kr-me { height: 42px; } .kr-card span { font-size: calc(var(--fs) * .84); } }\n@media (prefers-reduced-motion: reduce) { .kr-kao { animation: none !important; } .kr-card, .kr-yomi { animation-duration: .01s !important; transition: none; } .kr-leaf { display: none; } }\n/* 新春かるた大会: the way in, the table of the matches, the sheet of honour */\n.kr-cupgo { width: 100%; border: 0; border-bottom: 1px solid var(--kei); border-radius: 0; background: none; color: inherit; text-align: left; } .kr-cupgo > span:nth-child(2) { flex: 1; min-width: 0; } .kr-cupgo em { flex: none; color: var(--ai); font-size: 1.02rem; font-style: normal; font-weight: 600; } .kr-cupgo u { margin-left: 8px; text-decoration: none; } .kr-when + .kr-cupgo { border-top: 1px solid var(--kei); }\n.kr-hall { position: relative; flex: none; display: flex; flex-direction: column; align-items: center; background: url(art/tatami-1fc92714.webp) center bottom / 240px; } .kr-hall::before { content: ''; position: absolute; left: 0; right: 0; top: 0; bottom: 60px; background: url(art/byobu-19f12e8b.webp) center top / cover; border-bottom: 7px solid #1d1714; box-shadow: inset 0 -1.5px 0 #c9a24e, 0 7px 9px rgba(45,34,8,.42); }\n.kr-table { position: relative; margin-top: 12px; padding: 12px 6px 6px; background: #f8f2e3 url(art/paper-80cca92e.webp) center / 170px; box-shadow: 0 1px 0 #e3d8bd, 0 3px 9px rgba(50,34,4,.5); color: #26221d; text-align: center; } .kr-table h2 { margin: 0; font-size: 1.22rem; font-weight: 600; letter-spacing: .16em; text-indent: .16em; } .kr-table p { margin: 1px 0 0; font-size: .78rem; color: #6d6455; }\n.kr-table svg { display: block; margin-top: 2px; overflow: visible; } .kr-table path { fill: none; stroke: #2b2722; stroke-width: 1.4; stroke-linecap: square; } .kr-table .red path { stroke: #b9382a; stroke-width: 3; stroke-linejoin: miter; stroke-dasharray: 1; } .kr-table path.nw { animation: kr-way .6s ease-in-out both; } @keyframes kr-way { from { stroke-dashoffset: 1; } to { stroke-dashoffset: 0; } }\n.kr-table text { font-family: var(--mincho, serif); font-size: 13px; text-anchor: middle; fill: #7a7060; } .kr-table text.w { fill: #b9382a; font-weight: bold; } .kr-table text.r { font-size: 11px; fill: #857a68; } .kr-table text.top { font-size: 14px; fill: #a59a86; } .kr-table text.won { font-size: 16.5px; fill: #b9382a; font-weight: bold; } .kr-table text.nw { animation: kr-ap .4s both; } @keyframes kr-ap { from { opacity: 0; } }\n.kr-names { display: flex; height: 76px; margin-top: 5px; } .kr-names b { flex: none; display: flex; align-items: center; writing-mode: vertical-rl; -webkit-writing-mode: vertical-rl; font-size: 1.04rem; font-weight: 600; line-height: 1; letter-spacing: .08em; } .kr-names .me { color: #b9382a; } .kr-names b { justify-content: flex-start; }\n.kr-seats { position: relative; display: flex; align-items: flex-end; height: 78px; margin-top: 3px; padding-bottom: 9px; } .kr-seats span { flex: none; display: flex; justify-content: center; align-items: flex-end; transition: opacity .5s, filter .5s; } .kr-seats .kr-kao { width: var(--w); height: calc(var(--w) * .9524); filter: drop-shadow(0 2px 2px rgba(35,28,5,.4)); } .kr-seats img { display: block; width: calc(var(--w) * 1.08); } .kr-seats .out { opacity: .78; filter: saturate(.35) brightness(.88); }\n.kr-hall.fresh .kr-names b { animation: kr-ap .3s calc(var(--d) + .15s) both; } .kr-hall.fresh .kr-seats span { animation: kr-sit .34s calc(var(--d) + .15s) ease-out both; } @keyframes kr-sit { from { opacity: 0; transform: translateY(-12px); } }\n.kr-next { padding-top: 14px; } .kr-next.wait > * { animation: kr-ap .4s var(--t) both; } .kr-vs { display: flex; align-items: center; justify-content: center; gap: 14px; } .kr-vs .kr-kao { width: 76px; height: 72px; } .kr-vs small { display: block; font-size: .82rem; line-height: 1.6; color: var(--text-sub); } .kr-vs b { display: block; font-size: 1.24rem; font-weight: 600; line-height: 1.35; } .kr-next .kr-say { display: flex; justify-content: center; margin: 12px 0 0; } .kr-next .kr-say > span { font-size: 1rem; box-shadow: none; } .kr-next .kr-say > span::before { left: var(--tx, 34px); top: -5px; border-width: 1px 0 0 1px; } html.dark .kr-next .kr-say > span { background: #23262d; color: var(--text-main); border-color: #5d5338; } html.dark .kr-next .kr-say > span::before { border-color: #5d5338; } .kr-next .kr-note { text-align: center; }\n.kr-foot .kr-only { font-size: 1.1rem; } .kr-fate { display: block; padding-top: 14px; text-align: center; font-size: .98rem; } .kr-fate b { display: block; font-size: 1.7rem; letter-spacing: .2em; text-indent: .2em; line-height: 1.5; }\n.kr-stage { position: relative; flex: none; padding: 20px 12px 24px; background: url(art/byobu-19f12e8b.webp) center top / cover; border-bottom: 7px solid #1d1714; box-shadow: inset 0 -1.5px 0 #c9a24e; } .kr-cert { position: relative; width: 100%; max-width: 372px; aspect-ratio: 369 / 350; margin: 0 auto; background: #fbf6e8 url(art/kr-sho-b8a30c4a.webp) center / 100% 100% no-repeat; box-shadow: 0 1px 0 #e5dabd, 0 6px 16px rgba(50,34,4,.55); color: #17110d; container-type: inline-size; }\n@font-face { font-family: 'Yuji Syuku'; src: url(art/yuji-syuku-58e9b2ba.woff) format('woff'); font-display: block; } .kr-cert .v { --q: .271cqw; position: absolute; inset: calc(var(--q) * 42) calc(var(--q) * 38) calc(var(--q) * 40) calc(var(--q) * 45); display: flex; flex-direction: column; justify-content: space-between; writing-mode: vertical-rl; -webkit-writing-mode: vertical-rl; text-align: left; } #kr-view .kr-cert .v > * { display: block; font-family: 'Yuji Syuku', 'Noto Serif JP', serif; font-weight: 400; font-size: calc(var(--q) * 12.6); line-height: 1.5; } #kr-view .kr-cert .v > .t { align-self: center; font-size: calc(var(--q) * 41); letter-spacing: .55em; line-height: 1.05; margin-bottom: -.55em; } #kr-view .kr-cert .v > .g { font-size: calc(var(--q) * 19); letter-spacing: .22em; padding-top: calc(var(--q) * 40); line-height: 1.2; } #kr-view .kr-cert .v > .n { align-self: flex-end; font-size: min(calc(var(--q) * 23), calc(var(--q) * 214 / var(--c))); line-height: 1.25; white-space: nowrap; } #kr-view .kr-cert .v > .p { padding-top: calc(var(--q) * 40); } #kr-view .kr-cert .v > .d { font-size: calc(var(--q) * 12.2); padding-top: calc(var(--q) * 58); } #kr-view .kr-cert .v > .h { align-self: flex-end; font-size: calc(var(--q) * 18); letter-spacing: .06em; line-height: 1.25; padding-bottom: calc(var(--q) * 47); } .kr-cert > img { position: absolute; left: calc(.271cqw * 33); bottom: calc(.271cqw * 35); width: calc(.271cqw * 58); height: calc(.271cqw * 58); mix-blend-mode: multiply; }\n.kr-foes { display: flex; justify-content: center; gap: 22px; margin-top: 16px; } .kr-foes span { text-align: center; } .kr-foes small { display: block; margin-top: 3px; font-size: .82rem; color: var(--text-sub); } .kr-foes + .kr-lead { margin-top: 10px; }\nhtml.dark .kr-hall { background-blend-mode: multiply; background-color: #8d8b84; } html.dark .kr-hall::before, html.dark .kr-stage { background-blend-mode: multiply; background-color: #a39c8c; } html.dark .kr-table, html.dark .kr-cert { filter: brightness(.93); }\n@media (max-height: 700px) { .kr-names { height: 72px; } .kr-names b { font-size: .98rem; } }\n@media (prefers-reduced-motion: reduce) { .kr-table path.nw, .kr-table text.nw, .kr-next.wait > *, .kr-hall.fresh .kr-names b, .kr-hall.fresh .kr-seats span { animation-duration: .01s; animation-delay: 0s !important; } }";
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    return { cry: cry, open: open, free: free, isFree: function() { return !!FREE; }, on: isOn, back: function() { if (G && G.T) cup(G.T); else if (G || page) setup(); else close(); }, home: function() { return real(home); }, bindHome: bindHome, badges: function() { return real(badges); }, phase: function() { return real(phase); } };
})();
