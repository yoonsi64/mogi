// ===== 季節のゲーム: the games that come on certain days of the year (window.MogiSeason) =====
// One frame for all of them: a page to begin from (what it is, until when, the badge), the game, a page at the end. Each game is one def({...}) below; what it is made of
// (the 用法, 言い換え, 文法, 漢字読み and 文の組み立て questions of the app, those of the 誤答ノート first; or words and tales of its own) is said there.
// Kept in jlptSeason: { v: 1, mu: the music on or off, y: { 2027: { mame: { g: games, w: won, d: [ids asked] } … } } }. A won game is that year's badge.
// From the 開発者メニュー (free) every game can be played on any day; then everything goes into FREE instead of the storage and no answer is written down.
window.MogiSeason = (function() {
    var KEY = 'jlptSeason', GAMES = [], view = null, D = null, G = null, FREE = null, timers = [], frame = 0;
    function def(d) { GAMES.push(d); }
    function game(id) { return GAMES.filter(function(d) { return d.id === id; })[0]; }

    // ----- when, and what is kept -----
    function md(d) { return (d.getMonth() + 1) * 100 + d.getDate(); }
    function year() { return new Date().getFullYear(); }
    function now(d) { var m = md(new Date()); return m >= d.from && m <= d.to; }
    function load() { if (FREE) return FREE; var S = loadJSON(KEY, null) || {}; if (!S.y) S.y = {}; S.v = 1; return S; }
    function save(S) { if (FREE) { FREE = S; return; } try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
    function rec(S, id) { var y = S.y[year()] || (S.y[year()] = {}), R = y[id] || (y[id] = {}); R.g = R.g || 0; R.w = R.w || 0; R.d = R.d || []; return R; }
    function real(f) { var k = FREE; FREE = null; try { return f(); } finally { FREE = k; } }
    function endFree() { if (FREE) try { saveTime(); } catch (e) {} FREE = null; }
    function daysLeft(d) { var t = new Date(), e = new Date(t.getFullYear(), Math.floor(d.to / 100) - 1, d.to % 100); return Math.round((e - new Date(t.getFullYear(), t.getMonth(), t.getDate())) / 864e5); }
    function lastDay(d) { return Math.floor(d.to / 100) + '月' + d.to % 100 + '日'; }

    // ----- small things -----
    function $(s) { return view.querySelector(s); }
    function $$(s) { return [].slice.call(view.querySelectorAll(s)); }
    function esc(s) { return escapeHtml(String(s == null ? '' : s)); }
    function plain(h) { return plainWord(h); }
    function later(f, ms) { var g = G, t = setTimeout(function() { if (G === g) f(); }, ms); timers.push(t); return t; }
    function hush() { timers.forEach(clearTimeout); timers = []; if (frame) cancelAnimationFrame(frame); frame = 0; }
    function calm() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
    function kan(n) { var K = '〇一二三四五六七八九'; if (!n) return K[0]; var h = Math.floor(n / 100), t = Math.floor(n % 100 / 10), o = n % 10; return (h ? (h > 1 ? K[h] : '') + '百' : '') + (t ? (t > 1 ? K[t] : '') + '十' : '') + (o ? K[o] : ''); }
    function mix(L) { return shuffleInPlace(L.slice()); }
    function buzz(p) { if (navigator.vibrate && getSetting('vibrate', true)) try { navigator.vibrate(p); } catch (e) {} }
    function u(n) { return 'calc(var(--u)*' + n + ')'; }          // a length of the picture (390 wide)
    function at(x, y, w, h) { return 'left:' + u(x) + ';top:' + u(y) + (w != null ? ';width:' + u(w) : '') + (h != null ? ';height:' + u(h) : ''); }

    // ----- sounds, made on the spot (設定 › 効果音) -----
    function snd(k, v) {
        try {
            if (!getSetting('omikujiSound', true)) return; var c = omkCtx(); if (!c) return; var t0 = c.currentTime + .005; v = v || 1;
            var noise = function(t, f, q, g, d, type) { var n = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); n.buffer = omkNoise; b.type = type || 'bandpass'; b.frequency.value = f; b.Q.value = q; a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g * v, t + .004); a.gain.exponentialRampToValueAtTime(.0001, t + d); n.connect(b); b.connect(a); a.connect(c.destination); n.start(t, Math.random(), d + .05); };
            var tone = function(t, f, f2, g, d, type) { var o = c.createOscillator(), a = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d * .8); a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(g * v, t + .005); a.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(a); a.connect(c.destination); o.start(t); o.stop(t + d + .05); };
            if (k === 'bean') { noise(t0, 1900, 1.2, .5, .05); tone(t0, 330, 190, .22, .07); noise(t0 + .07, 2600, 2, .16, .04); }
            if (k === 'thud') { tone(t0, 150, 60, .5, .16); noise(t0, 700, .7, .3, .09); }
            if (k === 'shell') { tone(t0, 2300, 2050, .13, .06, 'triangle'); noise(t0, 3900, 4, .2, .045); tone(t0 + .055, 1720, 1600, .10, .07, 'triangle'); }
            if (k === 'wood') { tone(t0, 620, 540, .30, .10); noise(t0, 1500, 2, .18, .04); }
            if (k === 'paper') { noise(t0, 3400, .8, .22, .10); noise(t0 + .05, 4600, 1, .10, .08); }
            if (k === 'blow') { noise(t0, 900, .5, .22, .55, 'lowpass'); noise(t0 + .05, 2400, .6, .06, .4); }
            if (k === 'bow') { tone(t0, 196, 130, .34, .22, 'triangle'); noise(t0, 2600, .7, .22, .16); }
            if (k === 'hit') { noise(t0, 1300, .8, .55, .08); tone(t0, 240, 90, .45, .14); noise(t0 + .05, 2900, 1.2, .2, .1); }
            if (k === 'drip') { tone(t0, 780, 1250, .12, .09); tone(t0 + .09, 640, 980, .07, .08); }
            if (k === 'good') { [[0, 587], [.09, 880], [.2, 1175]].forEach(function(x) { tone(t0 + x[0], x[1], 0, .13, .8, 'triangle'); tone(t0 + x[0], x[1] * 2, 0, .03, .35); }); }
            if (k === 'soft') { tone(t0, 294, 0, .14, .7, 'triangle'); tone(t0 + .1, 262, 0, .10, .8, 'triangle'); }
            if (k === 'pluck') { tone(t0, v > 1 ? 494 : 440, 0, .16, .9, 'triangle'); tone(t0, 881, 0, .04, .3); }
        } catch (e) {}
    }

    // ----- the music of a game (its `song`, played round and round, at `vol`); ♪ in the head stops it, for all of them -----
    var SN = { b: {}, at: {}, m: null }, NOTE = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.2 17.6V5.4l9.6-1.9v12.2"/><ellipse cx="6.6" cy="17.7" rx="2.7" ry="2.1" transform="rotate(-16 6.6 17.7)" fill="currentColor"/><ellipse cx="16.2" cy="15.8" rx="2.7" ry="2.1" transform="rotate(-16 16.2 15.8)" fill="currentColor"/><path class="sg-off" d="M3.5 3.5l17 17.5"/></svg>';
    function musicOn() { return real(function() { var m = load().mu; return m === undefined ? !!getSetting('omikujiSound', true) : !!m; }); }
    function music() {
        if (!isOn() || !D || !D.song || document.hidden || !musicOn()) { musicStop(); return; } if (SN.m && SN.m.id === D.id) return; musicStop(); var d = D, c = omkCtx(true); if (!c || !window.fetch) return;
        var go = function(b) {
            SN.b[d.id] = b; if (SN.m || D !== d || !isOn() || document.hidden || !musicOn()) return;
            try { var s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; g.gain.value = 0; s.connect(g); g.connect(c.destination); s.start(0, SN.at[d.id] || 0); g.gain.setTargetAtTime(d.vol || .2, c.currentTime, .8); SN.m = { id: d.id, s: s, g: g, t: c.currentTime - (SN.at[d.id] || 0), d: b.duration }; } catch (e) {}
        };
        if (SN.b[d.id]) { go(SN.b[d.id]); return; } if (SN.w === d.id) return; SN.w = d.id;
        fetch(d.song).then(function(r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function(a) { return new Promise(function(ok, no) { c.decodeAudioData(a, ok, no); }); }).then(function(b) { if (SN.w === d.id) SN.w = ''; go(b); }).catch(function() { if (SN.w === d.id) SN.w = ''; });
    }
    function musicStop() { var m = SN.m; if (!m) return; SN.m = null; try { var c = omkCtx(true); SN.at[m.id] = (c.currentTime - m.t) % m.d; m.g.gain.setTargetAtTime(0, c.currentTime, .18); m.s.stop(c.currentTime + .9); } catch (e) {} }
    function musicBtn() { var b = $('.sg-mu'), on = musicOn(); b.hidden = !D.song; b.classList.toggle('off', !on); b.setAttribute('aria-pressed', on); }

    // ----- questions: those of the 誤答ノート, then what was ever missed, answered, new -----
    function picker(type, fits, used) {
        var had = {}, L = [[], [], []], fresh = [], mock = {}, put = function(k, id) { if (had[id] || used[id]) return; had[id] = 1; var q = findQuestion(id); if (q && q.type === type && fits(q)) L[k].push(q); };
        mxEntries().forEach(function(e) { put(0, e.q.id); });
        attemptLog.forEach(function(a) { if (!a.ok) put(1, a.id); }); attemptLog.forEach(function(a) { put(2, a.id); });
        L.forEach(shuffleInPlace); mockLibs().forEach(function(l) { mock[l.id] = 1; });
        return function() {
            for (var k = 0; k < 3; k++) if (L[k].length) return L[k].pop();
            for (var t = 0; t < 40000; t++) { var q = quizData[Math.floor(Math.random() * quizData.length)]; if (q.type === type && !had[q.id] && !mock[q.lib] && fits(q)) { had[q.id] = 1; return q; } }
            return null;
        };
    }
    function asked(id) { var o = {}; rec(load(), id).d.forEach(function(x) { o[x] = 1; }); return o; }
    function noteAsked(q) { var S = load(), R = rec(S, D.id); if (R.d.indexOf(q.id) < 0) R.d.push(q.id); if (R.d.length > 300) R.d.splice(0, R.d.length - 300); save(S); }
    function answered(q, pick, ok) {          // into the 成績, as an answer of the 誤答の復習 is
        noteAsked(q); if (FREE) return; var m0 = answerMode, r0 = inReview, b0 = isBookmarkMode; inReview = false; isBookmarkMode = false; setAnswerMode('practice'); if (pick != null) userAnswers[q.id] = pick;
        try { recordAttempt(q, -1, ok); } finally { delete userAnswers[q.id]; setAnswerMode(m0); inReview = r0; isBookmarkMode = b0; }
    }

    // ----- the screen -----
    function build() {
        view = document.createElement('div'); view.id = 'sg-view'; view.setAttribute('role', 'dialog');
        view.innerHTML = '<div class="sg-head"><button class="flash-close sg-x" aria-label="閉じる"></button><b></b><span class="sg-n"></span><button class="sg-mu" aria-label="音楽">' + NOTE + '</button></div><div class="sg-body"></div><div class="sg-foot"></div><div class="sg-sheet" hidden></div>';
        $('.sg-x').addEventListener('click', close); $('.sg-mu').addEventListener('click', function() { var on = musicOn() ? 0 : 1; real(function() { var S = load(); S.mu = on; save(S); }); musicBtn(); music(); }); document.body.appendChild(view); window.addEventListener('resize', function() { if (isOn()) size(); });
        document.addEventListener('visibilitychange', function() { if (isOn()) music(); if (isOn() && G && G.away) G.away(document.hidden); });
    }
    function open(id) { FREE = null; show(id); }
    function free(id) { FREE = { v: 1, y: {} }; show(id); }
    function show(id) {
        if (!view) build(); D = game(id); G = null; view.className = 'on' + (D.dark ? ' dark-g' : ''); view.setAttribute('aria-label', D.name); view.setAttribute('data-g', D.id); document.body.classList.add('sg-on'); $('.sg-head b').textContent = D.name;
        (D.art || []).forEach(function(a) { (new Image()).src = a; }); front(); musicBtn(); music(); syncNavHistory();
    }
    function isOn() { return !!(view && view.classList.contains('on')); }
    function close() { hush(); musicStop(); SN.b = {}; if (G && G.end) G.end(); G = null; if (view) { view.className = ''; $('.sg-body').innerHTML = ''; sheet(''); } document.body.classList.remove('sg-on'); endFree(); syncNavHistory(); if (navActiveTab() === 'home') returnHome(); }
    function back() { if (!$('.sg-sheet').hidden) { sheet(''); return; } if (G) { hush(); if (G.end) G.end(); G = null; front(); syncNavHistory(); } else close(); }
    function size() { var w = Math.min(view.clientWidth, 480); view.style.setProperty('--w', w + 'px'); var s = $('.sg-scene'); if (!s) { view.style.setProperty('--u', w / 390 + 'px'); return; } fit(s, w); if (G && G.size) G.size(); }
    // the picture: `h` of its own points high; what is below it needs at least `min` of the screen. fit: all of it, smaller if it must; crop: cut at its foot (or at `top`)
    function fit(s, w) { var h = +s.getAttribute('data-h'), min = +s.getAttribute('data-min'), room = view.clientHeight - $('.sg-head').offsetHeight - $('.sg-foot').offsetHeight - min, k = w / 390, crop = s.getAttribute('data-crop'); if (crop === null) k = Math.min(k, room / h); view.style.setProperty('--u', k + 'px'); var H = Math.max(120, Math.min(h * k, crop === null ? h * k : room)); s.style.height = H + 'px'; var i = s.querySelector('.sg-in'); i.style.height = h * k + 'px'; i.style.marginTop = crop === null ? 0 : -(h * k - H) * +crop + 'px'; }
    function scene(h, min, bg, inner, crop) { return '<div class="sg-scene" data-h="' + h + '" data-min="' + min + '"' + (crop == null ? '' : ' data-crop="' + crop + '"') + '>' + (bg && crop == null ? '<img class="sg-bg" src="' + bg + '" alt="" draggable="false">' : '') + '<div class="sg-in">' + (bg && crop != null ? '<img class="sg-bg" src="' + bg + '" alt="" draggable="false">' : '') + inner + '</div></div>'; }
    function put(h, cls) { var b = $('.sg-body'); b.className = 'sg-body' + (cls ? ' ' + cls : ''); b.innerHTML = h; b.scrollTop = 0; size(); return b; }
    function count(t) { $('.sg-n').innerHTML = t || ''; }
    function of(n, m, w) { return kan(n) + (w || '') + '<small>／' + kan(m) + (w || '') + '</small>'; }
    function foot(L) {          // what stands at the foot: a line of text, or the buttons [[label, function, class] …]
        var f = $('.sg-foot'); f.innerHTML = ''; f.className = 'sg-foot' + (typeof L === 'string' ? ' say' : ''); if (typeof L === 'string') { f.innerHTML = '<span>' + L + '</span>'; return; }
        L.forEach(function(x) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = x[0]; if (x[2]) b.className = x[2]; b.addEventListener('click', x[1]); f.appendChild(b); });
    }
    function sheet(h) {          // the 解説 over the lower part of the screen
        var s = $('.sg-sheet'), was = !s.hidden; s.hidden = !h; s.innerHTML = h ? '<div class="sg-sh"><b>解説</b><button class="flash-close sg-sx" aria-label="解説を閉じる"></button></div><div class="sg-sb">' + h + '</div>' : '';
        if (h) { $('.sg-sx').addEventListener('click', function() { sheet(''); }); splitGroupRubyIn(s); } if (was !== !!h && isOn()) syncNavHistory();
    }
    function after(why, next, label) { foot((explainOn() && why ? [['解説', function() { sheet(why()); }, 'sub']] : []).concat([[label || '次へ', next]])); }

    // ----- the page to begin from, and the one at the end -----
    function badge(d, y, R) { var ok = !!(R && R.w); return { id: d.id + y, cat: 'event', icon: d.emoji, name: d.name + ' ' + y, ok: ok, progress: ok ? '1/1' : '0/1', hint: y + '年の' + (d.from === d.to ? lastDay(d) : Math.floor(d.from / 100) + '月' + d.from % 100 + '日から' + lastDay(d) + 'まで') + 'に、' + d.need + 'ともらえます。この年だけのバッジです' }; }
    function badgeLine() { if (FREE) return ''; var b = badge(D, year(), rec(load(), D.id)); return '<div class="sg-badge"><span class="sg-medal">' + badgeMedal(b, b.ok ? 1 : 0, true) + '</span><span><b>' + b.name + '</b><small>' + (b.ok ? D.done : D.need + 'ともらえます') + '</small></span></div>'; }
    function when() { if (FREE) return '開発者メニューから開いています。<span class="nobr">記録は残りません。</span>'; var n = daysLeft(D); return n > 0 ? lastDay(D) + 'まで、あと' + n + '日です。' : '今日が最後の日です。'; }
    function front() {
        hush(); sheet(''); count(''); foot([['始める', begin]]);
        put('<div class="sg-cover"><img src="' + D.cover + '" alt="' + esc(D.alt || '') + '" draggable="false"></div><div class="sg-page"><p class="sg-lead">' + D.lead + '</p><p class="sg-sub">' + D.sub + '</p><p class="sg-when">' + when() + '</p>' + badgeLine() + '</div>', 'page');
    }
    function begin() { hush(); omkCtx(); G = {}; D.play(); syncNavHistory(); }
    function finish(won, mark, line, extra) {          // the end: what became of it; extra: what was missed, to look at again
        hush(); if (G && G.end) G.end(); G = null; var S = load(), R = rec(S, D.id); R.g++; if (won) R.w++; save(S); count(''); snd(won ? 'good' : 'soft');
        put('<div class="sg-cover"><img src="' + (won && D.cover2 || D.cover) + '" alt="" draggable="false"></div><div class="sg-page"><p class="sg-mark' + (won ? ' won' : '') + '">' + mark + '</p><p class="sg-sub">' + line + '</p>' + (FREE ? '<p class="sg-when">開発者メニューからなので、記録は残りません。</p>' : '') + badgeLine() + (extra || '') + '</div>', 'page');
        foot([['閉じる', close, 'sub'], ['もう一度', begin]]); splitGroupRubyIn($('.sg-body')); syncNavHistory(); if (!FREE) try { checkNewBadges(); } catch (e) {}
    }
    function list(title, rows) { return rows.length ? '<h3>' + title + '<small>' + rows.length + 'つ</small></h3><ul class="sg-list">' + rows.map(function(r) { return '<li><b>' + r[0] + '</b><span>' + r[1] + '</span></li>'; }).join('') + '</ul>' : ''; }
    function filled(q, i) { var a = String(q.options[i]).split(/[\/／]/), k = 0, n = (q.sentence.match(/\[\s*\]|\(\s*\)/g) || []).length; return q.sentence.replace(/\[\s*\]|\(\s*\)/g, function() { return '<b class="sg-fill">' + (n > 1 && a.length === n ? a[k++] : k++ ? '' : q.options[i]) + '</b>'; }); }

    // ===== 豆まき (1 to 3 February): a 用法 question: beans at the three sentences that use the word wrongly; what belongs there comes to light. Fifteen hits drive the 鬼 out;
    // a bean at the right sentence, 福, gives it one back =====
    (function() {
        var M = { hp: 0 }, HP = 15;
        function fixes(q) { var e = EXPLAIN[q.id]; return e && e.opts ? e.opts.map(function(x, i) { return i === q.correct ? '' : (/→\s*([^→]+)$/.exec(x) || [])[1] || ''; }) : []; }
        function fits(q) { return q.options && q.options.length === 4 && fixes(q).filter(Boolean).length === 3 && plain(q.sentence).length <= 9 && q.options.every(function(o) { return plain(o).length <= 42 && /<u>/.test(o); }) && fixes(q).every(function(x) { return plain(x).length <= 22; }); }
        function play() { M = { hp: HP, next: picker('Usage', fits, asked('mame')), miss: [], n: 0 }; G.end = function() { M.on = 0; }; word(); }
        function say() { count('鬼<small>　あと</small>' + kan(M.hp)); }
        function word() {
            var q = M.q = M.next(); if (!q) { finish(false, '豆が尽きました', '問題が足りません。'); return; } M.n++; M.hit = []; M.bad = false; M.fx = fixes(q); M.p = mix([0, 1, 2, 3]); M.on = 1;
            put(scene(300, 430, 'art/sg-men-cc92104a.webp', '<div class="mm-fly"></div>', .42) + '<div class="mm-t"><p class="mm-w">' + q.sentence.replace(/<\/?u>/g, '') + '</p><p class="sgs mm-r">使い方の違う文に、豆を投げる</p>' + M.p.map(function(i, k) { return '<button class="mm-p" data-k="' + k + '"><span>' + q.options[i] + '</span></button>'; }).join('') + '</div>');
            say(); foot('鬼は外、福は内'); splitGroupRubyIn($('.sg-body')); $$('.mm-p').forEach(function(b) { b.addEventListener('click', function() { cast(b, +b.getAttribute('data-k')); }); });
        }
        function cast(b, k) {
            if (!M.on || M.hit.indexOf(k) >= 0 || b.classList.contains('fly') || b.classList.contains('fuku')) return; b.classList.add('fly'); var v = view.getBoundingClientRect(), r = b.getBoundingClientRect(), n = calm() ? 0 : 6;
            for (var i = 0; i < n; i++) (function(i) {
                var e = document.createElement('i'); e.className = 'mm-b'; e.style.backgroundPosition = -20 * (i % 6) + '% 0'; e.style.setProperty('--k', i % 6); view.appendChild(e);
                var x0 = v.width / 2 + (Math.random() * 60 - 30), y0 = v.height + 10, x1 = r.left - v.left + r.width * (.15 + .7 * Math.random()), y1 = r.top - v.top + r.height * (.25 + .5 * Math.random()), t = 230 + i * 26;
                e.animate([{ transform: 'translate(' + x0 + 'px,' + y0 + 'px) rotate(0) scale(1.5)' }, { transform: 'translate(' + (x0 + x1) / 2 + 'px,' + (Math.min(y0, y1) - 40 + (y0 - y1) * .3) + 'px) rotate(200deg) scale(1.2)', offset: .55 }, { transform: 'translate(' + x1 + 'px,' + y1 + 'px) rotate(380deg)' }], { duration: t, easing: 'ease-in', fill: 'both' });
                e.animate([{ transform: 'translate(' + x1 + 'px,' + y1 + 'px)', opacity: 1 }, { transform: 'translate(' + (x1 + Math.random() * 70 - 35) + 'px,' + (y1 - 26) + 'px) rotate(90deg)', opacity: 1, offset: .35 }, { transform: 'translate(' + (x1 + Math.random() * 120 - 60) + 'px,' + (y1 + 150) + 'px) rotate(260deg)', opacity: 0 }], { duration: 520, delay: t, easing: 'ease-out' }).onfinish = function() { e.remove(); };
            })(i);
            later(function() { land(b, k); }, n ? 260 : 0);
        }
        function land(b, k) {
            b.classList.remove('fly'); var q = M.q, i = M.p[k], w = $('.sg-scene .sg-bg');
            if (i === q.correct) {          // 福: the right sentence
                M.bad = true; M.hp = Math.min(HP, M.hp + 1); say(); snd('soft'); buzz([30, 40, 30]); b.classList.add('oops'); foot('それは福。正しい文です'); later(function() { b.classList.remove('oops'); b.classList.add('fuku'); }, 700); b.classList.add('seen'); return;
            }
            M.hit.push(k); M.hp--; say(); snd('bean'); buzz(24); b.classList.add('hit'); b.insertAdjacentHTML('beforeend', '<em>→ ' + M.fx[i] + '</em>');
            if (w && !calm()) w.animate([{ transform: 'none' }, { transform: 'translate(-7px,3px) rotate(-1.6deg)' }, { transform: 'translate(6px,-2px) rotate(1.4deg)' }, { transform: 'translate(-3px,1px) rotate(-.6deg)' }, { transform: 'none' }], { duration: 380 });
            if (M.hit.length === 3) {
                M.on = 0; var q0 = M.q, ok = !M.bad; answered(q0, ok ? q0.options[q0.correct] : q0.options[(q0.correct + 1) % 4], ok); if (!ok) M.miss.push(q0);
                $$('.mm-p').forEach(function(x) { if (!x.classList.contains('hit')) x.classList.add('fuku'); });
                after(function() { return buildExplanation(q0, q0.options[q0.correct], true); }, M.hp <= 0 ? out : word, M.hp <= 0 ? '鬼は外' : '次へ');
            } else foot('あと' + kan(3 - M.hit.length) + 'つ');
        }
        function out() {          // the 鬼 leaves
            foot('鬼は外、福は内'); $('.mm-t').classList.add('gone'); var w = $('.sg-scene .sg-bg'); snd('thud'); if (w && !calm()) w.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(3%,-4%) rotate(4deg) scale(.92)', opacity: 1, offset: .25 }, { transform: 'translate(-70%,14%) rotate(-26deg) scale(.5)', opacity: 0 }], { duration: 1300, easing: 'ease-in', fill: 'forwards' });
            later(function() { finish(true, '鬼は外、福は内。', kan(M.n) + 'つの言葉で、<span class="nobr">鬼を追い払いました。</span>', list('福に当てた言葉', M.miss.map(function(q) { return [plain(q.sentence), filledUse(q)]; }))); }, calm() ? 300 : 1400);
        }
        function filledUse(q) { return q.options[q.correct]; }
        def({ id: 'mame', song: 'audio/season-mame-a12492a5.mp3', vol: .22, name: '豆まき', emoji: '👹', icon: 'art/sg-oni-c7128d1d.webp', from: 201, to: 203, dark: 1, cover: 'art/sg-men-cc92104a.webp', cover2: 'art/sg-masu-a4643608.webp', alt: '赤い鬼の面', lead: '使い方の違う文に、<br>豆を投げる。', sub: '十五回当てると、<span class="nobr">鬼は逃げていきます。</span><br>正しい文は福。<span class="nobr">当てると、鬼が元気になります。</span>', need: '鬼を追い払う', done: '鬼を追い払いました', play: play });
    })();

    // ===== 貝合わせ (25 February to 3 March, ひな祭り): twelve shells face down, six pairs that mean the same (the 言い換え questions). All of them within sixteen turns =====
    (function() {
        var K, X = [69.4, 195, 320.6], Y = [84, 214.6, 345.3, 476], MAX = 16, C = ['c0', 'c1', 'c3', 'c5', 'c6', 'c8'], ART = { c0: 'art/sg-kai-c0-0a69e7dc.webp', c1: 'art/sg-kai-c1-e3d3f51c.webp', c3: 'art/sg-kai-c3-7959caab.webp', c5: 'art/sg-kai-c5-c8ba3a04.webp', c6: 'art/sg-kai-c6-24e8ed5d.webp', c8: 'art/sg-kai-c8-c770a466.webp', ume: 'art/sg-kai-ume-c289e350.webp', sakura: 'art/sg-kai-sakura-d9f6ec50.webp' };
        function word(q) { var m = /<u>([\s\S]*?)<\/u>/.exec(q.sentence || ''); return m ? plain(m[1]) : ''; }
        function fits(q) { var w = word(q), a = q.options && q.options.length === 4 ? plain(q.options[q.correct]) : ''; return w && a && w.length <= 6 && a.length <= 6 && w !== a && !/[（(～〜、。]/.test(w + a) && EXPLAIN[q.id] && EXPLAIN[q.id].meaning; }
        function deal() {
            var next = picker('Paraphrases', fits, asked('kai')), L = [], kj = {}, seen = {};
            for (var t = 0; L.length < 6 && t < 400; t++) { var q = next(); if (!q) break; var w = word(q), a = plain(q.options[q.correct]), ks = (w + a).match(/[一-鿿]/g) || []; if (seen[w] || seen[a] || ks.some(function(c) { return kj[c]; })) continue; seen[w] = seen[a] = 1; ks.forEach(function(c) { kj[c] = 1; }); L.push({ q: q, w: w, a: a }); }
            return L;
        }
        function play() {
            var L = deal(); if (L.length < 6) { finish(false, '貝がそろいません', '問題が足りません。'); return; } L.forEach(function(p) { noteAsked(p.q); });
            K = { L: L, T: mix([].concat.apply([], L.map(function(p, i) { return [{ p: i, t: p.w }, { p: i, t: p.a }]; }))), open: [], got: 0, n: 0, lock: 0 };
            var sz = function(t) { var n = t.length; return n <= 2 ? 25 : n === 3 ? 23 : n === 4 ? 20.5 : n === 5 ? 18 : 15; }, kd = mix(['ume', 'sakura', 'ume', 'sakura', 'ume', 'sakura']);
            put(scene(560, 104, 'art/sg-mosen-8627f163.webp', K.T.map(function(c, k) { return '<button class="sk-c" data-k="' + k + '" aria-label="貝" style="' + at(X[k % 3] - 75, Y[Math.floor(k / 3)] - 65, 150, 130) + '"><span class="sk-s"><img class="sk-b" src="' + ART[C[Math.floor(Math.random() * 6)]] + '" alt="" style="transform:rotate(' + (Math.random() * 16 - 8).toFixed(1) + 'deg)"><img class="sk-o" src="' + ART[kd[c.p]] + '" alt=""><b style="font-size:' + u(sz(c.t)) + '">' + esc(c.t) + '</b></span></button>'; }).join('')) + '<div class="sg-text sk-t" aria-live="polite"><p class="sk-w">同じ意味の貝を、二枚ずつ</p><p class="sgs sk-m">一枚めくって、相手をさがします</p></div>');
            $$('.sk-c').forEach(function(b) { b.addEventListener('click', function() { turn(+b.getAttribute('data-k')); }); }); say();
        }
        function say() { count(of(K.got, 6, '組')); foot(K.n ? kan(K.n) + '手目<small class="sk-l">　' + (K.n <= MAX ? 'あと' + kan(MAX - K.n) + '手まで' : '十六手を過ぎました') + '</small>' : kan(MAX) + '手以内に、六組そろえる'); }
        function el(k) { return $('.sk-c[data-k="' + k + '"]'); }
        function face(k, on) { var b = el(k); if (!b) return; b.classList.toggle('open', on); b.setAttribute('aria-label', on ? K.T[k].t : '貝'); }
        function turn(k) {
            if (K.lock || K.T[k].got || (K.open.length === 1 && K.open[0] === k)) return; if (K.open.length === 2) { var o = K.open; K.open = []; o.forEach(function(x) { if (x !== k) face(x, false); }); }
            K.open.push(k); face(k, true); snd('shell'); buzz(12); if (K.open.length < 2) return; K.n++; var a = K.T[K.open[0]], b = K.T[K.open[1]];
            if (a.p !== b.p) { say(); return; }
            var p = K.L[a.p], pr = K.open.slice(); a.got = b.got = 1; K.got++; K.open = []; K.lock = 1; say(); later(function() { snd('good', .8); }, 220); pr.forEach(function(x) { el(x).classList.add('fit'); });
            $('.sk-w').innerHTML = esc(p.w) + '<i>＝</i>' + esc(p.a); $('.sk-m').innerHTML = EXPLAIN[p.q.id].meaning; splitGroupRubyIn($('.sk-t'));
            later(function() { pr.forEach(function(x) { el(x).classList.add('took'); }); K.lock = 0; if (K.got === 6) later(end, 900); }, 950);
        }
        function end() { var ok = K.n <= MAX; finish(ok, ok ? '六組、そろいました。' : '六組そろいましたが、手が多すぎました。', kan(K.n) + '手。' + (ok ? '' : '<span class="nobr">十六手以内でバッジです。</span>'), list('合わせた貝', K.L.map(function(p) { return [esc(p.w) + '　＝　' + esc(p.a), EXPLAIN[p.q.id].meaning]; }))); }
        def({ id: 'kai', song: 'audio/season-kai-8a8d62da.mp3', vol: .17, name: '貝合わせ', emoji: '🐚', icon: 'art/sg-kaii-447c9e7a.webp', from: 225, to: 303, cover: 'art/sg-kai-cover-4404162b.webp', alt: '緋毛氈に並べた蛤の貝', lead: '同じ意味の貝を、<br>二枚ずつ合わせる。', sub: '伏せた貝を二枚めくります。<br>十六手以内に、<span class="nobr">六組そろえましょう。</span>', need: '十六手以内に六組そろえる', done: '六組、そろえました', play: play });
    })();
    // ===== 曲水の宴 (1 to 14 April): a 文法 question while the cup comes down the stream on its wooden bird: the bird is the clock. Five cups; all five taken is the badge =====
    (function() {
        var Q, P = [[266.2,111.3,0.1722],[268.7,125.9,0.1774],[265.9,141.2,0.1829],[254.0,156.6,0.1883],[236.8,169.3,0.1929],[216.9,182.5,0.1976],[197.4,197.5,0.2029],[176.5,213.6,0.2087],[155.4,229.7,0.2145],[135.2,249.0,0.2213],[123.5,272.4,0.2297],[122.5,299.3,0.2393],[131.0,326.8,0.2491],[149.3,354.4,0.2589],[176.8,378.0,0.2674],[208.5,397.5,0.2743],[245.7,416.4,0.2811],[285.9,434.7,0.2876],[326.4,451.9,0.2938],[370.4,467.2,0.2992],[416.9,480.9,0.3041],[465.0,494.6,0.309],[512.2,508.9,0.3141],[562.3,525.4,0.32]], N = P.length, WAY = 'art/sg-tori-843540db.webp', img = null;
        function fits(q) { var s = q.sentence || '', t = plain(s); return q.options && q.options.length === 4 && (s.match(/\[\s*\]|\(\s*\)/g) || []).length === 1 && t.length <= 44 && !/<br|<u>|★/.test(s) && q.options.every(function(o) { return plain(o).length <= 9; }) && !!EXPLAIN[q.id]; }
        function play() { Q = { next: picker('Grammar', fits, asked('kyoku')), n: 0, got: 0, miss: [], away: false }; G.away = function(h) { Q.away = h; Q.last = 0; }; if (!img) { img = new Image(); img.src = WAY; } cup(); }
        function secs(q) { return Math.max(16, Math.min(30, 9 + .30 * (plain(q.sentence).length + plain(q.options.join('')).length))); }
        function cup() {
            var q = Q.q = Q.next(); if (!q) { finish(false, '杯が尽きました', '問題が足りません。'); return; } Q.n++; Q.on = 1; Q.t = -.05; Q.T = secs(q); Q.last = 0; Q.v = 1; Q.o = mix([0, 1, 2, 3]);
            put(scene(430, 264, 'art/sg-yarimizu-678f02eb.webp', '<canvas class="ks-b"></canvas>', .42) + '<div class="sg-text ks-t"><p class="ks-q">' + q.sentence.replace(/\[\s*\]|\(\s*\)/, '<span class="ks-k"></span>') + '</p><p class="ks-r">&#8203;</p></div><div class="sg-os">' + Q.o.map(function(i, k) { return '<button class="sg-o" data-k="' + k + '"><span>' + q.options[i] + '</span></button>'; }).join('') + '</div>');
            count(kan(Q.n) + 'の杯<small>／五</small>'); foot('杯が流れ過ぎるまでに、続きを選ぶ'); splitGroupRubyIn($('.sg-body')); $$('.sg-o').forEach(function(b) { b.addEventListener('click', function() { take(+b.getAttribute('data-k')); }); });
            Q.c = $('.ks-b'); var d = Math.min(3, window.devicePixelRatio || 1); Q.c.width = Q.c.height = 150 * d; Q.x = Q.c.getContext('2d'); Q.d = d; if (frame) cancelAnimationFrame(frame); frame = requestAnimationFrame(flow);
        }
        // the bird at t (0 to 1): the two pictures nearest to it, one fading into the other, on the way between their places
        function flow(now) {
            frame = 0; if (!G || !Q.c || !Q.c.isConnected) return; frame = requestAnimationFrame(flow); if (Q.away) { Q.last = 0; return; } if (Q.last) Q.t += Math.min(100, now - Q.last) / 1000 / Q.T * Q.v; Q.last = now;
            var c = Q.c, x = Q.x, t = Math.max(0, Math.min(1, Q.t)), a = t * (N - 1), i = Math.min(N - 2, Math.floor(a)), f = a - i, z = P[i][2] + (P[i + 1][2] - P[i][2]) * f, px = P[i][0] + (P[i + 1][0] - P[i][0]) * f, py = P[i][1] + (P[i + 1][1] - P[i][1]) * f, s = now / 1000;
            c.style.opacity = Math.max(0, Math.min(1, (Q.t + .05) / .05, (1.02 - Q.t) / .05)); c.style.left = u(px - 75); c.style.top = u(py - 75 + (calm() ? 0 : Math.sin(s * 1.7) * .7)); if (!calm()) c.style.transform = 'rotate(' + (Math.sin(s * 1.1) * 1.1).toFixed(2) + 'deg)';
            x.setTransform(Q.d, 0, 0, Q.d, 0, 0); x.clearRect(0, 0, 150, 150); if (!img.complete || !img.naturalWidth) return; var w = img.naturalWidth / 6;
            [[i, 1 - f], [i + 1, f]].forEach(function(r) { var k = z / P[r[0]][2] * 140; x.globalAlpha = r[1]; x.globalCompositeOperation = 'lighter'; x.drawImage(img, r[0] % 6 * w, Math.floor(r[0] / 6) * w, w, w, 75 - k / 2, 75 - k / 2, k, k); });
            x.globalAlpha = 1; x.globalCompositeOperation = 'destination-over'; var r = 330 * z, g = x.createRadialGradient(75, 88, r * .25, 75, 88, r); g.addColorStop(0, 'rgba(18,34,36,.42)'); g.addColorStop(1, 'rgba(18,34,36,0)'); x.fillStyle = g; x.fillRect(0, 0, 150, 150);
            if (Q.on && Q.t >= 1) take(-1);
        }
        function take(k) {
            if (!Q.on) return; Q.on = 0; var q = Q.q, i = k < 0 ? -1 : Q.o[k], ok = i === q.correct, late = i < 0; $('.sg-os').classList.add('done'); $$('.sg-o').forEach(function(b, j) { if (Q.o[j] === q.correct) b.classList.add('ok'); else if (j === k) b.classList.add('no'); });
            var g = $('.ks-k'); g.innerHTML = q.options[q.correct]; g.classList.add(ok ? 'in' : 'out'); splitGroupRubyIn(g);
            if (late) noteAsked(q); else answered(q, q.options[i], ok); if (ok) { Q.got++; snd('drip'); later(function() { snd('good', .8); }, 160); buzz(20); } else { Q.miss.push(q); snd('soft'); buzz([30, 40, 30]); } Q.v = 3.4;
            $('.ks-r').textContent = ok ? kan(Q.got) + '杯目を、いただきました' : late ? '杯は、流れていきました' : '杯は、取れませんでした'; after(function() { return buildExplanation(q, q.options[late ? q.correct : i], ok || late); }, Q.n === 5 ? end : cup, Q.n === 5 ? '宴の終わり' : '次の杯');
        }
        function end() { var ok = Q.got === 5, L = Q.miss; finish(ok, ok ? '五つの杯、すべて。' : kan(Q.got) + 'つの杯を、いただきました。', ok ? '杯が前を過ぎる前に、<span class="nobr">五つとも答えました。</span>' : '五つとも取ると、<span class="nobr">今年のバッジです。</span>', list('流れていった杯', L.map(function(q) { return [q.options[q.correct], filled(q, q.correct)]; }))); }
        def({ id: 'kyoku', song: 'audio/season-kyoku-c20b2967.mp3', vol: .19, name: '曲水の宴', emoji: '🍶', icon: 'art/sg-torii-9a7ccd0f.webp', from: 401, to: 414, cover: 'art/sg-kyoku-cover-6f50f5e0.webp', art: [WAY, 'art/sg-yarimizu-678f02eb.webp'], alt: '桜の下の遣水を、杯をのせた木の鳥が流れてくる', lead: '杯が流れ過ぎるまでに、<br>文の続きを選ぶ。', sub: '平安の人は、杯が来る前に<span class="nobr">歌を一首よみました。</span><br>ここでは、文法の問題を一つ。', need: '五つの杯をすべて取る', done: '五つの杯を、すべて取りました', play: play });
    })();

    // ===== 花合わせ (15 to 30 April): 花札 on a cushion: words that go together (耳を ＋ 澄ます). A card of the hand on a card of the field; the pair that fits comes into flower. All six with one
    // mistake at most. P: the word, its verb, what it means, and verbs of this list it could take as well (never dealt together) =====
    (function() {
        var P = [
            ['耳を', '澄ます', '注意を集中して、よく聞こうとする', 'そろえる'], ['足を', '運ぶ', 'わざわざ出かけて行く', 'そろえる'], ['愚痴を', 'こぼす', '言ってもしかたのない不満を、人に言う', '吐く'], ['工夫を', '凝らす', 'いろいろと考えて、よいものにする'],
            ['知恵を', '絞る', '苦労して、よい考えを出す', 'つける 凝らす'], ['腰を', '抜かす', '驚いて、立てなくなる', '上げる かける'], ['肩を', 'すくめる', '困ったときや、あきれたときのしぐさ'], ['首を', 'かしげる', 'おかしいと思って考える', 'すくめる 振る'],
            ['眉を', 'ひそめる', '不快に思って、顔をしかめる', '上げる'], ['口を', 'つぐむ', '黙って、何も言わない', 'そろえる つける'], ['息を', 'のむ', '驚いて、一瞬、息を止める', '吐く 凝らす 切らす つく'], ['目を', '背ける', '見ていられなくて、視線をそらす', '凝らす つける'],
            ['手を', '差し伸べる', '困っている人を助けようとする', '打つ つける 上げる 振る'], ['胸を', 'なで下ろす', 'ほっと安心する', '打つ 突く'], ['頭を', '抱える', 'どうすればよいか分からず、悩む', '振る 絞る かしげる 上げる'], ['注目を', '浴びる', '多くの人に見られる', '呼ぶ'],
            ['誤解を', '招く', '間違って受け取られる原因になる', '呼ぶ 抱く'], ['反感を', '買う', 'したことのために、嫌われる', '抱く 招く 呼ぶ 示す'], ['拍車を', 'かける', '物事の進み方を、さらに速くする'], ['終止符を', '打つ', '続いてきたことを終わりにする'],
            ['見切りを', 'つける', '見込みがないと考えて、やめる'], ['約束を', '果たす', '言ったとおりに行う', '破る'], ['本領を', '発揮する', 'もともと持っている力を、十分に出す'], ['話題を', '呼ぶ', '多くの人の評判になる', '振る 投げる'],
            ['意表を', '突く', '相手が思ってもいないことをする'], ['暇を', '持て余す', 'することがなくて困る'], ['難色を', '示す', '賛成できないという態度を見せる'], ['機嫌を', '損ねる', '相手を不愉快にさせる'],
            ['足並みを', 'そろえる', '多くの人が、同じように行動する'], ['一線を', '画する', 'はっきりと区別する', '保つ'], ['采配を', '振る', '先に立って、人に指図する'], ['有終の美を', '飾る', '最後までやり通して、立派に終える'],
            ['弱音を', '吐く', '意気地のないことを言う', 'こぼす'], ['しびれを', '切らす', '待ちきれなくなる'], ['途方に', '暮れる', 'どうしてよいか分からなくなる'], ['窮地に', '陥る', '苦しい立場に置かれる'],
            ['軌道に', '乗る', '物事が順調に進むようになる'], ['念頭に', '置く', 'いつも忘れずに考える'], ['棚に', '上げる', '自分に都合の悪いことには触れない', '置く'], ['水に', '流す', '過去のもめごとを、なかったことにする', '浸る 投げる'],
            ['余韻に', '浸る', 'あとに残る味わいを楽しむ'], ['火花を', '散らす', '互いに激しく争う'], ['しのぎを', '削る', '互いに激しく争う'], ['くぎを', '刺す', '問題にならないよう、前もって強く言っておく', '打つ'],
            ['さじを', '投げる', '見込みがないと、あきらめる'], ['お茶を', '濁す', 'いい加減なことを言って、その場をごまかす', 'のむ かける 運ぶ'], ['油を', '売る', '仕事を怠けて、むだ話などをする', 'かける 切らす 買う 絞る'], ['猫を', 'かぶる', '本性を隠して、おとなしく見せる', '抱える 抱く 買う'],
            ['さばを', '読む', '数をごまかす', '売る 買う'], ['太鼓判を', '押す', '間違いないと保証する'], ['声援を', '送る', '応援の言葉をかける', '浴びる'], ['沈黙を', '破る', '黙っていた状態を終わらせる', '保つ'],
            ['均衡を', '保つ', 'つり合いのとれた状態を続ける', '破る'], ['食欲を', 'そそる', '食べたい気持ちを起こさせる'], ['疑念を', '抱く', '疑わしいと思う', '招く 呼ぶ 示す'], ['便宜を', '図る', '相手に都合のよいように取り計らう']
        ];
        var FL = ['ume', 'sakura', 'fuji', 'ayame', 'susuki', 'momiji'], FN = { ume: '梅', sakura: '桜', fuji: '藤', ayame: '菖蒲', susuki: '芒', momiji: '紅葉' }, FA = { ume: 'art/sg-hf-ume-1e1c69e2.webp', sakura: 'art/sg-hf-sakura-95643b9f.webp', fuji: 'art/sg-hf-fuji-b9dc0f5f.webp', ayame: 'art/sg-hf-ayame-61b62424.webp', susuki: 'art/sg-hf-susuki-a63d5eaa.webp', momiji: 'art/sg-hf-momiji-727a06fe.webp' }, X = [52.5, 147.5, 242.5, 337.5], H;
        function clash(a, b) { return a[1] === b[1] || (' ' + (a[3] || '') + ' ').indexOf(' ' + b[1] + ' ') >= 0; }
        function deal() {
            var old = asked('hana'), L = mix(P).sort(function(a, b) { return (old[a[0]] ? 1 : 0) - (old[b[0]] ? 1 : 0); }), o = [];
            for (var i = 0; i < L.length && o.length < 7; i++) if (!o.some(function(x) { return clash(x, L[i]) || clash(L[i], x); })) o.push(L[i]);
            return o;          // the seventh: only its verb lies on the field
        }
        function sz(t) { var n = t.length; return n <= 2 ? 25 : n === 3 ? 24 : n === 4 ? 20.5 : 17; }
        function card(t, k, x, y, cls) { return '<button class="hn-c ' + cls + '" data-k="' + k + '" style="' + at(x - 40, y - 65, 80, 130) + ';--r:' + (Math.random() * 3.4 - 1.7).toFixed(2) + 'deg"><img class="hn-i" src="art/sg-fuda-36aecaef.webp" alt=""><b style="font-size:' + u(sz(t)) + '">' + t + '</b></button>'; }
        function play() {
            var L = deal(); var S = load(), R = rec(S, 'hana'); L.slice(0, 6).forEach(function(p) { R.d.push(p[0]); }); if (R.d.length > 40) R.d.splice(0, R.d.length - 40); save(S);
            H = { L: L, hand: [0, 1, 2, 3], deck: [4, 5], sel: -1, got: 0, bad: 0, lock: 0, fl: mix(FL), won: [], wrong: {} }; var F = mix([0, 1, 2, 3, 4, 5, 6]);
            put(scene(560, 92, 'art/sg-zabuton-c3f14480.webp', F.map(function(p, k) { return card(L[p][1], p, X[k % 4], k < 4 ? 74 : 216, 'fd'); }).join('') + '<span class="hn-d" style="' + at(X[3] - 42, 216 - 66, 86, 136) + '"><img src="art/sg-yama-423c1a2f.webp" alt="山札"></span>' + H.hand.map(function(p, k) { return card(L[p][0], p, X[k], 487, 'hd'); }).join('') + '<div class="hn-pr"></div>') + '<div class="sg-text hn-t" aria-live="polite"><p class="sk-w">手の札と、合う言葉を重ねる</p><p class="sgs sk-m">下の札を一枚えらんで、上の札にふれます</p></div>');
            bind(); say();
        }
        function bind() { $$('.hn-c').forEach(function(b) { if (b._b) return; b._b = 1; b.addEventListener('click', function() { var k = +b.getAttribute('data-k'); if (b.classList.contains('hd')) pick(b, k); else lay(b, k); }); }); }
        function say() { count(of(H.got, 6, '組')); foot(H.bad ? 'お手つき' + kan(H.bad) + '回' : 'お手つきは、一回まで'); }
        function pick(b, k) { if (H.lock) return; H.sel = H.sel === k ? -1 : k; $$('.hn-c.hd').forEach(function(x) { x.classList.toggle('up', +x.getAttribute('data-k') === H.sel); }); snd('paper', .7); }
        function lay(b, k) {
            if (H.lock) return; if (H.sel < 0) { $$('.hn-c.hd').forEach(function(x) { x.classList.remove('nod'); void x.offsetWidth; x.classList.add('nod'); }); return; }
            var h = $('.hn-c.hd[data-k="' + H.sel + '"]'), p = H.L[H.sel];
            if (k !== H.sel) { H.bad++; H.wrong[H.sel] = 1; snd('soft'); buzz([30, 40, 30]); b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); h.classList.remove('no'); void h.offsetWidth; h.classList.add('no'); $('.sk-w').innerHTML = esc(p[0]) + '<i>？</i>' + esc(H.L[k][1]); $('.sk-m').textContent = 'この二つは、一緒に使いません'; say(); return; }
            H.lock = 1; H.sel = -1; H.got++; var f = H.fl[H.got - 1], slot = +h.style.left.replace(/[^\d.]/g, '') || 0, x0 = h.style.left, pr = $('.hn-pr'); snd('wood'); buzz(20);
            [[h, 128, -4], [b, 226, 3.5]].forEach(function(q) { q[0].classList.remove('up', 'no', 'nod'); q[0].classList.add('mv'); q[0].style.left = u(q[1] - 40 - (q[1] < 195 ? 5 : -5)); q[0].style.top = u(350 - 65); q[0].style.setProperty('--r', q[2] + 'deg'); });
            later(function() {
                [h, b].forEach(function(q) { q.classList.add('bl'); q.querySelector('.hn-i').src = FA[f]; }); snd('good', .9); petals(f); H.won.push([p, f]);
                $('.sk-w').innerHTML = esc(p[0]) + esc(p[1]); $('.sk-m').textContent = p[2]; say(); foot(FN[f] + 'が咲きました');
            }, 330);
            later(function() {
                [h, b].forEach(function(q) { q.classList.add('go2'); }); later(function() { h.remove(); b.remove(); }, 480);
                if (H.deck.length) { var n = H.deck.shift(); $('.sg-in').insertAdjacentHTML('beforeend', card(H.L[n][0], n, X[3], 216, 'hd new')); var c = $('.hn-c.hd.new'); bind(); void c.offsetWidth; c.classList.add('mv'); c.classList.remove('new'); c.style.left = x0; c.style.top = u(487 - 65); snd('paper'); if (!H.deck.length) $('.hn-d').classList.add('none'); }
                H.lock = 0; say(); if (H.got === 6) later(end, 700);
            }, 2300);
        }
        function petals(f) { if (calm()) return; var pr = $('.hn-pr'), h = ''; for (var i = 0; i < 16; i++) h += '<i style="' + at(95 + Math.random() * 200, 290 + Math.random() * 90) + ';--x:' + (Math.random() * 90 - 45).toFixed(0) + 'px;--y:' + (30 + Math.random() * 70).toFixed(0) + 'px;--a:' + (Math.random() * 360).toFixed(0) + 'deg;--d:' + (Math.random() * .35).toFixed(2) + 's;--c:' + { ume: '#c22f3d', sakura: '#f3c3cd', fuji: '#a987d6', ayame: '#4a4fae', susuki: '#e9d59a', momiji: '#d2542c' }[f] + '"></i>'; pr.innerHTML = h; }
        function end() { var ok = H.bad <= 1; finish(ok, ok ? '六つの花が咲きました。' : '六つの花が咲きました。', ok ? (H.bad ? 'お手つきは、一回だけでした。' : 'お手つきなしでした。') : 'お手つき' + kan(H.bad) + '回。<span class="nobr">一回までで、バッジです。</span>', list('咲いた花', H.won.map(function(w) { return [w[0][0] + w[0][1], FN[w[1]] + '　' + w[0][2]]; }))); }
        def({ id: 'hana', song: 'audio/season-hana-d3d9794d.mp3', vol: .19, name: '花合わせ', emoji: '🌸', icon: 'art/sg-hanai-2c45b14d.webp', from: 415, to: 430, cover: 'art/sg-hana-cover-e4183163.webp', alt: '座布団に並べた花の札', lead: '合う言葉を重ねて、<br>花を咲かせる。', sub: '「耳を」には「澄ます」。<span class="nobr">よく一緒に使う言葉を、</span><span class="nobr">手の札と場の札から合わせます。</span>', need: '間違い一回以内でそろえる', done: '六つの花を咲かせました', play: play, pairs: P, clash: clash });
    })();

    // ----- ホーム: one line on those days; the badges -----
    function home() {
        return GAMES.filter(now).map(function(d) { var R = rec(load(), d.id); return '<div class="hm-lines kr-home sg-home"><button class="hm-line" data-g="' + d.id + '"><b>' + d.name + '</b><img class="kr-ic sg-ic" src="' + d.icon + '" alt="" width="34" height="34"><span>' + (daysLeft(d) ? lastDay(d) + 'まで' : '今日まで') + '</span><i>' + (R.w ? '獲得' : '遊ぶ') + '</i><u>›</u></button></div>'; }).join('');
    }
    function bindHome() { [].forEach.call(document.querySelectorAll('.sg-home .hm-line'), function(b) { b.addEventListener('click', function() { open(b.getAttribute('data-g')); }); }); }
    function badges() { var S = load(), y0 = year(), o = []; Object.keys(S.y).sort().forEach(function(y) { GAMES.forEach(function(d) { var R = S.y[y][d.id]; if (R && R.w && !(+y === y0 && now(d))) o.push(badge(d, y, R)); }); }); GAMES.filter(now).forEach(function(d) { o.push(badge(d, y0, rec(S, d.id))); }); return o; }
    var CSS = "#sg-view { --fuku: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 48 48'%3E%3Cpath d='M19.85 6.89 20.2 8.11H43.34C43.95 8.11 44.39 7.89 44.48 7.41C42.77 5.84 39.94 3.61 39.94 3.61L37.45 6.89ZM22.04 11.99V22.3H22.91C25.27 22.3 26.71 21.56 26.71 21.21V20.29H36.49V21.86H37.36C39.8 21.86 41.33 21.07 41.33 20.9V13.52C42.25 13.35 42.64 13.09 42.95 12.74L38.58 9.46L36.31 11.99H27.14L22.04 10.03ZM26.71 19.07V13.22H36.49V19.07ZM24.65 33.04H29.24V39.89H24.65ZM24.65 31.81V25.53H29.24V31.81ZM38.36 33.04V39.89H33.74V33.04ZM38.36 31.81H33.74V25.53H38.36ZM4.18 12.34 4.57 13.57H13.78C11.86 18.89 7.58 25.53 3 29.89L3.39 30.29C5.44 29.11 7.5 27.62 9.42 25.96V44.43H10.29C12.69 44.43 14.26 43.25 14.26 42.95V22.34C15.22 23.87 16.14 25.79 16.4 27.45C18.11 28.76 19.77 27.84 19.98 26.27V44.26H20.81C23.21 44.26 24.65 43.38 24.65 43.08V41.16H38.36V43.95H39.19C41.68 43.95 43.25 43.04 43.25 42.77V25.88C44.26 25.75 44.69 25.44 45 25.05L40.55 21.64L38.19 24.31H25.14L19.98 22.3V25.48C19.77 23.96 18.24 22.12 14.53 20.9C16.32 18.85 17.84 16.67 18.98 14.66C19.98 14.53 20.51 14.44 20.9 14.05L16.75 9.72L14.26 12.08V5.31C15.4 5.14 15.75 4.7 15.84 4.09L9.59 3.57V12.34Z' fill='%23000' /%3E%3C/svg%3E\"); }\nbody.sg-on { overflow: hidden; }\n#sg-view { position: fixed; inset: 0; z-index: 1200; display: none; flex-direction: column; background: var(--bg-paper, #fff); color: var(--text-main); --kei: #dcdfe4; --ai: #24507f; --shu: #c0392b; --sub: var(--text-sub); --u: 1px; }\nhtml.dark #sg-view { --kei: #363b44; --ai: #8fb8e6; --shu: #ef8a7c; }\n#sg-view.dark-g, html.dark #sg-view.dark-g { background: var(--gbg); color: #f1ebde; --text-main: #f1ebde; --sub: #c3b9a8; --kei: rgba(241,235,222,.22); --ai: #a9c9ef; --shu: #f09a86; }\n#sg-view.on { display: flex; } #sg-view * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }\n#sg-view, #sg-view b, #sg-view button, #sg-view span, #sg-view p, #sg-view h3, #sg-view i, #sg-view em, #sg-view ruby, #sg-view li, #sg-view div { font-family: var(--mincho, serif); } #sg-view rt, #sg-view small, #sg-view .sgs { font-family: var(--sans, sans-serif); } #sg-view button { cursor: pointer; } #sg-view i, #sg-view em { font-style: normal; }\n.sg-head { flex: none; position: relative; z-index: 4; display: flex; align-items: center; gap: 14px; height: calc(54px + env(safe-area-inset-top, 0px)); padding: env(safe-area-inset-top, 0px) 16px 0; border-bottom: 1px solid var(--kei); } .sg-x { background: none; color: inherit; } .sg-head b { font-size: 1.05rem; font-weight: 600; } .sg-n { margin-left: auto; font-size: 1rem; } .sg-n small { font-size: .8rem; opacity: .75; }\n.sg-mu { flex: none; display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; margin: 0 -8px 0 -4px; padding: 0; border: 0; background: none; color: var(--ai); } .sg-mu[hidden], .sg-mu .sg-off { display: none; } .sg-mu.off { color: var(--sub); } .sg-mu.off .sg-off { display: inline; }\n.sg-body { flex: 1; min-height: 0; display: flex; flex-direction: column; overflow-y: auto; -webkit-overflow-scrolling: touch; }\n.sg-foot { flex: none; position: relative; z-index: 4; display: flex; align-items: stretch; min-height: calc(62px + env(safe-area-inset-bottom, 0px)); padding-bottom: env(safe-area-inset-bottom, 0px); border-top: 1px solid var(--kei); background: var(--bg-paper, #fff); } .dark-g .sg-foot { background: var(--gbg); }\n.sg-foot button { flex: 1; min-height: 62px; border: 0; border-radius: 0; background: none; color: var(--ai); font-size: 1.16rem; font-weight: 600; letter-spacing: .06em; } .sg-foot button + button { border-left: 1px solid var(--kei); } .sg-foot button.sub { flex: .8; color: var(--text-main); font-weight: normal; font-size: 1rem; } .sg-foot button:disabled { opacity: .35; }\n.sg-foot.say { align-items: center; justify-content: center; padding-left: 16px; padding-right: 16px; } .sg-foot.say span { font-size: .95rem; color: var(--sub); text-align: center; text-wrap: balance; word-break: auto-phrase; }\n.sg-scene { position: relative; flex: none; width: 100%; overflow: hidden; touch-action: manipulation; -webkit-user-select: none; user-select: none; } .sg-in { position: relative; width: calc(var(--u)*390); margin: 0 auto; } .sg-scene img { -webkit-user-drag: none; pointer-events: none; } .sg-bg { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }\n.sg-cover { flex: none; width: 100%; height: min(46vh, 300px); overflow: hidden; } .sg-cover img { display: block; width: 100%; height: 100%; object-fit: cover; } @media (min-width: 620px) { .sg-cover { height: 340px; } }\n.sg-page { width: 100%; max-width: 480px; margin: 0 auto; padding: 24px 16px 22px; } .sg-page p { margin: 0; text-align: center; text-wrap: balance; word-break: auto-phrase; } .sg-lead { font-size: 1.36rem; font-weight: 600; line-height: 1.75; } .sg-page .sg-sub { margin-top: 10px; font-size: .98rem; line-height: 1.8; color: var(--sub); } .sg-page .sg-when { margin-top: 10px; font-size: .9rem; color: var(--shu); }\n.sg-mark { font-size: 1.7rem; font-weight: 600; line-height: 1.6; } .sg-mark.won { color: var(--shu); }\n.sg-badge { display: flex; align-items: center; gap: 14px; margin-top: 20px; padding: 14px 0; border: solid var(--kei); border-width: 1px 0; text-align: left; } .sg-medal { flex: none; width: 56px; } .sg-medal > * { width: 56px !important; height: 56px !important; margin: 0 !important; } .sg-badge b, .sg-badge small { display: block; } .sg-badge b { font-size: 1.02rem; font-weight: 600; } .sg-badge small { margin-top: 3px; font-size: .84rem; line-height: 1.5; color: var(--sub); text-wrap: pretty; word-break: auto-phrase; }\n.sg-page h3 { display: flex; align-items: baseline; gap: 10px; margin: 24px 0 0; padding-bottom: 8px; border-bottom: 1px solid var(--kei); font-size: 1.05rem; font-weight: 600; } .sg-page h3 small { font-size: .8rem; font-weight: normal; color: var(--sub); }\n.sg-list { list-style: none; margin: 0; padding: 0; } .sg-list li { padding: 11px 0; border-bottom: 1px solid var(--kei); line-height: 1.7; } .sg-list b { display: block; font-size: 1.05rem; font-weight: 600; } .sg-list span { font-size: .92rem; color: var(--sub); text-wrap: pretty; } .sg-list .sg-fill { display: inline; color: var(--shu); font-size: inherit; }\n.sg-text { flex: 1 0 auto; display: flex; flex-direction: column; justify-content: center; width: 100%; max-width: 480px; margin: 0 auto; padding: 10px 16px; text-align: center; } .sg-text p { margin: 0; text-wrap: balance; word-break: auto-phrase; }\n.sg-o { display: flex; align-items: center; justify-content: center; min-height: 54px; padding: 6px 10px; border: 0; background: none; color: inherit; font-size: 1.12rem; font-weight: 500; line-height: 1.5; } .sg-os { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid var(--kei); } .sg-os .sg-o { border-top: 1px solid var(--kei); } .sg-os .sg-o:nth-child(2n) { border-left: 1px solid var(--kei); } .sg-os.one { grid-template-columns: 1fr; } .sg-os.one .sg-o { border-left: 0; justify-content: flex-start; text-align: left; }\n.sg-o.ok { color: var(--ok, #2f6b45); font-weight: 600; } .sg-o.no { color: var(--shu); text-decoration: line-through; } .sg-os.done .sg-o:not(.ok):not(.no) { opacity: .45; } html.dark #sg-view, #sg-view.dark-g { --ok: #8fd0a0; }\n.sg-sheet { position: absolute; left: 0; right: 0; bottom: 0; z-index: 9; display: flex; flex-direction: column; max-width: 560px; max-height: 76%; margin: 0 auto; background: var(--bg-paper, #fff); color: var(--text-main); border-radius: 4px 4px 0 0; box-shadow: 0 -6px 30px rgba(0,0,0,.4); animation: sg-up .24s ease-out; } .sg-sheet[hidden] { display: none; } @keyframes sg-up { from { transform: translateY(40px); opacity: 0; } }\n#sg-view.dark-g .sg-sheet { --text-main: #1b1b1b; --text-sub: #5b5b60; --kei: #dcdfe4; color: #1b1b1b; } html.dark #sg-view.dark-g .sg-sheet { --text-main: #e8ebef; --text-sub: #a9b0ba; --kei: #363b44; color: #e8ebef; }\n.sg-sh { flex: none; display: flex; align-items: center; justify-content: space-between; padding: 10px 14px 8px 18px; border-bottom: 1px solid var(--border-light, #dcdcdf); } .sg-sh b { font-size: 1.05rem; font-weight: 600; } .sg-sb { overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 0 0 calc(12px + env(safe-area-inset-bottom, 0px)); } #sg-view .sg-sb .ka { margin: 0; border: 0; border-radius: 0; box-shadow: none; } .sg-sb .gx-links { display: none; }\n#sg-view .sg-sb *, #sg-view .sg-sb { font-family: inherit; } .hm-line > .sg-ic { width: 34px; height: 34px; object-fit: contain; }\n#sg-view[data-g=\"mame\"] { --gbg: #1a110b; } .mm-t { flex: none; width: 100%; max-width: 480px; margin: 0 auto; padding: 0 16px 10px; position: relative; } .mm-t.gone { transition: opacity .5s; opacity: 0; } #sg-view[data-g=\"mame\"] .sg-scene::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 34%; background: linear-gradient(rgba(26,17,11,0), #1a110b); }\n.mm-t p { margin: 0; text-align: center; } .mm-w { font-size: 1.55rem; font-weight: 600; letter-spacing: .05em; line-height: 1.5; } .mm-r { margin: 1px 0 9px !important; font-size: .82rem; color: var(--sub); }\n.mm-p { position: relative; display: flex; flex-direction: column; justify-content: center; width: 100%; min-height: 80px; margin: 0 0 7px; padding: 5px 14px; border: 0; border-radius: 3px; background: #f5efe1; color: #1f1a16; box-shadow: 0 2px 6px rgba(0,0,0,.5); font-size: .95rem; font-weight: 500; line-height: 1.5; text-align: left; transition: background-color .25s, transform .25s; text-wrap: pretty; word-break: auto-phrase; } .mm-p u { text-decoration: none; border-bottom: 1.5px solid #24507f; }\n.mm-p em { display: block; color: #a3231a; font-size: .9rem; font-weight: 600; line-height: 1.45; animation: mm-in .3s ease-out; } @keyframes mm-in { from { opacity: 0; } } .mm-p.hit { background: #cfc2aa; color: #5f554a; } .mm-p.hit:nth-of-type(2n) { transform: rotate(-.7deg) translateX(-3px); } .mm-p.hit:nth-of-type(2n+1) { transform: rotate(.6deg) translateX(4px); } .mm-p.hit u { border-bottom: 0; text-decoration: line-through; text-decoration-color: #c0392b; text-decoration-thickness: 2px; }\n.mm-p.fuku { background: #f7e3a6; box-shadow: 0 0 0 1px #d9a83c, 0 2px 10px rgba(240,190,80,.35); } .mm-p.fuku::after { content: ''; position: absolute; right: 10px; top: 50%; width: 26px; height: 26px; margin-top: -13px; background: #b3862c; -webkit-mask: var(--fuku) center/contain no-repeat; mask: var(--fuku) center/contain no-repeat; } .mm-p.fuku { padding-right: 46px; } .mm-p.oops { animation: sg-no .32s; } @keyframes sg-no { 25% { transform: translateX(-6px); } 60% { transform: translateX(5px); } }\n.mm-b { position: absolute; left: -7px; top: -9px; z-index: 6; width: 15px; height: 19px; background: url(art/sg-mame-092105e6.webp) calc(var(--k) * 20%) 0 / 600% 100% no-repeat; filter: drop-shadow(0 2px 2px rgba(0,0,0,.5)); pointer-events: none; }\n.sk-c { position: absolute; padding: 0; border: 0; background: none; } .sk-s { position: absolute; inset: 0; display: block; transition: transform .3s; } .sk-s img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; } .sk-o, .sk-s b { opacity: 0; } .sk-c b { position: absolute; left: 0; right: 0; top: 50%; transform: translateY(-54%); line-height: 1; font-weight: 600; color: #1d130c; text-align: center; text-shadow: 0 0 6px rgba(255,228,150,.7); white-space: nowrap; }\n.sk-c.open .sk-b { opacity: 0; } .sk-c.open .sk-o, .sk-c.open b { opacity: 1; } .sk-c .sk-b, .sk-c .sk-o, .sk-c b { transition: opacity 0s .11s; } .sk-c .sk-s { animation: sk-b .24s; } .sk-c.open .sk-s { animation: sk-f .24s; } @keyframes sk-f { 50% { transform: scaleX(.06) translateY(-4%); } } @keyframes sk-b { 50% { transform: scaleX(.06) translateY(-4%); } }\n.sk-c.fit .sk-s { transform: scale(1.07); } .sk-c.took { transition: opacity .5s, transform .5s; opacity: 0; transform: translateY(14%); pointer-events: none; } .sk-t { min-height: 104px; } .sk-w { font-size: 1.36rem; font-weight: 600; line-height: 1.5; } .sk-w i { padding: 0 .45em; color: var(--shu); } .sk-m { font-size: .9rem; line-height: 1.6; color: var(--sub); } .sk-t p.sk-m { margin-top: 4px; } #sg-view .sk-l { font-size: .84rem; }\n.ks-b { position: absolute; width: calc(var(--u)*150); height: calc(var(--u)*150); opacity: 0; will-change: left, top; } #sg-view[data-g=\"kyoku\"] .sg-scene { box-shadow: 0 1px 0 var(--kei); }\n.ks-t { position: relative; min-height: 140px; } .ks-q { font-size: 1.16rem; font-weight: 500; line-height: 1.95; } .ks-k { display: inline-block; min-width: 4.6em; border-bottom: 1.5px solid var(--ai); line-height: 1.3; min-height: 1.3em; vertical-align: baseline; } .ks-k.in { color: var(--ok, #2f6b45); font-weight: 600; } .ks-k.out { color: var(--shu); font-weight: 600; }\n.sg-text .ks-r { margin-top: 2px; min-height: 1.6em; line-height: 1.6; font-size: .9rem; color: var(--sub); } #sg-view[data-g=\"kyoku\"] .sg-os { flex: none; border-top: 0; }\n.hn-c { position: absolute; padding: 0; border: 0; background: none; transform: rotate(var(--r)); transition: transform .18s, opacity .4s; } .hn-i { position: absolute; inset: 0; width: 100%; height: 100%; filter: drop-shadow(1px 3px 3px rgba(12,6,30,.5)); } #sg-view .hn-c b { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; writing-mode: vertical-rl; color: #1b1514; font-weight: 600; letter-spacing: .04em; line-height: 1; }\n.hn-c.hd { z-index: 2; } .hn-c.up { transform: translateY(-11%) rotate(0) scale(1.05); } .hn-c.mv { z-index: 3; transition: left .3s ease-out, top .3s ease-out, transform .3s, opacity .45s; } #sg-view .hn-c.bl b { transform: scale(.86); color: #fbf3df; text-shadow: 0 1px 1px rgba(90,10,6,.5); } .hn-c.bl { animation: hn-b .5s; } @keyframes hn-b { 0% { transform: rotate(var(--r)) scaleX(.1); } 60% { transform: rotate(var(--r)) scale(1.08); } } .hn-c.go2 { opacity: 0; } .hn-c.new { transition: none; } .hn-c.no { animation: sg-no .32s; } .hn-c.nod { animation: hn-n .4s; } @keyframes hn-n { 40% { transform: translateY(-7%); } }\n.hn-d { position: absolute; transition: opacity .4s; } .hn-d img { width: 100%; height: 100%; } .hn-d.none { opacity: 0; } .hn-t { min-height: 92px; } .hn-pr i { position: absolute; z-index: 4; width: 9px; height: 7px; border-radius: 80% 20% 70% 30%; background: var(--c); opacity: 0; animation: hn-p 1.6s var(--d) ease-out; } @keyframes hn-p { 0% { opacity: 0; } 15% { opacity: 1; } 100% { opacity: 0; transform: translate(var(--x),var(--y)) rotate(var(--a)); } }";
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    return { open: open, free: free, isFree: function() { return !!FREE; }, on: isOn, deep: function() { return 1 + (G ? 1 : 0) + ($('.sg-sheet').hidden ? 0 : 1); }, back: back, home: function() { return real(home); }, bindHome: bindHome, badges: function() { return real(badges); }, list: GAMES.map(function(d) { return { id: d.id, name: d.name, icon: d.icon, from: d.from }; }) };
})();
