// ===== 正月かるた: a game for the New Year only (window.MogiKaruta) =====
// Twelve words of a word book lie on the tatami. A card is read aloud (what a word means, or a sentence with まるまる in its place) and written out as it is
// read; whoever touches its card first takes it, you or one of four animals of the garden, each quicker than the one before (and two who come only in the 本番, from 元日,
// by a win there over the one before: たか, then ほうおう, who comes only to those who have the town's 金の羽; a win over it fills the feather, featherCharge in app.*.js). Ten are read, two never (空札).
// Open from 元日 to 15 January (小正月): a win against each of the four in those days is the badge 正月かるた of that year (cat 'event', one-off); from 28 December
// as 稽古, whose wins open the next opponent but do not count for the badge.
// Kept in jlptKaruta: { v: 2, y: { 2027: { g: games, w: { tanuki: games won … }, p: { the same, won in 稽古 } } }, miss: { card id: times lost }, deck, opp }.
// Pictures (made by script, not photographs): art/tatami, paper, byobu (a gold screen with pine and plum), mizuhiki (mizugold: for a win over the last one), mochi (鏡餅 from the front), mochis (the same in 40 views,
// 9 degrees apart, 8 in a row: it is turned with the finger) kagami (small, for ホーム) and kao (the four animals'
// faces, in wool; kao2: six more moods). The last five were path traced. The cards are HTML over them. Sounds (made by script too, not recorded): audio/karuta-calls, every animal's calls one after another
// (CALLS says where each begins), and audio/karuta-koto, the music. Calls follow 設定 › 効果音, the music has its own button (S.mu).
window.MogiKaruta = (function() {
    var KEY = 'jlptKaruta', FIELD = 12, READ = 10, view = null, G = null, timers = [];
    // hear: how much of the reading it needs, add ± var: seconds after that, doze: how often it looks away (seconds more), slip: how often it
    // touches a wrong card itself, and sits still for two seconds as you do
    var OPP = [
        { id: 'tanuki', name: 'たぬき', say: 'のんびり待ってくれる', hear: 1, add: 8, vary: 2, doze: [0.3, 4], slip: 0.12 },
        { id: 'neko', name: 'ねこ', say: '気まぐれで、時々よそ見をする', hear: 1, add: 4, vary: 1.6, doze: [0.25, 7], slip: 0.18 },
        { id: 'kitsune', name: 'きつね', say: '耳がよく、手も早い', hear: 1, add: 2, vary: 1, doze: [0, 0], slip: 0.07 },
        { id: 'tsuru', name: 'つる', say: '聞き終わる前に動く名人', hear: 0.72, add: 0.9, vary: 0.8, doze: [0, 0], slip: 0.05 },
        // secret: not in the list until the one before is beaten in this year's 本番 (feather: and the 金の羽 is there), and not needed for the badge; strict: one お手つき gives the card away
        { id: 'taka', name: 'たか', say: '半分聞けば取る。お手つき厳禁', hear: 0.5, add: 0.8, vary: 0.5, doze: [0, 0], slip: 0.03, strict: 1, secret: 1, come: '<span class="nobr">一富士、二鷹、三茄子。</span><span class="nobr">たかが舞い降りました。</span>' },
        { id: 'hoou', name: 'ほうおう', say: '一言で動く。お手つき厳禁', hear: 0.36, add: 0.75, vary: 0.4, doze: [0, 0], slip: 0.02, strict: 1, secret: 1, feather: 1, come: 'ほうおうが姿を現しました。' }
    ], NEED = OPP.filter(function(o) { return !o.secret; });
    function md(d) { return (d.getMonth() + 1) * 100 + d.getDate(); }
    function phase() { var m = md(new Date()); return m >= 1228 ? 'pre' : m <= 115 ? 'on' : ''; }
    function year() { var d = new Date(); return d.getFullYear() + (d.getMonth() === 11 ? 1 : 0); }
    function load() { var S = loadJSON(KEY, null) || {}; if (!S.y) S.y = {}; if (!S.miss) S.miss = {}; if (!S.v) { S.v = 2; if (phase() === 'pre') Object.keys(S.y).forEach(function(y) { S.y[y].p = S.y[y].w || {}; S.y[y].w = {}; }); } return S; }
    function save(S) { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
    function rec(S) { var y = year(), R = S.y[y] || (S.y[y] = { g: 0, w: {}, p: {} }); if (!R.p) R.p = {}; return R; }
    function beaten(R) { return NEED.filter(function(o) { return (R.w || {})[o.id]; }).length; }
    function comes(i, S) { var o = OPP[i]; return !!o && (!o.secret || (phase() === 'on' && !!(rec(S).w || {})[OPP[i - 1].id] && (!o.feather || !!featherRec()))); }          // is it in the list?
    function everWon(S, id) { return Object.keys(S.y).some(function(y) { return (S.y[y].w || {})[id] || (S.y[y].p || {})[id]; }); }
    function later(f, ms) { var t = setTimeout(function() { timers.splice(timers.indexOf(t), 1); f(); }, ms); timers.push(t); return t; }
    function hush() { timers.forEach(clearTimeout); timers = []; }
    function esc(s) { return escapeHtml(String(s == null ? '' : s)); }
    function kao(o, m) { return '<i class="kr-kao" style="--k:' + OPP.indexOf(o) + (m ? ';--m:' + m : '') + '"' + (m ? ' data-m="' + m + '"' : '') + ' aria-hidden="true"></i>'; }          // its face (art/kao, kao2: the six in a row, 1.05 wide for 1 high; a row for each mood)
    // 0 as it is, 1 it got a card, 2 it lost one, 3 it touched a wrong one, 4 it listens, 5 it dozes or takes its ease, 6 it laughs at you, 7 it is in a corner, 8 it has won, 9 it has lost: each animal in its own way
    function mood(m) { var k = view && view.querySelector('.kr-op .kr-kao'); if (!k) return; k.style.setProperty('--m', m); k.setAttribute('data-m', m); }
    function calm() { return G.me === 5 && G.op < 5 ? 7 : G.op - G.me >= 3 && !G.o.doze[0] ? 5 : 4; }          // how it listens

    // ----- what they say: each in its own voice. {漢字|かな} = furigana, {w} = the word it has just taken -----
    // hello (ny: 1–3 January, rev: you won the last one, again: it won), got / lost a card (3: three running), word: it took a word from you, slip its own お手つき, laugh yours,
    // doze it looks away (or, far ahead, takes its ease), corner one more and you have won, edge one more and it has, win / lose / even the match. At most 24 letters
    var SAY = {
        tanuki: {
            hello: ['よろしくなあ。のんびりやろうよ', 'おなか、いっぱいだぞ。かかってこーい', 'お茶でも飲みながら、どう？'], ny: ['あけましておめでとう、ポン！', 'お{雑煮|ぞうに}、もう三杯も食べちゃったよ'], rev: ['この前は負けたけど、今日は違うぞ', 'おいら、あれから特訓したんだ'], again: ['また来てくれたの？うれしいなあ', 'この前のは、まぐれだったのかなあ'],
            got: ['やったあ、ポンポコポン！', 'おいらにも取れたよ', 'えへへ、{腹鼓|はらつづみ}を打っちゃおう', 'これは、おいらのだぞ'], got3: ['あれれ、今日のおいら、さえてる？', 'おなかの調子がいいからかなあ'], word: ['「{w}」、おいらも覚えたよ', '「{w}」って、おいしいの？'],
            lost: ['ああっ、今、取ろうとしたのにい', 'は、早いよう…', 'ぐすん。そこにあったのかあ', 'おいらの札があ…'], lost3: ['ちょ、ちょっとは手加減してよう', 'もしかして、化けた名人なんじゃ…？'],
            slip: ['わわっ、これじゃなかった！', 'まちがえちゃったあ', 'おだんごに見えたんだよう'], laugh: ['あははは、おいらとおんなじだ！', 'どんまい、どんまい。ぷっ', 'そそっかしいなあ、もう'], doze: ['ぐう…ぐう…', 'むにゃ…もう食べられないよう', 'すぴー…'],
            corner: ['ま、まずいぞ。おなかが痛くなってきた', 'たいへんだ、あとがないよう'], edge: ['もしかして、勝てちゃう？', '夢みたいだなあ'], win: ['勝った勝った！今夜はごちそうだぞう', 'へへん、たぬき寝入りも、わざのうち'], lose: ['うわあん、負けちゃったよう', 'くやしいから、おもち、やけ食いだ！', 'もう一回。ねえ、もう一回だけ！'], even: ['なかよく引き分けだね', '半分こ、だね'] },
        neko: {
            hello: ['ふああ…。で、何するの？', 'ひまだから、遊んであげる', 'こたつから出てきてあげたのよ'], ny: ['おめでと。お年玉は、かつおぶしでいいわ'], rev: ['この前のは、本気じゃなかったし', 'べ、別に気にしてないから'], again: ['また負けに来たの？', 'いい遊び相手ができたわ'],
            got: ['いただきっ', 'にゃふふ、ちょろいちょろい', 'ごめんね、手が勝手に', 'ねこの手も、早いのよ'], got3: ['じゃれてるだけなのに', 'あら、止まらなくなっちゃった'], word: ['「{w}」？それくらい知ってるわ', '「{w}」、もらっていくわね'],
            lost: ['むっ。今、よそ見してただけ', 'フーッ！それ、あたしの！', '…おもしろくない', 'つめ、出してもいい？'], lost3: ['ちょっと、調子に乗らないで', 'もう、しっぽがふくらんできた！'],
            slip: ['…さわっただけよ', '毛づくろいしてただけ', 'い、今のは肉球がすべったの'], laugh: ['にゃはは、おっちょこちょい', 'あらあら、どこ見てるの', 'ぷぷっ。顔、赤いわよ'], doze: ['ふああ…', 'あ、ちょうちょ…', '日なたが、あったかいの…'],
            corner: ['ちょっと、本気出すわよ？', 'べ、別に、あせってないし'], edge: ['あと少しで、あたしの勝ちね', 'ほら、がんばりなさいよ'], win: ['当然でしょ。なでてもいいわよ', 'ねこをかぶってたの、気づかなかった？'], lose: ['ふん！もう知らない！', '負けてない。あきただけ！', '…あっち行って'], even: ['引き分け？じゃ、あたしの勝ちで', '今日はこれくらいにしてあげる'] },
        kitsune: {
            hello: ['お手やわらかにお願いしますね', 'この耳から、逃げられますかな', 'お待ちしておりました、コン'], ny: ['{謹|つつし}んで新年のお喜びを、コン'], rev: ['先日の借りは、お返ししますよ', '同じ手は、二度と食いません'], again: ['おや、また化かされに？', '{懲|こ}りない方は、好きですよ'],
            got: ['お先に失礼', '聞こえておりましたよ', 'ふふ、いただきました', '{油断|ゆだん}も{隙|すき}もない、とは私のこと'], got3: ['おやおや、私ばかり、すみません', 'きつねにつままれたようなお顔ですね'], word: ['「{w}」、確かにいただきました', '「{w}」は、私の得意札でして'],
            lost: ['…ちっ。いえ、何でもありません', 'むう、出し抜かれました', '今のは、まぐれですよね？', 'お見事、とは言いませんよ'], lost3: ['まさか、耳が四つあるのでは', '何か、たねがあるんでしょう？'],
            slip: ['し、しまった！', '私としたことが…', '見なかったことにしてください'], laugh: ['コンコンコン！失礼、つい', '引っかかりましたね', '{油揚|あぶらあ}げにでも見えましたか'], doze: ['おや、まだですか', '（口笛）'],
            corner: ['こ、これは計算違いです', '冷や汗が止まりません…'], edge: ['勝負あったようですね', 'そろそろ、お開きでしょうか'], win: ['化かし合いは、私の勝ちですね', 'いや、いい勝負でした。本当ですよ？'], lose: ['目、目が回る…', '{策|さく}におぼれるとは、このこと…', 'きつねが、つままれました…'], even: ['{痛|いた}み分け、ですね', 'この続きは、また今度'] },
        tsuru: {
            hello: ['どうぞ、お手やわらかに', '千年のわざを、お見せしましょう', '静かに、聞き入るのですよ'], ny: ['あらたまの年の始め、おめでとう存じます'], rev: ['あなたの腕前、忘れておりませんよ', '今日は、羽を休めるひまもなさそう'], again: ['まあ、よくいらっしゃいました', 'くり返すことこそ、上達の道です'],
            got: ['ごめんあそばせ', '一声で、十分ですわ', 'はやる心を、しずめるのです', '音の前の、息を聞くのです'], got3: ['つるの一声、と申しますでしょう', '少し、大人げなかったかしら'], word: ['「{w}」、もう覚えましたね？', '「{w}」、次はお取りなさいね'],
            lost: ['まあ！', '今のは、お見事でした', 'あら、わたくしより先に…', '目が覚めましたわ'], lost3: ['すばらしい耳をお持ちですこと', 'これは、うかうかできませんわね'],
            slip: ['お、お恥ずかしい…', 'まあ、わたくしとしたことが', '…ご{内密|ないみつ}に、お願いしますね'], laugh: ['うふふ、あせりは{禁物|きんもつ}ですよ', '落ち着いて、もう一度', 'まあ、かわいらしい'], doze: ['（うとうと…）', '羽づくろいでも、いたしましょう'],
            corner: ['胸が高鳴ってまいりました', 'まあ、どうしましょう'], edge: ['{名残惜|なごりお}しいですが、そろそろ', '最後まで、気を抜かずに'], win: ['よい一番でした。またお相手を', '年の功、ということにしておきます'], lose: ['参りました。お見事です', 'わたくしも、まだまだ{修業|しゅぎょう}が足りません', 'よいものを見せていただきました'], even: ['{互角|ごかく}でしたね。よい勝負でした', '{甲乙|こうおつ}つけがたい、とはこのこと'] },
        taka: {
            hello: ['いざ、{尋常|じんじょう}に勝負', '手加減はせぬぞ', 'この目から、逃れられると思うな'], ny: ['初夢には、もう出てやったぞ', '年が明けても、勝負は勝負だ'], rev: ['先日の{雪辱|せつじょく}、果たさせてもらう', '二度は負けん'], again: ['その{心意気|こころいき}や、よし', '{懲|こ}りずに来たか。見上げたものだ'],
            got: ['遅い', '甘い', 'もらった', '{能|のう}あるたかも、時には爪を出す'], got3: ['どうした、その程度か', '一瞬の迷いが、{命取|いのちと}りだ'], word: ['「{w}」。胸に刻んでおけ', '「{w}」、聞こえたか'],
            lost: ['ぬうっ…！', '{見切|みき}られたか', 'おのれ、次は逃さん', '…やるな'], lost3: ['ば、ばかな。この私が', '久しぶりに、血が騒ぐ'],
            slip: ['ふ、{不覚|ふかく}…！', '早まったか', '…忘れろ'], laugh: ['{隙|すき}だらけだ', '{功|こう}をあせったな', 'ふっ。青いな'], doze: ['片目で、十分だ', '…あくびが出る'],
            corner: ['{背水|はいすい}の{陣|じん}、か', 'この程度で、{動|どう}じはせぬ…'], edge: ['勝負は、見えたな', 'とどめだ'], win: ['{出直|でなお}してまいれ', 'よい目をしていた。また来い'], lose: ['…{完敗|かんぱい}だ。見事', 'この負け、胸に刻んでおく', '師と呼ばせてもらおう'], even: ['勝負は、預けた', '{互角|ごかく}か。面白い'] },
        hoou: {
            hello: ['よくぞ、ここまで参った', '翼なき身で、どこまで飛べるかのう', '百年ぶりの客じゃ'], ny: ['{瑞兆|ずいちょう}じゃ。よい年になるぞ'], rev: ['そなたの名、空にも届いておるぞ'], again: ['まだ、心は折れておらぬな', 'また{挑|いど}むか。よい心がけじゃ'],
            got: ['聞くまでもない', 'ほほ、風が教えてくれたわ', '音より先に、心が動くのじゃ', 'そこにあると、知っておった'], got3: ['これも定めと思うがよい', '案ずるな。{挑|いど}むことに意味がある'], word: ['「{w}」…忘れるでないぞ', '「{w}」か。よい札じゃ'],
            lost: ['なんと…！', '見えなんだ…', 'ほう、今のは見事じゃ', '千年ぶりに、おどろいたぞ'], lost3: ['そなた、まことに人の子か？', '羽が{逆立|さかだ}つわ'],
            slip: ['む…？これは、したり', '天も、{過|あやま}つことはある'], laugh: ['ほほほ、{愛|う}いやつじゃ', 'あわてるでない。札は逃げぬ'], doze: ['{退屈|たいくつ}しのぎには、なるかのう', '…少し、眠るかのう'],
            corner: ['この胸騒ぎは、何じゃ', 'まさか、この{余|よ}が…'], edge: ['終わりは、静かに来るものじゃ'], win: ['また{挑|いど}むがよい。空で待っておる', '{励|はげ}めよ。まだまだ高く飛べる'], lose: ['見事じゃ。空も、そなたを祝うておる', '{余|よ}に勝つ者が、現れようとは'], even: ['天と地が、{釣|つ}り合うたか'] }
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
    var CALLS = {'tanuki':{'hello':[0.12,1.04],'got':[1.28,0.71],'lost':[2.11,0.97],'slip':[3.2,0.64],'doze':[3.96,2.02],'laugh':[6.1,1.15],'corner':[7.37,0.78],'win':[8.27,1.72],'lose':[10.11,1.83]},'neko':{'hello':[12.06,0.84],'got':[13.02,0.78],'lost':[13.92,1.06],'slip':[15.1,0.52],'doze':[15.74,1.46],'laugh':[17.32,0.79],'corner':[18.23,0.77],'win':[19.12,2.34],'lose':[21.58,1.07]},'kitsune':{'hello':[22.77,0.538],'got':[23.428,0.718],'lost':[24.266,0.84],'slip':[25.226,0.38],'doze':[25.726,1.02],'laugh':[26.866,0.928],'corner':[27.914,0.76],'win':[28.794,1.64],'lose':[30.554,1.71]},'tsuru':{'hello':[32.384,1.2],'got':[33.704,0.62],'lost':[34.444,0.48],'slip':[35.044,0.65],'doze':[35.814,1.17],'laugh':[37.104,0.97],'corner':[38.194,0.62],'win':[38.934,2.04],'lose':[41.094,1.37]},'taka':{'hello':[42.584,1.07],'got':[43.774,0.625],'lost':[44.519,0.65],'slip':[45.289,0.57],'doze':[45.979,0.67],'laugh':[46.769,0.97],'corner':[47.859,0.79],'win':[48.769,1.81],'lose':[50.699,1.22]},'hoou':{'hello':[52.039,1.9],'got':[54.059,1.5],'lost':[55.679,0.8],'slip':[56.6,1.0],'doze':[57.72,1.2],'laugh':[59.04,1.5],'corner':[60.66,1.3],'win':[62.08,4.6],'lose':[66.801,3.5]}}, SN = { b: {}, w: {} };
    function sound(n, url, then) {          // a sound file, fetched and decoded once
        if (SN.b[n]) { then(SN.b[n]); return; } if (SN.w[n]) { SN.w[n].push(then); return; }
        var c = omkCtx(true); if (!c || !window.fetch) return; SN.w[n] = [then];
        fetch(url).then(function(r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function(a) { return new Promise(function(ok, no) { c.decodeAudioData(a, ok, no); }); }).then(function(b) { SN.b[n] = b; var L = SN.w[n]; SN.w[n] = null; L.forEach(function(f) { f(b); }); }).catch(function() { SN.w[n] = null; });
    }
    function call(o, k, v) {          // (a little higher or lower each time)
        try {
            var c = omkCtx(), b = SN.b.calls, p = CALLS[o.id][k]; if (!c || !b || !p) return; hushCall(); var s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = 0.95 + Math.random() * 0.11; g.gain.value = v || 0.8; s.connect(g); g.connect(c.destination); s.start(0, Math.max(0, p[0] - 0.01), p[1] + 0.05); SN.c = [s, g];
        } catch (e) {}
    }
    function hushCall() { try { if (SN.c) { var c = omkCtx(true); SN.c[1].gain.setTargetAtTime(0, c.currentTime, 0.04); SN.c[0].stop(c.currentTime + 0.2); } } catch (e) {} SN.c = null; }
    // the music: on unless it was turned off (or 効果音 is off and it was never turned on); soft, and softer still while a card is read
    function musicOn() { var m = load().mu; return m === undefined ? !!getSetting('omikujiSound', true) : !!m; }
    function music() {
        if (!isOn() || document.hidden || !musicOn()) { musicStop(); return; }
        sound('koto', 'audio/karuta-koto-a01771d5.mp3', function(b) {
            if (SN.m || !isOn() || document.hidden || !musicOn()) return; try { var c = omkCtx(true), s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(c.destination); s.start(0, SN.at || 0); SN.m = { s: s, g: g, t: c.currentTime - (SN.at || 0), d: b.duration }; level(SN.v || 0.42, 0.8); } catch (e) {}
        });
    }
    function musicStop() { var m = SN.m; if (!m) return; SN.m = null; try { var c = omkCtx(true); SN.at = (c.currentTime - m.t) % m.d; m.g.gain.setTargetAtTime(0, c.currentTime, 0.18); m.s.stop(c.currentTime + 0.9); } catch (e) {} }
    function level(v, s) { SN.v = v; try { if (SN.m) SN.m.g.gain.setTargetAtTime(v, omkCtx(true).currentTime, s || 0.25); } catch (e) {} }
    var NOTE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.2 17.6V5.4l9.6-1.9v12.2"/><ellipse cx="6.6" cy="17.7" rx="2.7" ry="2.1" transform="rotate(-16 6.6 17.7)" fill="currentColor"/><ellipse cx="16.2" cy="15.8" rx="2.7" ry="2.1" transform="rotate(-16 16.2 15.8)" fill="currentColor"/><path class="kr-off" d="M3.5 3.5l17 17.5"/></svg>';
    function musicBtn() { var b = view.querySelector('.kr-mu'), on = musicOn(); b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on); }

    // ----- the words -----
    function deckIdNow(S) {
        if (S.deck === '' || (S.deck && deckById(S.deck))) return S.deck;
        try { var P = loadJSON('jlptStudyPath', null); if (P && P.deck && deckById(P.deck)) return P.deck; } catch (e) {}
        return activeDeck || (myWords().length >= FIELD ? '' : WORD_DECKS[1].id);
    }
    function entries(id) { var d = id && deckById(id); return !d ? myWords() : id === activeDeck ? wordList : loadDeckWords(d); }
    function jpMean(e) {          // a meaning in Japanese that does not name the word
        var d = wordDefinitions[e.word], t = d && d.jp || (/[ぁ-ゖ]/.test(e.meaning || '') && !/[가-힣]/.test(e.meaning) ? e.meaning : ''), k = String(e.word).replace(/[ぁ-ゖ]+$/, '');
        t = String(t).split(/[\n]/)[0].replace(/^（[^）]*）/, '').trim();
        return t && t.length >= 5 && t.length <= 46 && t.indexOf(e.word) < 0 && !(k.length && hasKanji(k) && t.indexOf(k) >= 0) ? t : '';
    }
    function sentence(e) {
        var c = clozeContexts(e).filter(function(s) { return s.length >= 9 && s.length <= 44 && s.split(e.word).length === 2 && !/[（）()]/.test(s); });
        return c.length ? c[Math.floor(Math.random() * c.length)] : '';
    }
    function bits(e) { return String((e.meaning || '') + ' ' + (e.ko || '')).split(/[^가-힣ぁ-んァ-ヶ一-鿿]+/).filter(function(x) { return x.length > 1; }); }
    function deal(S) {
        var id = deckIdNow(S), all = entries(id).filter(function(e) { return e.word && e.word.length <= 6 && !/[〜～\s／\/（(・]/.test(e.word) && hasLetters(e.word); }), out = [], seen = {}, said = {};
        // the ones lost before, then those being learnt, then learnt, then new
        var L = all.map(function(e) { var w = S.miss[e.id] ? 6 : wordStudied(e) ? isLearned(e) ? 1.6 : 3 : 0.35; return [Math.pow(Math.random(), 1 / w), e]; }).sort(function(a, b) { return b[0] - a[0]; });
        for (var i = 0; i < L.length && out.length < FIELD; i++) {
            var e = L[i][1], m = jpMean(e), s = sentence(e); if ((!m && !s) || seen[e.word]) continue;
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
    function open() {
        if (!view) {
            view = document.createElement('div'); view.id = 'kr-view'; view.setAttribute('role', 'dialog'); view.setAttribute('aria-label', '正月かるた');
            view.innerHTML = '<div class="kr-head"><button class="kr-x" aria-label="閉じる">✕</button><b>正月かるた</b><span class="kr-left"></span><button class="kr-mu" aria-label="音楽">' + NOTE + '</button></div><div class="kr-body"></div>';
            view.querySelector('.kr-mu').addEventListener('click', function() { var S = load(); S.mu = musicOn() ? 0 : 1; save(S); musicBtn(); music(); });
            document.addEventListener('visibilitychange', music);
            view.querySelector('.kr-x').addEventListener('click', close); document.body.appendChild(view);
            document.addEventListener('visibilitychange', function() { if (!isOn() || !G || G.over) return; if (document.hidden) { hush(); voiceStop0(); G.away = 1; } else if (G.away) { G.away = 0; if (G.stage === 'learn') learn(); else if (G.stage === 'read') read(true); else if (G.stage === 'between') next(); } });
        }
        view.classList.add('on'); document.body.classList.add('kr-on'); kaPaper(); setup();
        musicBtn(); SN.v = 0.42; music(); if (getSetting('omikujiSound', true)) sound('calls', 'audio/karuta-calls-921f2d97.mp3', function() {}); (new Image()).src = 'art/kao2-27e41d63.webp';
    }
    function isOn() { return !!(view && view.classList.contains('on')); }
    function voiceStop0() { try { speechSession++; window.speechSynthesis.cancel(); } catch (e) {} }
    function close() { hush(); voiceStop0(); hushCall(); clearTimeout(sayT); G = null; if (view) { view.classList.remove('on'); musicStop(); SN.at = 0; view.querySelector('.kr-body').innerHTML = ''; } voiceStop0(); document.body.classList.remove('kr-on'); if (navActiveTab() === 'home') { returnHome(); } }
    function body(h, cls) { var b = view.querySelector('.kr-body'); b.className = 'kr-body' + (cls ? ' ' + cls : ''); b.innerHTML = h; b.scrollTop = 0; return b; }
    function left(t) { view.querySelector('.kr-left').textContent = t || ''; }
    function daysLeft() { var d = new Date(), e = new Date(d.getFullYear(), 0, 15); return Math.round((e - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); }
    function when() { var p = phase(), n = daysLeft(); return p === 'pre' ? '元日からの本番にそなえて、いまは稽古です。' : n > 0 ? '1月15日まで、あと' + n + '日です。' : '今日が最後の日です。'; }
    function badge(y, R) { var k = beaten(R); return { id: 'karuta' + y, cat: 'event', icon: '🎴', name: '正月かるた ' + y, ok: k === NEED.length, progress: k + '/' + NEED.length + '人', hint: y + '年の元日から1月15日までに、' + NEED.map(function(o) { return o.name; }).join('・') + 'のみんなに勝つともらえます。この年だけのバッジです' }; }
    function badgeLine(R) {
        var k = beaten(R), b = badge(year(), R), n = NEED.length;
        return '<div class="kr-badge"><span class="kr-medal">' + badgeMedal(b, b.ok ? 1 : 0, true) + '</span><span><b>' + b.name + '</b><small>' + (b.ok ? n + '人みんなに勝ちました' : phase() === 'pre' ? '元日から、' + n + '人みんなに勝つともらえます' : n + '人みんなに勝つともらえます　あと' + (n - k) + '人') + '</small></span></div>';
    }
    function setup() {
        hush(); voiceStop0(); G = null; left(''); level(0.42, 0.6);
        var S = load(), R = rec(S), dk = deckIdNow(S), won = function(i) { return everWon(S, OPP[i].id); };
        var pick = OPP.map(function(o) { return o.id; }).indexOf(S.opp); if (pick < 0 || !comes(pick, S) || (pick > 0 && !won(pick - 1))) { pick = 0; while (won(pick) && comes(pick + 1, S)) pick++; }
        var b = body('<div class="kr-cover"><div class="kr-byobu"></div><div class="kr-mat"></div><i class="kr-cv c1"></i><i class="kr-cv c2"></i><i class="kr-cv c3"></i><div class="kr-mochi" role="img" aria-label="鏡餅"><img src="art/mochi-ecf09f22.webp" alt="" draggable="false"></div></div>' +
            '<div class="kr-sheet"><p class="kr-lead">読まれる札を聞いて、合う言葉の札を<span class="nobr">相手より先に取ります。</span></p><p class="kr-when">' + when() + '</p>' + badgeLine(R) +
            '<h3>相手</h3><div class="kr-opps">' + OPP.map(function(o, i) {
                if (!comes(i, S)) return '';
                var ok = i === 0 || won(i - 1), w = (phase() === 'pre' ? R.p : R.w)[o.id] || 0;
                return '<button class="kr-opp' + (i === pick ? ' on' : '') + '" data-i="' + i + '"' + (ok ? '' : ' disabled') + ' aria-pressed="' + (i === pick) + '">' + kao(o) + '<span><b>' + o.name + '</b><small>' + (ok ? o.say : OPP[i - 1].name + 'に勝つと、相手をしてくれます') + '</small></span><em>' + (w ? w + '勝' : '') + '</em></button>';
            }).join('') + '</div>' +
            '<h3>札</h3><label class="kr-deck"><select>' + (myWords().length >= FIELD ? '<option value=""' + (dk === '' ? ' selected' : '') + '>マイ単語帳</option>' : '') + WORD_DECKS.filter(function(d) { return !/kanken/.test(d.id); }).map(function(d) { return '<option value="' + esc(d.id) + '"' + (d.id === dk ? ' selected' : '') + '>' + esc(d.title) + '</option>'; }).join('') + '</select></label>' +
            '<p class="kr-note">学習中の言葉と、前に取れなかった言葉が多めに出ます。</p></div>' +
            '<div class="kr-foot"><button class="kr-go">始める</button></div>', 'kr-set');
        turn(b.querySelector('.kr-cover'));
        b.querySelectorAll('.kr-opp').forEach(function(x) { x.addEventListener('click', function() { S = load(); S.opp = OPP[+x.getAttribute('data-i')].id; save(S); b.querySelectorAll('.kr-opp').forEach(function(y) { var on = y === x; y.classList.toggle('on', on); y.setAttribute('aria-pressed', on); }); nod(x); pick = +x.getAttribute('data-i'); call(OPP[pick], 'hello'); var f = x.querySelector('.kr-kao'); f.style.setProperty('--m', 1); setTimeout(function() { f.style.setProperty('--m', 0); }, 1100); }); });
        b.querySelector('select').addEventListener('change', function() { S = load(); S.deck = this.value; save(S); });
        b.querySelector('.kr-go').addEventListener('click', function() { start(pick); });
    }
    function start(i) {
        hush(); voiceStop0(); var S = load(), D = deal(S);
        if (!D) { showToast('この単語帳には、かるたに使える言葉が足りません'); return; }
        var order = shuffleInPlace(D.slice()).slice(0, READ);
        G = { o: OPP[i], i: i, run: 0, field: shuffleInPlace(D.slice()), order: order, at: -1, me: 0, op: 0, lost: [], ote: 0, stage: 'learn', t0: Date.now() };
        var fs = function(w) { var n = w.length; return n <= 2 ? 1.75 : n === 3 ? 1.7 : n === 4 ? 1.46 : n === 5 ? 1.2 : 1; };
        body('<div class="kr-top"><div class="kr-op">' + kao(G.o) + '<b>' + G.o.name + '</b><i class="kr-n" data-n="op">0</i><span class="kr-pile" data-p="op"></span><div class="kr-say" aria-hidden="true"></div></div>' +
            '<div class="kr-read"><div class="kr-yomi"><div class="kr-face"><div class="kr-txt" aria-live="polite"></div></div></div></div></div>' +
            '<div class="kr-field deal">' + G.field.map(function(c, k) { return '<button class="kr-card" data-k="' + k + '" style="--r:' + (Math.random() * 3 - 1.5).toFixed(2) + 'deg;--x:' + (Math.random() * 4 - 2).toFixed(1) + 'px;--y:' + (Math.random() * 4 - 2).toFixed(1) + 'px;--fs:' + fs(c.e.word) + 'rem;--d:' + k * 45 + 'ms"><span>' + esc(c.e.word) + '</span></button>'; }).join('') + '</div>' +
            '<div class="kr-me"><b>あなた</b><i class="kr-n" data-n="me">0</i><span class="kr-pile" data-p="me"></span></div>', 'kr-play');
        var op = view.querySelector('.kr-op'), nr = op.querySelector('.kr-n').getBoundingClientRect(); op.style.setProperty('--sx', Math.round(nr.right - op.getBoundingClientRect().left + 9) + 'px');          // where its words begin: after its number
        view.querySelectorAll('.kr-card').forEach(function(el) { el.addEventListener('pointerdown', function(ev) { ev.preventDefault(); touch(+el.getAttribute('data-k'), el); }); });
        setTimeout(function() { var f = view.querySelector('.kr-field'); if (f) f.classList.remove('deal'); }, 1000);
        left('あと' + READ + '枚'); clap(); level(0.30); learn();
        var l = (S.last || {})[G.o.id], m = md(new Date()); later(function() { call(G.o, 'hello'); nod(view.querySelector('.kr-op')); mood(1); say(m <= 103 && Math.random() < 0.6 ? 'ny' : l && Math.random() < 0.7 ? l === 'w' ? 'rev' : 'again' : 'hello', 3600); }, 750); later(function() { mood(0); }, 3200);
    }
    // 暗記時間: ten seconds to look the cards over, as before a real match
    function learn() {
        G.stage = 'learn'; var n = 10, t = view.querySelector('.kr-txt'), y = view.querySelector('.kr-yomi'); y.classList.add('up');
        var say = function() { t.innerHTML = '<span class="kr-learn">札の場所を覚えましょう<b>' + n + '</b></span><button class="kr-skip">すぐに始める</button>'; t.querySelector('.kr-skip').addEventListener('click', function() { hush(); next(); }); };
        (function tick() { if (n <= 0) { next(); return; } say(); n--; later(tick, 1000); })();
    }
    function next() {
        G.at++; if (G.at >= G.order.length) { finish(); return; }
        G.stage = 'read'; G.kind = 0; mood(calm()); left('あと' + (READ - G.at) + '枚'); read(false);
    }
    function read(again) {          // again: the same card from the beginning (the app had been left)
        var c = G.order[G.at], y = view.querySelector('.kr-yomi'), t = view.querySelector('.kr-txt'), rate = +getSetting('ttsRate', 0.95) || 0.95, m = !c.s || (c.m && Math.random() < 0.5), txt = m ? c.m : c.s;
        if (again && G.txt) { m = G.m; txt = G.txt; } G.m = m; G.txt = txt; G.cur = c; G.lock = 0; G.open = 1;
        y.classList.remove('up', 'got', 'lost'); t.textContent = ''; level(0.13, 0.2);
        later(function() {
            y.classList.add('up');
            var show = m ? txt : txt.replace(c.e.word, '\u0001'), n = 0, dur = Math.max(1500, show.replace(/[、。「」]/g, '').length * 158 / rate + (m ? 0 : 420)), L = show.length, step = dur / L;
            speakText(esc(m ? txt : txt.replace(c.e.word, 'まるまる')));
            var html = function(k) { return '<span class="kr-kind">' + (m ? '意味' : '文') + '</span>' + esc(show.slice(0, k)).replace('\u0001', '<span class="kr-blank">（　　　）</span>') + '<span class="kr-rest">' + esc(show.slice(k)).replace('\u0001', '（　　　）') + '</span>'; };
            (function type() { if (!G || G.cur !== c || !G.open) return; t.innerHTML = html(++n); if (n < L) later(type, step); })();
            var o = G.o, nap = Math.random() < o.doze[0], d = dur * o.hear + (o.add + (Math.random() * 2 - 1) * o.vary) * 1000 + (nap ? o.doze[1] * 1000 : 0);
            if (nap) later(function() { if (G && G.open && G.cur === c && !G.lock) { mood(5); say('doze', 2600); call(o, 'doze', 0.5); } }, 1300 + Math.random() * 900);
            if (!again && Math.random() < o.slip) { var at = Math.max(1000, d * (0.5 + Math.random() * 0.3)); later(function() { if (G && G.open && G.cur === c) slip(c); }, at); d = at + 2000 + Math.random() * 800; }
            later(function() { if (G && G.open && G.cur === c) take(false); }, Math.max(1400, d));
        }, again ? 200 : 420);
    }
    function cardOf(c) { return view.querySelector('.kr-card[data-k="' + G.field.indexOf(c) + '"]'); }
    function touch(k, el) {
        if (!G || G.stage !== 'read' || !G.open || G.lock || el.classList.contains('gone')) return;
        if (G.field[k] === G.cur) { take(true); return; }
        // お手つき: two seconds with the hands on the knees; a second one on the same card gives it away (against the strict, the first)
        G.ote++; G.lock = 1; el.classList.add('no'); buzz([30, 40, 30]); var f = view.querySelector('.kr-field'); f.classList.add('wait'); G.ck = (G.ckFor === G.cur ? G.ck : 0) + 1; G.ckFor = G.cur;
        mood(6); nod(view.querySelector('.kr-op')); say('laugh', 2000); call(G.o, 'laugh', 0.6); later(function() { mood(calm()); }, 2000);
        var c = G.cur; if (G.ck >= 2 || G.o.strict) { later(function() { if (G && G.open && G.cur === c) take(false); }, 500); }
        later(function() { el.classList.remove('no'); }, 600); later(function() { if (!G) return; G.lock = 0; f.classList.remove('wait'); }, 2000);
    }
    function slip(c) {          // the other one's お手つき
        var L = [].slice.call(view.querySelectorAll('.kr-card:not(.gone)')).filter(function(x) { return x !== cardOf(c); }), el = L[Math.floor(Math.random() * L.length)]; if (!el) return;
        el.classList.add('no'); slap(0.3); mood(3); nod(view.querySelector('.kr-op')); say('slip', 2000); call(G.o, 'slip', 0.7); later(function() { el.classList.remove('no'); }, 600); later(function() { mood(calm()); }, 2000);
    }
    function take(mine) {
        var c = G.cur, el = cardOf(c), y = view.querySelector('.kr-yomi'), t = view.querySelector('.kr-txt'), S = load(); G.open = 0; G.stage = 'between'; hush(); view.querySelector('.kr-field').classList.remove('wait'); G.lock = 0;
        if (mine) { G.me++; voiceStop0(); slap(1); buzz(28); if (S.miss[c.e.id] && --S.miss[c.e.id] <= 0) delete S.miss[c.e.id]; }
        else { G.op++; G.lost.push(c.e); slap(0.35); S.miss[c.e.id] = Math.min(3, (S.miss[c.e.id] || 0) + 2); }
        save(S);
        G.run = mine ? Math.max(1, G.run + 1) : Math.min(-1, G.run - 1); level(0.30, 0.5); var end = G.at + 1 >= G.order.length;
        var k = mine ? G.me === 5 && G.op < 5 && !end ? 'corner' : G.run >= 3 && G.run % 2 ? 'lost3' : 'lost' : G.op === 5 && G.me < 5 && !end ? 'edge' : G.run <= -3 && G.run % 2 ? 'got3' : Math.random() < 0.3 ? 'word' : 'got';
        say(k, mine ? 2300 : 3000, c.e.word); later(function() { call(G.o, mine ? 'lost' : 'got', 0.75); }, mine ? 180 : 60);
        view.querySelectorAll('.kr-card.no').forEach(function(x) { x.classList.remove('no'); }); mood(mine ? 2 : 1); el.classList.add('gone', mine ? 'mine' : 'theirs');
        y.classList.add(mine ? 'got' : 'lost');
        var w = '<b>' + entryWordHtml(c.e) + '</b>', full = G.m ? '<span class="kr-kind">意味</span>' + esc(G.txt) + '<span class="kr-ans">' + w + '</span>' : '<span class="kr-kind">文</span>' + esc(G.txt.replace(c.e.word, '\u0001')).replace('\u0001', w);
        t.innerHTML = full + '<span class="kr-who">' + (mine ? '取りました' : G.o.name + 'が取りました') + '</span>';
        pile(mine ? 'me' : 'op', mine ? G.me : G.op); if (!mine) nod(view.querySelector('.kr-op'));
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
        R.g++; if (win) W[o.id] = (W[o.id] || 0) + 1; if (!S.last) S.last = {}; S.last[o.id] = win ? 'w' : even ? '' : 'l'; save(S); left(''); level(0.42, 0.8); var tale = ruby(line(o, win ? 'lose' : even ? 'even' : 'win')); setTimeout(function() { if (isOn() && view.querySelector('.kr-res')) call(o, win ? 'lose' : even ? 'hello' : 'win', 0.8); }, 700);
        var i = G.i, nx = comes(i + 1, S) ? OPP[i + 1] : null, me = G.me, op = G.op, lost = G.lost.slice(), kor = getSetting('showKorean', true);
        var b = body('<div class="result-hero kr-res"><div class="kr-mark ' + (win ? 'win' + (top ? ' gold' : '') : even ? 'even' : 'lose') + '">' + (win ? '勝ち' : even ? '引き分け' : '負け') + '</div>' + (win ? '<div class="kr-mizu' + (top ? ' gold' : '') + '"></div>' + leaf() : '') + '<div class="kr-score"><span><small>あなた</small><b>' + me + '</b></span><i>対</i><span><small>' + o.name + '</small><b>' + op + '</b>' + kao(o, win ? 9 : even ? 4 : 8) + '</span></div><div class="kr-say on"><span>' + tale + '</span></div>' +
            (win && top ? '<p>これより上の相手はいません。<br>' + (featherCharge() ? '町の金の羽に、力が満ちました。' : '町の金の羽は、もう力に満ちています。') + '</p>' : win && nx && (nx.secret ? firstW : first) ? '<p class="kr-new">' + kao(nx) + '<span>' + (nx.come || 'つぎは、' + nx.name + 'が相手です。') + '</span></p>' : '<p>' + (G.ote ? 'お手つき ' + G.ote + '回' : 'お手つきなし') + '</p>') + '</div>' +
            '<div class="kr-sheet">' + badgeLine(R) + (on ? '' : '<p class="kr-note">稽古なので、バッジの勝ちには数えません。元日から数えます。</p>') +
            (lost.length ? '<h3>取られた札<small>' + lost.length + '枚</small></h3><ul class="kr-lost">' + lost.map(function(e) { var j = jpMean(e); return '<li><b>' + entryWordHtml(e) + '</b><span>' + (j ? esc(j) : '') + (kor || !j ? '<small lang="ko">' + esc(String(e.ko || e.meaning || '').split('\n')[0]) + '</small>' : '') + '</span></li>'; }).join('') + '</ul><p class="kr-note">次に多めに出ます。</p>' : '<p class="kr-note">一枚も取られませんでした。</p>') + '</div>' +
            '<div class="kr-foot two"><button class="kr-back">相手をえらぶ</button><button class="kr-go">もう一番</button></div>', 'kr-set');
        snug(b.querySelector('.kr-say')); point(b); b.querySelector('.kr-back').addEventListener('click', setup); b.querySelector('.kr-go').addEventListener('click', function() { start(i); });
        try { checkNewBadges(); } catch (e) {}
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
        return Object.keys(S.y).filter(function(y) { return +y === y0 || beaten(S.y[y]) === NEED.length; }).sort().map(function(y) { return badge(y, S.y[y]); });
    }
    var CSS = "body.kr-on { overflow: hidden; }\n#kr-view { position: fixed; inset: 0; z-index: 1200; display: none; flex-direction: column; background: var(--bg-paper, #fff); color: var(--text-main); --kei: #dcdfe4; --ai: #24507f; --shu: #c0392b; }\nhtml.dark #kr-view { --kei: #363b44; --ai: #8fb8e6; --shu: #ef8a7c; }\n#kr-view.on { display: flex; }\n#kr-view * { box-sizing: border-box; } #kr-view, #kr-view b, #kr-view button, #kr-view span, #kr-view h2, #kr-view h3, #kr-view p, #kr-view i, #kr-view em, #kr-view ruby, #kr-view select, #kr-view .kr-txt, #kr-view .kr-learn, #kr-view .kr-ans { font-family: var(--mincho, serif); } #kr-view rt, #kr-view small, #kr-view .kr-kind { font-family: var(--sans, sans-serif); }\n.kr-head { flex: none; display: flex; align-items: center; gap: 14px; height: calc(54px + env(safe-area-inset-top, 0px)); padding: env(safe-area-inset-top, 0px) 16px 0; border-bottom: 1px solid var(--kei); }\n.kr-x { width: 36px; height: 36px; padding: 0; border: 1px solid var(--border-light); border-radius: 4px; background: none; color: inherit; font-size: 1rem; }\n.kr-head b { font-size: 1.05rem; font-weight: 600; } .kr-left { margin-left: auto; font-size: .92rem; color: var(--text-sub); font-variant-numeric: tabular-nums; }\n.kr-body { flex: 1; min-height: 0; overflow-y: auto; -webkit-overflow-scrolling: touch; }\n/* the setup and the result: the app's own page */\n.kr-set { display: flex; flex-direction: column; } .kr-sheet { width: 100%; max-width: 480px; margin: 0 auto; padding: 0 16px 20px; flex: 1 0 auto; }\n.kr-cover { position: relative; flex: none; height: 236px; overflow: hidden; background: #c9a050; }\n.kr-byobu { position: absolute; left: 0; right: 0; top: 0; height: 172px; background: url(art/byobu-19f12e8b.webp) center top / max(100%, 400px) auto; border-bottom: 7px solid #1d1714; box-shadow: inset 0 -1.5px 0 #c9a24e; } .kr-byobu::after { content: ''; position: absolute; left: 0; right: 0; bottom: -4.5px; height: 1px; background: #a98238; }\n.kr-mat { position: absolute; left: 0; right: 0; top: 172px; bottom: 0; background: url(art/tatami-1fc92714.webp) center top / 240px; } .kr-mat::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 15px; background: linear-gradient(rgba(45,34,8,.5), transparent); }\n.kr-cover { touch-action: pan-y; }\n.kr-mochi { position: absolute; left: 50%; bottom: 2px; width: 190px; height: 202px; margin-left: -95px; } .kr-mochi img, .kr-mochi i { position: absolute; inset: 0; display: block; width: 100%; height: 100%; -webkit-user-select: none; user-select: none; pointer-events: none; } .kr-mochi i { background-size: 800% 500%; } .kr-mochi.all img { visibility: hidden; }\n.kr-cv { position: absolute; bottom: 9px; width: 34px; height: 44px; border-radius: 3px; border: 1.5px solid #8f2a22; background: #f7f0e0 url(art/paper-80cca92e.webp) center / 120px; box-shadow: 0 2px 0 #6d1d17, 0 4px 4px rgba(40,34,10,.4); } .c1 { left: calc(50% + 86px); transform: perspective(300px) rotateX(38deg) rotate(-11deg); } .c2 { left: calc(50% + 122px); bottom: 14px; transform: perspective(300px) rotateX(38deg) rotate(8deg); } .c3 { left: calc(50% - 128px); bottom: 11px; transform: perspective(300px) rotateX(38deg) rotate(15deg); }\n.kr-lead { margin: 18px 0 0; font-size: 1rem; line-height: 1.85; text-align: center; } .kr-when { margin: 2px 0 14px; font-size: .9rem; text-align: center; color: var(--shu); } .kr-lead + .kr-when + .kr-badge { border-top: 1px solid var(--kei); }\n.hm-line > .kr-ic { flex: none; width: 37px; height: 34px; margin: -7px -4px -5px -6px; filter: drop-shadow(0 0 .6px rgba(70,55,30,.55)); } html.dark .hm-line > .kr-ic { filter: none; }\n.kr-sheet h3 { display: flex; align-items: baseline; gap: 10px; margin: 24px 0 0; padding-bottom: 8px; border-bottom: 1px solid var(--kei); font-size: 1.05rem; font-weight: 600; } .kr-sheet h3 small { font-size: .8rem; font-weight: normal; color: var(--text-sub); }\n.kr-badge { display: flex; align-items: center; gap: 14px; padding: 14px 0; border-bottom: 1px solid var(--kei); } .kr-badge b { display: block; font-size: 1rem; font-weight: 600; } .kr-badge small { font-size: .84rem; color: var(--text-sub); } .kr-medal { flex: none; width: 60px; } .kr-medal > * { width: 60px !important; height: 60px !important; margin: 0 !important; }\n.kr-opp { display: flex; align-items: center; gap: 14px; width: 100%; min-height: 64px; padding: 6px 0; border: 0; border-bottom: 1px solid var(--kei); border-radius: 0; background: none; color: inherit; text-align: left; } .kr-opp > span { flex: 1; min-width: 0; }\n.kr-opp b { display: block; font-size: 1.02rem; font-weight: normal; } .kr-opp small { font-size: .8rem; color: var(--text-sub); } .kr-opp em { font-style: normal; font-size: .84rem; color: var(--text-sub); }\n.kr-kao { flex: none; display: block; width: 63px; height: 60px; background: url(art/kao-65cbcb4c.webp) calc(var(--k) * 100% / 5) calc(var(--m, 0) * 100% / 3) / 600% 400% no-repeat, url(art/kao2-27e41d63.webp) calc(var(--k) * 100% / 5) calc((var(--m, 0) - 4) * 100% / 5) / 600% 600% no-repeat; }\n@keyframes kr-nod { 30% { transform: translateY(-4px) rotate(-5deg); } 62% { transform: translateY(1px) rotate(4deg); } } .kr-kao { transition: transform .25s; } .kr-kao[data-m='2'] { transform: translateY(3px) rotate(4deg); } .kr-kao[data-m='5'] { animation: kr-nap 2.6s ease-in-out infinite; } .kr-kao[data-m='6'] { animation: kr-haha .34s ease-in-out 5; } .kr-kao[data-m='7'] { animation: kr-brr .16s linear infinite; } .kr-kao[data-m='8'] { animation: kr-hop .62s ease-in-out 6; } .kr-kao[data-m='9'] { animation: kr-sob 1.5s ease-in-out infinite; } @keyframes kr-nap { 50% { transform: translateY(2px) rotate(3deg); } } @keyframes kr-haha { 50% { transform: translateY(-2.5px) rotate(-3deg); } } @keyframes kr-brr { 25% { transform: translateX(-.7px); } 75% { transform: translateX(.7px); } } @keyframes kr-hop { 40% { transform: translateY(-7px) rotate(-3deg); } } @keyframes kr-sob { 50% { transform: translateY(1.5px); } }\n.kr-op { position: relative; } .kr-op .kr-pile { transition: opacity .18s; } .kr-op.talk .kr-pile { opacity: 0; } .kr-say { opacity: 0; transition: opacity .18s; } .kr-say.on { opacity: 1; } .kr-op .kr-say { position: absolute; right: 12px; top: 5px; bottom: 3px; left: var(--sx, 132px); display: flex; align-items: center; pointer-events: none; } .kr-op .kr-say.on { animation: kr-pop .22s ease-out; } @keyframes kr-pop { from { transform: translateX(-6px) scale(.94); } } .kr-say > span { position: relative; box-sizing: border-box; max-width: 100%; padding: 4px 11px; border: 1px solid #a98a4e; border-radius: 4px; background: #fffaf0; color: #1f1c18; font-size: .92rem; line-height: 1.5; text-align: left; word-break: auto-phrase; text-wrap: balance; box-shadow: 0 1px 3px rgba(60,40,5,.28); } .kr-say > span::before { content: ''; position: absolute; width: 8px; height: 8px; left: -5px; top: calc(50% - 4px); background: inherit; border: 1px solid #a98a4e; border-width: 0 0 1px 1px; transform: rotate(45deg); } .kr-say rt { font-size: .5em; } .kr-res .kr-say { display: flex; justify-content: center; margin: 14px 0 2px; } .kr-res .kr-say > span { font-size: 1rem; box-shadow: none; } .kr-res .kr-say > span::before { left: var(--tx, 70%); top: -5px; border-width: 1px 0 0 1px; } html.dark .kr-res .kr-say > span { background: #23262d; color: var(--text-main); border-color: #5d5338; } html.dark .kr-res .kr-say > span::before { border-color: #5d5338; }\n.kr-mu { flex: none; display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; margin-right: -8px; padding: 0; border: 0; background: none; color: var(--ai); } .kr-mu .kr-off { display: none; } .kr-mu.off { color: var(--text-sub); } .kr-mu.off .kr-off { display: inline; }\n .kr-score > span { position: relative; } .kr-score .kr-kao { position: absolute; left: calc(100% + 2px); bottom: 2px; } .kr-kao.nod { animation: kr-nod .5s ease-out; transform-origin: 50% 80%; } @media (prefers-reduced-motion: reduce) { .kr-kao.nod { animation: none; } }\n.kr-opp.on b { font-weight: 600; color: var(--ai); } .kr-opp.on em::after { content: '✓'; margin-left: 10px; color: var(--ai); font-family: var(--sans, sans-serif); font-weight: bold; } .kr-opp:disabled { opacity: 1; } .kr-opp:disabled .kr-kao { opacity: .34; filter: grayscale(1); } .kr-opp:disabled b { color: var(--text-sub); }\n.kr-deck select { width: 100%; min-height: 48px; padding: 0; border: 0; border-bottom: 1px solid var(--kei); border-radius: 0; background: transparent; color: inherit; font-size: .98rem; }\nhtml.dark .kr-deck option { background: #1f2329; }\n.kr-note { margin: 10px 0 0; font-size: .82rem; line-height: 1.7; color: var(--text-sub); }\n.kr-foot { position: sticky; bottom: 0; flex: none; display: flex; border-top: 1px solid var(--kei); background: var(--bg-paper, #fff); padding-bottom: env(safe-area-inset-bottom, 0px); } .kr-foot button { flex: 1; min-height: 62px; border: 0; border-radius: 0; background: none; color: var(--ai); font-size: 1.16rem; font-weight: 600; letter-spacing: .06em; } .kr-foot.two .kr-back { flex: .8; border-right: 1px solid var(--kei); color: var(--text-main); font-weight: normal; font-size: 1rem; }\n.kr-res.result-hero { flex: none; margin: 0; padding: 26px 16px 20px; border-top: 0; } .kr-res p { margin: 8px 0 0; font-size: .9rem; color: var(--text-sub); }\n.kr-mark { font-size: 2.1rem; font-weight: 600; letter-spacing: .16em; text-indent: .16em; } .kr-mark.win { color: var(--shu); } .kr-mark.win.gold { width: max-content; margin-left: auto; margin-right: auto; background: linear-gradient(168deg, #8a6114 8%, #cf9f38 30%, #946a17 47%, #ddb853 63%, #86600f 92%); -webkit-background-clip: text; background-clip: text; color: transparent; } html.dark .kr-mark.win.gold { background-image: linear-gradient(168deg, #b98a2c 8%, #f3d888 30%, #c4983a 47%, #fbe9ae 63%, #b58728 92%); } .kr-mizu { height: 96px; margin: 2px -16px 0; background: url(art/mizuhiki-5d479101.webp) center / max(100%, 400px) auto no-repeat; } @media (min-width: 440px) { .kr-mizu { background-size: 400px auto; -webkit-mask: linear-gradient(90deg, transparent calc(50% - 200px), #000 calc(50% - 150px), #000 calc(50% + 150px), transparent calc(50% + 200px)); mask: linear-gradient(90deg, transparent calc(50% - 200px), #000 calc(50% - 150px), #000 calc(50% + 150px), transparent calc(50% + 200px)); } } .kr-mizu.gold { background-image: url(art/mizugold-479d046d.webp); } .kr-mizu + .kr-leaf + .kr-score { margin-top: 0; }\n.kr-leaf { position: absolute; inset: 0; overflow: hidden; pointer-events: none; } .kr-leaf i { position: absolute; top: -12px; width: var(--w); height: var(--h); background: linear-gradient(135deg, #fbe9a8, #d3a53c 55%, #9d7420); clip-path: polygon(0 var(--p), 38% 0, 100% 22%, 84% 100%, 20% 84%); opacity: 0; animation: kr-leaf var(--v) var(--q) ease-in-out forwards; } @keyframes kr-leaf { 6% { opacity: 1; } 50% { transform: translate(var(--s), 170px) rotateX(400deg) rotateZ(120deg); } 88% { opacity: 1; } 100% { opacity: 0; transform: translate(calc(var(--s) * -.4), 330px) rotateX(860deg) rotateZ(260deg); } } .kr-mark.lose { color: var(--text-sub); }\n.kr-score { display: flex; justify-content: center; align-items: flex-end; gap: 22px; margin-top: 6px; } .kr-score span { min-width: 72px; } .kr-score small { display: block; font-size: .8rem; color: var(--text-sub); } .kr-score b { font-size: 2.5rem; line-height: 1.15; font-weight: 500; font-variant-numeric: tabular-nums; } .kr-score i { padding-bottom: 12px; font-style: normal; color: var(--text-sub); }\n.kr-lost { margin: 0; padding: 0; list-style: none; } .kr-lost li { display: grid; grid-template-columns: 7em 1fr; align-items: baseline; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--kei); } .kr-lost b { font-size: 1.08rem; font-weight: 600; } .kr-lost span { font-size: .9rem; line-height: 1.6; } .kr-lost small { display: block; font-size: .82rem; color: var(--text-sub); } .kr-lost b * { font-family: inherit; }\n/* the match, on the tatami */\n.kr-play { display: flex; flex-direction: column; overflow: hidden; color: #20281f; background: url(art/tatami-1fc92714.webp) center top / 240px; touch-action: manipulation; user-select: none; -webkit-user-select: none; padding-bottom: env(safe-area-inset-bottom, 0px); }\nhtml.dark .kr-play, html.dark .kr-mat { background-blend-mode: multiply; background-color: #8d8b84; } html.dark .kr-top, html.dark .kr-byobu { background-blend-mode: multiply; background-color: #a39c8c; } html.dark .kr-me { color: #f3ecd8; } html.dark .kr-mochi { filter: brightness(.88); }\n.kr-top { position: relative; z-index: 6; flex: none; background: url(art/byobu-19f12e8b.webp) center top / max(100%, 400px) auto; border-bottom: 7px solid #1d1714; box-shadow: inset 0 -1.5px 0 #c9a24e, 0 7px 9px rgba(45,34,8,.42); } .kr-top::after { content: ''; position: absolute; left: 0; right: 0; bottom: -4.5px; height: 1px; background: #a98238; }\n.kr-op, .kr-me { flex: none; display: flex; align-items: center; gap: 11px; height: 50px; padding: 0 16px; } .kr-op { height: 64px; } .kr-op .kr-kao { width: 52.5px; height: 50px; margin: 0 -2px 0 -6px; } .kr-new { display: flex; align-items: center; justify-content: center; gap: 12px; } .kr-new > span { flex: 0 1 auto; min-width: 0; text-align: left; } .kr-new .nobr { display: block; } .kr-op b, .kr-me b { font-size: 1rem; font-weight: 600; } .kr-n { min-width: 1.4em; font-style: normal; font-size: 1.5rem; font-weight: 600; text-align: center; font-variant-numeric: tabular-nums; }\n.kr-pile { position: relative; flex: 1; height: 34px; } .kr-pile i { position: absolute; left: calc(var(--k) * 15px); top: 2px; width: 22px; height: 31px; border-radius: 2px; border: 1px solid #8f2a22; background: #f6efdf; box-shadow: 0 1px 0 #6d1d17, 0 2px 3px rgba(40,34,10,.35); transform: rotate(var(--t)); }\n.kr-read { flex: none; height: 142px; padding: 0 16px 14px; perspective: 900px; }\n.kr-yomi { position: relative; height: 100%; border-radius: 4px; background: #f7f0e0 url(art/paper-80cca92e.webp) center / 120px; border: 1.5px solid #8f2a22; box-shadow: 0 3px 0 #6d1d17, 0 6px 8px rgba(40,34,10,.42); color: #1f1c18; transform: rotateX(86deg); opacity: 0; transform-origin: 50% 100%; transition: transform .3s ease-out, opacity .12s; }\n.kr-yomi.up { transform: none; opacity: 1; }\n.kr-face { position: absolute; inset: 5px; border: 1px solid #b08a3e; border-radius: 2px; } \n.kr-txt { position: absolute; inset: 0; display: block; padding: 11px 13px; font-size: 1.12rem; line-height: 1.75; overflow: hidden; } .kr-rest { color: transparent; } .kr-kind { display: inline-block; margin-right: 9px; padding: 0 6px; border: 1px solid #b9382a; border-radius: 3px; color: #b9382a; font-size: .7rem; line-height: 1.5; vertical-align: 2px; }\n.kr-txt b { font-weight: 600; color: #a52c1f; } .got .kr-txt b { color: #24507f; } .got .kr-txt, .lost .kr-txt { font-size: 1rem; line-height: 1.7; } .kr-ans { display: block; margin-top: 3px; font-size: 1.3rem; line-height: 1.6; } .kr-who { position: absolute; right: 11px; bottom: 5px; font-size: .8rem; color: #6b6458; }\n.kr-learn { display: flex; align-items: center; justify-content: center; gap: 16px; height: 62%; } .kr-learn b { min-width: 1.3em; color: #b9382a; font-size: 1.9rem; font-variant-numeric: tabular-nums; text-align: right; } .kr-skip { display: block; margin: 0 auto; min-height: 40px; padding: 0 16px; border: 0; background: none; color: #24507f; font-size: .98rem; font-weight: 600; }\n.kr-field { flex: 1; min-height: 0; display: grid; grid-template-columns: repeat(4, 1fr); grid-template-rows: repeat(3, minmax(0, 1fr)); gap: 9px 11px; max-width: 460px; width: 100%; max-height: 452px; margin: auto; padding: 12px 14px 8px; }\n.kr-card { position: relative; min-width: 0; min-height: 0; padding: 0; border: 1.5px solid #8f2a22; border-radius: 4px; background: #f7f0e0 url(art/paper-80cca92e.webp) center / 120px; box-shadow: 0 3px 0 #6d1d17, 0 5px 6px rgba(40,34,10,.42); color: #1c1a18; transform: translate(var(--x), var(--y)) rotate(var(--r)); touch-action: none; -webkit-tap-highlight-color: transparent; } .kr-field.deal .kr-card { animation: kr-deal .34s ease-out var(--d) backwards; }\n.kr-card span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; writing-mode: vertical-rl; -webkit-writing-mode: vertical-rl; font-size: var(--fs); line-height: 1; letter-spacing: .08em; }\n@keyframes kr-deal { from { opacity: 0; transform: translate(var(--x), -40px) rotate(9deg); } }\n.kr-field.wait .kr-card:not(.gone) { filter: brightness(.86); } .kr-card.no { animation: kr-no .32s; border-color: #b9382a; } @keyframes kr-no { 25% { transform: translate(-5px, 0) rotate(-2deg); } 60% { transform: translate(5px, 0) rotate(2deg); } }\n.kr-card.gone { z-index: 5; pointer-events: none; opacity: 0; } .kr-card.mine { animation: kr-mine .42s cubic-bezier(.2,.7,.4,1); } .kr-card.theirs { animation: kr-theirs .7s ease-in; }\n@keyframes kr-mine { from { opacity: 1; transform: translate(var(--x), var(--y)) rotate(var(--r)); } 70% { opacity: 1; } to { opacity: 0; transform: translate(230px, -46px) rotate(74deg); } }\n@keyframes kr-theirs { from { opacity: 1; transform: translate(var(--x), var(--y)) rotate(var(--r)); } 30% { opacity: 1; transform: translate(var(--x), -8px) rotate(0); } to { opacity: 0; transform: translate(0, -330px) scale(.6); } }\n#quiz-container .kr-home { margin: 0 0 14px; }\n@media (max-height: 700px) { .kr-op { height: 50px; } .kr-op .kr-say { top: 2px; bottom: 0; } .kr-op .kr-say > span { padding: 2px 9px; font-size: .84rem; line-height: 1.42; } .kr-op .kr-kao { width: 44px; height: 42px; } .kr-read { height: 122px; } .kr-txt { font-size: 1rem; line-height: 1.65; } .kr-me { height: 42px; } .kr-card span { font-size: calc(var(--fs) * .84); } }\n@media (prefers-reduced-motion: reduce) { .kr-kao { animation: none !important; } .kr-card, .kr-yomi { animation-duration: .01s !important; transition: none; } .kr-leaf { display: none; } }";
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    return { open: open, on: isOn, back: function() { if (G) setup(); else close(); }, home: home, bindHome: bindHome, badges: badges, phase: phase };
})();
