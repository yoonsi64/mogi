// ===== 合格への道: a plan for every day up to the test, made of what the app already has =====
// You give the test day, the minutes a day and a word book; the days from now to the test are cut into periods
// (土台づくり → 問題を解く → 本番の形で → 仕上げ; a short plan has fewer), and each day gets a short list of things to do in
// the app's own modes: the word book's cards, new patterns with the チューター, its reviews, the two quizzes, questions of
// the 教材, 今日の復習, and on some Sundays a 模擬試験. Nothing new is asked or recorded by the plan itself: a thing is
// done when the mode's own record says so (work done there without coming through the plan counts too).
//   ホーム       with a plan, the 今日 card is the plan's day (how many of today's things are done, the week, the period,
//               the next thing to do) and 今日の復習 is one of the things; without one, a line to make a plan
//   合格への道   the page: today's list, what is coming (模擬試験, the periods, the test), 計画を変える
// Kept in jlptStudyPath (so it is in the backup and the オンライン保存):
//   { v: 1, on, start, exam, min, deck, noNew: no pattern left to learn,
//     days: { 'YYYY-MM-DD': { t: [the things of that day], d: { thing: 1 when done }, k: how many done,
//                             g, w: the two quizzes' counts of questions answered when the day began, bn: 教材 questions asked for,
//                             nn: new patterns asked for, ge: the patterns chosen } } }
// The test day is the app's own 試験日 (設定): making a plan sets it, and a change made there moves the plan.
// The whole feature is this file and the lines of app.js that name MogiStudyPath; without the file they do nothing.
window.MogiStudyPath = (function() {
    var KEY = 'jlptStudyPath', WEEK = '日月火水木金土', MINS = [20, 30, 45, 60, 90], QUIZ_N = 10;
    var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.6l4.6 4.6L19 7.6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var KINDS = { base: ['土台づくり', '単語帳のカード、新しい文型、クイズ'], solve: ['問題を解く', '教材の問題を毎日。単語と文型もつづける'],
                  real: ['本番の形で', '日曜は模擬試験。ほかの日は教材と見直し'], final: ['仕上げ', 'まちがえた問題の見直し、単語、クイズ'] };
    var CSS = [
        '.sp-line { flex-basis: 100%; width: 100%; box-sizing: border-box; display: flex; align-items: center; justify-content: space-between; gap: 10px; min-height: 36px; padding: 0; border: 0; background: none; color: var(--text-sub); font: inherit; font-size: 0.82rem; text-align: left; cursor: pointer; }',
        '.sp-line b { color: var(--text-main); }',
        '.sp-line .sp-more { flex: none; color: var(--active-blue); font-weight: bold; }',
        '.sp-dots { display: inline-flex; gap: 5px; margin-right: 8px; vertical-align: middle; }',
        '.sp-dots i { width: 10px; height: 10px; box-sizing: border-box; border: 2px solid var(--border-light); border-radius: 50%; }',
        '.sp-dots i.on { border-color: var(--active-blue); background: var(--active-blue); }',
        '.sp-page .stat-card { padding: 16px; }',
        '.sp-top { display: flex; align-items: center; gap: 18px; }',
        '.sp-top .sp-tx { flex: 1; min-width: 0; }',
        '.sp-top .sp-g { margin-bottom: 8px; font-size: 1rem; }',
        '.sp-top .sp-me { margin-top: 6px; font-size: 0.82rem; color: var(--text-sub); }',
        '.sp-top .sp-me b, .sp-top .sp-g b { color: var(--text-main); }',
        '.sp-top .week-bars { display: block; width: 100%; max-width: 230px; }',
        '.sp-page .stat-card > .practice-btn { margin-top: 14px; }',
        '.sp-row { display: grid; grid-template-columns: 28px minmax(0, 1fr) auto 10px; align-items: center; column-gap: 12px; width: 100%; padding: 13px 0; border: 0; border-top: 1px solid var(--border-light); background: none; color: var(--text-main); font: inherit; text-align: left; }',
        'button.sp-row { cursor: pointer; }',
        '.sp-row:first-child { border-top: 0; padding-top: 2px; }',
        '.sp-row:last-child { padding-bottom: 2px; }',
        '.sp-st { display: flex; align-items: center; justify-content: center; width: 26px; height: 26px; box-sizing: border-box; border: 2px solid var(--border-light); border-radius: 50%; }',
        '.sp-st.on { border-color: var(--active-blue); background: var(--active-blue); color: var(--surface); }',
        '.sp-st.next { border-color: var(--active-blue); }',
        '.sp-st svg { width: 15px; height: 15px; }',
        '.sp-t { min-width: 0; }',
        '.sp-t b { display: block; font-size: 1rem; line-height: 1.4; }',
        '.sp-t span { display: block; font-size: 0.8rem; line-height: 1.45; color: var(--text-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
        '.sp-row.done .sp-t b { font-weight: 600; color: var(--text-sub); }',
        '.sp-m { min-width: 34px; font-size: 0.8rem; color: var(--text-sub); font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }',
        '.sp-ch { font-size: 1.05rem; font-weight: bold; line-height: 1; color: var(--active-blue); }',
        '.sp-row.done .sp-ch { visibility: hidden; }',
        '.sp-ev { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 9px 0; border-top: 1px solid var(--border-light); font-size: 0.88rem; }',
        '.sp-ev:first-child { border-top: 0; padding-top: 2px; }',
        '.sp-ev:last-of-type { padding-bottom: 2px; }',
        '.sp-ev span { font-size: 0.8rem; color: var(--text-sub); text-align: right; }',
        '.sp-ev.now b::after { content: "いま"; margin-left: 8px; font-size: 0.72rem; font-weight: bold; color: var(--active-blue); }',
        '.sp-note { margin: 12px 0 0; font-size: 0.78rem; line-height: 1.65; color: var(--text-sub); }',
        '.sp-lead { margin: 0 0 6px; font-size: 0.86rem; line-height: 1.7; color: var(--text-sub); }',
        '.sp-set.gx-qs-set { margin-top: 6px; }',
        '.sp-set .gx-qs-grid.n5 { grid-template-columns: repeat(5, minmax(0, 1fr)); }',
        '.sp-other { grid-column: 2; display: flex; align-items: center; min-height: 44px; }',
        '.sp-other[hidden] { display: none; }',
        '.sp-other input, .sp-deck { min-height: 44px; max-width: 100%; padding: 0 2px; border: 0; border-bottom: 1px solid var(--border-light); border-radius: 0; background: none; color: var(--text-main); font: inherit; font-size: 0.9rem; }',
        '.sp-deck { width: 100%; font-weight: bold; }',
        '.sp-ph b { display: block; }',
        '.sp-ph { display: block; }',
        '.sp-ph .sp-ph-h { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }',
        '.sp-ph .sp-ph-s { display: block; margin-top: 1px; font-size: 0.78rem; line-height: 1.5; color: var(--text-sub); text-align: left; }',
        '.sp-page > .practice-btn { margin-top: 12px; }'
    ].join('\n');
    (function() { try { var st = document.createElement('style'); st.id = 'sp-style'; st.textContent = CSS; document.head.appendChild(st); } catch (e) {} })();

    // ----- the plan -----
    function load() { var P = null; try { P = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} if (P && typeof P === 'object' && (!P.days || typeof P.days !== 'object')) P.days = {}; return P && typeof P === 'object' ? P : null; }
    function save(P) {
        var keys = Object.keys(P.days).sort(); while (keys.length > 400) delete P.days[keys.shift()];
        try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {}
    }
    function tday() { return getTodayDateString(); }
    function gap(a, b) { return Math.round((parseYmd(b) - parseYmd(a)) / 86400000); }          // days from a to b
    function md(d) { return (d.getMonth() + 1) + '月' + d.getDate() + '日'; }
    function mdw(d) { return md(d) + '（' + WEEK.charAt(d.getDay()) + '）'; }
    // the plan in use: on, with a test day still ahead. The 試験日 of 設定 is the test day (a change there moves the plan)
    function active() {
        var P = load(); if (!P || !P.on || !parseYmd(P.start)) return null;
        var set = getSetting('examDate', '');
        if (parseYmd(set) && set !== P.exam) { P.exam = set; save(P); }
        return parseYmd(P.exam) && gap(tday(), P.exam) > 0 && gap(P.start, P.exam) > 0 ? P : null;
    }
    // the periods: [{ k, no, name, from, to (days, both counted), n }]. The days counted run from the start to the day before the test.
    function spans(P) {
        var D = gap(P.start, P.exam), out = [], at = parseYmd(P.start); if (!(D > 0)) return out;
        var p4 = D >= 28 ? 14 : D >= 10 ? Math.max(3, Math.round(D * 0.3)) : D;
        var p3 = D >= 56 ? Math.round((D - p4) * 0.25) : D >= 28 ? Math.round((D - p4) * 0.3) : 0;
        var rest = D - p4 - p3, p1 = D >= 56 ? Math.round(rest / 2) : 0, len = [p1, rest - p1, p3, p4];
        if (D >= 28) {          // a period begins on a Monday (the nearest one), when that leaves each at least three days
            var cut = [p1, rest, rest + p3].map(function(off, i) {
                if (!len[i] && !(i && len[i - 1])) return off;
                var w = (addDays(at, off).getDay() + 6) % 7; return off + (w <= 3 ? -w : 7 - w);
            });
            var snapped = [cut[0], cut[1] - cut[0], cut[2] - cut[1], D - cut[2]];
            if (snapped.every(function(n, i) { return len[i] ? n >= 3 : n === 0; })) len = snapped;
        }
        [['base', len[0]], ['solve', len[1]], ['real', len[2]], ['final', len[3]]].forEach(function(x) {
            if (!(x[1] > 0)) return;
            out.push({ k: x[0], no: out.length + 1, name: KINDS[x[0]][0], from: dateKey(at), to: dateKey(addDays(at, x[1] - 1)), n: x[1] });
            at = addDays(at, x[1]);
        });
        return out;
    }
    function phaseOf(P, key) { var s = spans(P), hit = s.filter(function(x) { return key >= x.from && key <= x.to; })[0]; return hit || (key < P.start ? s[0] : s[s.length - 1]) || null; }
    function phaseName(ph) { return '第' + ph.no + '期 ' + ph.name; }
    // 模擬試験 on a Sunday: in 本番の形で every week; before that the first Sunday of the plan (to see where you stand) and every
    // fourth after it; in 仕上げ once, a week before the test
    function mockDay(P, key) {
        if (!mockLibs().length) return false;
        var d = parseYmd(key), left = gap(key, P.exam), ph = phaseOf(P, key); if (!ph || left <= 0 || key < P.start) return false;
        if (ph.k === 'final') return left === 7;
        if (d.getDay() !== 0) return false;
        if (ph.k === 'real') return true;
        var first = parseYmd(P.start); while (first.getDay() !== 0) first = addDays(first, 1);
        return Math.round((d - first) / 604800000) % 4 === 0;
    }
    // the things of a day, in order, before what depends on the day itself (see dayRec). 今日の復習 and the チューター's reviews
    // are short and come on top when there are any; the rest is sized to the minutes of the day (see MIN_OF):
    //   土台づくり  cards, new patterns, the quizzes; 教材 from 45分
    //   問題を解く  cards, 教材, new patterns while any are left (from 30分), the quizzes from 45分
    //   本番の形で  (the other days of a 模擬試験 week) cards, 教材, the quizzes from 45分
    //   仕上げ      cards, the quizzes from 30分, some 教材
    function planFor(P, key) {
        var ph = phaseOf(P, key), B = P.min, left = gap(key, P.exam), n = gap(P.start, key), alt = n % 2 ? 'wquiz' : 'gquiz', other = n % 2 ? 'gquiz' : 'wquiz', t;
        if (!ph) return [];
        if (mockDay(P, key)) return ['mock'];
        if (left === 1) return ['review', 'words'];          // the day before: light
        if (ph.k === 'base') t = ['words', 'tnew', 'trev', 'review', B >= 30 && alt, B >= 30 && B !== 45 && other, B >= 45 && 'book'];
        else if (ph.k === 'solve') t = ['words', 'book', 'review', B >= 45 && alt, B >= 60 && other, 'trev', B >= 30 && 'tnew'];
        else if (ph.k === 'real') t = ['review', 'words', 'book', B >= 45 && alt, B >= 60 && other, 'trev'];
        else t = ['review', 'words', B >= 30 && alt, B >= 45 && other, 'book', 'trev'];
        return t.filter(Boolean);
    }
    // 教材 questions of a day, and new patterns, by the period and the minutes
    var BOOK_N = { base: { 45: 20, 60: 30, 90: 60 }, solve: { 20: 10, 30: 20, 45: 30, 60: 40, 90: 60 }, real: { 20: 10, 30: 20, 45: 30, 60: 40, 90: 60 }, final: { 20: 10, 30: 10, 45: 20, 60: 30, 90: 40 } };
    function bookN(P, k) { return (BOOK_N[k] || {})[P.min] || 20; }
    function newN(P, k) { return k === 'base' ? (P.min >= 45 ? 5 : 3) : P.min >= 90 ? 5 : 3; }
    // today's record, made at the first look of the day: the things that have nothing to do today are left out
    function dayRec(P) {
        var key = tday(), R = P.days[key]; if (R && Array.isArray(R.t)) return R;
        var ph = phaseOf(P, key), rv = todaysReview();
        var t = planFor(P, key).filter(function(id) {
            return id === 'trev' ? tutorDueKeys().length > 0 : id === 'review' ? rv.ids.length > 0 : id === 'tnew' ? !P.noNew : id === 'words' ? !!deckById(P.deck) : true;
        });
        var old = R || {};          // (the plan was changed today: what was done stays done)
        R = P.days[key] = { t: t, d: old.d || {}, k: 0, g: old.g >= 0 ? old.g : gidxBadge().n || 0, w: old.w >= 0 ? old.w : vqSeen.n, bn: bookN(P, ph.k), nn: newN(P, ph.k) };
        if (old.ge) R.ge = old.ge;
        Object.keys(R.d).forEach(function(id) { if (t.indexOf(id) < 0) delete R.d[id]; });
        save(P);
        return R;
    }

    // ----- how far each thing is, read from the mode's own record -----
    function deckState(id) {
        var d = deckById(id); if (!d) return null;
        var saved = loadJSON('jlptDeck_' + id, []), t = tday(), seen = 0, due = 0, did = 0;
        (Array.isArray(saved) ? saved : []).forEach(function(e) {
            var st = e && e.srs; if (!st || !st.state || st.state === 'new') return;
            seen++; if (!e.due || e.due <= t) due++; if (st.last === t) did++;
        });
        var lim = getSetting('srsNewPerDay', 20), rec = getSetting('srsNewDay_' + id, null), left = lim === 0 ? Infinity : Math.max(0, lim - (rec && rec.d === t ? rec.n : 0));
        return { title: d.title, fresh: Math.min(Math.max(0, d.words.length - seen), left), due: due, did: did };
    }
    function bookToday() {          // questions of the 教材 answered today (今日の復習 has its own line)
        var from = parseYmd(tday()).getTime(), n = 0;
        for (var i = attemptLog.length - 1; i >= 0 && attemptLog[i].t >= from; i--) if (!attemptLog[i].rv) n++;
        return n;
    }
    function tutorTitle(key) { return '合格への道 ' + md(parseYmd(key)); }
    function mockToday() { var t = tday(); return Object.keys(mockHist).some(function(id) { return (Array.isArray(mockHist[id]) ? mockHist[id] : []).some(function(h) { return h.t && dateKey(new Date(h.t)) === t; }); }); }
    // one thing of today: { id, title, sub, min, done }
    function stateOf(P, R, id, rv) {
        var key = tday(), s = { id: id, done: false };
        if (id === 'words') {
            var D = deckState(P.deck) || { title: '', fresh: 0, due: 0, did: 0 };
            s.done = D.fresh + D.due === 0;
            s.title = '単語　' + ([D.fresh ? '新しい語 ' + D.fresh : '', D.due ? '復習 ' + D.due : ''].filter(Boolean).join('・') || '今日のカード'); s.sub = D.title + ' › カードで復習'; s.min = 10; s.short = '単語のカード';
        } else if (id === 'tnew') {
            var ts = tutorStore().s.filter(function(x) { return x.t === tutorTitle(key); })[0];
            s.done = !!(ts && ts.end);
            s.title = '文型　新しい文型 ' + (R.ge ? R.ge.length : R.nn) + 'つ'; s.sub = R.ge ? R.ge.join('・') : 'チューター › 説明カードと確認'; s.min = (R.ge ? R.ge.length : R.nn) * 2; s.short = '文型 ' + (R.ge ? R.ge.length : R.nn) + 'つ（チューター）';
        } else if (id === 'trev') {
            var due = tutorDueKeys().length;
            s.done = !due; s.title = '文型と言葉の復習' + (due ? '　' + due + '項目' : ''); s.sub = 'チューター › 復習'; s.min = 5; s.short = 'チューターの復習';
        } else if (id === 'gquiz' || id === 'wquiz') {
            var g = id === 'gquiz', n = Math.max(0, (g ? gidxBadge().n || 0 : vqSeen.n) - (g ? R.g : R.w));
            s.done = n >= QUIZ_N; s.title = (g ? '文型クイズ' : '文字・語彙クイズ') + '　' + QUIZ_N + '問'; s.sub = n ? 'きょう ' + Math.min(n, QUIZ_N) + ' / ' + QUIZ_N + '問' : g ? '学ぶ › 文型 › 文型クイズ' : '単語 › 文字・語彙クイズ';
            s.min = g ? 8 : 6; s.short = (g ? '文型クイズ' : '文字・語彙クイズ') + ' ' + QUIZ_N + '問';
        } else if (id === 'book') {
            var b = bookToday(), last = getLastSession(), lib = last && getLib(last.lib);
            s.done = b >= R.bn; s.title = '教材　' + R.bn + '問';
            s.sub = (b ? 'きょう ' + Math.min(b, R.bn) + ' / ' + R.bn + '問' : '') + (last ? (b ? '・' : '') + (lib.short || lib.title) + ' › ' + placeLabel(lib, last.week, last.day) : b ? '' : '学ぶ › 教材からえらぶ');
            s.min = Math.round(R.bn * 0.75); s.short = '教材 ' + R.bn + '問';
        } else if (id === 'review') {
            s.done = rv.ids.length > 0 && !rv.remaining.length; s.title = '今日の復習　' + rv.ids.length + '問';
            s.sub = rv.done && !s.done ? 'きょう ' + rv.done + ' / ' + rv.ids.length + '問' : 'まちがえた問題の解き直し'; s.min = Math.max(5, Math.round(rv.ids.length / 2)); s.short = '今日の復習';
        } else if (id === 'mock') {
            var lb = mockLibs()[0];
            s.done = mockToday(); s.title = '模擬試験　1回分'; s.sub = '言語知識・読解　' + ((lb && lb.mockMinutes) || 110) + '分'; s.min = (lb && lb.mockMinutes) || 110; s.short = '模擬試験';
        }
        return s;
    }
    // today as it stands: { R, list, k (done), n, next }. A thing once done stays done for the day.
    function now(P) {
        var R = dayRec(P), rv = todaysReview(), changed = false;
        var list = R.t.map(function(id) {
            var s = stateOf(P, R, id, rv);
            if (R.d[id]) s.done = true; else if (s.done) { R.d[id] = 1; changed = true; }
            return s;
        });
        var k = list.filter(function(s) { return s.done; }).length;
        if (R.k !== k) { R.k = k; changed = true; }
        if (changed) save(P);
        return { R: R, list: list, k: k, n: list.length, next: list.filter(function(s) { return !s.done; })[0] || null };
    }

    // ----- opening the mode of a thing -----
    function go(P, id) {
        var R = dayRec(P), key = tday();
        if (id === 'words') {
            openSub('words', 'decks');
            if (activeDeck !== P.deck) { switchDeck(P.deck); renderWordListItems(); }
            else if (wlWeek) { wlWeek = ''; syncDaySelect(); renderWordListItems(); }          // (every day of the book, not the days picked)
            startFlashcards(false);
        } else if (id === 'tnew') {
            showToast('文型を準備しています…', 1500);
            gidxLoad(function(failed) {
                if (failed || !gidxE) { showToast('文型を読み込めませんでした。通信できるときにもう一度開いてください。'); return; }
                if (!R.ge) {          // the next patterns not yet met: N1 first, in the order of the 文型さくいん
                    var met = tutorStore().r, names = [];
                    [1, 2, 3].forEach(function(lv) { gidxE.forEach(function(e) {
                        if (names.length >= R.nn || e.lv !== lv || e.kd) return;
                        var l = gidxQzLog[e.n];
                        if (met['g:' + (e.g.length ? e.g[0] : 'e' + e.i)] || (l && l[0] >= 2)) return;
                        names.push(e.n);
                    }); });
                    if (!names.length) { P.noNew = 1; R.t = R.t.filter(function(x) { return x !== 'tnew'; }); save(P); showToast('新しい文型は、もうありません'); if (isOpen()) page(); else returnHome(); return; }
                    R.ge = names; save(P);
                }
                tutorOpenFrom('home', tutorTitle(key), [], { ge: R.ge });
            });
        } else if (id === 'trev') { tutorHubOpen(); tutorReviewStart(); }
        else if (id === 'gquiz') { openSub('learn', 'grammar'); gidxLoad(function(failed) { if (!failed && gidxE && navActiveTab() === 'learn') gidxQuizSetup(); }); }
        else if (id === 'wquiz') openSub('words', 'quiz');
        else if (id === 'book') { var last = getLastSession(); if (last) startDay(last.week, last.day, last.lib); else openSub('learn', 'library'); }
        else if (id === 'review') { pendingOrigin = 'home'; startReviewPractice(); }
        else if (id === 'mock') {          // the list of tests on ホーム: a test is begun there, not by one tap here
            homeMockOpen = true; returnHome();
            var panel = document.getElementById('home-mock-panel'); if (panel) setTimeout(function() { panel.scrollIntoView({ block: 'start' }); }, 60);
        }
    }

    // ----- drawing -----
    function goalHtml(T) { return T.k >= T.n ? '<b>今日の分は終わりました</b>' : 'あと <b>' + (T.n - T.k) + 'つ</b> で今日の分は終わり'; }
    function ring(T, size) { return ringSvg(T.n ? T.k / T.n * 100 : 0, size, T.k + ' / ' + T.n, '今日の分'); }
    // this week, a bar a day: all of the day's things done, some of them, none (the days before the plan and the days to come are empty)
    function weekSvg(P) {
        var mon = mondayOf(new Date()), tk = tday(), W = 210, H = 24, bw = 18, g = (W - bw * 7) / 6;
        var svg = '<svg class="week-bars" viewBox="0 0 ' + W + ' ' + (H + 13) + '" preserveAspectRatio="xMinYMid meet" role="img" aria-label="今週の進み">';
        for (var i = 0; i < 7; i++) {
            var k = dateKey(addDays(mon, i)), R = P.days[k], n = R && R.t ? R.t.length : 0, done = R ? R.k || 0 : 0, x = i * (bw + g), today = k === tk, lab = '月火水木金土日'.charAt(i);
            var h = n && done ? Math.max(4, Math.round(done / n * H)) : 0;
            svg += '<rect x="' + x + '" y="0" width="' + bw + '" height="' + H + '" rx="4" fill="var(--track)" opacity="' + (today ? 0.9 : 0.55) + '"/>' +
                (h ? '<rect x="' + x + '" y="' + (H - h) + '" width="' + bw + '" height="' + h + '" rx="4" fill="var(--active-blue)" opacity="' + (done >= n ? 1 : 0.55) + '"><title>' + lab + ' ' + done + ' / ' + n + '</title></rect>' : '') +
                '<text x="' + (x + bw / 2) + '" y="' + (H + 11) + '" text-anchor="middle" font-size="9" fill="currentColor" opacity="' + (today ? 1 : 0.55) + '" font-weight="' + (today ? 'bold' : 'normal') + '">' + lab + '</text>';
        }
        return svg + '</svg>';
    }
    function lineHtml(T) {
        var dots = ''; if (T) T.list.forEach(function(s) { dots += '<i' + (s.done ? ' class="on"' : '') + '></i>'; });
        return (T ? '<span><span class="sp-dots" aria-hidden="true">' + dots + '</span><b>合格への道</b></span><span class="sp-more">ぜんぶ見る ›</span>'
                  : '<span><b>合格への道</b>　試験日までの計画をつくる</span><span class="sp-more">はじめる ›</span>');
    }
    // ホーム: called when the page has been drawn and bound
    function home() {
        try {
            var card = quizContainer.querySelector('.home-today'); if (!card || card.querySelector('.sp-line')) return;
            var P = active(), T = P ? now(P) : null, line = document.createElement('button');
            line.className = 'sp-line'; line.innerHTML = lineHtml(T);
            line.addEventListener('click', function() { if (active()) page(); else setup(); });
            card.appendChild(line);
            if (!P) return;
            var ph = phaseOf(P, tday()), svg = card.querySelector('svg.ring-svg'), goal = card.querySelector('.home-today-goal'), wk = card.querySelector('svg.week-bars'), meta = card.querySelector('.home-today-meta');
            if (svg) svg.outerHTML = ring(T, 66);
            if (goal) goal.innerHTML = goalHtml(T);
            if (wk) wk.outerHTML = weekSvg(P);
            if (meta) { var streak = meta.querySelector('span'); meta.innerHTML = '<span>' + '第' + ph.no + '期 <b>' + ph.name + '</b></span>' + (streak ? streak.outerHTML : ''); }
            var rv = document.getElementById('home-review'); if (rv && T.R.t.indexOf('review') >= 0) rv.style.display = 'none';          // (it is one of today's things)
            if (!T.next) return;
            var pills = card.querySelector('.home-pills');
            if (!pills) { pills = document.createElement('div'); pills.className = 'home-pills'; card.insertBefore(pills, line); }
            pills.innerHTML = '<button id="sp-go" class="home-pill go">▶ ' + (T.k ? 'つづける' : 'はじめる') + '：' + escapeHtml(T.next.short) + '</button>';
            pills.firstChild.addEventListener('click', function() { go(P, T.next.id); });
        } catch (e) {}
    }
    function isOpen() { var el = quizContainer.querySelector('.sp-page'); return !!el && el.offsetParent !== null && navActiveTab() === 'home' && !document.body.classList.contains('in-quiz'); }
    function show(html) { quizContainer.innerHTML = '<div class="sp-page">' + html + '</div>'; window.scrollTo(0, 0); }
    function on(sel, f) { var b = quizContainer.querySelector(sel); if (b) b.addEventListener('click', f); }
    // what is coming: the next 模擬試験, the periods to come, the test
    function events(P) {
        var key = tday(), out = [], s = spans(P), first = true, d, k;
        for (var i = 0; i < 400; i++) {
            d = addDays(parseYmd(P.start), i); k = dateKey(d); if (k >= P.exam) break;
            if (mockDay(P, k)) { if (k >= key && !(k === key && mockToday())) { out.push([k, (first ? '実力チェック：' : '') + '模擬試験']); break; } first = false; }
        }
        s.forEach(function(x) { if (x.from > key) out.push([x.from, phaseName(x)]); });
        out.sort(function(a, b) { return a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0; });
        out.push([P.exam, 'JLPT N1']);
        return out;
    }
    // ----- 合格への道, the page -----
    function page() {
        var P = active(); if (!P) { setup(); return; }
        var T = now(P), ph = phaseOf(P, tday()), left = gap(tday(), P.exam), total = T.list.reduce(function(n, s) { return n + s.min; }, 0);
        show('<div class="pg-head"><h2>合格への道</h2><button class="pg-act sp-back">もどる</button></div>' +
            '<div class="stat-card"><div class="sp-top">' + ring(T, 96) + '<div class="sp-tx"><div class="sp-g">' + goalHtml(T) + '</div>' + weekSvg(P) +
            '<div class="sp-me">試験まで <b>' + left + '日</b>・' + phaseName(ph) + '</div></div></div>' +
            (T.next ? '<button class="practice-btn sp-go">' + (T.k ? 'つづける' : 'はじめる') + '：' + escapeHtml(T.next.short) + '</button>' : '') + '</div>' +
            '<div class="stats-group-head">今日やること（約' + total + '分）</div><div class="stat-card sp-list">' + T.list.map(function(s) {
                var st = s.done ? 'on' : s === T.next ? 'next' : '';
                return '<' + (s.done ? 'div' : 'button') + ' class="sp-row' + (s.done ? ' done' : '') + '" data-id="' + s.id + '"><span class="sp-st ' + st + '">' + (s.done ? CHECK : '') + '</span>' +
                    '<span class="sp-t"><b>' + escapeHtml(s.title) + '</b><span>' + escapeHtml(s.sub) + '</span></span><span class="sp-m">' + s.min + '分</span><span class="sp-ch" aria-hidden="true">›</span></' + (s.done ? 'div' : 'button') + '>';
            }).join('') + '</div>' +
            '<div class="stats-group-head">これから</div><div class="stat-card">' + events(P).map(function(e) {
                return '<div class="sp-ev"><b>' + mdw(parseYmd(e[0])) + '</b><span>' + escapeHtml(e[1]) + '</span></div>';
            }).join('') + '<p class="sp-note">聴解はこのアプリにありません。別に時間をとってください。</p></div>' +
            '<button class="practice-btn sub sp-edit">計画を変える</button>');
        on('.sp-back', function() { returnHome(); });
        on('.sp-edit', function() { setup(); });
        on('.sp-go', function() { go(P, T.next.id); });
        quizContainer.querySelectorAll('button.sp-row').forEach(function(b) { b.addEventListener('click', function() { go(P, b.getAttribute('data-id')); }); });
    }
    // ----- making or changing the plan -----
    function defaultDeck() {          // the word book studied most; with none studied, the first for N1
        var best = null, top = 0;
        WORD_DECKS.forEach(function(d) { var saved = loadJSON('jlptDeck_' + d.id, []), n = (Array.isArray(saved) ? saved : []).filter(function(e) { return e && e.srs && e.srs.state && e.srs.state !== 'new'; }).length; if (n > top) { top = n; best = d.id; } });
        return best || (WORD_DECKS.filter(function(d) { return /N1/.test(d.title); })[0] || WORD_DECKS[0] || {}).id || '';
    }
    function setup() {
        var old = load(), today = new Date(); today.setHours(0, 0, 0, 0);
        var days = []; for (var y = today.getFullYear(); y <= today.getFullYear() + 1; y++) days = days.concat(jlptDaysOf(y));
        days = days.filter(function(d) { return d > today; }).slice(0, 2).map(ymd);
        var cur = getSetting('examDate', ''), hasOld = !!(old && old.on);
        var F = { exam: parseYmd(cur) && cur > dateKey(today) ? cur : days[0], min: old && MINS.indexOf(old.min) >= 0 ? old.min : 45, deck: old && deckById(old.deck) ? old.deck : defaultDeck() };
        F.other = days.indexOf(F.exam) < 0;
        show('<div class="pg-head"><h2>合格への道</h2><button class="pg-act sp-back">もどる</button></div>' +
            '<p class="sp-lead">試験日までの毎日の分を、このアプリの学習から組みます。単語帳のカード、チューター、クイズ、教材、模擬試験を、時期に合わせてならべます。</p>' +
            '<div class="gx-qs-set sp-set">' +
            '<div class="gx-qs-h" id="sp-le">試験日</div><div class="gx-qs-grid" role="group" aria-labelledby="sp-le">' + days.map(function(k) { var d = parseYmd(k); return '<button class="gx-qs-chip" data-e="' + k + '" aria-pressed="false">' + md(d) + '<i>' + d.getFullYear() + '年</i></button>'; }).join('') +
            '<button class="gx-qs-chip" data-e="" aria-pressed="false">ほかの日<i>えらぶ</i></button></div>' +
            '<div class="sp-other" hidden><input type="date" class="sp-date" aria-label="試験日" min="' + dateKey(addDays(today, 1)) + '"></div>' +
            '<div class="gx-qs-h" id="sp-lm">1日の時間</div><div class="gx-qs-grid n5" role="group" aria-labelledby="sp-lm">' + MINS.map(function(m) { return '<button class="gx-qs-chip" data-m="' + m + '" aria-pressed="false">' + m + '分</button>'; }).join('') + '</div>' +
            '<div class="gx-qs-h" id="sp-ld">単語帳</div><div><select class="sp-deck" aria-labelledby="sp-ld">' + WORD_DECKS.map(function(d) { return '<option value="' + d.id + '">' + escapeHtml(d.title) + '（' + d.words.length.toLocaleString() + '語）</option>'; }).join('') + '</select></div>' +
            '</div><div class="stats-group-head" style="margin-top:20px">この計画</div><div class="stat-card" id="sp-prev"></div>' +
            '<button class="practice-btn sp-save">' + (hasOld ? 'この計画に変える' : 'この計画ではじめる') + '</button>' +
            (hasOld ? '<button class="practice-btn sub sp-off">計画をやめる</button>' : ''));
        var other = quizContainer.querySelector('.sp-other'), dateIn = quizContainer.querySelector('.sp-date'), deckSel = quizContainer.querySelector('.sp-deck'), saveB = quizContainer.querySelector('.sp-save');
        deckSel.value = F.deck; if (F.other) dateIn.value = F.exam;
        var sync = function() {
            quizContainer.querySelectorAll('.sp-set .gx-qs-chip').forEach(function(b) {
                gidxPressed(b, b.hasAttribute('data-e') ? (F.other ? b.getAttribute('data-e') === '' : b.getAttribute('data-e') === F.exam) : +b.getAttribute('data-m') === F.min);
            });
            other.hidden = !F.other;
            var ok = !!parseYmd(F.exam) && F.exam > dateKey(today), prev = document.getElementById('sp-prev');
            saveB.disabled = !ok;
            if (!ok) { prev.innerHTML = '<p class="sp-note" style="margin:0">試験日をえらんでください。</p>'; return; }
            var P = { start: hasOld && old.start <= dateKey(today) && old.start < F.exam ? old.start : dateKey(today), exam: F.exam, min: F.min, deck: F.deck }, s = spans(P), hasMock = mockLibs().length > 0;
            prev.innerHTML = s.map(function(x) {
                return '<div class="sp-ev sp-ph"><span class="sp-ph-h"><b>' + phaseName(x) + '</b><span>' + md(parseYmd(x.from)) + '〜' + md(parseYmd(x.to)) + '</span></span><span class="sp-ph-s">' + KINDS[x.k][1] + '</span></div>';
            }).join('') + '<div class="sp-ev"><b>' + mdw(parseYmd(P.exam)) + '</b><span>JLPT N1・あと' + gap(dateKey(today), P.exam) + '日</span></div>' +
                '<p class="sp-note">' + (hasMock ? '模擬試験は日曜です。はじめの日曜に1回、そのあと4週に1回、第' + ((s.filter(function(x) { return x.k === 'real'; })[0] || {}).no || s.length) + '期は毎週。' : '') + '聴解はこのアプリにありません。別に時間をとってください。</p>';
        };
        quizContainer.querySelectorAll('.sp-set .gx-qs-chip').forEach(function(b) { b.addEventListener('click', function() {
            if (b.hasAttribute('data-m')) F.min = +b.getAttribute('data-m');
            else if (b.getAttribute('data-e')) { F.other = false; F.exam = b.getAttribute('data-e'); }
            else { F.other = true; F.exam = dateIn.value || ''; }
            sync();
        }); });
        dateIn.addEventListener('change', function() { F.exam = dateIn.value || ''; sync(); });
        deckSel.addEventListener('change', function() { F.deck = deckSel.value; });
        on('.sp-back', function() { if (active()) page(); else returnHome(); });
        on('.sp-save', function() {
            var P = hasOld ? old : { v: 1, days: {} }, t = dateKey(today);
            if (!hasOld || !(P.start <= t) || !(P.start < F.exam)) P.start = t;
            if (P.days[t] && (P.deck !== F.deck || P.min !== F.min || P.exam !== F.exam)) delete P.days[t].t;          // today's list is made again
            P.on = 1; P.exam = F.exam; P.min = F.min; P.deck = F.deck; P.v = 1;
            save(P); setExamDate(F.exam);
            page();
        });
        on('.sp-off', function() {
            showConfirm('計画をやめる', 'ホームはもとの表示にもどります。これまでの学習の記録はそのままです。', 'やめる', true, function() { var P = load(); if (P) { P.on = 0; save(P); } returnHome(); });
        });
        sync();
    }
    return { home: home, isOpen: isOpen, close: function() { returnHome(); } };
})();
