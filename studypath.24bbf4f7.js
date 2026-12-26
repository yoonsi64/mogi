// ===== 合格への道: a plan for every day up to the test, made of what the app already has =====
// You give the test day, the minutes a day, a word book and the 教材 to work through; the days from now to the test are cut
// into periods (土台づくり → 問題を解く → 本番の形で → 仕上げ; a short plan has fewer), and each day gets a short list of things
// to do in the app's own modes: the word book's cards, new patterns with the チューター, its reviews, the two quizzes, questions
// of the 教材 (the next part of the books chosen; 読解 from a 読解 book on its own days), 今日の復習, and on some days a 模擬試験,
// with a look back at its mistakes the day after. Nothing new is asked or recorded by the plan itself: a thing is done when the
// mode's own record says so (work done there without coming through the plan counts too).
//   ホーム       with a plan, the 今日 card is the plan's day (how many of today's things are done, the week, the period,
//               the next thing to do) and 今日の復習 is one of the things; without one, a line to make a plan
//   合格への道   the page. 今日: today's list; a thing opened from here comes back here when it is left. 全体: the road as one bar
//               (a piece a period), the weeks so far with a square a day, the 模擬試験 taken against the pass mark, what is coming
//               (模擬試験, the periods, the test), the pace of the word book and of the patterns. 計画を変える.
// What a day is made to fit: the weaker of 文字・語彙 and 文法 in the 教材's answers gets the quiz on two days of three; a quiz
// asks from 苦手 when there is enough of it (always in the last two periods, every third day before); new patterns begin with the
// ones missed; in the last two periods 教材 is 苦手を練習 (the two kinds of question answered worst) while there are any.
// A day or more with nothing done: the page offers a lighter day. A day of the week can be a day off, the 模擬試験 can be on
// another day than Sunday, and Saturday and Sunday can have their own minutes.
// Kept in jlptStudyPath (so it is in the backup and the オンライン保存):
//   { v: 1, on, start, exam, min, minWe: minutes on Saturday and Sunday (0: the same), deck, books: [教材 ids, in order],
//     mockDow: the day of the week of the 模擬試験 (0 Sunday), rest: [days of the week off], noNew: no pattern left to learn,
//     pat: { left: N1 patterns not yet met, at }, mrev: the 模擬試験 (its end) already looked back at,
//     days: { 'YYYY-MM-DD': { t: [the things of that day], d: { thing: 1 when done }, k: how many done,
//                             g, w: the two quizzes' counts of questions answered when the day began, bn / rn: 教材 / 読解
//                             questions asked for, nn: new patterns asked for, ge: the patterns chosen, wa: the weaker area,
//                             bw: [[kind of question, % right]] for 苦手を練習, mr: the 模擬試験 to look back at,
//                             miss: days before it with nothing done, lc: 1 a lighter day was taken / 2 not, go: studying on a day off } } }
// The test day is the app's own 試験日 (設定): making a plan sets it, and a change made there moves the plan.
// The whole feature is this file and the lines of app.js that name MogiStudyPath; without the file they do nothing.
window.MogiStudyPath = (function() {
    var KEY = 'jlptStudyPath', WEEK = '日月火水木金土', MINS = [20, 30, 45, 60, 90], WE_MINS = [0, 60, 90, 120], QUIZ_N = 10, NEW_STEPS = [10, 20, 30, 50], PASS = 56;
    var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.6l4.6 4.6L19 7.6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var KINDS = { base: ['土台づくり', '単語帳のカード、新しい文型、クイズ'], solve: ['問題を解く', '教材の問題を毎日。単語と文型もつづける'],
                  real: ['本番の形で', '週に1回の模擬試験。ほかの日は苦手と見直し'], final: ['仕上げ', 'まちがえた問題の見直し、単語、クイズ'] };
    var VOCAB = ['Kanji Reading', 'Orthography', 'Word Formation', 'Context', 'Paraphrases', 'Usage'], GRAM = ['Grammar', 'Composition', 'Text Grammar'];
    var pending = null;          // the thing opened from the plan and not yet come back from: { id }
    var form = null;             // the plan being made or changed (kept while the 教材 are chosen)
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
        '.sp-ev:last-child, .sp-ev:last-of-type { padding-bottom: 2px; }',
        '.sp-ev span { font-size: 0.8rem; color: var(--text-sub); text-align: right; }',
        '.sp-pc { padding: 9px 0; border-top: 1px solid var(--border-light); }',
        '.sp-pc:first-child { border-top: 0; padding-top: 2px; }',
        '.sp-pc:last-child { padding-bottom: 2px; }',
        '.sp-pc b { display: block; font-size: 0.88rem; }',
        '.sp-pc span { display: block; margin-top: 1px; font-size: 0.8rem; line-height: 1.5; color: var(--text-sub); }',
        '.sp-pc.warn span { color: var(--text-main); font-weight: bold; }',
        '.sp-pc + .practice-btn { margin-top: 6px; }',
        '.sp-note { margin: 12px 0 0; font-size: 0.78rem; line-height: 1.65; color: var(--text-sub); }',
        '.sp-lead { margin: 0 0 6px; font-size: 0.86rem; line-height: 1.7; color: var(--text-sub); }',
        '.sp-tabs { display: grid; grid-template-columns: 1fr 1fr; margin: 2px 0 14px; border-bottom: 1px solid var(--border-light); }',
        '.sp-tab { position: relative; min-height: 44px; padding: 0; border: 0; background: none; color: var(--text-sub); font: inherit; font-size: 0.9rem; font-weight: bold; cursor: pointer; }',
        '.sp-tab.on { color: var(--active-blue); }',
        '.sp-tab.on::after { content: ""; position: absolute; left: 6px; right: 6px; bottom: -1px; height: 3px; border-radius: 3px 3px 0 0; background: var(--active-blue); }',
        '.sp-bar { display: flex; gap: 3px; height: 14px; margin: 2px 0 6px; }',
        '.sp-bar i { position: relative; display: block; min-width: 4px; border-radius: 4px; background: var(--track); overflow: hidden; }',
        '.sp-bar i u { position: absolute; left: 0; top: 0; bottom: 0; background: var(--active-blue); }',
        '.sp-barl { display: flex; gap: 3px; font-size: 0.72rem; line-height: 1.3; color: var(--text-sub); }',
        '.sp-barl span { min-width: 4px; white-space: nowrap; overflow: hidden; }',
        '.sp-barl span.on { font-weight: bold; color: var(--text-main); }',
        '.sp-now { margin-top: 10px; font-size: 0.86rem; color: var(--text-sub); }',
        '.sp-now b { color: var(--text-main); }',
        '.sp-wk { display: grid; grid-template-columns: 4.2em minmax(0, 1fr) auto; align-items: center; gap: 10px; padding: 9px 0; border-top: 1px solid var(--border-light); font-size: 0.8rem; line-height: 1.35; color: var(--text-sub); }',
        '.sp-wk:first-child { border-top: 0; padding-top: 2px; }',
        '.sp-wk:last-child { padding-bottom: 2px; }',
        '.sp-wk.on { font-weight: bold; color: var(--text-main); }',
        '.sp-wk > span:last-child { font-variant-numeric: tabular-nums; text-align: right; }',
        '.sp-sq { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; max-width: 190px; }',
        '.sp-sq i { display: block; aspect-ratio: 1 / 1; border-radius: 4px; background: var(--track); }',
        '.sp-sq i.l1 { background: color-mix(in srgb, var(--active-blue) 25%, var(--surface)); }',
        '.sp-sq i.l2 { background: color-mix(in srgb, var(--active-blue) 58%, var(--surface)); }',
        '.sp-sq i.l3 { background: var(--active-blue); }',
        '.sp-sq i.f { background: none; box-shadow: inset 0 0 0 1px var(--border-light); }',
        '.sp-sq i.o { visibility: hidden; }',
        '.sp-catch b { display: block; font-size: 1rem; }',
        '.sp-catch span { display: block; margin-top: 2px; font-size: 0.82rem; line-height: 1.6; color: var(--text-sub); }',
        '.sp-two { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px; }',
        '.sp-two .practice-btn { margin: 0; }',
        '.sp-mk { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: 8px 12px; font-size: 0.84rem; }',
        '.sp-mk .sp-mk-t { position: relative; height: 10px; border-radius: 5px; background: var(--track); }',
        '.sp-mk .sp-mk-t u { position: absolute; left: 0; top: 0; bottom: 0; border-radius: 5px; background: var(--active-blue); }',
        '.sp-mk .sp-mk-t s { position: absolute; top: -4px; bottom: -4px; width: 2px; background: var(--text-main); }',
        '.sp-mk span { color: var(--text-sub); font-variant-numeric: tabular-nums; }',
        '.sp-mk b { font-variant-numeric: tabular-nums; text-align: right; }',
        '.sp-set.gx-qs-set { margin-top: 6px; }',
        '.sp-set .gx-qs-grid.n5 { grid-template-columns: repeat(5, minmax(0, 1fr)); }',
        '.sp-set .gx-qs-grid.n7 { grid-template-columns: repeat(7, minmax(0, 1fr)); }',
        '.sp-set .gx-qs-grid.n4 { grid-template-columns: repeat(4, minmax(0, 1fr)); }',
        '.sp-other { grid-column: 2; display: flex; align-items: center; min-height: 44px; }',
        '.sp-other[hidden] { display: none; }',
        '.sp-other input, .sp-deck { min-height: 44px; max-width: 100%; padding: 0 2px; border: 0; border-bottom: 1px solid var(--border-light); border-radius: 0; background: none; color: var(--text-main); font: inherit; font-size: 0.9rem; }',
        '.sp-deck { width: 100%; font-weight: bold; }',
        '.sp-pick { display: flex; align-items: center; justify-content: space-between; gap: 10px; width: 100%; min-height: 44px; padding: 0 2px; border: 0; border-bottom: 1px solid var(--border-light); background: none; color: var(--text-main); font: inherit; font-size: 0.9rem; font-weight: bold; text-align: left; cursor: pointer; }',
        '.sp-pick span { min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
        '.sp-pick i { flex: none; font-style: normal; color: var(--active-blue); }',
        '.sp-ph { display: block; }',
        '.sp-ph .sp-ph-h { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; }',
        '.sp-ph .sp-ph-s { display: block; margin-top: 1px; font-size: 0.78rem; line-height: 1.5; color: var(--text-sub); text-align: left; }',
        '.sp-page > .practice-btn { margin-top: 12px; }',
        '.practice-btn.sp-ret { margin-bottom: 4px; }'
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
    function minsOf(P, key) { var d = parseYmd(key).getDay(); return P.minWe && (d === 0 || d === 6) ? P.minWe : P.min; }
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
    function mockDow(P) { return P.mockDow >= 0 && P.mockDow <= 6 ? P.mockDow : 0; }
    // 模擬試験 on its day of the week (Sunday unless chosen otherwise): in 本番の形で every week; before that the first such day of
    // the plan (to see where you stand) and every fourth after it; in 仕上げ once, about a week before the test
    function mockDay(P, key) {
        if (!mockLibs().length) return false;
        var d = parseYmd(key), left = gap(key, P.exam), ph = phaseOf(P, key), dow = mockDow(P); if (!ph || left <= 0 || key < P.start || d.getDay() !== dow) return false;
        if (ph.k === 'final') return left >= 5 && left <= 11;
        if (ph.k === 'real') return true;
        var first = parseYmd(P.start); while (first.getDay() !== dow) first = addDays(first, 1);
        return Math.round((d - first) / 604800000) % 4 === 0;
    }
    function isRest(P, key) { return Array.isArray(P.rest) && P.rest.indexOf(parseYmd(key).getDay()) >= 0 && !mockDay(P, key); }
    // ----- the 教材 of the plan: which are 読解 books, and the next part not yet finished -----
    var LI = null;
    function libInfo() {
        if (LI) return LI;
        var n = {}, r = {};
        quizData.forEach(function(q) { n[q.lib] = (n[q.lib] || 0) + 1; if (q.type === 'Comprehension') r[q.lib] = (r[q.lib] || 0) + 1; });
        LI = { n: n, kind: {} };
        LIBRARIES.forEach(function(l) { LI.kind[l.id] = n[l.id] && (r[l.id] || 0) / n[l.id] >= 0.6 ? 'r' : 'b'; });
        return LI;
    }
    function planBooks(P, kind) { var I = libInfo(); return (P.books || []).filter(function(id) { return I.kind[id] === kind && LIBRARIES.some(function(l) { return l.id === id; }); }); }
    var partMemo = null;
    function nextPart(P, kind) {
        if (partMemo && kind in partMemo) return partMemo[kind];
        var ids = planBooks(P, kind), hit = null;
        for (var i = 0; i < ids.length && !hit; i++) {
            var lib = getLib(ids[i]);
            for (var w = 1; w <= lib.weeks && !hit; w++) for (var d = 1, nd = daysIn(lib, w); d <= nd && !hit; d++) { var st = dayStatus(w, d, lib.id).state; if (st === 'none' || st === 'partial') hit = { lib: lib, w: w, d: d }; }
        }
        if (partMemo) partMemo[kind] = hit;
        return hit;
    }
    // the things of a day, in order, before what depends on the day itself (see dayRec). 今日の復習 and the チューター's reviews
    // are short and come on top when there are any; the rest is sized to the minutes of the day:
    //   土台づくり  cards, new patterns, the quizzes; 教材 from 45分
    //   問題を解く  cards, 教材, new patterns while any are left (from 30分), the quizzes from 45分
    //   本番の形で  (the other days of a 模擬試験 week) cards, 教材, the quizzes from 45分
    //   仕上げ      cards, the quizzes from 30分, some 教材
    // wa: the weaker of 文字・語彙 ('w') and 文法 ('g'), which gets the day's one quiz two days of three; read: the plan has a
    // 読解 book, and 読解 has its own line every other day (in 土台づくり every third, from 60分)
    function planFor(P, key, wa, read) {
        var ph = phaseOf(P, key), B = minsOf(P, key), left = gap(key, P.exam), n = gap(P.start, key), t;
        var alt = wa ? (n % 3 === 1 ? (wa === 'g' ? 'wquiz' : 'gquiz') : wa === 'g' ? 'gquiz' : 'wquiz') : n % 2 ? 'wquiz' : 'gquiz', other = alt === 'gquiz' ? 'wquiz' : 'gquiz';
        if (!ph) return [];
        if (mockDay(P, key)) return ['mock'];
        if (left === 1) return ['review', 'words'];          // the day before: light
        var rd = read && B >= 30 && (ph.k === 'base' ? B >= 60 && n % 3 === 2 : n % 2 === 1) && 'read';
        if (ph.k === 'base') t = ['words', 'tnew', 'trev', 'review', B >= 30 && alt, B >= 30 && B !== 45 && other, B >= 45 && 'book', rd];
        else if (ph.k === 'solve') t = ['words', 'book', rd, 'review', B >= 45 && alt, B >= 60 && other, 'trev', B >= 30 && 'tnew'];
        else if (ph.k === 'real') t = ['review', 'words', 'book', rd, B >= 45 && alt, B >= 60 && other, 'trev'];
        else t = ['review', 'words', B >= 30 && alt, B >= 45 && other, 'book', rd, 'trev'];
        return t.filter(Boolean);
    }
    // 教材 questions of a day, and new patterns, by the period and the minutes
    var BOOK_N = { base: { 45: 20, 60: 30, 90: 60, 120: 80 }, solve: { 20: 10, 30: 20, 45: 30, 60: 40, 90: 60, 120: 80 }, real: { 20: 10, 30: 20, 45: 30, 60: 40, 90: 60, 120: 80 }, final: { 20: 10, 30: 10, 45: 20, 60: 30, 90: 40, 120: 60 } };
    function bookN(k, B) { return (BOOK_N[k] || {})[B] || 20; }
    function newN(k, B) { return k === 'base' ? (B >= 45 ? 5 : 3) : B >= 90 ? 5 : 3; }
    // which of 文字・語彙 and 文法 is answered worse in the 教材 (twenty answers of each at least, three points apart), and the
    // kinds of question answered worst (the app's own 苦手: getWeakCategories)
    function areaAcc(cats, list) { var att = 0, ok = 0; list.forEach(function(c) { if (cats[c]) { att += cats[c].att; ok += cats[c].ok; } }); return att >= 20 ? ok / att : null; }
    function weakerArea(cats) { var v = areaAcc(cats, VOCAB), g = areaAcc(cats, GRAM); return v === null || g === null || Math.abs(v - g) < 0.03 ? '' : v < g ? 'w' : 'g'; }
    // the 模擬試験 last finished, and what of it is to be looked back at: its wrong 語彙 and 文法 questions (the ones the チューター teaches)
    function lastMock() { var best = null; mockLibs().forEach(function(lib) { var s = mockStore[lib.id]; if (s && s.done && s.end && (!best || s.end > best.s.end)) best = { lib: lib, s: s }; }); return best; }
    function followUp(P, key) {
        var M = lastMock(); if (!M || P.mrev === M.s.end) return null;
        var mk = dateKey(new Date(M.s.end)); if (mk >= key || gap(mk, key) > 3) return null;
        var seen = {}, m = [];
        mockItems(M.lib.id).forEach(function(it) { if ((M.s.a || {})[it.key] === it.correct || !TUTOR_QTYPES[it.q.type] || seen[it.q.id]) return; seen[it.q.id] = 1; m.push([it.q.id, '']); });
        return m.length ? { end: M.s.end, m: m.slice(0, 12), n: m.length } : null;
    }
    function mrevTitle(end) { return '模擬試験の見直し ' + md(new Date(end)); }
    // the days just before key with nothing done (days off are not counted), fourteen at most
    function missed(P, key) {
        var n = 0, d = parseYmd(key);
        for (var i = 1; i <= 14; i++) { var k = dateKey(addDays(d, -i)); if (k < P.start) break; if (isRest(P, k)) continue; var R = P.days[k]; if (R && R.k > 0) break; n++; }
        return n;
    }
    // today's record, made at the first look of the day: the things that have nothing to do today are left out
    function dayRec(P) {
        var key = tday(), R = P.days[key]; if (R && Array.isArray(R.t)) return R;
        var old = R || {}, ph = phaseOf(P, key), B = minsOf(P, key), rv = todaysReview(), n = gap(P.start, key);
        var cats = computeCategoryStats(), wa = weakerArea(cats), hasRead = planBooks(P, 'r').length > 0, rest = isRest(P, key) && !old.go;
        var alt = planFor(P, key, wa, false).filter(function(x) { return x === 'gquiz' || x === 'wquiz'; })[0] || (n % 2 ? 'wquiz' : 'gquiz');
        partMemo = {};
        var t = (rest ? [] : old.lc === 1 && !mockDay(P, key) ? ['review', 'words', alt, 'trev'] : planFor(P, key, wa, hasRead)).filter(function(id) {
            return id === 'trev' ? tutorDueKeys().length > 0 : id === 'review' ? rv.ids.length > 0 : id === 'tnew' ? !P.noNew : id === 'words' ? !!deckById(P.deck) : id === 'read' ? !!nextPart(P, 'r') : true;
        });
        partMemo = null;
        var mr = old.mr || (rest ? null : followUp(P, key));
        if (mr && t.indexOf('mrev') < 0 && t[0] !== 'mock') t.unshift('mrev');
        var read = t.indexOf('read') >= 0, weak = ph.k === 'real' || ph.k === 'final' ? getWeakCategories(cats).map(function(c) { return [statCatName(c), Math.round(cats[c].ok / cats[c].att * 100)]; }) : [];
        R = P.days[key] = { t: t, d: old.d || {}, k: 0, g: old.g >= 0 ? old.g : gidxBadge().n || 0, w: old.w >= 0 ? old.w : vqSeen.n,
                            bn: Math.max(10, bookN(ph.k, B) - (read ? 10 : 0)), rn: B >= 60 ? 6 : 4, nn: newN(ph.k, B), miss: old.miss >= 0 ? old.miss : n > 0 ? missed(P, key) : 0 };
        if (old.ge) R.ge = old.ge; if (old.lc) R.lc = old.lc; if (old.go) R.go = old.go; if (mr) R.mr = mr; if (wa) R.wa = wa; if (weak.length) R.bw = weak; if (rest) R.rest = 1;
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
        return { title: d.title, total: d.words.length, seen: seen, fresh: Math.min(Math.max(0, d.words.length - seen), left), due: due, did: did };
    }
    // questions of the 教材 answered today (今日の復習 has its own line): [not 読解, 読解]
    function answeredToday() {
        var from = parseYmd(tday()).getTime(), n = [0, 0];
        for (var i = attemptLog.length - 1; i >= 0 && attemptLog[i].t >= from; i--) { if (attemptLog[i].rv) continue; var q = findQuestion(attemptLog[i].id); n[q && q.type === 'Comprehension' ? 1 : 0]++; }
        return n;
    }
    function tutorTitle(key) { return '合格への道 ' + md(parseYmd(key)); }
    function tutorEnded(title) { var s = tutorStore().s.filter(function(x) { return x.t === title; })[0]; return !!(s && s.end); }
    function mockToday() { var t = tday(); return Object.keys(mockHist).some(function(id) { return (Array.isArray(mockHist[id]) ? mockHist[id] : []).some(function(h) { return h.t && dateKey(new Date(h.t)) === t; }); }); }
    function partLabel(p) { return (p.lib.short || p.lib.title) + ' › ' + placeLabel(p.lib, p.w, p.d); }
    // a part of a few questions only (an 例題, one passage) is opened with the rest of its section, in order (まとめて解く)
    function openPart(p) { if (p.lib.units && p.d !== 'unit' && unitQuestions(p.lib.id, p.w, p.d).length < 5 && daysIn(p.lib, p.w) > 1) startDay(p.w, 'unit', p.lib.id); else startDay(p.w, p.d, p.lib.id); }
    // one thing of today: { id, title, sub, min, short, done }. lite (ホーム): only what the card shows
    function stateOf(P, R, id, rv, lite) {
        var key = tday(), s = { id: id, done: false, sub: '' }, ans, part, n;
        if (id === 'words') {
            var D = deckState(P.deck) || { title: '', fresh: 0, due: 0, did: 0 };
            s.done = D.fresh + D.due === 0;
            s.title = '単語　' + ([D.fresh ? '新しい語 ' + D.fresh : '', D.due ? '復習 ' + D.due : ''].filter(Boolean).join('・') || '今日のカード'); s.sub = D.title + ' › カードで復習'; s.min = 10; s.short = '単語のカード';
        } else if (id === 'tnew') {
            s.done = tutorEnded(tutorTitle(key)); n = R.ge ? R.ge.length : R.nn;
            s.title = '文型　新しい文型 ' + n + 'つ'; s.sub = R.ge ? R.ge.join('・') : 'チューター › 説明カードと確認'; s.min = n * 2; s.short = '文型 ' + n + 'つ（チューター）';
        } else if (id === 'trev') {
            var due = tutorDueKeys().length;
            s.done = !due; s.title = '文型と言葉の復習' + (due ? '　' + due + '項目' : ''); s.sub = 'チューター › 復習'; s.min = 5; s.short = 'チューターの復習';
        } else if (id === 'mrev') {
            s.done = tutorEnded(mrevTitle(R.mr.end)); if (s.done && P.mrev !== R.mr.end) { P.mrev = R.mr.end; save(P); }
            s.title = '模擬試験の見直し　' + R.mr.m.length + '問'; s.sub = R.mr.n > R.mr.m.length ? 'チューター › まちがえた' + R.mr.n + '問のうち' : 'チューター › まちがえた語彙・文法'; s.min = Math.min(20, R.mr.m.length * 2); s.short = '模擬試験の見直し';
        } else if (id === 'gquiz' || id === 'wquiz') {
            var g = id === 'gquiz'; n = Math.max(0, (g ? gidxBadge().n || 0 : vqSeen.n) - (g ? R.g : R.w));
            s.done = n >= QUIZ_N; s.title = (g ? '文型クイズ' : '文字・語彙クイズ') + '　' + QUIZ_N + '問'; s.sub = n ? 'きょう ' + Math.min(n, QUIZ_N) + ' / ' + QUIZ_N + '問' : 'すぐに' + QUIZ_N + '問はじまります';
            s.min = g ? 8 : 6; s.short = (g ? '文型クイズ' : '文字・語彙クイズ') + ' ' + QUIZ_N + '問';
        } else if (id === 'book') {
            ans = answeredToday(); n = R.t.indexOf('read') >= 0 ? ans[0] : ans[0] + ans[1];
            s.done = n >= R.bn; s.min = Math.round(R.bn * 0.75);
            if (R.bw) { s.title = '苦手を練習　' + R.bn + '問'; s.short = '苦手を練習 ' + R.bn + '問'; s.sub = (n ? 'きょう ' + Math.min(n, R.bn) + ' / ' + R.bn + '問・' : '') + R.bw.map(function(x) { return x[0] + ' ' + x[1] + '%'; }).join('・'); }
            else {
                s.title = '教材　' + R.bn + '問'; s.short = '教材 ' + R.bn + '問';
                if (!lite) { part = nextPart(P, 'b'); var last = part ? null : getLastSession(); if (!part && last) part = { lib: getLib(last.lib), w: last.week, d: last.day }; s.sub = (n ? 'きょう ' + Math.min(n, R.bn) + ' / ' + R.bn + '問' + (part ? '・' : '') : '') + (part ? partLabel(part) : n ? '' : '学ぶ › 教材からえらぶ'); }
            }
        } else if (id === 'read') {
            n = answeredToday()[1];
            s.done = n >= R.rn; s.title = '読解　' + R.rn + '問'; s.short = '読解 ' + R.rn + '問'; s.min = R.rn * 3;
            if (!lite) { part = nextPart(P, 'r'); s.sub = (n ? 'きょう ' + Math.min(n, R.rn) + ' / ' + R.rn + '問' + (part ? '・' : '') : '') + (part ? partLabel(part) : ''); }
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
    function now(P, lite) {
        var R = dayRec(P), rv = todaysReview(), changed = false;
        partMemo = {};
        var list = R.t.map(function(id) {
            var s = stateOf(P, R, id, rv, lite);
            if (R.d[id]) s.done = true; else if (s.done) { R.d[id] = 1; changed = true; }
            return s;
        });
        partMemo = null;
        var k = list.filter(function(s) { return s.done; }).length;
        if (R.k !== k) { R.k = k; changed = true; }
        if (changed) save(P);
        return { R: R, list: list, k: k, n: list.length, next: list.filter(function(s) { return !s.done; })[0] || null };
    }

    // ----- opening the mode of a thing -----
    // 苦手を練習, as 記録 › 統計 starts it (startWeakPractice), coming back to ホーム
    function weakPractice(n) {
        var weak = getWeakCategories(computeCategoryStats()), state = computeMastery();
        var ids = quizData.filter(function(q) {
            if (weak.indexOf(statCat(q)) === -1) return false;
            if (q.type === 'Text Grammar') return q.blanks.some(function(b, i) { return masteryStatus(state[unitKey(q.id, i)]) !== 'mastered'; });
            return masteryStatus(state[unitKey(q.id, -1)]) !== 'mastered';
        }).map(function(q) { return q.id; });
        shuffleInPlace(ids); ids = ids.slice(0, Math.max(10, n || 20));
        if (!ids.length) return false;
        pendingOrigin = 'home'; pendingTitle = '苦手を練習';
        startListQuiz(ids, ids[0], false, 'practice');
        return true;
    }
    // a quiz asks from 苦手 when there are five or more: in the last two periods always, before that every third day
    function fromWeak(P, key) { var ph = phaseOf(P, key); return ph.k === 'final' || ph.k === 'real' || gap(P.start, key) % 3 === 2; }
    function go(P, id) {
        var R = dayRec(P), key = tday(), part;
        pending = id === 'mock' ? null : { id: id };
        if (id === 'words') {
            openSub('words', 'decks');
            if (activeDeck !== P.deck) { switchDeck(P.deck); renderWordListItems(); }
            else if (wlWeek) { wlWeek = ''; syncDaySelect(); renderWordListItems(); }          // (every day of the book, not the days picked)
            startFlashcards(false);
        } else if (id === 'tnew') {
            showToast('文型を準備しています…', 1500);
            gramLoad(function() { gidxLoad(function(failed) {
                if (failed || !gidxE) { showToast('文型を読み込めませんでした。通信できるときにもう一度開いてください。'); return; }
                if (!R.ge) {          // the patterns you have missed first, then the next not yet met: N1 first, in the order of the 文型さくいん
                    var met = tutorStore().r, cnt = gidxCounts(), names = [], left = 0;
                    var fresh = function(e) { var l = gidxQzLog[e.n]; return !e.kd && !met['g:' + (e.g.length ? e.g[0] : 'e' + e.i)] && !(l && l[0] >= 2); };
                    gidxE.forEach(function(e) { if (names.length < R.nn && !e.kd && !met['g:' + (e.g.length ? e.g[0] : 'e' + e.i)] && gidxWeak(e, cnt)) names.push(e.n); });
                    [1, 2, 3].forEach(function(lv) { gidxE.forEach(function(e) { if (e.lv !== lv || !fresh(e)) return; if (lv === 1) left++; if (names.length < R.nn && names.indexOf(e.n) < 0) names.push(e.n); }); });
                    P.pat = { left: left, at: key };
                    if (!names.length) { P.noNew = 1; R.t = R.t.filter(function(x) { return x !== 'tnew'; }); save(P); pending = null; showToast('新しい文型は、もうありません'); if (isOpen()) page(); else returnHome(); return; }
                    R.ge = names; save(P);
                }
                tutorOpenFrom('home', tutorTitle(key), [], { ge: R.ge });
            }); });
        } else if (id === 'trev') { tutorHubOpen(); tutorReviewStart(); }
        else if (id === 'mrev') tutorOpenFrom('home', mrevTitle(R.mr.end), R.mr.m, {});
        else if (id === 'gquiz') {          // ten questions at once (a quiz left in the middle is taken up again); your own 出題形式 and 難易度
            openSub('learn', 'grammar');
            gramLoad(function() { gidxLoad(function(failed) {
                if (failed || !gidxE || navActiveTab() !== 'learn') return;
                if (gidxQzSaved()) { if (!gidxQuizResume()) gidxQuizSetup(); return; }
                var S = gidxQzSet, keep = { n: S.n, range: S.range };
                if (!gidxQzKinds(S).length) S.types = GIDX_QZ_IDS.slice();
                S.n = QUIZ_N;
                if (fromWeak(P, key) && gidxQzPool('weak', gidxCounts()).filter(function(e) { return gidxCanAskAny(e, S.types); }).length >= 5) S.range = 'weak';
                try { gidxQuizStart(); } finally { S.n = keep.n; S.range = keep.range; }
                if (gidxQuiz) window.scrollTo(0, 0); else gidxQuizSetup();
            }); });
        } else if (id === 'wquiz') {
            openSub('words', 'quiz');
            vqLoad(function(failed) {
                if (failed || !vqBank || navActiveTab() !== 'words') return;
                if (vqSaved()) { if (!vqResume()) vqSetup(); return; }
                var S = vqFixSet(), keep = { n: S.n, range: S.range };
                if (!S.types.length) S.types = VQ_IDS.slice();
                S.n = QUIZ_N;
                if (fromWeak(P, key) && vqPool(S, 'weak').length >= 5) S.range = 'weak';
                try { vqStart(); } finally { S.n = keep.n; S.range = keep.range; }
                if (!gidxQuiz) vqSetup();
            });
        } else if (id === 'book') {
            if (R.bw && weakPractice(R.bn)) return;
            part = nextPart(P, 'b'); var last = getLastSession();
            if (part) openPart(part); else if (last) startDay(last.week, last.day, last.lib); else openSub('learn', 'library');
        } else if (id === 'read') { part = nextPart(P, 'r'); if (part) openPart(part); else openSub('learn', 'library'); }
        else if (id === 'review') { pendingOrigin = 'home'; startReviewPractice(); }
        else if (id === 'mock') {          // the list of tests on ホーム: a test is begun there, not by one tap here
            homeMockOpen = true; returnHome();
            var panel = document.getElementById('home-mock-panel'); if (panel) setTimeout(function() { panel.scrollIntoView({ block: 'start' }); }, 60);
        }
    }
    // a mode opened from the plan is left: back to the plan's page (the cards are closed, the チューター is closed). true when it takes over
    function left(kind) {
        if (!pending || pending.back) return false;
        var id = pending.id;
        if (!(kind === 'cards' ? id === 'words' : kind === 'tutor' ? id === 'tnew' || id === 'trev' || id === 'mrev' : false) || !active()) return false;
        pending.back = 1;
        setTimeout(function() { returnHome(); }, 0);
        return true;
    }
    // the result of a quiz opened from the plan (root: its screen): the way back comes first
    function result(root) {
        try {
            if (!root || !pending || (pending.id !== 'gquiz' && pending.id !== 'wquiz') || !active() || root.querySelector('.sp-ret')) return;
            var first = root.querySelector('.practice-btn'), b = document.createElement('button');
            b.className = 'practice-btn sp-ret'; b.textContent = '合格への道にもどる';
            root.querySelectorAll('.practice-btn').forEach(function(x) { x.classList.add('sub'); });
            if (first) first.parentNode.insertBefore(b, first); else root.appendChild(b);
            b.addEventListener('click', function() { returnHome(); });
        } catch (e) {}
    }

    // ----- drawing -----
    function goalHtml(T) { return T.R.rest ? '<b>今日は休みの日です</b>' : T.k >= T.n ? '<b>今日の分は終わりました</b>' : 'あと <b>' + (T.n - T.k) + 'つ</b> で今日の分は終わり'; }
    function ring(T, size) { return T.R.rest ? ringSvg(0, size, '休み', '今日') : ringSvg(T.n ? T.k / T.n * 100 : 0, size, T.k + ' / ' + T.n, '今日の分'); }
    // this week, a bar a day: all of the day's things done, some of them, none (the days before the plan, the days off and the days to come are empty)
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
    // ホーム: called when the page has been drawn and bound. Coming back from a thing of the plan, it is the plan's page that opens.
    function home() {
        try {
            var card = quizContainer.querySelector('.home-today'); if (!card || card.querySelector('.sp-line')) return;
            var P = active();
            if (pending && P) { pending = null; page('today'); return; }
            pending = null;
            var T = P ? now(P, true) : null, line = document.createElement('button');
            line.className = 'sp-line'; line.innerHTML = lineHtml(T);
            line.addEventListener('click', function() { if (active()) page('today'); else setup(); });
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
    // ----- the pace: when the word book and the N1 patterns will have been gone through once, at what is asked a day -----
    // the day the count-th day of study from key falls on (days off and 模擬試験 days left out); '' when it is not before `until`
    function studyDay(P, key, count, until) {
        var d = parseYmd(key), n = 0;
        for (var i = 0; i < 800; i++) { var k = dateKey(addDays(d, i)); if (k >= until) return ''; if (isRest(P, k) || mockDay(P, k)) continue; if (++n >= count) return k; }
        return '';
    }
    function studyDays(P, key, until) { var d = parseYmd(key), n = 0; for (var i = 0; i < 800; i++) { var k = dateKey(addDays(d, i)); if (k >= until) break; if (!isRest(P, k) && !mockDay(P, k)) n++; } return n; }
    function paceHtml(P, R) {
        var key = tday(), s = spans(P), fin = s.filter(function(x) { return x.k === 'final'; })[0], until = fin && fin.from > key ? fin.from : P.exam, out = '', D = deckState(P.deck);
        if (D) {
            var left = D.total - D.seen, per = getSetting('srsNewPerDay', 20), end = per && left > 0 ? studyDay(P, key, Math.ceil(left / per), until) : '';
            if (left <= 0) out += '<div class="sp-pc"><b>単語帳</b><span>ひととおり学びました</span></div>';
            else if (!per) out += '<div class="sp-pc"><b>単語帳　のこり ' + left.toLocaleString() + '語</b><span>新しいカードは無制限です</span></div>';
            else if (end) out += '<div class="sp-pc"><b>単語帳　のこり ' + left.toLocaleString() + '語</b><span>1日' + per + '語で、' + md(parseYmd(end)) + 'ごろにひととおり終わります</span></div>';
            else {
                var want = Math.ceil(left / Math.max(1, studyDays(P, key, until))), step = NEW_STEPS.filter(function(x) { return x >= want && x > per; })[0];
                out += '<div class="sp-pc warn"><b>単語帳　のこり ' + left.toLocaleString() + '語</b><span>1日' + per + '語では、' + (until === P.exam ? '試験' : '仕上げの時期') + 'までに終わりません</span></div>' +
                    (step ? '<button class="practice-btn sub sp-pace" data-n="' + step + '">新しい語を1日' + step + '語にする</button>' : '<p class="sp-note">1日' + NEW_STEPS[NEW_STEPS.length - 1] + '語でも足りません。小さい単語帳にするか、復習を中心にしてください。</p>');
            }
        }
        if (P.pat && P.pat.left > 0 && !P.noNew) {
            var pend = studyDay(P, key, Math.ceil(P.pat.left / Math.max(1, R.nn)), P.exam);
            out += '<div class="sp-pc' + (pend ? '' : ' warn') + '"><b>N1の文型　のこり ' + P.pat.left + '</b><span>' + (pend ? '1日' + R.nn + 'つで、' + md(parseYmd(pend)) + 'ごろにひととおり終わります' : '1日' + R.nn + 'つでは、試験までに終わりません') + '</span></div>';
        }
        return out;
    }
    // the 模擬試験 taken (the last six), each against the pass mark as a share: 100 of 180 points
    function mockHtml() {
        var all = [];
        Object.keys(mockHist).forEach(function(id) { (Array.isArray(mockHist[id]) ? mockHist[id] : []).forEach(function(h) { if (h && h.t && h.n) all.push(h); }); });
        if (!all.length) return '';
        all.sort(function(a, b) { return a.t - b.t; });
        return '<div class="sp-mk">' + all.slice(-6).map(function(h) {
            var p = Math.round(h.ok / h.n * 100), d = new Date(h.t);
            return '<span>' + (d.getMonth() + 1) + '/' + d.getDate() + '</span><div class="sp-mk-t"><u style="width:' + p + '%"></u><s style="left:' + PASS + '%"></s></div><b>' + p + '%</b>';
        }).join('') + '</div><p class="sp-note">たての線は合格の目安（総合100点 ≒ ' + PASS + '%）です。聴解はふくみません。</p>';
    }
    // ----- 合格への道, the page: 今日 (today's list) and 全体 (the whole road) -----
    // the road as one bar: a piece a period, as long as its days, filled as far as today
    function roadHtml(P) {
        var key = tday(), s = spans(P), cur = phaseOf(P, key);
        return '<div class="sp-bar" aria-hidden="true">' + s.map(function(x) { var d = Math.max(0, Math.min(x.n, gap(x.from, key) + 1)); return '<i style="flex:' + x.n + '"><u style="width:' + (d / x.n * 100) + '%"></u></i>'; }).join('') + '</div>' +
            '<div class="sp-barl" aria-hidden="true">' + s.map(function(x) { return '<span style="flex:' + x.n + '"' + (x === cur || x.k === cur.k ? ' class="on"' : '') + '>第' + x.no + '期</span>'; }).join('') + '</div>' +
            '<div class="sp-now">いま <b>' + phaseName(cur) + '</b>・試験まで <b>' + gap(key, P.exam) + '日</b></div>';
    }
    // the weeks of the plan so far, the newest first, a card a period: a square a day (how much of the day was done; days to
    // come are outlines), and at the end the 模擬試験 of that week or the days studied
    function weeksHtml(P) {
        var key = tday(), first = mondayOf(parseYmd(P.start)), nW = Math.round((mondayOf(new Date()) - first) / 604800000), out = '', open = null, tests = [];
        Object.keys(mockHist).forEach(function(id) { (Array.isArray(mockHist[id]) ? mockHist[id] : []).forEach(function(h) { if (h && h.t && h.n) tests.push(h); }); });
        for (var w = nW; w >= 0; w--) {
            var mon = addDays(first, w * 7), mk = dateKey(mon), ph = phaseOf(P, mk < P.start ? P.start : mk), sq = '', did = 0, plan = 0, test = null;
            for (var i = 0; i < 7; i++) {
                var k = dateKey(addDays(mon, i)), R = P.days[k], n = R && R.t ? R.t.length : 0, d = R ? R.k || 0 : 0;
                if (k < P.start || k >= P.exam) { sq += '<i class="o"></i>'; continue; }
                if (k > key) { sq += '<i class="f"></i>'; continue; }
                if (!(R ? R.rest : isRest(P, k))) { plan++; if (d > 0) did++; }
                sq += '<i' + (n && d ? ' class="l' + (d >= n ? 3 : d / n >= 0.5 ? 2 : 1) + '"' : '') + '></i>';
            }
            tests.forEach(function(h) { var hk = dateKey(new Date(h.t)); if (hk >= mk && hk <= dateKey(addDays(mon, 6))) test = h; });
            if (open !== ph.no) { out += (open === null ? '' : '</div>') + '<div class="stats-group-head">' + phaseName(ph) + '</div><div class="stat-card">'; open = ph.no; }
            out += '<div class="sp-wk' + (w === nW ? ' on' : '') + '"><span>第' + (w + 1) + '週<br>' + (mon.getMonth() + 1) + '/' + mon.getDate() + '〜</span><div class="sp-sq" aria-hidden="true">' + sq + '</div><span>' +
                (test ? '模試 ' + Math.round(test.ok / test.n * 100) + '%' : w === nW ? '今週' : did + ' / ' + plan + '日') + '</span></div>';
        }
        return out + (open === null ? '' : '</div>');
    }
    var tab = 'today';
    function page(which) {
        var P = active(); if (!P) { setup(); return; }
        if (which) tab = which;
        var T = now(P), R = T.R, ph = phaseOf(P, tday()), left = gap(tday(), P.exam), total = T.list.reduce(function(n, s) { return n + s.min; }, 0), body;
        var offer = R.miss > 0 && !R.lc && !R.rest && R.t[0] !== 'mock' && T.k === 0;
        if (tab === 'all') {
            var pace = paceHtml(P, R), mocks = mockHtml();
            body = '<div class="stat-card">' + roadHtml(P) + '</div>' + weeksHtml(P) +
                (mocks ? '<div class="stats-group-head">模擬試験</div><div class="stat-card">' + mocks + '</div>' : '') +
                '<div class="stats-group-head">これから</div><div class="stat-card">' + events(P).map(function(e) {
                    return '<div class="sp-ev"><b>' + mdw(parseYmd(e[0])) + '</b><span>' + escapeHtml(e[1]) + '</span></div>';
                }).join('') + '<p class="sp-note">聴解はこのアプリにありません。別に時間をとってください。</p></div>' +
                (pace ? '<div class="stats-group-head">ペース</div><div class="stat-card">' + pace + '</div>' : '');
        } else body = '<div class="stat-card"><div class="sp-top">' + ring(T, 96) + '<div class="sp-tx"><div class="sp-g">' + goalHtml(T) + '</div>' + weekSvg(P) +
            '<div class="sp-me">試験まで <b>' + left + '日</b>・' + phaseName(ph) + '</div></div></div>' +
            (T.next && !offer ? '<button class="practice-btn sp-go">' + (T.k ? 'つづける' : 'はじめる') + '：' + escapeHtml(T.next.short) + '</button>' : '') + '</div>' +
            (offer ? '<div class="stat-card sp-catch"><b>' + (R.miss === 1 ? 'きのうはお休みでした' : R.miss + '日あきました') + '</b><span>今日は軽めにして、また流れにもどりませんか。単語のカードと復習、クイズだけにします。</span>' +
                '<div class="sp-two"><button class="practice-btn sp-light">軽めにする</button><button class="practice-btn sub sp-full">いつもどおり</button></div></div>' : '') +
            (R.rest ? '<div class="stat-card"><p class="sp-note" style="margin:0">今日は計画のない日です。</p><button class="practice-btn sub sp-anyway">それでもやる</button></div>'
                : '<div class="stats-group-head">今日やること（約' + total + '分）</div><div class="stat-card sp-list">' + T.list.map(function(s) {
                var st = s.done ? 'on' : s === T.next ? 'next' : '';
                return '<' + (s.done ? 'div' : 'button') + ' class="sp-row' + (s.done ? ' done' : '') + '" data-id="' + s.id + '"><span class="sp-st ' + st + '">' + (s.done ? CHECK : '') + '</span>' +
                    '<span class="sp-t"><b>' + escapeHtml(s.title) + '</b><span>' + escapeHtml(s.sub) + '</span></span><span class="sp-m">' + s.min + '分</span><span class="sp-ch" aria-hidden="true">›</span></' + (s.done ? 'div' : 'button') + '>';
            }).join('') + '</div>');
        show('<div class="pg-head"><h2>合格への道</h2><button class="pg-act sp-back">もどる</button></div>' +
            '<div class="sp-tabs" role="tablist">' + [['today', '今日'], ['all', '全体']].map(function(x) { return '<button role="tab" class="sp-tab' + (tab === x[0] ? ' on' : '') + '" data-tab="' + x[0] + '" aria-selected="' + (tab === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
            body + '<button class="practice-btn sub sp-edit">計画を変える</button>');
        on('.sp-back', function() { returnHome(); });
        quizContainer.querySelectorAll('.sp-tab').forEach(function(b) { b.addEventListener('click', function() { page(b.getAttribute('data-tab')); }); });
        on('.sp-edit', function() { form = null; setup(); });
        on('.sp-go', function() { go(P, T.next.id); });
        var redo = function(f) { var Q = active(); if (!Q) return; var D = dayRec(Q); f(D); delete D.t; save(Q); page(); };
        on('.sp-light', function() { redo(function(D) { D.lc = 1; }); });
        on('.sp-full', function() { redo(function(D) { D.lc = 2; }); });
        on('.sp-anyway', function() { redo(function(D) { D.go = 1; }); });
        on('.sp-pace', function() { setSetting('srsNewPerDay', +quizContainer.querySelector('.sp-pace').getAttribute('data-n')); page(); });
        quizContainer.querySelectorAll('button.sp-row').forEach(function(b) { b.addEventListener('click', function() { go(P, b.getAttribute('data-id')); }); });
    }
    // ----- making or changing the plan -----
    function defaultDeck() {          // the word book studied most; with none studied, the first for N1
        var best = null, top = 0;
        WORD_DECKS.forEach(function(d) { var saved = loadJSON('jlptDeck_' + d.id, []), n = (Array.isArray(saved) ? saved : []).filter(function(e) { return e && e.srs && e.srs.state && e.srs.state !== 'new'; }).length; if (n > top) { top = n; best = d.id; } });
        return best || (WORD_DECKS.filter(function(d) { return /N1/.test(d.title); })[0] || WORD_DECKS[0] || {}).id || '';
    }
    function answeredByLib() { var a = {}; Object.keys(userAnswers).forEach(function(id) { var q = findQuestion(id); if (q) a[q.lib] = (a[q.lib] || 0) + 1; }); return a; }
    function defaultBooks() {          // the books begun and not finished, four at most
        var a = answeredByLib(), I = libInfo();
        return LIBRARIES.filter(function(l) { return a[l.id] > 0 && a[l.id] < (I.n[l.id] || 0); }).slice(0, 4).map(function(l) { return l.id; });
    }
    function booksLabel(ids) {
        var I = libInfo(), r = ids.filter(function(id) { return I.kind[id] === 'r'; }).length;
        return !ids.length ? 'えらんでいません' : ids.length === 1 ? (getLib(ids[0]).short || getLib(ids[0]).title) : ids.length + '冊' + (r ? '（読解 ' + r + '冊）' : '');
    }
    function setup() {
        var old = load(), today = new Date(); today.setHours(0, 0, 0, 0);
        var days = []; for (var y = today.getFullYear(); y <= today.getFullYear() + 1; y++) days = days.concat(jlptDaysOf(y));
        days = days.filter(function(d) { return d > today; }).slice(0, 2).map(ymd);
        var cur = getSetting('examDate', ''), hasOld = !!(old && old.on), tk = dateKey(today);
        var F = form || (form = { exam: parseYmd(cur) && cur > tk ? cur : days[0], min: old && MINS.indexOf(old.min) >= 0 ? old.min : 45, minWe: old && WE_MINS.indexOf(old.minWe) >= 0 ? old.minWe : 0,
            deck: old && deckById(old.deck) ? old.deck : defaultDeck(), books: old && Array.isArray(old.books) ? old.books.slice() : defaultBooks(), mockDow: old ? mockDow(old) : 0, rest: old && Array.isArray(old.rest) ? old.rest.slice() : [] });
        if (F.other === undefined) F.other = days.indexOf(F.exam) < 0;
        var dows = [1, 2, 3, 4, 5, 6, 0], chips = function(attr, list, label) { return list.map(function(v) { return '<button class="gx-qs-chip" data-' + attr + '="' + v + '" aria-pressed="false">' + label(v) + '</button>'; }).join(''); };
        show('<div class="pg-head"><h2>合格への道</h2><button class="pg-act sp-back">もどる</button></div>' +
            '<p class="sp-lead">試験日までの毎日の分を、このアプリの学習から組みます。単語帳のカード、チューター、クイズ、教材、模擬試験を、時期に合わせてならべます。</p>' +
            '<div class="gx-qs-set sp-set">' +
            '<div class="gx-qs-h" id="sp-le">試験日</div><div class="gx-qs-grid" role="group" aria-labelledby="sp-le">' + days.map(function(k) { var d = parseYmd(k); return '<button class="gx-qs-chip" data-e="' + k + '" aria-pressed="false">' + md(d) + '<i>' + d.getFullYear() + '年</i></button>'; }).join('') +
            '<button class="gx-qs-chip" data-e="" aria-pressed="false">ほかの日<i>えらぶ</i></button></div>' +
            '<div class="sp-other" hidden><input type="date" class="sp-date" aria-label="試験日" min="' + dateKey(addDays(today, 1)) + '"></div>' +
            '<div class="gx-qs-h" id="sp-lm">1日の時間</div><div class="gx-qs-grid n5" role="group" aria-labelledby="sp-lm">' + chips('m', MINS, function(m) { return m + '分'; }) + '</div>' +
            '<div class="gx-qs-h" id="sp-lw">土日の時間</div><div class="gx-qs-grid n4" role="group" aria-labelledby="sp-lw">' + chips('w', WE_MINS, function(m) { return m ? m + '分' : '同じ'; }) + '</div>' +
            '<div class="gx-qs-h" id="sp-lr">休む日</div><div class="gx-qs-grid n7" role="group" aria-labelledby="sp-lr">' + chips('r', dows, function(d) { return WEEK.charAt(d); }) + '</div>' +
            (mockLibs().length ? '<div class="gx-qs-h" id="sp-lk">模擬試験の日</div><div class="gx-qs-grid n7" role="group" aria-labelledby="sp-lk">' + chips('k', dows, function(d) { return WEEK.charAt(d); }) + '</div>' : '') +
            '<div class="gx-qs-h" id="sp-ld">単語帳</div><div><select class="sp-deck" aria-labelledby="sp-ld">' + WORD_DECKS.map(function(d) { return '<option value="' + d.id + '">' + escapeHtml(d.title) + '（' + d.words.length.toLocaleString() + '語）</option>'; }).join('') + '</select></div>' +
            '<div class="gx-qs-h" id="sp-lb">教材</div><div><button class="sp-pick" aria-labelledby="sp-lb"><span>' + escapeHtml(booksLabel(F.books)) + '</span><i>えらぶ ›</i></button></div>' +
            '</div><div class="stats-group-head" style="margin-top:20px">この計画</div><div class="stat-card" id="sp-prev"></div>' +
            '<button class="practice-btn sp-save">' + (hasOld ? 'この計画に変える' : 'この計画ではじめる') + '</button>' +
            (hasOld ? '<button class="practice-btn sub sp-off">計画をやめる</button>' : ''));
        var other = quizContainer.querySelector('.sp-other'), dateIn = quizContainer.querySelector('.sp-date'), deckSel = quizContainer.querySelector('.sp-deck'), saveB = quizContainer.querySelector('.sp-save');
        deckSel.value = F.deck; if (F.other) dateIn.value = F.exam;
        var sync = function() {
            quizContainer.querySelectorAll('.sp-set .gx-qs-chip').forEach(function(b) {
                var has = function(a) { return b.hasAttribute('data-' + a); }, v = function(a) { return b.getAttribute('data-' + a); };
                gidxPressed(b, has('e') ? (F.other ? v('e') === '' : v('e') === F.exam) : has('m') ? +v('m') === F.min : has('w') ? +v('w') === F.minWe : has('r') ? F.rest.indexOf(+v('r')) >= 0 : +v('k') === F.mockDow);
            });
            other.hidden = !F.other;
            var ok = !!parseYmd(F.exam) && F.exam > tk, prev = document.getElementById('sp-prev');
            saveB.disabled = !ok;
            if (!ok) { prev.innerHTML = '<p class="sp-note" style="margin:0">試験日をえらんでください。</p>'; return; }
            var P = { start: hasOld && old.start <= tk && old.start < F.exam ? old.start : tk, exam: F.exam, min: F.min, deck: F.deck, mockDow: F.mockDow, rest: F.rest }, s = spans(P), hasMock = mockLibs().length > 0, dn = WEEK.charAt(F.mockDow) + '曜';
            prev.innerHTML = s.map(function(x) {
                return '<div class="sp-ev sp-ph"><span class="sp-ph-h"><b>' + phaseName(x) + '</b><span>' + md(parseYmd(x.from)) + '〜' + md(parseYmd(x.to)) + '</span></span><span class="sp-ph-s">' + KINDS[x.k][1] + '</span></div>';
            }).join('') + '<div class="sp-ev"><b>' + mdw(parseYmd(P.exam)) + '</b><span>JLPT N1・あと' + gap(tk, P.exam) + '日</span></div>' +
                '<p class="sp-note">' + (hasMock ? '模擬試験は' + dn + 'です。はじめの' + dn + 'に1回、そのあと4週に1回、第' + ((s.filter(function(x) { return x.k === 'real'; })[0] || {}).no || s.length) + '期は毎週。' : '') +
                (planBooks({ books: F.books }, 'r').length ? '' : '教材に読解の本をえらぶと、読解の日が入ります。') + '聴解はこのアプリにありません。別に時間をとってください。</p>';
        };
        quizContainer.querySelectorAll('.sp-set .gx-qs-chip').forEach(function(b) { b.addEventListener('click', function() {
            var has = function(a) { return b.hasAttribute('data-' + a); }, v = function(a) { return b.getAttribute('data-' + a); };
            if (has('m')) F.min = +v('m');
            else if (has('w')) F.minWe = +v('w');
            else if (has('r')) { var at = F.rest.indexOf(+v('r')); if (at >= 0) F.rest.splice(at, 1); else if (F.rest.length < 5) F.rest.push(+v('r')); }
            else if (has('k')) F.mockDow = +v('k');
            else if (v('e')) { F.other = false; F.exam = v('e'); }
            else { F.other = true; F.exam = dateIn.value || ''; }
            sync();
        }); });
        dateIn.addEventListener('change', function() { F.exam = dateIn.value || ''; sync(); });
        deckSel.addEventListener('change', function() { F.deck = deckSel.value; });
        on('.sp-pick', function() { chooser(); });
        on('.sp-back', function() { form = null; if (active()) page(); else returnHome(); });
        on('.sp-save', function() {
            var P = hasOld ? old : { v: 1, days: {} };
            if (!hasOld || !(P.start <= tk) || !(P.start < F.exam)) P.start = tk;
            if (P.days[tk]) delete P.days[tk].t;          // today's list is made again (what was done stays done)
            P.on = 1; P.exam = F.exam; P.min = F.min; P.minWe = F.minWe; P.deck = F.deck; P.books = F.books.slice(); P.mockDow = F.mockDow; P.rest = F.rest.slice(); P.v = 1;
            save(P); setExamDate(F.exam); form = null;
            page('today');
        });
        on('.sp-off', function() {
            showConfirm('計画をやめる', 'ホームはもとの表示にもどります。これまでの学習の記録はそのままです。', 'やめる', true, function() { var P = load(); if (P) { P.on = 0; save(P); } form = null; returnHome(); });
        });
        sync();
    }
    // the 教材 of the plan: the books are worked through in the order of 学ぶ › 教材, a part at a time
    function chooser() {
        var F = form, I = libInfo(), a = answeredByLib();
        show('<div class="pg-head"><h2>教材をえらぶ</h2><button class="pg-act sp-back">決める</button></div>' +
            '<p class="sp-lead">えらんだ本を、上から順に、まだ解いていないところから出します。読解の本は、読解の日に出ます。</p>' +
            '<div class="stat-card sp-list">' + LIBRARIES.map(function(l) {
                var n = I.n[l.id] || 0, d = Math.min(n, a[l.id] || 0);
                return '<button class="sp-row" data-lib="' + escapeHtml(l.id) + '" aria-pressed="false"><span class="sp-st"></span><span class="sp-t"><b>' + escapeHtml(l.short || l.title) + '</b><span>' +
                    (I.kind[l.id] === 'r' ? '読解・' : '') + n.toLocaleString() + '問' + (d ? '（' + d.toLocaleString() + '問 解答ずみ）' : '') + '</span></span><span class="sp-m"></span><span></span></button>';
            }).join('') + '</div><button class="practice-btn sp-done">決める</button>');
        var draw = function() { quizContainer.querySelectorAll('.sp-row[data-lib]').forEach(function(b) {
            var sel = F.books.indexOf(b.getAttribute('data-lib')) >= 0, st = b.querySelector('.sp-st');
            b.setAttribute('aria-pressed', String(sel)); st.className = 'sp-st' + (sel ? ' on' : ''); st.innerHTML = sel ? CHECK : '';
        }); };
        quizContainer.querySelectorAll('.sp-row[data-lib]').forEach(function(b) { b.addEventListener('click', function() {
            var id = b.getAttribute('data-lib'), at = F.books.indexOf(id);
            if (at >= 0) F.books.splice(at, 1); else F.books.push(id);
            F.books = LIBRARIES.map(function(l) { return l.id; }).filter(function(x) { return F.books.indexOf(x) >= 0; });
            draw();
        }); });
        on('.sp-back', setup); on('.sp-done', setup);
        draw();
    }
    return { home: home, isOpen: isOpen, close: function() { returnHome(); }, left: left, result: result };
})();
