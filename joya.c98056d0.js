// ===== 除夜の鐘: a game for the last night of the year only (window.MogiJoya) =====
// A temple bell in the snow, a string of 108 beads round a question you have missed before. Each right answer is one stroke of the bell and one bead alight;
// a missed one comes back a little later. A hundred and seven are rung in the old year; the hundred and eighth waits until midnight, as at the temples, and with
// it the night turns into the first morning (the badge 除夜の鐘 of that year: cat 'event', one-off).
// Open on 31 December; until 3 January for whoever has begun. On the 30th 試し撞き: three strokes that count for nothing (their answers do).
// The questions: 漢字読み, 表記, 語形成, 文脈規定, 言い換え類義, 用法 and 文法 with four choices. First those of the 誤答ノート (the ones missed most often come sooner),
// then those missed at any time, then answered ones, then new ones. Every answer goes into the 成績 like one of 誤答の復習 (recordAttempt, mode practice).
// Kept in jlptJoya: { v: 1, y: { 2026: { n: strokes, d: [ids answered right], m: { id: times missed tonight }, end: when the last one rang } } }.
// Pictures (made by script, path traced): art/joya-ushiro the belfry and the night behind, -kane the bell, -shumoku the beam and its ropes, the same three -a (朝) in the
// first light, -tama the beads, -fusa the tassel, art/kane the small bell of ホーム. The snow is drawn here. The sound (audio/joya, made by script: README › The sound of 除夜の鐘) follows 設定 › 効果音.
window.MogiJoya = (function() {
    var KEY = 'jlptJoya', ALL = 108, TRY = 3, view = null, G = null, tick = 0, art = '', $ = function(s) { return view.querySelector(s); };
    var TYPES = { 'Kanji Reading': 1, 'Orthography': 1, 'Word Formation': 1, 'Context': 1, 'Paraphrases': 1, 'Usage': 1, 'Grammar': 1 };
    var ART = { m: 'art/joya-michi-48c14225.webp', u: 'art/joya-ushiro-4a1b0960.webp', k: 'art/joya-kane-47bb075c.webp', s: 'art/joya-shumoku-5de63e73.webp', au: 'art/joya-ushiro-a-b4806fe7.webp', ak: 'art/joya-kane-a-f1ee1608.webp', as: 'art/joya-shumoku-a-46723ec1.webp', t: 'art/joya-tama-4fc2a8a0.webp', f: 'art/joya-fusa-ea9fd902.webp' }, SND = 'audio/joya-c8c07a65.mp3';

    // ----- when, and what is kept -----
    function md(d) { return (d.getMonth() + 1) * 100 + d.getDate(); }
    function year() { var d = new Date(); return d.getFullYear() - (d.getMonth() === 0 ? 1 : 0); }          // the year that ends
    // From the 開発者メニュー it can be played on any day: what it would keep goes into FREE instead of the storage (KEEP: to go on with it until the app is
    // closed or all are rung), no answer is written down, and the hundred and eighth does not wait
    var FREE = null, KEEP = null;
    function endFree() { if (FREE) try { saveTime(); } catch (e) {} FREE = null; }          // (the clock of 学習時間 is set again without counting this)
    function real(f) { var k = FREE; FREE = null; try { return f(); } finally { FREE = k; } }          // (what ホーム and the badges ask is about the real days)
    function load() { if (FREE) return FREE; var S = loadJSON(KEY, null) || {}; if (!S.y) S.y = {}; S.v = 1; return S; }
    function save(S) { if (FREE) { FREE = KEEP = S; return; } try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
    function rec(S) { var y = year(), R = S.y[y] || (S.y[y] = { n: 0, d: [], m: {} }); if (!R.d) R.d = []; if (!R.m) R.m = {}; return R; }
    function phase() { if (FREE) return 'new'; var m = md(new Date()); return m === 1230 ? 'pre' : m === 1231 ? 'eve' : m >= 101 && m <= 103 && ((load().y[year()] || {}).n || 0) > 0 ? 'new' : ''; }
    function cap() { var p = phase(); return p === 'eve' ? ALL - 1 : ALL; }          // (the last one belongs to the new year)
    function rung() { if (G && G.pre) return G.pre.n; var R = rec(load()); return phase() === 'pre' ? R.t || 0 : R.n; }          // (t: the strokes of the trial, three in all and only once)
    function kan(n) { var D = '〇一二三四五六七八九'; if (n === 0) return D[0]; var h = Math.floor(n / 100), t = Math.floor(n % 100 / 10), o = n % 10; return (h ? (h > 1 ? D[h] : '') + '百' : '') + (t ? (t > 1 ? D[t] : '') + '十' : '') + (o ? D[o] : ''); }
    function esc(s) { return escapeHtml(String(s == null ? '' : s)); }
    function calm() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }

    // ----- the questions -----
    function plain(h) { return plainWord(h); }
    function fits(q) {
        if (!q || !TYPES[q.type] || !q.options || q.options.length !== 4 || q.optPrefix) return false;
        if (/<img|<table/.test(q.sentence) || plain(q.sentence).length > 90) return false;
        var m = q.type === 'Usage' ? 46 : 24; return q.options.every(function(o) { return plain(o).length <= m; });
    }
    function gather(done) {          // [the 誤答ノート, missed once, answered, never seen]: each an array of ids
        var had = {}, miss = {}, seen = {}, out = [[], [], [], []], put = function(k, id) { if (had[id] || done[id]) return; var q = findQuestion(id); if (!fits(q)) return; had[id] = 1; out[k].push(+id); };
        attemptLog.forEach(function(a) { seen[a.id] = 1; if (!a.ok) miss[a.id] = (miss[a.id] || 0) + 1; });
        mxEntries().forEach(function(e) { put(0, e.q.id); });
        Object.keys(miss).forEach(function(id) { put(1, id); });
        Object.keys(seen).concat(Object.keys(reportAnswers)).forEach(function(id) { put(2, id); });
        out.miss = miss; return out;
    }
    function fresh(n) {          // new ones only when all the rest has run out: so few are needed that they are not all gathered
        var L = [], mock = {}, t = 0; mockLibs().forEach(function(l) { mock[l.id] = 1; });
        while (L.length < n && t++ < 4000) { var q = quizData[Math.floor(Math.random() * quizData.length)]; if (!mock[q.lib] && fits(q) && !G.done[q.id] && L.indexOf(q.id) < 0) L.push(q.id); }
        return L;
    }
    function next() {          // the id of the next question
        var again = G.again.filter(function(a) { return a.at <= G.shown; })[0];
        if (again) { G.again.splice(G.again.indexOf(again), 1); G.kind = again.kind; return again.id; }
        for (var k = 0; k < 4; k++) {
            if (k === 3 && !G.pool[3].length) G.pool[3] = fresh(12);
            var L = G.pool[k]; if (!L.length) continue;
            var best = -1, bw = -1, two = G.last.length > 1 && G.last[0] === G.last[1] ? G.last[0] : '';          // (never three of one kind running)
            for (var i = 0; i < Math.min(L.length, 400); i++) { var j = Math.floor(Math.random() * L.length), q = findQuestion(L[j]), w = Math.random() * Math.sqrt(1 + (G.pool.miss[L[j]] || 1)) * (q.type === two ? .05 : 1); if (w > bw) { bw = w; best = j; } if (i > 24) break; }
            G.kind = k; return L.splice(best, 1)[0];
        }
        if (G.again.length) { var a = G.again.shift(); G.kind = a.kind; return a.id; }
        return null;
    }
    var KIND = ['前に間違えた問題', '前に間違えたことのある問題', '前に解いた問題', 'はじめての問題'];

    // ----- the night behind it: wind over the snow, a watch-fire, an owl far off (made by script); the button beside the count stops it (`mu` in jlptJoya) -----
    var NIGHT = 'audio/joya-yoru-72f5df8b.mp3', AM = { b: null, w: 0, m: null };
    function nightOn() { return real(function() { var m = load().mu; return m === undefined ? !!getSetting('omikujiSound', true) : !!m; }); }
    function night() {
        if (!isOn() || document.hidden || !nightOn()) { nightStop(); return; } if (AM.m) return; var c = omkCtx(true); if (!c || !window.fetch) return;
        if (!AM.b) { if (AM.w) return; AM.w = 1; fetch(NIGHT).then(function(r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function(a) { return new Promise(function(ok, no) { c.decodeAudioData(a, ok, no); }); }).then(function(b) { AM.b = b; AM.w = 0; night(); }).catch(function() { AM.w = 0; }); return; }
        try { var s = loopSource(c, AM.b, 54), g = c.createGain(); g.gain.value = 0; s.connect(g); g.connect(c.destination); s.start(0, LOOP_PRE); g.gain.setTargetAtTime(.26, c.currentTime, 1.6); AM.m = { s: s, g: g }; } catch (e) {}
    }
    function nightStop() { var m = AM.m; if (!m) return; AM.m = null; try { var c = omkCtx(true); m.g.gain.setTargetAtTime(0, c.currentTime, .25); m.s.stop(c.currentTime + 1.3); } catch (e) {} }
    function nightBtn() { var b = $('.jy-mu'), on = nightOn(); b.innerHTML = gdSoundIcon(on); b.setAttribute('aria-pressed', on); }

    // ----- the sound: one stroke, fetched and decoded once -----
    var buf = null, wait = 0, ringing = [];
    function fetchBell() {
        if (buf || wait || !window.fetch) return; var c = omkCtx(true); if (!c) return; wait = 1;
        fetch(SND).then(function(r) { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function(a) { return new Promise(function(ok, no) { c.decodeAudioData(a, ok, no); }); }).then(function(b) { buf = b; wait = 0; }).catch(function() { wait = 0; });
    }
    function limiter(c) {          // the new stroke over the echo of the last one must not crackle
        var m = c.createDynamicsCompressor(); m.threshold.value = -2; m.knee.value = 2; m.ratio.value = 18; m.attack.value = .002; m.release.value = .2; var o = c.createGain(); o.gain.value = .94; m.connect(o); o.connect(c.destination); return m;
    }
    function toll(ms, v) {
        if (!getSetting('omikujiSound', true) || !buf) return;
        try {
            var c = omkCtx(), t; if (!c) return; t = c.currentTime + ms / 1000; ringing.forEach(function(r) { r.g.gain.setTargetAtTime(.0001, t, 2.8); }); ringing = ringing.slice(-1);          // (the last stroke dies away under the new one)
            var s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.playbackRate.value = .994 + Math.random() * .012; g.gain.value = v || .8; s.connect(g); g.connect(c._lim || (c._lim = limiter(c))); s.start(t); ringing.push({ s: s, g: g });
        } catch (e) {}
    }
    function still(q) { ringing.forEach(function(r) { try { var t = omkCtx(true).currentTime; r.g.gain.setTargetAtTime(.0001, t, q || .35); r.s.stop(t + (q || .35) * 7); } catch (e) {} }); ringing = []; }

    // ----- the beam swings, the bell sways -----
    var HIT = 640;          // ms from the answer to the blow
    function swing(cb) {
        var hit = calm() ? 0 : HIT; toll(hit, G && G.last108 ? 1 : .95);
        if (!hit) { cb(); return; }
        var K = 44, T = 3200, dx = function(t) {          // the beam's end, in points of the picture (390 wide): drawn back, let go, thrown off
            if (t < 330) { var a = t / 330; return 15 * a * a * (3 - 2 * a); }
            if (t < hit) { var b = (t - 330) / (hit - 330); return 15 - 48 * b * b * (1.5 - .5 * b); }
            var u = (t - hit) / 1000; return -33 * Math.exp(-u * 5) * Math.cos(u * 3) + 13 * Math.sin(u * 2.65) * Math.exp(-u * .95);
        }, log = [], rope = [], s = $('.jy-scene').clientWidth / 390;
        for (var i = 0; i <= K; i++) { var x = i === K ? 0 : dx(T * i / K); log.push({ transform: 'translateX(' + (x * s).toFixed(2) + 'px)' }); rope.push({ transform: 'skewX(' + (Math.atan(x / 262) * 180 / Math.PI).toFixed(3) + 'deg)' }); }
        view.querySelectorAll('.jy-log').forEach(function(e) { e.animate(log, { duration: T, easing: 'linear' }); });
        view.querySelectorAll('.jy-rope').forEach(function(e) { e.animate(rope, { duration: T, easing: 'linear' }); });
        var bell = []; for (var j = 0; j <= 60; j++) { var v = j / 60 * 6; bell.push({ transform: 'rotate(' + (.62 * Math.exp(-v / 1.7) * Math.sin(v * 3.3)).toFixed(4) + 'deg)' }); }
        view.querySelectorAll('.jy-bell').forEach(function(e) { e.animate(bell, { duration: 6000, delay: hit, easing: 'linear' }); });
        setTimeout(function() { if (!isOn()) return; wave = 1; if (navigator.vibrate && getSetting('vibrate', true)) try { navigator.vibrate([38, 60, 16]); } catch (e) {} cb(); }, hit);
    }

    // ----- the snow, and the ring of air that goes out from the bell -----
    var raf = 0, wave = 0, lastT = 0;
    function snow(t) {
        raf = 0; if (!isOn() || document.hidden) return; var dt = Math.min(.05, (t - lastT) / 1000 || .016); lastT = t;
        view.querySelectorAll('.jy-snow').forEach(function(c) { fall(c, t, dt, !!c.closest('.jy-win') === !!CARD); }); wave = Math.max(0, wave - dt / 1.5);
        if (!calm()) raf = requestAnimationFrame(snow);
    }
    function fall(c, t, dt, rings) {          // one canvas; rings: the bell hangs in this one, its blow goes through the snow
        var k = Math.min(2, window.devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, flakes = c._f; if (!w || !h) return;
        if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); flakes = null; }
        if (!flakes) { flakes = c._f = []; for (var i = 0; i < Math.round(w / 4.4 * Math.max(1, h / 520)); i++) { var z = Math.pow(Math.random(), 2.2); flakes.push({ x: Math.random() * w, y: Math.random() * h, r: .55 + 2.3 * z, v: 15 + 34 * z + Math.random() * 7, p: Math.random() * 6.3, a: .42 + .4 * Math.random(), vx: 0, vy: 0 }); } }
        var g = c.getContext('2d'), s = w / 390 * (+c.getAttribute('data-z') || 1), bx = w / 2 - 8 * s, by = 235 * s + (+c.getAttribute('data-y') || 0); g.setTransform(k, 0, 0, k, 0, 0); g.clearRect(0, 0, w, h);
        if (rings && wave > 0) { var R = (1 - wave) * 340 * s, th = 60 * s; flakes.forEach(function(f) { var X = f.x - bx, Y = f.y - by, d = Math.sqrt(X * X + Y * Y) || 1; if (Math.abs(d - R) < th) { var q = 190 * wave * wave * dt * 9 * (1 - Math.abs(d - R) / th); f.vx += X / d * q; f.vy += Y / d * q; } });
            for (var n = 0; n < 3; n++) { var r = R - n * 26 * s; if (r < 60 * s) continue; g.beginPath(); g.arc(bx, by, r, 0, 6.2832); g.strokeStyle = 'rgba(240,226,196,' + (.13 * wave * wave * (1 - n * .28)).toFixed(3) + ')'; g.lineWidth = 1.2; g.stroke(); } }
        flakes.forEach(function(f) {
            f.vx *= 1 - 2.4 * dt; f.vy *= 1 - 2.4 * dt; f.x += (Math.sin(t / 1300 + f.p) * 6 + 3 + f.vx) * dt; f.y += (f.v + f.vy) * dt;
            if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; f.vx = f.vy = 0; } if (f.x > w + 4) f.x = -4; else if (f.x < -4) f.x = w + 4;
            g.globalAlpha = f.a * Math.min(1, Math.max(0, (h - f.y) / (h * .22))); g.fillStyle = '#e9eef8'; g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.2832); g.fill();
        }); g.globalAlpha = 1;
    }
    function snowOn() { if (!raf && isOn() && !document.hidden) { lastT = performance.now(); raf = requestAnimationFrame(snow); } }

    // ----- the beads: 108 along a rounded frame, from the tassel up the left and round -----
    var tama = null, beads = [];
    function tamaImg(cb) { if (tama && tama.complete && tama.naturalWidth) { cb(); return; } if (!tama) { tama = new Image(); tama.src = ART.t; } tama.addEventListener('load', cb, { once: true }); }
    function string(w, h) {          // the middles of the beads and their size
        var R = Math.min(50, h / 2 - 9), m = 8, x0 = m, x1 = w - m, y0 = m, y1 = h - m, q = Math.PI * R / 2, top = x1 - x0 - 2 * R, side = y1 - y0 - 2 * R, half = top / 2, L = 2 * top + 2 * side + 4 * q, gap = 10, st = (L - 2 * gap) / ALL, out = [], cx = (x0 + x1) / 2;
        for (var i = 0; i < ALL; i++) {
            var s = gap + (i + .5) * st, a, x, y;
            if (s < half) { x = cx - s; y = y1; } else if ((s -= half) < q) { a = s / R; x = x0 + R - R * Math.sin(a); y = y1 - R + R * Math.cos(a); } else if ((s -= q) < side) { x = x0; y = y1 - R - s; }
            else if ((s -= side) < q) { a = s / R; x = x0 + R - R * Math.cos(a); y = y0 + R - R * Math.sin(a); } else if ((s -= q) < top) { x = x0 + R + s; y = y0; } else if ((s -= top) < q) { a = s / R; x = x1 - R + R * Math.sin(a); y = y0 + R - R * Math.cos(a); }
            else if ((s -= q) < side) { x = x1; y = y0 + R + s; } else if ((s -= side) < q) { a = s / R; x = x1 - R + R * Math.cos(a); y = y1 - R + R * Math.sin(a); } else { s -= q; x = x1 - R - s; y = y1; }
            out.push([x, y]);
        }
        beads = out; return { p: out, d: Math.min(11, st * 1.02), cx: cx, y: y1 };
    }
    function drawBeads(glow) {          // glow: how brightly the newest one shines, 1 → 0
        var c = view && $('.jy-beads'); if (!c) return;
        tamaImg(function() {
            if (!c.isConnected) return; var w = c.clientWidth, h = c.clientHeight, k = Math.min(3, window.devicePixelRatio || 1); if (!w) return; c.width = Math.round(w * k); c.height = Math.round(h * k);
            var g = c.getContext('2d'), S = string(w, h), n = rung(); g.setTransform(k, 0, 0, k, 0, 0); g.imageSmoothingQuality = 'high';
            S.p.forEach(function(p, i) { var on = i < n, z = tama.naturalHeight, d = S.d * 1.06; g.drawImage(tama, (on ? 3 : i % 3) * z, 0, z, z, p[0] - d / 2, p[1] - d / 2, d, d); });
            if (glow > 0 && n) { var q = S.p[n - 1], r = 6 + 17 * glow, G2 = g.createRadialGradient(q[0], q[1], 1, q[0], q[1], r); G2.addColorStop(0, 'rgba(255,214,140,' + (.95 * glow).toFixed(3) + ')'); G2.addColorStop(.35, 'rgba(255,170,70,' + (.45 * glow).toFixed(3) + ')'); G2.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = G2; g.fillRect(q[0] - r, q[1] - r, 2 * r, 2 * r); }
            var f = $('.jy-fusa'); if (f) f.style.top = (S.y - 9) + 'px';
        });
    }
    function lightUp() { var t0 = performance.now(), f = function(t) { if (!isOn()) return; var u = Math.min(1, (t - t0) / 1500); drawBeads(1 - u); if (u < 1 && !calm()) requestAnimationFrame(f); else if (u < 1) drawBeads(0); }; requestAnimationFrame(f); }

    // ----- the screen -----
    function isOn() { return !!(view && view.classList.contains('on')); }
    function build() {
        var L = function(a) { var m = a ? ' jy-a' : ''; return '<div class="jy-lay' + m + '"><img class="jy-bg" alt=""' + (a ? '' : ' src="' + ART.u + '"') + ' draggable="false"><img class="jy-bell" alt=""' + (a ? '' : ' src="' + ART.k + '"') + ' draggable="false"><i class="jy-rope"></i><i class="jy-log"></i></div>'; };
        view = document.createElement('div'); view.id = 'jy-view'; view.setAttribute('role', 'dialog'); view.setAttribute('aria-label', '除夜の鐘');
        view.innerHTML = '<div class="jy-sky"><div class="jy-scene" role="img" aria-label="雪の夜の鐘楼">' + L(0) + L(1) + '<i class="jy-lamp"></i></div><i class="jy-fade"></i></div><i class="jy-michi"></i><canvas class="jy-snow" aria-hidden="true"></canvas>' +
            '<div class="jy-head"><button class="flash-close jy-x" aria-label="閉じる"></button><b>除夜の鐘</b><span class="jy-n"></span><button class="jy-mu" aria-label="冬の夜の音"></button></div><div class="jy-body"></div><div class="jy-sheet" hidden></div>';
        view.style.setProperty('--shu', 'url(' + ART.s + ')'); view.style.setProperty('--michi', 'url(' + ART.m + ')'); document.body.appendChild(view);
        $('.jy-x').addEventListener('click', close);
        $('.jy-mu').addEventListener('click', function() { var on = nightOn() ? 0 : 1; real(function() { var S = load(); S.mu = on; save(S); }); nightBtn(); night(); });
        document.addEventListener('visibilitychange', function() { if (!isOn()) return; night(); if (document.hidden) still(.2); else { snowOn(); if (G && G.waiting) countdown(); } });
        window.addEventListener('resize', function() { if (isOn()) place(); });
    }
    function open() { FREE = null; show(); }
    function free() { if (!KEEP || (KEEP.y[year()] || {}).n >= ALL) KEEP = { v: 1, y: {} }; FREE = KEEP; show(); }
    function show() {
        if (!view) build();
        view.classList.add('on'); document.body.classList.add('jy-on'); G = null; fetchBell();
        var done = rec(load()).n >= ALL && phase() !== 'pre'; view.classList.toggle('asa', done); if (done) morning(true); front(); snowOn(); nightBtn(); night(); syncNavHistory();
    }
    function close() { clearInterval(tick); tick = 0; still(); nightStop(); AM.b = null; G = null; if (view) { cardOff(true); view.classList.remove('on', 'qz'); $('.jy-body').innerHTML = ''; sheet(''); } document.body.classList.remove('jy-on'); endFree(); syncNavHistory(); if (navActiveTab() === 'home') returnHome(); }
    function back() { if (!$('.jy-sheet').hidden) { sheet(''); return; } if (G) { G = null; clearInterval(tick); tick = 0; front(); } else close(); }
    function count() { var n = rung(), a = G && G.pre || (!G && phase() === 'pre') ? TRY : ALL; $('.jy-n').innerHTML = kan(n) + '<small>／' + kan(a) + '</small>'; }
    // The page of the questions (.qz): the winter night without the bell, the string of beads, four lines for the choices, the bar. Everything has its place and
    // its size whatever the question is; only a very long text is set smaller. The bell comes on a card when the answer is right, and goes with 次へ
    var CARD = null;
    function scene(box) { var s = $('.jy-scene'); if (s.parentNode !== box) box.insertBefore(s, box.firstChild); }
    function cardOff(now) {
        var c = CARD; if (!c) return; CARD = null; wave = 0; scene($('.jy-sky')); $('.jy-scene').style.transform = '';
        if (now || calm()) c.remove(); else { c.classList.add('off'); setTimeout(function() { c.remove(); }, 240); }
    }
    function cardOn() {
        cardOff(true); var c = CARD = document.createElement('div'), q = G.q, a = q.type === 'Usage' ? q.sentence.replace(/<\/?u>/g, '') : String(q.options[q.correct]).replace(/[\/／](?![^<]*>)/g, '…'); c.className = 'jy-over';
        c.innerHTML = '<div class="jy-card" role="dialog" aria-label="鐘が鳴りました"><div class="jy-win"><canvas class="jy-snow" aria-hidden="true"></canvas></div><div class="jy-cap"><b class="jy-an">' + a + '</b><span>' + kan(rung()) + '回目</span></div><div class="jy-foot"></div></div>';
        view.insertBefore(c, $('.jy-sheet')); scene(c.querySelector('.jy-win')); $('.jy-scene').style.transform = ''; splitGroupRubyIn(c.querySelector('.jy-cap')); return c;
    }
    function put(h, q) {
        cardOff(!q); view.classList.toggle('qz', !!q); if (!q) scene($('.jy-sky'));
        var b = $('.jy-body'); b.innerHTML = '<div class="jy-col">' + h + '</div>'; b.scrollTop = 0; count(); place(); return b; }
    // the picture stands so that the bell hangs clear above what is written
    function place() {
        if (view.classList.contains('qz')) { $('.jy-sky > .jy-scene') && ($('.jy-scene').style.transform = ''); var sn = $('.jy-snow'); sn.style.height = ''; sn.removeAttribute('data-y'); sn.removeAttribute('data-z'); drawBeads(0); return; }
        if ($('.jy-col.gone')) {          // the last stroke: nothing but the picture
            var S1 = $('.jy-scene'), w1 = S1.clientWidth / 390, z1 = Math.max(1, Math.min(1.32, view.clientHeight / (470 * w1))), n1 = $('.jy-snow'); S1.style.transform = 'translate(-50%,0) scale(' + z1.toFixed(3) + ')';
            n1.style.height = Math.min(470 * w1 * z1, view.clientHeight) + 'px'; n1.setAttribute('data-y', 0); n1.setAttribute('data-z', z1); $('.jy-fade').style.top = (470 * w1 * z1 - 150) + 'px'; return;
        }
        $('.jy-snow').removeAttribute('data-z');
        var s = $('.jy-scene'), w = s.clientWidth / 390, box = $('.jy-ring') || $('.jy-say'), top = box ? box.getBoundingClientRect().top - view.getBoundingClientRect().top + $('.jy-body').scrollTop : 400, y = Math.max(-72 * w, Math.min(0, top - 6 - 343 * w));
        s.style.transform = 'translate(-50%,' + y.toFixed(1) + 'px)'; $('.jy-snow').style.height = Math.min(470 * w + y, view.clientHeight) + 'px'; $('.jy-snow').setAttribute('data-y', y); $('.jy-fade').style.top = Math.max(0, Math.min(top - 50, 470 * w + y - 150)) + 'px'; drawBeads(0);
    }
    function ring(h, cls) { return '<div class="jy-ring' + (cls ? ' ' + cls : '') + '"><canvas class="jy-beads" aria-hidden="true"></canvas><img class="jy-fusa" src="' + ART.f + '" alt=""><div class="jy-in">' + h + '</div></div>'; }
    function badge(y, R) { var n = Math.min(ALL, R.n || 0); return { id: 'joya' + y, cat: 'event', icon: '🔔', name: '除夜の鐘 ' + y, ok: n >= ALL, progress: n + '/' + ALL, hint: y + '年の大晦日に鐘をつき始め、年が明けて百八つ目を鳴らすともらえます（1月3日まで）。この年だけのバッジです' }; }
    function badgeLine() { if (FREE) return ''; var b = badge(year(), rec(load())); return '<div class="jy-badge"><span class="jy-medal">' + badgeMedal(b, b.ok ? 1 : 0, true) + '</span><span><b>' + b.name + '</b><small>' + (b.ok ? '百八つ、鳴らしました' : '百八つ鳴らすともらえます') + '</small></span></div>'; }
    function front() {          // before it begins, and between
        clearInterval(tick); tick = 0; var p = phase(), n = rec(load()).n, over = n >= ALL && p !== 'pre';
        if (over) { finale(true); return; } var t = p === 'pre' ? rung() : 0; if (t >= TRY) { enough(true); return; }
        var g = gather({});          // (nothing missed so far: the questions are answered or new ones)
        var b = put(ring('<p class="jy-lead">' + (g[0].length || g[1].length ? '前に間違えた問題に、<br>もう一度。' : '百八つの問題で、<br>年を越そう。') + '</p><p class="jy-lead2">正しく答えるたびに、鐘が一つ鳴ります。</p>') +
            '<p class="jy-say2">' + (FREE ? (n ? 'あと' + kan(ALL - n) + '。<br>' : '') + '開発者メニューから開いています。<br>記録は残りません。' : p === 'pre' ? '今日は試し<ruby>撞<rt>づ</rt></ruby>き。' + (t ? 'あと' + kan(TRY - t) + 'つ' : '三つまで') + '鳴らせます。<br>本番は、あすの大晦日です。' : p === 'eve' ? (n ? 'あと' + kan(ALL - n) + '。' : '') + '百八つ目は、<span class="nobr">年が明けてから鳴らします。</span>' : 'あと' + kan(ALL - n) + '。<span class="nobr">1月3日まで鳴らせます。</span>') + '</p>' + badgeLine() +
            '<div class="jy-foot"><button class="jy-go">' + ((p === 'pre' ? t : n) ? '続ける' : '始める') + '</button></div>');
        $('.jy-go').addEventListener('click', start);
    }
    function start() {
        omkCtx(); fetchBell(); var R = rec(load()), done = {}; if (phase() !== 'pre') R.d.forEach(function(id) { done[id] = 1; });
        G = { done: done, pool: null, again: [], shown: 0, last: [], pre: phase() === 'pre' ? { n: R.t || 0 } : null }; G.pool = gather(done);
        step(); syncNavHistory();
    }
    function step() {          // the next question, or the wait for midnight, or the end
        sheet(''); var n = rung();
        if (G.pre && n >= TRY) { enough(); return; }
        if (!G.pre && n >= ALL) { finale(); return; }
        if (!G.pre && n >= cap()) { hold(); return; }
        if (n >= ALL - 4) morning();          // (its pictures, in good time)
        var id = next(), q0 = id === null ? null : findQuestion(id); if (!q0) { showToast('いまは、出せる問題がありません'); G = null; front(); return; }
        G.id = id; G.q = shuffleOptions(q0); G.pick = -1; G.shown++; G.last.unshift(q0.type); G.last.length = Math.min(2, G.last.length); G.last108 = !G.pre && n === ALL - 1; G.key = {}; questionShownAt = Date.now(); ask();
    }
    function gapped(s) { return String(s).replace(/\[\s*\]|\(\s*\)/g, '<span class="jy-gap" role="img" aria-label="空欄"></span>'); }
    function ask() {
        var q = G.q, u = q.type === 'Usage', open_ = /\[\s*\]|\(\s*\)/.test(q.sentence), len = plain(q.sentence).length, ex = Math.max.apply(null, q.options.map(function(o) { return plain(o).length; }));
        var tip = !u && !open_ && (q.type === 'Grammar' || q.type === 'Context') && q.direction && plain(q.direction).length <= 44 ? plain(q.direction) : '';
        put(ring('<small class="jy-kind">' + (G.last108 ? '百八つ目' : KIND[G.kind] || KIND[0]) + '<i></i>' + esc(qTypeName(q)) + '</small><div class="jy-q' + (len > 62 ? ' s' : len > 42 ? ' m' : '') + '">' + (u ? '<b class="jy-word">' + q.sentence.replace(/<\/?u>/g, '') + '</b><span class="jy-tip">使い方の正しい文は、どれ？</span>' : gapped(q.sentence)) + (tip ? '<span class="jy-tip">' + esc(tip) + '</span>' : '') + '</div>') +
            '<div class="jy-opts one' + (u ? ' sen' : '') + '">' + q.options.map(function(o, i) { return '<button class="jy-o" data-i="' + i + '"><span>' + o + '</span></button>'; }).join('') + '</div>' +
            '<div class="jy-foot jy-after"><span class="jy-hint">' + (G.last108 ? '最後の一つです' : G.pre ? '試し撞き' : 'あと' + kan(ALL - rung())) + '</span></div>', true);
        splitGroupRubyIn($('.jy-body')); place(); snug();
        view.querySelectorAll('.jy-o').forEach(function(b) { b.addEventListener('click', function() { answer(+b.getAttribute('data-i')); }); });
        if (G.lit) { G.lit = 0; lightUp(); }
    }
    // the places are fixed: what does not fit into its own is set a little smaller
    function snug() {
        var f = function(e, room, min) { for (var z = parseFloat(getComputedStyle(e).fontSize); z > min && e.scrollHeight > room() + 1; z -= .5) e.style.fontSize = z - .5 + 'px'; }, q = $('.jy-q'); q.style.fontSize = '';
        f(q, function() { return q.parentNode.clientHeight - $('.jy-kind').offsetHeight - 9; }, 13); view.querySelectorAll('.jy-o').forEach(function(b) { var sp = b.firstChild; sp.style.fontSize = ''; f(sp, function() { return b.clientHeight - 6; }, 12); });
    }
    function answer(i) {
        if (!G || G.pick >= 0) return; var q = G.q, ok = i === q.correct, me = G, was = { again: G.again.slice(), done: Object.assign({}, G.done), pre: G.pre && G.pre.n, free: FREE && JSON.stringify(FREE) };
        G.pick = i;
        ansBegin(G.key, G.id, function() { if (G !== me) return; G.pick = -1; G.again = was.again; G.done = was.done; if (G.pre) G.pre.n = was.pre; if (was.free) FREE = KEEP = JSON.parse(was.free); still(.12); G.lit = 0; questionShownAt = Date.now(); ask(); });
        // into the 成績, as an answer of the 誤答の復習 is
        if (!FREE) {
        var m0 = answerMode, r0 = inReview, b0 = isBookmarkMode; inReview = false; isBookmarkMode = false; setAnswerMode('practice'); userAnswers[q.id] = q.options[i];
        try { recordAttempt(q, -1, ok); } finally { delete userAnswers[q.id]; setAnswerMode(m0); inReview = r0; isBookmarkMode = b0; }
        }
        var S = load(), R = rec(S);
        if (ok) { G.done[G.id] = 1; if (G.pre) G.pre.n++; else { R.n++; if (R.d.indexOf(G.id) < 0) R.d.push(G.id); if (R.n >= ALL) R.end = Date.now(); } }
        else { G.again.push({ id: G.id, at: G.shown + 5, kind: G.kind }); if (!G.pre) R.m[G.id] = (R.m[G.id] || 0) + 1; }
        if (G.pre) R.t = G.pre.n; save(S);
        view.querySelectorAll('.jy-o').forEach(function(b, k) { b.disabled = true; if (k === q.correct) b.classList.add('ok'); else if (k === i) b.classList.add('no'); });
        if (/\[\s*\]|\(\s*\)/.test(q.sentence)) { var a = String(q.options[q.correct]).split(/[\/／]/), g = view.querySelectorAll('.jy-gap'); g.forEach(function(x, k) { x.outerHTML = '<b class="jy-fill">' + (g.length > 1 && a.length === g.length ? a[k] : k ? '' : q.options[q.correct]) + '</b>'; }); splitGroupRubyIn($('.jy-in')); snug(); }
        if (!ok) { after($('.jy-foot')); return; }
        if (G.last108) { $('.jy-col').classList.add('gone'); view.classList.remove('qz'); place(); swing(function() { if (G !== me || G.pick < 0) return; count(); sunrise(); }); return; }          // (the last one is rung before the whole picture: the night turns into morning)
        setTimeout(function() { if (G !== me || G.pick < 0) return; var c = cardOn(); after(c.querySelector('.jy-foot')); swing(function() { if (G !== me || G.pick < 0) return; count(); }); G.lit = 1; }, calm() ? 0 : 260);
    }
    function after(f) {          // the bar: of the page after a wrong answer, of the card after a right one
        f.innerHTML = ansBtn(true) + (explainOn() ? '<button class="jy-ex">解説</button>' : '') + '<button class="jy-next">次へ</button>';
        f.querySelector('.ans-undo').addEventListener('click', function() { if (ansIs(G.key, G.id)) ansTakeBack(); });
        var e = f.querySelector('.jy-ex'); if (e) e.addEventListener('click', function() { sheet(buildExplanation(G.q, G.q.options[G.pick], G.pick === G.q.correct)); });
        f.querySelector('.jy-next').addEventListener('click', step);
    }
    function sheet(h, title) {          // the 解説 over the lower part of the screen
        var s = $('.jy-sheet'), was = !s.hidden; s.hidden = !h; var top = /class="ka-top"/.test(h); s.classList.toggle('jy-kt', top); s.innerHTML = h ? (top ? '' : '<div class="jy-sh"><b>' + (title || '解説') + '</b></div>') + '<button class="flash-close jy-sx" aria-label="解説を閉じる"></button><div class="jy-sb">' + h + '</div>' : '';
        if (h) { $('.jy-sx').addEventListener('click', function() { sheet(''); }); splitGroupRubyIn(s); sheetPull(s, function() { sheet(''); }, { stay: 1 }); }
        if (was !== !!h && isOn()) syncNavHistory();
    }
    function enough(was) { G = null; put(ring('<p class="jy-lead">' + (was ? '試し撞きは済みました。' : 'よい音でした。') + '</p><p class="jy-lead2">百八つの本番は、あすの大晦日に。</p>') + badgeLine() + '<div class="jy-foot"><button class="jy-go">閉じる</button></div>'); $('.jy-n').textContent = ''; $('.jy-go').addEventListener('click', close); syncNavHistory(); }

    // ----- a hundred and seven are rung: the wait for the new year -----
    function hold() {
        G.waiting = 1; put(ring('<p class="jy-lead">百七つ、つき終わりました。</p><p class="jy-lead2">最後の一つは、年が明けてから。</p>') + '<div class="jy-wait"><small>年明けまで</small><b></b></div><p class="jy-say2">この画面を閉じても、<span class="nobr">最後の一つは</span><span class="nobr">1月3日まで</span><span class="nobr">待っています。</span></p><div class="jy-foot"><button class="jy-go">閉じる</button></div>');
        $('.jy-go').addEventListener('click', close); countdown(); clearInterval(tick); tick = setInterval(countdown, 1000); morning();
    }
    function countdown() {
        if (!G || !G.waiting || !isOn()) return; if (phase() !== 'eve') { G.waiting = 0; clearInterval(tick); tick = 0; step(); return; }
        var d = new Date(), s = Math.max(0, Math.ceil((new Date(d.getFullYear() + 1, 0, 1) - d) / 1000)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), e = $('.jy-wait b');
        if (e) e.innerHTML = (h ? h + '<i>時間</i>' : '') + (h || m ? m + '<i>分</i>' : '') + (h ? '' : s % 60 + '<i>秒</i>');
    }

    // ----- the hundred and eighth: the first morning -----
    function morning(now) { if (art) return; art = 1; var a = $('.jy-a'); a.querySelector('.jy-bg').src = ART.au; a.querySelector('.jy-bell').src = ART.ak; view.style.setProperty('--shu-a', 'url(' + ART.as + ')'); }
    function sunrise() { var me = G; view.classList.add('asa', 'slow'); setTimeout(function() { view.classList.remove('slow'); if (isOn() && G === me) finale(); }, calm() ? 900 : 5600); }
    function finale(again) {
        var R = rec(load()), n = Object.keys(R.m).length; if (G) G = null; view.classList.add('asa'); morning(true);
        put(ring('<p class="jy-lead">明けまして<br>おめでとうございます。</p><p class="jy-lead2">百八つ、鳴り終わりました。</p>') + badgeLine() + '<p class="jy-say2">' + (n ? '途中で間違えた' + kan(n) + '問も、<span class="nobr">すべて乗り越えました。</span>' : '一問も間違えずに、<span class="nobr">新しい年を迎えました。</span>') + '</p><div class="jy-foot"><button class="jy-toll" aria-label="鐘を鳴らす">もう一度鳴らす</button><button class="jy-go">閉じる</button></div>');
        $('.jy-go').addEventListener('click', close); $('.jy-toll').addEventListener('click', function() { omkCtx(); swing(function() {}); });
        syncNavHistory(); if (!again && !FREE) try { checkNewBadges(); } catch (e) {}
    }

    // ----- ホーム: one line on those days -----
    function home() {
        var p = phase(); if (!p) return ''; var n = rec(load()).n, over = n >= ALL;
        return '<div class="hm-lines kr-home jy-home"><button class="hm-line" id="home-joya"><b>除夜の鐘</b><img class="kr-ic jy-ic" src="art/kane-7efa5dc5.webp" alt="" width="28" height="38"><span>' + (p === 'pre' ? '本番はあす、大晦日' : over ? '百八つ、鳴りました' : n >= ALL - 1 ? (p === 'eve' ? '最後の一つは年明けに' : '最後の一つが残っています') : p === 'eve' ? '大晦日だけ' : '1月3日まで') + '</span><i>' + (p === 'pre' ? (rung() >= TRY ? '' : '試し撞き') : over ? '獲得' : n + ' / ' + ALL) + '</i><u>›</u></button></div>';
    }
    function bindHome() { var b = document.getElementById('home-joya'); if (b) b.addEventListener('click', open); }
    function badges() { var S = load(), p = phase(), y0 = p && p !== 'pre' ? year() : 0; if (y0) rec(S); return Object.keys(S.y).filter(function(y) { return +y === y0 || S.y[y].n >= ALL; }).sort().map(function(y) { return badge(y, S.y[y]); }); }
    var CSS = "body.jy-on { overflow: hidden; }\n#jy-view { position: fixed; inset: 0; z-index: 1200; display: none; --bg: #0e121b; --kei: rgba(236,231,220,.24); --cr: #efe9dc; --cr2: #bdb7a9; --am: #f3b455; --ao: #9cc3ee; background: var(--bg); color: var(--cr); transition: background-color .6s; }\n#jy-view.on { display: block; } #jy-view.asa { --bg: #1b1a27; } #jy-view.slow { transition: background-color 5s; }\n#jy-view * { box-sizing: border-box; } #jy-view, #jy-view b, #jy-view span, #jy-view p, #jy-view i, #jy-view ruby, #jy-view div, #jy-view u, .jy-foot button, .jy-o { font-family: var(--mincho, serif); font-style: normal; } #jy-view rt, #jy-view small, #jy-view .jy-tip { font-family: var(--sans, sans-serif); }\n.jy-sky { position: absolute; inset: 0; overflow: hidden; } .jy-scene { position: absolute; left: 50%; top: 0; width: min(100%, 620px); aspect-ratio: 390 / 470; transform: translate(-50%, 0); overflow: hidden; }\n@media (min-width: 621px) { .jy-scene { -webkit-mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); mask-image: linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent); } }\n.jy-lay, .jy-bg { position: absolute; inset: 0; width: 100%; height: 100%; } .jy-lay img { display: block; -webkit-user-select: none; user-select: none; pointer-events: none; }\n.jy-bell { position: absolute; left: 23.846%; top: 15.745%; width: 48.205%; height: 58.085%; transform-origin: 50.1% 4%; will-change: transform; }\n.jy-rope, .jy-log { position: absolute; left: 75.641%; top: 0; width: 44.872%; height: 97.021%; background: var(--shu) 0 0 / 100% 100% no-repeat; transform-origin: 45% 0; will-change: transform; } .jy-rope { clip-path: inset(0 0 42.4% 0); } .jy-log { clip-path: inset(57.4% 0 0 0); }\n.jy-a { opacity: 0; } .jy-a .jy-rope, .jy-a .jy-log { background-image: var(--shu-a); } .asa .jy-a { opacity: 1; } .slow .jy-a { transition: opacity 5s ease-in-out; }\n.jy-lamp { position: absolute; left: -7%; top: 55%; width: 46%; aspect-ratio: 1; background: radial-gradient(rgba(255,168,72,.30), rgba(255,150,50,.09) 38%, transparent 66%); animation: jy-lamp 5.3s ease-in-out infinite; transition: opacity 2.5s; } .asa .jy-lamp { opacity: 0 !important; animation: none; }\n@keyframes jy-lamp { 0%, 100% { opacity: .92; } 13% { opacity: .66; } 22% { opacity: 1; } 47% { opacity: .78; } 58% { opacity: .97; } 71% { opacity: .62; } 80% { opacity: .9; } }\n.jy-fade { position: absolute; left: 0; right: 0; bottom: 0; background: var(--bg); transition: inherit; -webkit-mask-image: linear-gradient(transparent, rgba(0,0,0,.84) 74px, #000 150px); mask-image: linear-gradient(transparent, rgba(0,0,0,.84) 74px, #000 150px); } #jy-view.slow .jy-fade { transition: background-color 5s; }\n.jy-snow { position: absolute; left: 0; top: 0; width: 100%; height: 470px; pointer-events: none; transition: opacity 3s; } .asa .jy-snow { opacity: .4; }\n.jy-head { position: absolute; left: 0; right: 0; top: 0; z-index: 3; display: flex; align-items: center; gap: 14px; height: calc(54px + env(safe-area-inset-top, 0px)); padding: env(safe-area-inset-top, 0px) 16px 0; background: linear-gradient(rgba(7,9,14,.9), rgba(7,9,14,.72) 62%, transparent); }\n#jy-view .jy-head .jy-x { background: rgba(10,12,18,.4); border-color: rgba(255,255,255,.4); color: var(--cr); } .jy-head b { font-size: 1.08rem; font-weight: 600; letter-spacing: .04em; } .asa .jy-head { background: linear-gradient(rgba(20,16,24,.88), rgba(20,16,24,.7) 62%, transparent); } .jy-head b, .jy-n { text-shadow: 0 1px 3px rgba(0,0,0,.65); } .jy-mu { flex: none; display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; margin: 0 -8px 0 -4px; padding: 0; border: 0; background: none; color: var(--cr); cursor: pointer; } .jy-mu .gd-snd { width: 21px; height: 21px; stroke: currentColor; stroke-linecap: round; stroke-linejoin: round; filter: drop-shadow(0 1px 2px rgba(0,0,0,.6)); } .jy-n { margin-left: auto; font-size: 1.02rem; white-space: nowrap; } #jy-view .jy-n small { font-family: inherit; font-size: .8rem; color: #d3cdbf; }\n.jy-body { position: absolute; inset: 0; z-index: 2; overflow-y: auto; -webkit-overflow-scrolling: touch; } .jy-col { display: flex; flex-direction: column; min-height: 100%; max-width: 480px; margin: 0 auto; padding: 0 16px env(safe-area-inset-bottom, 0px); } .jy-col::before { content: ''; flex: 1 0 212px; }\n.jy-ring { position: relative; flex: none; display: flex; align-items: center; justify-content: center; min-height: 154px; margin: 0 -4px 58px; padding: 26px 30px 24px; text-align: center; } .jy-beads { position: absolute; inset: 0; width: 100%; height: 100%; } .jy-fusa { position: absolute; left: 50%; width: 26px; margin-left: -13px; pointer-events: none; } .jy-in { position: relative; width: 100%; }\n#jy-view .jy-kind { display: block; margin-bottom: 9px; font-size: .78rem; color: var(--cr2); } .jy-kind i { display: inline-block; width: 1px; height: .85em; margin: 0 .7em; background: var(--cr2); opacity: .6; vertical-align: -.08em; }\n.jy-q { font-size: 1.16rem; font-weight: 500; line-height: 1.95; text-wrap: pretty; word-break: auto-phrase; } .jy-q.m { font-size: 1.08rem; line-height: 1.85; text-align: left; } .jy-q.s { font-size: 1rem; line-height: 1.8; text-align: left; } .jy-q u { text-decoration-color: var(--am); text-decoration-thickness: 1.5px; text-underline-offset: 5px; } .jy-q > .jy-word { display: block; font-size: 1.5rem; font-weight: 600; line-height: 1.6; } .jy-q rt { color: #d8d2c4; }\n#jy-view .jy-tip { display: block; margin-top: 4px; font-size: .84rem; line-height: 1.6; color: var(--cr2); text-align: center; } .jy-gap { display: inline-block; width: 4.4em; height: 1.1em; margin: 0 .1em; border-bottom: 1.5px solid var(--am); vertical-align: -.16em; } .jy-q .jy-fill { font-weight: 600; color: var(--am); } .jy-short { min-height: 118px; }\n.jy-opts { flex: none; position: relative; display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid var(--kei); } .jy-o { display: flex; align-items: center; justify-content: center; min-height: 54px; margin: 0; padding: 7px 10px; border: 0; border-top: 1px solid var(--kei); border-radius: 0; background: none; color: var(--cr); font-size: 1.16rem; font-weight: 500; line-height: 1.5; text-align: center; -webkit-tap-highlight-color: transparent; }\n.jy-opts:not(.one) .jy-o:nth-child(odd) { border-right: 1px solid var(--kei); } .jy-opts.one { grid-template-columns: 1fr; } .jy-opts.one .jy-o { min-height: 48px; font-size: 1.06rem; } .jy-opts.sen .jy-o { justify-content: flex-start; padding: 9px 4px; font-size: .98rem; line-height: 1.62; text-align: left; text-wrap: pretty; word-break: auto-phrase; } .jy-o u { text-decoration-color: var(--am); text-underline-offset: 4px; } .jy-o:active:not(:disabled) { background: rgba(243,180,85,.10); }\n.jy-o:disabled { opacity: 1; color: rgba(239,233,220,.46); } .jy-o.ok:disabled { color: var(--am); font-weight: 600; } .jy-o.no:disabled { color: #e9988b; text-decoration: line-through; text-decoration-color: #d3604f; text-decoration-thickness: 1.5px; } .jy-opts.sen .jy-o.no:disabled { text-decoration: none; } .jy-opts.sen .jy-o.no:disabled::after { content: '✕'; margin-left: auto; padding-left: 10px; font-family: var(--sans, sans-serif); font-size: .9rem; }\n.jy-foot { flex: none; display: flex; align-items: center; justify-content: center; min-height: 66px; } .jy-foot button:not(.ans-undo) { flex: 1; min-height: 60px; margin: 0; padding: 0 8px; border: 0; border-radius: 0; background: none; color: var(--ao); font-size: 1.12rem; font-weight: 600; letter-spacing: .06em; } .jy-foot button + button:not(.ans-undo) { border-left: 1px solid var(--kei); } #jy-view .ans-undo { --ai: #9cc3ee; } .jy-hint { font-size: .96rem; color: var(--cr2); }\n.jy-lead { margin: 0; font-size: 1.24rem; font-weight: 500; line-height: 1.75; letter-spacing: .03em; } .jy-lead, .jy-lead2, .jy-say2 { word-break: auto-phrase; text-wrap: balance; } .jy-lead2 { margin: 8px 0 0; font-size: .93rem; line-height: 1.7; color: #d6d0c2; } .jy-say2 { flex: none; margin: 0 0 16px; font-size: .95rem; line-height: 1.8; text-align: center; color: #d6d0c2; }\n.jy-badge { flex: none; display: flex; align-items: center; gap: 14px; padding: 12px 0; margin-bottom: 0; border-top: 1px solid var(--kei); border-bottom: 1px solid var(--kei); } .jy-badge b { display: block; font-size: 1rem; font-weight: 600; } #jy-view .jy-badge small { font-size: .82rem; color: var(--cr2); } .jy-medal { flex: none; width: 56px; } .jy-medal > * { width: 56px !important; height: 56px !important; margin: 0 !important; } .jy-badge + .jy-say2 { margin: 14px 0 0; }\n.jy-badge + .jy-foot, .jy-say2 + .jy-foot { margin-top: 2px; } .jy-wait { flex: none; margin: -6px 0 12px; text-align: center; } #jy-view .jy-wait small { display: block; font-size: .8rem; color: var(--cr2); } .jy-wait b { font-size: 2.3rem; font-weight: 500; line-height: 1.35; font-variant-numeric: tabular-nums; } .jy-wait b i { margin: 0 .35em 0 .12em; font-size: .95rem; }\n.jy-sheet { position: absolute; left: 0; right: 0; bottom: 0; z-index: 5; display: flex; flex-direction: column; max-width: 560px; max-height: 76%; margin: 0 auto; background: var(--bg-paper, #fff); color: var(--text-main); border-radius: 4px 4px 0 0; box-shadow: 0 -6px 30px rgba(0,0,0,.5); animation: jy-up .24s ease-out; } .jy-sheet[hidden] { display: none; }\n.jy-sheet { --kei: #dcdfe4; --ai: #24507f; } html.dark .jy-sheet { --kei: #363b44; --ai: #8fb8e6; } @keyframes jy-up { from { transform: translateY(40px); opacity: 0; } }\n.jy-sh { flex: none; display: flex; align-items: center; min-height: 54px; padding: 0 60px 0 18px; background: var(--ka-mat) center top / var(--ka-size); } .jy-sh b { font-size: 1.02rem; font-weight: 600; } html.dark .jy-sh { background-image: var(--ka-mat-d); } .jy-sx { position: absolute; right: 8px; top: 8px; z-index: 4; width: 38px; height: 38px; min-width: 0; min-height: 0; background: var(--bg-paper, #fff); color: var(--text-main); } .jy-sh b { font-size: 1.05rem; font-weight: 600; } .jy-sb { overflow-y: auto; -webkit-overflow-scrolling: touch; padding: 0 0 env(safe-area-inset-bottom, 0px); } #jy-view .jy-sb .ka { margin: 0; border: 0; border-radius: 0; } .jy-sb .ka-top { position: sticky; top: 0; z-index: 3; min-height: 54px; padding: 0 66px 0 18px; background: var(--ka-mat) center top / var(--ka-size); } html.dark .jy-sb .ka-top { background-image: var(--ka-mat-d); } .jy-sb .gx-links { display: none; }\n.hm-line > .jy-ic { width: 25px; height: 34px; margin: -8px 2px -6px 0; } #quiz-container .jy-home + .kr-home, #quiz-container .jy-home + .st-home { margin-top: -14px; }\n@media (max-width: 372px) { .jy-opts:not(.sen) .jy-o { font-size: 1.05rem; } }\n@media (max-height: 700px) { .jy-col::before { flex-basis: 158px; } .jy-ring { min-height: 132px; padding-top: 22px; padding-bottom: 20px; margin-bottom: 54px; } .jy-o { min-height: 48px; } }\n@media (prefers-reduced-motion: reduce) { .jy-lamp, .jy-sheet { animation: none; } .slow .jy-a, #jy-view.slow, #jy-view.slow .jy-fade { transition-duration: .8s; } }\n.jy-in, .jy-opts, .jy-foot { transition: opacity .8s; } #jy-view.slow .jy-in, #jy-view.slow .jy-opts, #jy-view.slow .jy-foot { opacity: 0; transition: opacity 2s 1.1s; } #jy-view.asa:not(.slow) .jy-col { animation: jy-in 1.4s ease-out; } @keyframes jy-in { from { opacity: 0; } }\n.jy-michi { position: absolute; inset: 0; display: none; background: linear-gradient(rgba(8,12,24,.46), rgba(10,14,24,.32) 24%, rgba(10,14,24,.24) 48%, rgba(10,14,24,.26) 56%, rgba(10,14,24,.70) 63%, rgba(10,14,24,.74) 88%, rgba(10,14,24,.88)), var(--michi) 50% 62% / cover no-repeat; } .qz .jy-michi { display: block; } .qz .jy-sky { visibility: hidden; } .qz > .jy-snow { height: 100%; opacity: .34; -webkit-mask-image: linear-gradient(#000 48%, transparent 60%); mask-image: linear-gradient(#000 48%, transparent 60%); }          /* (thin, and none over the choices: a flake beside a かな could be read as a ゛) */\n.qz .jy-body { overflow: hidden; } .qz .jy-col { height: 100%; min-height: 0; padding-top: calc(64px + env(safe-area-inset-top, 0px)); } .qz .jy-col::before { content: none; }\n.qz .jy-ring { flex: 1 1 0; min-height: 0; align-items: stretch; margin: 0 -4px 56px; padding: 22px 26px 20px; } .qz .jy-in { display: flex; flex-direction: column; min-height: 0; } .qz .jy-kind { flex: none; } .qz .jy-q { margin: auto 0; font-size: 1.32rem; line-height: 1.85; text-align: center; text-wrap: balance; } .qz .jy-q.m { font-size: 1.18rem; line-height: 1.8; text-align: left; } .qz .jy-q.s { font-size: 1.06rem; line-height: 1.75; text-align: left; } .qz .jy-q > .jy-word { font-size: 1.9rem; }\n.qz .jy-opts { flex: none; grid-template-rows: repeat(4, clamp(46px, 7.7vh, 64px)); } .qz .jy-opts.one .jy-o { min-height: 0; height: 100%; padding: 3px 6px; overflow: hidden; font-size: 1.2rem; } .qz .jy-opts.sen .jy-o { padding: 3px 2px; } .qz .jy-opts.sen .jy-o span { font-size: 1rem; line-height: 1.5; } .qz .jy-foot { min-height: 62px; } .qz .jy-o:disabled:not(.ok):not(.no) { color: rgba(239,233,220,.60); } .qz .jy-q, .qz .jy-o, .qz .jy-kind, .qz .jy-hint { text-shadow: 0 1px 5px rgba(6,9,18,.75); }\n.jy-col.gone { opacity: 0; transition: opacity .5s; pointer-events: none; }\n.jy-over { position: absolute; inset: 0; z-index: 4; display: flex; align-items: center; justify-content: center; padding: calc(56px + env(safe-area-inset-top, 0px)) 16px 14px; background: rgba(5,7,12,.62); animation: jy-dim .22s ease-out; } @keyframes jy-dim { from { opacity: 0; } }\n.jy-card { width: min(100%, 420px); overflow: hidden; border: 1px solid rgba(236,231,220,.30); border-radius: 4px; background: var(--bg); box-shadow: 0 18px 50px rgba(0,0,0,.6); animation: jy-card .3s cubic-bezier(.2,.8,.3,1); } @keyframes jy-card { from { transform: translateY(26px) scale(.97); opacity: 0; } } .jy-over.off { opacity: 0; transition: opacity .22s; pointer-events: none; } .jy-over.off .jy-card { transform: translateY(14px); transition: transform .22s ease-in; }\n.jy-win { position: relative; overflow: hidden; width: 100%; aspect-ratio: 390 / 440; max-height: calc(100vh - 200px); } .jy-win .jy-scene { position: absolute; left: 0; top: 0; width: 100%; transform: none; -webkit-mask-image: none; mask-image: none; } .jy-win .jy-snow { height: 100%; }\n.jy-cap { display: flex; align-items: baseline; justify-content: space-between; gap: 14px; padding: 11px 16px 10px; border-top: 1px solid var(--kei); } .jy-an { min-width: 0; font-size: 1.24rem; font-weight: 600; line-height: 1.5; color: var(--am); } .jy-cap > span { flex: none; font-size: .96rem; color: var(--cr2); } .jy-card .jy-foot { min-height: 58px; border-top: 1px solid var(--kei); } .jy-card .jy-foot button:not(.ans-undo) { min-height: 58px; }\n@media (max-height: 700px) { .qz .jy-ring { margin-bottom: 50px; padding: 16px 24px 14px; } } @media (prefers-reduced-motion: reduce) { .jy-over, .jy-card { animation: none; } }\n.jy-sky > .jy-scene { transform-origin: 50% 0; } #jy-view.slow .jy-sky > .jy-scene, #jy-view.asa .jy-sky > .jy-scene { transition: transform 1.4s ease-in-out; }";
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    return { open: open, free: free, isFree: function() { return !!FREE; }, on: isOn, deep: function() { return 1 + (G ? 1 : 0) + ($('.jy-sheet').hidden ? 0 : 1); }, back: back, home: function() { return real(home); }, bindHome: bindHome, badges: function() { return real(badges); }, phase: function() { return real(phase); } };
})();
