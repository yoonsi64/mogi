// ===== クイズの履歴: the answers given in the 文型クイズ and the 文字・語彙クイズ, kept so they can be looked at again =====
// What it adds:
//   最近の結果   on each quiz's setup page: the last five quizzes as bars (right / answered), and the way into 解いた問題
//   その回       a quiz opened again: its questions with ○ ✕, and まちがえた問題をもう一度
//   解いた問題   every answer kept, by 文型 / 言葉 (the default) or newest first, with a search and まちがえた問題
// A question opens as it was answered, with its 解説, on the quiz's own screen: gidxQuiz with hist set, where nothing
// is recorded, もどる leads back to the list it was opened from, and the day of the quiz stands beside the quiz's name.
// Kept in jlptGramQuizHist / jlptWordQuizHist (so it is in the backup and the オンライン保存 like everything else):
//   { v: 1, s: [ { at: when its first answer was given, t: questions in the quiz, r: 1 for もう一度, a: [answer, …] } ] }
//   an answer of the 文字・語彙クイズ: [question key, the order of the choices, the place chosen]
//   an answer of the 文型クイズ:      [kind, pattern, x, y, z, right answers]
//     例文の穴うめ・接続  x the key of the sentence, y the order of the choices, z the place chosen
//     意味→文型・文型→意味 x the four patterns offered in order, z the place chosen
//     文の組み立て        x the key of the sentence, y the order the pieces were shown in, z the piece put in each blank
//     文章の文法          pattern = the title, y the order of the choices of every blank, z the place chosen in each
//   (0: an answer that could not be kept.) The questions themselves are not copied: one that has since left the app is
//   listed but cannot be opened. At most CAP answers a quiz are kept; the oldest quizzes go first.
// The whole feature is this file and the lines of app.js that name MogiQuizHist or Q.hist; without the file they do nothing.
window.MogiQuizHist = (function() {
    var KEYS = { g: 'jlptGramQuizHist', w: 'jlptWordQuizHist' }, VIEW_KEY = 'jlptQuizHistView', CAP = 3000, BARS = 5, PAGE = 80;
    var WEEK = '日月火水木金土';
    var CSS = [
        '.qh-recent { margin-top: 20px; border-top: 1px solid var(--border-light); }',
        '.qh-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 44px; margin-top: 4px; }',
        '.qh-head .gx-qs-h { margin: 0; }',
        '.qh-head .pg-act { margin: 0; }',
        '.qh-bars { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 4px; margin: 2px 0 6px; }',
        '.qh-bar { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 0; padding: 8px 0 6px; border: 0; border-radius: 8px; background: none; color: var(--text-main); font: inherit; }',
        'button.qh-bar { cursor: pointer; }',
        'button.qh-bar:active { background: var(--surface-2); }',
        '.qh-bar-s { font-size: 0.78rem; line-height: 1.2; color: var(--text-sub); font-variant-numeric: tabular-nums; white-space: nowrap; }',
        '.qh-bar-s b { font-size: 1rem; color: var(--text-main); }',
        '.qh-bar-t { position: relative; width: 22px; height: 44px; border-radius: 5px; background: var(--track); overflow: hidden; }',
        '.qh-bar-t i { position: absolute; left: 0; right: 0; bottom: 0; background: var(--active-blue); }',
        '.qh-bar-d { font-size: 0.72rem; line-height: 1.2; color: var(--text-sub); font-variant-numeric: tabular-nums; white-space: nowrap; }',
        '.qh-bar.none .qh-bar-t { opacity: 0.5; }',
        '.qh-none { margin: 0 0 10px; font-size: 0.8rem; line-height: 1.6; color: var(--text-sub); }',
        '.qh-page .gx-tools { margin: 2px 0 6px; }',
        '.qh-page .gx-qz-score { margin-top: 2px; }',
        '.qh-page .practice-btn { margin-top: 12px; }',
        '.qh-set .gx-qs-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }',
        '.qh-rows { margin-top: 14px; border-top: 1px solid var(--border-light); }',
        '.qh-rows.flat { margin-top: 0; border-top: 0; }',
        '.qh-day { margin: 18px 0 6px; padding-bottom: 6px; border-bottom: 1px solid var(--border-light); font-size: 0.8rem; font-weight: bold; color: var(--text-sub); }',
        '.qh-grp { border-bottom: 1px solid var(--border-light); }',
        '.qh-grp-h { display: flex; align-items: center; gap: 10px; width: 100%; min-height: 56px; padding: 9px 2px; border: 0; background: none; color: var(--text-main); font: inherit; text-align: left; cursor: pointer; }',
        '.qh-grp-t { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }',
        '.qh-grp-t b { font-size: 0.95rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
        '.qh-grp-t > span { font-size: 0.78rem; line-height: 1.5; color: var(--text-sub); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }',
        '.qh-grp-t .vq-rd { margin-left: 8px; font-size: 0.78rem; font-weight: normal; color: var(--text-sub); }',
        '.qh-marks { flex: none; display: flex; font-size: 0.82rem; font-weight: bold; }',
        '.qh-marks i { width: 1.15em; font-style: normal; text-align: center; }',
        '.qh-marks .ok { color: var(--correct-color); }',
        '.qh-marks .ng { color: var(--incorrect-color); }',
        '.qh-grp-n { flex: none; min-width: 2.4em; text-align: right; font-size: 0.78rem; color: var(--text-sub); font-variant-numeric: tabular-nums; }',
        '.qh-grp-c { flex: none; font-size: 0.8rem; color: var(--text-sub); transition: transform 0.2s; }',
        '.qh-grp-h[aria-expanded="true"] .qh-grp-c { transform: rotate(90deg); }',
        '.qh-grp-b { margin: 0 0 4px 14px; border-top: 1px solid var(--border-light); }',
        '.qh-grp-b .gx-qz-item:last-child { border-bottom: 0; }',
        '.qh-page .gx-qz-item > span { flex: 1 1 auto; }',
        '.qh-page .gx-qz-item > span > span { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }',
        '.quiz-title .qh-when { margin-left: 10px; font-size: 0.78rem; font-weight: normal; color: var(--text-sub); }',
        '.qh-page .gx-qz-item.gone { opacity: 0.55; }',
        '.qh-empty { padding: 32px 8px; text-align: center; font-size: 0.86rem; line-height: 1.7; color: var(--text-sub); }',
        '@media (prefers-reduced-motion: reduce) { .qh-grp-c { transition: none; } }'
    ].join('\n');
    (function() { try { var st = document.createElement('style'); st.id = 'qh-style'; st.textContent = CSS; document.head.appendChild(st); } catch (e) {} })();

    // ----- what is kept -----
    function load(w) {
        var r = null; try { r = JSON.parse(localStorage.getItem(KEYS[w ? 'w' : 'g']) || 'null'); } catch (e) {}
        if (!r || !Array.isArray(r.s)) return { v: 1, s: [] };
        r.s = r.s.filter(function(S) { return S && Array.isArray(S.a) && S.at > 0; });
        return r;
    }
    function ansN(w, a) { return !w && a[0] === 'pass' ? Math.max(1, String(a[3]).length / 4) : 1; }          // a passage is its five blanks
    function ansRight(w, a) { return w ? (String(a[1]).charAt(a[2]) === '0' ? 1 : 0) : a[5] || 0; }
    function ansKind(w, a) { return w ? String(a[0]).charAt(0) : a[0]; }
    function stat(w, S) {
        var st = { n: 0, right: 0, by: {} };
        S.a.forEach(function(a) {
            if (!a) return;
            var n = ansN(w, a), r = ansRight(w, a), k = ansKind(w, a), b = st.by[k] || (st.by[k] = [0, 0]);
            st.n += n; st.right += r; b[0] += r; b[1] += n;
        });
        return st;
    }
    function save(w, H) {
        var total = 0, from = 0, key = KEYS[w ? 'w' : 'g'];
        for (var i = H.s.length - 1; i >= 0; i--) { total += stat(w, H.s[i]).n; if (total > CAP && i < H.s.length - 1) { from = i + 1; break; } }
        if (from) H.s = H.s.slice(from);
        try { localStorage.setItem(key, JSON.stringify(H)); }
        catch (e) { H.s = H.s.slice(Math.floor(H.s.length / 2)); try { localStorage.setItem(key, JSON.stringify(H)); } catch (e2) {} }          // no room: the older half goes
    }

    // ----- a 文型クイズ question, found again in the 問題集 by its sentence (it may have moved to another pattern since) -----
    function textKey(t, text) { return gidxQKey({ n: '' }, t, text); }
    function bankKind(t) { return t === 'cloze' ? 'f' : t === 'conn' ? 's' : 'c'; }
    function rowText(t, x) { return t === 'comp' ? x[1] + x.slice(2, 6).join('') + x[6] : x[1]; }
    var memoFor = null, nameMap = null, rowAll = null, rowMemo = null;
    function memo() { if (memoFor !== gidxE) { memoFor = gidxE; nameMap = {}; gidxE.forEach(function(e) { nameMap[e.n] = e; }); rowAll = null; rowMemo = {}; } }
    function byName(n) { memo(); return nameMap[n] || null; }
    function findRow(a) {
        memo();
        var t = a[0], id = t + '|' + a[1] + '|' + a[2]; if (id in rowMemo) return rowMemo[id];
        var kind = bankKind(t), e = nameMap[a[1]], list = e && gidxBankAll(e, kind), hit = null, b;
        if (list) for (b = 0; b < list.length && !hit; b++) if (textKey(t, rowText(t, list[b])) === a[2]) hit = { e: e, b: b };
        if (!hit) {
            if (!rowAll) {
                rowAll = {};
                gidxE.forEach(function(o) { ['cloze', 'conn', 'comp'].forEach(function(k) { (gidxBankAll(o, bankKind(k)) || []).forEach(function(x, n) { rowAll[k + textKey(k, rowText(k, x))] = [o.i, n]; }); }); });
            }
            var r = rowAll[t + a[2]]; if (r) hit = { e: gidxE[r[0]], b: r[1] };
        }
        return rowMemo[id] = hit;
    }
    function passBy(title) { return (gidxPass || []).filter(function(p) { return p.title === title; })[0] || null; }
    function digits(s) { return String(s).split('').map(Number); }

    // ----- an answer → its record, and back -----
    function enc(Q, p) {
        var w = Q.past[p], q = w && w.q; if (!q) return 0;
        if (Q.w) return q.k && Array.isArray(q.ord) && w.pick >= 0 ? [q.k, q.ord.join(''), w.pick] : 0;
        if (q.t === 'pass') {
            var ps = gidxPass && gidxPass[q.b];
            if (!ps || !Array.isArray(q.ord) || !Array.isArray(q.picks) || q.picks.some(function(j) { return !(j >= 0); })) return 0;
            return ['pass', ps.title, '', q.ord.map(function(o) { return o.join(''); }).join(''), q.picks.join(''), q.picks.filter(function(j, k) { return q.ord[k][j] === 0; }).length];
        }
        var e = q.e, ok = w.ok ? 1 : 0; if (!e || !Array.isArray(q.opts)) return 0;
        if (q.t === 'comp') return Array.isArray(w.slots) && Array.isArray(q.order) ? ['comp', e.n, textKey('comp', q.full), q.order.join(''), w.slots.join(''), ok] : 0;
        if (!(w.pick >= 0)) return 0;
        if (q.t === 'cloze' || q.t === 'conn') {
            if (q.opts.some(function(o) { return !(o.n >= 0); })) return 0;          // (a quiz left before the choices carried their place)
            return [q.t, e.n, textKey(q.t, q.sent.replace(/\u0001/g, '（　　）')), q.opts.map(function(o) { return o.n; }).join(''), w.pick, ok];
        }
        if (q.opts.some(function(o) { return !gidxE[o.oi]; })) return 0;
        return [q.t, e.n, q.opts.map(function(o) { return gidxE[o.oi].n; }), '', w.pick, ok];
    }
    // { item, log, past }: the question as the quiz holds it once answered; null when it is no longer in the app
    function dec(w, a) {
        try {
            if (w) {
                var x = window.vqBank && vqBank.by[a[0]]; if (!x || !/^[0-3]{4}$/.test(a[1]) || !(a[2] >= 0 && a[2] <= 3)) return null;
                var ord = digits(a[1]), ok = ord[a[2]] === 0;
                return { item: { t: x.t, k: x.k }, log: [{ t: x.t, k: x.k, ok: ok }], past: { q: { w: 1, t: x.t, k: x.k, ord: ord }, pick: a[2], ok: ok } };
            }
            var t = a[0];
            if (t === 'pass') {
                var ps = passBy(a[1]), nb = ps && ps.bl.length; if (!ps || String(a[3]).length !== nb * 4 || String(a[4]).length !== nb) return null;
                var po = ps.bl.map(function(bl, k) { return digits(String(a[3]).substr(k * 4, 4)); }), picks = digits(a[4]);
                var oks = picks.map(function(j, k) { return po[k][j] === 0; });
                return { item: { i: -1, t: 'pass', b: ps.b }, log: oks.map(function(o, k) { return { i: -1, t: 'pass', ok: o, b: ps.b, k: k }; }),
                         past: { q: { t: 'pass', b: ps.b, key: gidxPassKey(ps), ord: po, picks: picks }, ok: oks.every(function(o) { return o; }) } };
            }
            var e = byName(a[1]), right = !!a[5], q;
            if (t === 'm2p' || t === 'p2m') {
                var os = (a[2] || []).map(byName); if (!e || os.length !== 4 || os.some(function(o) { return !o; }) || os.indexOf(e) < 0) return null;
                q = { e: e, t: t, key: gidxQKey(e, t, ''), opts: os.map(function(o) {          // (the choices as gidxQuizMake writes them)
                    return { ok: o === e, oi: o.i, html: t === 'm2p' ? escapeHtml(o.n) : escapeHtml(o.j) + '<span class="gx-qz-okr" lang="ko">' + escapeHtml(o.k) + '</span>' };
                }) };
                return { item: { i: e.i, t: t }, log: [{ i: e.i, t: t, ok: right }], past: { q: q, pick: a[4], ok: right } };
            }
            var r = findRow(a); if (!r) return null;
            q = gidxQuizMake({ i: r.e.i, t: t, b: r.b }); if (!q || q.t !== t) return null;
            if (t === 'comp') {
                if (!/^[0-3]{4}$/.test(a[3]) || !/^[0-3]{4}$/.test(a[4])) return null;
                q.order = digits(a[3]);
                return { item: { i: r.e.i, t: t, b: r.b }, log: [{ i: r.e.i, t: t, ok: right }], past: { q: q, slots: digits(a[4]), ok: right } };
            }
            var opts = digits(a[3]).map(function(n) { return q.opts.filter(function(o) { return o.n === n; })[0]; });
            if (opts.length !== q.opts.length || opts.some(function(o) { return !o; })) return null;
            q.opts = opts;
            return { item: { i: r.e.i, t: t, b: r.b }, log: [{ i: r.e.i, t: t, ok: right }], past: { q: q, pick: a[4], ok: right } };
        } catch (er) { return null; }
    }

    // ----- keeping an answer: called by the quiz when one is given (Q: gidxQuiz) -----
    function sameAnswer(w, a, b) { return !!b && a[0] === b[0] && (w || (a[1] === b[1] && String(a[2]) === String(b[2]))); }
    function log(Q) {
        try {
            if (!Q || Q.hist || !Array.isArray(Q.past) || !Array.isArray(Q.items)) return;
            var w = !!Q.w, places = []; Q.past.forEach(function(x, p) { if (x) places.push(p); });
            if (!places.length) return;
            var H = load(w), S = null, total = gidxQzTotal(Q.items), i;
            if (Q.hid) { for (i = H.s.length - 1; i >= 0 && !S; i--) if (H.s[i].at === Q.hid) S = H.s[i]; }
            else {          // a quiz taken up again after the app was closed goes on in the record it began
                var c = H.s[H.s.length - 1];
                if (c && c.t === total && !c.r === !Q.retry && c.a.length && c.a.length <= places.length &&
                    c.a.every(function(a, p) { return !a || (!!Q.past[p] && sameAnswer(w, a, enc(Q, p))); })) S = c;
            }
            if (!S) { S = { at: Date.now(), t: total, a: [] }; if (Q.retry) S.r = 1; H.s.push(S); }
            Q.hid = S.at;
            var changed = false;
            places.forEach(function(p) {
                if (p < S.a.length && S.a[p] != null) return;
                for (var k = S.a.length; k < p; k++) S.a[k] = 0;
                S.a[p] = enc(Q, p); changed = true;
            });
            if (changed) save(w, H);
        } catch (e) {}
    }

    // ----- words for the lists -----
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function dShort(at) { var d = new Date(at); return (d.getMonth() + 1) + '/' + d.getDate(); }
    function dDay(at) { var d = new Date(at); return (d.getMonth() + 1) + '月' + d.getDate() + '日（' + WEEK.charAt(d.getDay()) + '）'; }
    function dTime(at) { var d = new Date(at); return d.getHours() + ':' + pad(d.getMinutes()); }
    function dKey(at) { var d = new Date(at); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
    function plain(s) { return String(s || '').replace(/\{([^|{}]+)\|[^{}]+\}/g, '$1'); }          // an example without its readings
    function kindName(w, k) { try { return w ? vqKindName(k) : gidxKindName(k); } catch (e) { return ''; } }
    // what a list says of an answer: key (what it is grouped under), title, gsub (under the title of its group), hay (what the search looks in)
    function info(w, a) {
        if (w) {
            var x = window.vqBank && vqBank.by[a[0]], c = x && x.c;
            if (!c) return { gone: true, key: '\u0000', title: '今はない問題', gsub: '', gko: false, hay: '' };
            return { key: c.word, title: escapeHtml(c.word) + (hasKanji(c.word) && c.reading ? '<span class="vq-rd">' + escapeHtml(c.reading) + '</span>' : ''),
                     gsub: escapeHtml(x.jp || c.meaning || ''), gko: !x.jp, hay: gidxFold([c.word, c.reading, c.meaning, x.jp].join('|')) };
        }
        if (a[0] === 'pass') { var ps = passBy(a[1]); return { gone: !ps, key: '文章の文法「' + a[1] + '」', title: escapeHtml('文章の文法「' + a[1] + '」'), gsub: '長い文章の空欄5つ', gko: false, hay: gidxFold(a[1] + '|文章の文法') }; }
        var e = byName(a[1]);
        return { gone: !e, key: a[1], title: escapeHtml(a[1]), gsub: e ? escapeHtml(e.j) : '', gko: false, hay: e ? e.f : gidxFold(a[1]) };
    }
    // the line under it: what was asked
    function asked(w, a) {
        if (w) { var x = window.vqBank && vqBank.by[a[0]]; return x ? escapeHtml(x.t === 'u' ? x.jp || x.c.meaning || '' : plain(x.c.context)) : ''; }
        if (a[0] === 'pass') return ansRight(w, a) + ' / ' + ansN(w, a) + ' 正解';
        var e = byName(a[1]);
        if (a[0] === 'm2p' || a[0] === 'p2m') return e ? escapeHtml(e.j) : '';
        var r = findRow(a), x2 = r && gidxBankAll(r.e, bankKind(a[0]))[r.b]; if (!x2) return '';
        return escapeHtml(plain(a[0] === 'comp' ? x2[1] + [0, 1, 2, 3].map(function(s) { return s === x2[7] ? '＿★＿' : '＿＿'; }).join(' ') + x2[6] : x2[1]));
    }
    function okOf(w, a) { return ansRight(w, a) >= ansN(w, a); }
    // a row of a list (the look of the quiz's own result list). head: 'name' the pattern or word, 'kind' the kind of question
    function row(w, a, attr, head, when) {
        var ok = okOf(w, a), inf = info(w, a), kind = kindName(w, ansKind(w, a)), sub = asked(w, a);
        return '<button class="gx-qz-item ' + (ok ? 'ok' : 'ng') + (inf.gone ? ' gone' : '') + '" ' + attr + '><i>' + (ok ? '○' : '✕') + '</i><span><b>' + (head === 'kind' ? escapeHtml(kind) : inf.title) + '</b>' +
            '<span>' + (head === 'kind' ? sub : escapeHtml(kind) + (sub ? '　' + sub : '')) + '</span>' + (when ? '<span>' + when + '</span>' : '') + '</span></button>';
    }
    function home(w) { if (w) vqSetup(); else gidxQuizSetup(); }
    function page(html) { gidxQuizOff(); grammarContent.innerHTML = '<div class="gx-qs qh-page">' + html + '</div>'; }
    function on(sel, f) { var b = grammarContent.querySelector(sel); if (b) b.addEventListener('click', f); }

    // ----- 最近の結果, under はじめる on the setup page (root: its .gx-qs) -----
    function setup(root, w) {
        try {
            if (!root) return;
            var H = load(w), total = 0, quizzes = [];
            H.s.forEach(function(S, si) { var st = stat(w, S); total += st.n; if (!S.r && st.n) quizzes.push({ si: si, S: S, st: st }); });
            var last = quizzes.slice(-BARS), box = document.createElement('div'), bars = '';
            for (var k = 0; k < BARS; k++) {
                var z = last[k];
                bars += !z ? '<span class="qh-bar none" aria-hidden="true"><span class="qh-bar-s">&nbsp;</span><span class="qh-bar-t"></span><span class="qh-bar-d">&nbsp;</span></span>'
                    : '<button class="qh-bar" data-si="' + z.si + '" aria-label="' + dDay(z.S.at) + ' ' + dTime(z.S.at) + '、' + z.st.n + '問中' + z.st.right + '問正解">' +
                      '<span class="qh-bar-s"><b>' + z.st.right + '</b> / ' + z.st.n + '</span><span class="qh-bar-t"><i style="height:' + Math.round(z.st.right / z.st.n * 100) + '%"></i></span><span class="qh-bar-d">' + dShort(z.S.at) + '</span></button>';
            }
            box.className = 'qh-recent';
            box.innerHTML = '<div class="qh-head"><span class="gx-qs-h">最近の結果</span>' + (total ? '<button class="pg-act qh-all">解いた問題 ' + total.toLocaleString() + '問<i class="go" aria-hidden="true"></i></button>' : '') + '</div>' +
                (last.length ? '<div class="qh-bars">' + bars + '</div>' : '<p class="qh-none">クイズに答えると、ここに最近' + BARS + '回の結果が出ます。答えた問題は、あとから解説つきで見直せます。</p>');
            root.appendChild(box);
            box.addEventListener('click', function(ev) {
                var b = ev.target.closest ? ev.target.closest('button') : null; if (!b) return;
                if (b.classList.contains('qh-all')) list(w);
                else if (b.hasAttribute('data-si')) session(w, +b.getAttribute('data-si'));
            });
        } catch (e) {}
    }

    // ----- その回: one quiz again -----
    function session(w, si, y) {
        var S = load(w).s[si]; if (!S) { home(w); return; }
        var st = stat(w, S), kinds = w ? VQ_KINDS : GIDX_QZ_TYPES, wrong = S.a.filter(function(a) { return a && !okOf(w, a); });
        var wrongN = wrong.reduce(function(n, a) { return n + ansN(w, a) - ansRight(w, a); }, 0);
        page('<div class="pg-head"><h2>' + dDay(S.at) + '<small>' + dTime(S.at) + '</small></h2><button class="pg-act qh-back">もどる</button></div>' +
            '<div class="gx-qz-score"><span>' + (S.r ? 'もう一度' : '結果') + '</span><b>' + st.right + '</b> / ' + st.n + '問正解<i>' + Math.round(st.right / Math.max(1, st.n) * 100) + '%</i></div>' +
            '<div class="gx-qz-by">' + kinds.map(function(t) { var b = st.by[t[0]]; return b ? '<span>' + t[1] + '　<b>' + b[0] + '</b> / ' + b[1] + '</span>' : ''; }).join('') + '</div>' +
            '<div class="gx-qz-list">' + S.a.map(function(a, p) { return a ? row(w, a, 'data-p="' + p + '"', 'name') : ''; }).join('') + '</div>' +
            (wrongN ? '<button class="practice-btn qh-redo">まちがえた' + wrongN + '問をもう一度</button>' : '') +
            '<button class="practice-btn sub qh-all">解いた問題をすべて見る</button>');
        window.scrollTo(0, y || 0);
        on('.qh-back', function() { home(w); });
        on('.qh-all', function() { list(w); });
        on('.qh-redo', function() { redo(w, wrong); });
        grammarContent.querySelector('.gx-qz-list').addEventListener('click', function(ev) {
            var b = ev.target.closest ? ev.target.closest('.gx-qz-item') : null; if (!b) return;
            var at = window.scrollY; open(w, si, +b.getAttribute('data-p'), function() { session(w, si, at); });
        });
    }
    function redo(w, wrong) {
        var none = function() { showToast('もう一度出せる問題がありません'); };
        if (w) { var keys = wrong.map(function(a) { return a[0]; }).filter(function(k) { return window.vqBank && vqBank.by[k]; }); if (keys.length) vqStart(keys); else none(); return; }
        var ids = [], pbs = [];          // patterns, and passages (a passage with a blank wrong is asked again whole), as the quiz's own result does
        wrong.forEach(function(a) {
            if (a[0] === 'pass') { var ps = passBy(a[1]); if (ps && pbs.indexOf(ps.b) < 0) pbs.push(ps.b); }
            else { var e = byName(a[1]); if (e && ids.indexOf(e.i) < 0) ids.push(e.i); }
        });
        if (!ids.length && !pbs.length) { none(); return; }
        gidxQuizStart(ids, pbs);
        if (gidxQuiz) window.scrollTo(0, 0); else none();
    }
    // the quiz si on the quiz's own screen, at the question in place `place`, as it was answered
    function open(w, si, place, back) {
        var S = load(w).s[si], items = [], logs = [], past = [], view = null;
        if (S) S.a.forEach(function(a, p) {
            var d = a ? dec(w, a) : null; if (!d) return;
            if (p === place) view = items.length;
            items.push(d.item); past.push(d.past); logs = logs.concat(d.log);
        });
        if (view == null) { showToast('この問題は、今のアプリにはありません'); return; }
        gidxQuiz = { items: items, pos: items.length, log: logs, cur: null, retry: false, past: past, view: view, viewK: 0, badged: true, hist: { back: back, when: dDay(S.at) } };
        if (w) gidxQuiz.w = 1;
        document.body.classList.add('gx-quiz-on');
        gidxQuizRender();
        window.scrollTo(0, 0);
    }

    // ----- 解いた問題: every answer kept -----
    var L = null;          // the page as it stands: { w, mode ('g' by 文型 / 言葉, 't' newest first), only (まちがえた問題), q, open: { group: 1 }, n (how many are drawn), recs }
    function list(w, keep, y) {
        var view = {}; try { view = JSON.parse(localStorage.getItem(VIEW_KEY) || '{}') || {}; } catch (e) {}
        if (!keep || !L || L.w !== w) L = { w: w, mode: view.m === 't' ? 't' : 'g', only: 0, q: '', open: {}, n: PAGE };
        var H = load(w), recs = [], total = 0;
        for (var si = H.s.length - 1; si >= 0; si--) for (var p = H.s[si].a.length - 1; p >= 0; p--) {
            var a = H.s[si].a[p]; if (!a) continue;
            recs.push({ si: si, p: p, a: a, at: H.s[si].at, inf: info(w, a) }); total += ansN(w, a);
        }
        L.recs = recs;          // newest first
        page('<div class="pg-head"><h2>解いた問題<small>' + total.toLocaleString() + '問</small></h2><button class="pg-act qh-back">もどる</button></div>' +
            '<div class="gx-tools"><input type="search" class="gx-search qh-q" placeholder="' + (w ? '検索（言葉・読み・意味）' : '検索（文型・読み・意味）') + '" aria-label="解いた問題を検索" autocomplete="off" lang="ja"></div>' +
            '<div class="gx-qs-set qh-set"><div class="gx-qs-h" id="qh-lm">並び</div><div class="gx-qs-grid" role="group" aria-labelledby="qh-lm">' +
            '<button class="gx-qs-chip" data-m="g" aria-pressed="false">' + (w ? '言葉ごと' : '文型ごと') + '</button><button class="gx-qs-chip" data-m="t" aria-pressed="false">新しい順</button></div>' +
            '<div class="gx-qs-h" id="qh-lo">表示</div><div class="gx-qs-grid" role="group" aria-labelledby="qh-lo">' +
            '<button class="gx-qs-chip" data-o="0" aria-pressed="false">すべて</button><button class="gx-qs-chip" data-o="1" aria-pressed="false">まちがえた問題</button></div></div>' +
            '<div class="qh-rows" id="qh-rows"></div>');
        var input = grammarContent.querySelector('.qh-q'), rows = document.getElementById('qh-rows');
        input.value = L.q;
        input.addEventListener('input', function() { L.q = input.value; L.n = PAGE; draw(); });
        on('.qh-back', function() { home(w); });
        grammarContent.querySelectorAll('.qh-set .gx-qs-chip').forEach(function(b) { b.addEventListener('click', function() {
            if (b.hasAttribute('data-m')) { L.mode = b.getAttribute('data-m'); try { localStorage.setItem(VIEW_KEY, JSON.stringify({ m: L.mode })); } catch (e) {} }
            else L.only = +b.getAttribute('data-o');
            L.n = PAGE; draw();
        }); });
        rows.addEventListener('click', function(ev) {
            var t = ev.target.closest ? ev.target.closest('button') : null; if (!t) return;
            if (t.classList.contains('qh-more')) { L.n += PAGE; draw(); return; }
            if (t.classList.contains('qh-grp-h')) {
                var g = L.groups[+t.getAttribute('data-g')], body = t.nextElementSibling, opened = t.getAttribute('aria-expanded') !== 'true';
                t.setAttribute('aria-expanded', String(opened)); body.hidden = !opened;
                if (opened) { L.open[g.key] = 1; if (!body.firstChild) body.innerHTML = groupRows(g); } else delete L.open[g.key];
                return;
            }
            if (t.classList.contains('gx-qz-item')) {
                var r = L.recs[+t.getAttribute('data-r')], at = window.scrollY;
                open(w, r.si, r.p, function() { list(w, true, at); });
            }
        });
        draw();
        window.scrollTo(0, y || 0);
    }
    function groupRows(g) { return g.list.map(function(r) { return row(L.w, r.a, 'data-r="' + L.recs.indexOf(r) + '"', 'kind', dDay(r.at)); }).join(''); }
    function draw() {
        var w = L.w, box = document.getElementById('qh-rows'); if (!box) return;
        grammarContent.querySelectorAll('.qh-set .gx-qs-chip').forEach(function(b) { gidxPressed(b, b.hasAttribute('data-m') ? b.getAttribute('data-m') === L.mode : +b.getAttribute('data-o') === L.only); });
        var q = gidxFold(L.q), recs = L.recs.filter(function(r) { return !q || r.inf.hay.indexOf(q) >= 0; }), html = '', left = 0;
        var none = function() { return '<div class="qh-empty">' + (!L.recs.length ? 'まだありません。<br>クイズに答えると、ここに残ります。' : 'あてはまる問題がありません。') + '</div>'; };
        box.classList.toggle('flat', L.mode === 't');
        if (L.mode === 't') {
            if (L.only) recs = recs.filter(function(r) { return !okOf(w, r.a); });
            var day = 0;
            recs.slice(0, L.n).forEach(function(r) {
                var k = dKey(r.at); if (k !== day) { day = k; html += '<div class="qh-day">' + dDay(r.at) + '</div>'; }
                html += row(w, r.a, 'data-r="' + L.recs.indexOf(r) + '"', 'name');
            });
            left = recs.length - L.n;
            box.innerHTML = recs.length ? html + more(left) : none();
            return;
        }
        var by = {}, groups = [];          // in the order of their newest answer
        recs.forEach(function(r) { var g = by[r.inf.key]; if (!g) { g = by[r.inf.key] = { key: r.inf.key, inf: r.inf, list: [] }; groups.push(g); } g.list.push(r); });
        if (L.only) groups = groups.filter(function(g) { return g.list.some(function(r) { return !okOf(w, r.a); }); });
        L.groups = groups;
        groups.slice(0, L.n).forEach(function(g, k) {
            var isOpen = !!L.open[g.key], marks = g.list.slice(0, 5).reverse().map(function(r) { var ok = okOf(w, r.a); return '<i class="' + (ok ? 'ok' : 'ng') + '">' + (ok ? '○' : '✕') + '</i>'; }).join('');
            html += '<div class="qh-grp"><button class="qh-grp-h" data-g="' + k + '" aria-expanded="' + isOpen + '"><span class="qh-grp-t"><b>' + g.inf.title + '</b><span' + (g.inf.gko ? ' lang="ko"' : '') + '>' + g.inf.gsub + '</span></span>' +
                '<span class="qh-marks" aria-label="最近の' + Math.min(5, g.list.length) + '回">' + marks + '</span><span class="qh-grp-n">' + g.list.length + '回</span><span class="qh-grp-c" aria-hidden="true">▸</span></button>' +
                '<div class="qh-grp-b"' + (isOpen ? '' : ' hidden') + '>' + (isOpen ? groupRows(g) : '') + '</div></div>';
        });
        left = groups.length - L.n;
        box.innerHTML = groups.length ? html + more(left) : none();
    }
    function more(left) { return left > 0 ? '<button class="practice-btn sub qh-more">もっと見る（あと' + left.toLocaleString() + '件）</button>' : ''; }

    return {
        log: log, setup: setup,
        // a question of the 履歴 on the quiz's screen: もどる, × and the end of the list lead back to where it was opened
        back: function(Q) { var b = Q && Q.hist && Q.hist.back; gidxQuizOff(); if (b) b(); }
    };
})();
