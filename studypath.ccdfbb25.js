// ===== 合格への道: a plan for every day up to the test, made of what the app already has =====
// You give the test day, the minutes a day, a word book and the 教材 to work through; the days from now to the test are cut
// into periods (土台づくり → 問題を解く → 本番の形で → 仕上げ; a short plan has fewer), and each day gets a short list of things
// to do in the app's own modes: the word book's cards, new patterns with the チューター, its reviews, the two quizzes, questions
// of the 教材 (the next part of the books chosen; 読解 from a 読解 book on its own days), 今日の復習, and on some days a 模擬試験,
// with a look back at its mistakes the day after. Nothing new is asked or recorded by the plan itself: a thing is done when the
// mode's own record says so (work done there without coming through the plan counts too).
//   ホーム       with a plan, the 今日 card is the plan's day (how many of today's things are done, the week, the period,
//               the next thing to do) and 今日の復習 is one of the things; without one, a line to make a plan
//   合格への道   the page. 今日: low hills whose sun rises as today's things are done, the week, and a
//               checklist (any order); a thing opened from here comes back here when it is left. 全体: the way to the test as a
//               path up a mountain (灯り, 地図 or 日の出: 設定), every day of the plan as a square (by period), a line for each period, the four levels as a diamond with
//               the pass mark and the levels of the start, the last 模擬試験 and the next, the pace of the word book and of the patterns. 計画を変える.
// What a day is made to fit: the weaker of 文字・語彙 and 文法 in the 教材's answers gets the quiz on two days of three; a quiz
// asks from 苦手 when there is enough of it (always in the last two periods, every third day before); new patterns begin with the
// ones missed; in the last two periods 教材 is 苦手を練習 (the two kinds of question answered worst) while there are any.
// A day or more with nothing done: the page offers a lighter day. A day of the week can be a day off, the 模擬試験 can be on
// another day than Sunday, and Saturday and Sunday can have their own minutes.
// A plan is made in one of two ways. 自分で組む is all of the above. おまかせ asks only the test day and the minutes: a 実力チェック
// (32 questions, other ones every time, harder after a right answer; see there) gives a level from 1 to 50 to each of
// 漢字・語彙・文法・読解, and the app chooses everything: the word
// book (once there is a level, 計画を変える can change it), and each day the cards, then pieces for the four areas (new patterns and a 文型クイズ of the JLPT level 文法 stands at;
// 漢字読み and 語彙 questions nearest their levels; passages of the 教材 nearest 読解's level), more for the areas further from
// the pass mark (see planAuto). The levels then move with every answer in the two quizzes, the 教材 and the 模擬試験 (bump, learn).
// A question's own level comes from its 難易度, and for the bank questions measured in the question job from its 難度
// (metascore.*.js, loaded when おまかせ needs it), which places it inside its 難易度 (lvFrom).
// Kept in jlptStudyPath (so it is in the backup and the オンライン保存):
//   { v: 1, on, start, exam, min, minWe: minutes on Saturday and Sunday (0: the same), deck, books: [教材 ids, in order],
//     mockDow: the day of the week of the 模擬試験 (0 Sunday), rest: [days of the week off], noNew: no pattern left to learn,
//     pat: { left: N1 patterns not yet met, at }, mrev: the 模擬試験 (its end) already looked back at,
//     mode: 'auto' おまかせ / 'self', lv: { k, v, g, r } the levels, sd: how far each may be off (see step), sdDay: the day it was last widened, wide: { area: 1 } shown as a range (see settle),
//     lv0: the levels when the 実力チェック had been taken, lvFrom: when, lvT: what it said itself, when lv0 was counted again (recount),
//     lvAt: the time of the last 教材 answer counted, lvMock: the 模擬試験 (its end) counted, tUsed: what the last 実力チェック asked,
//     pass: the pass guide as a level (see passLevel), cal: [{ t, pred, real }] what the levels foretold of a 模擬試験 and what came out,
//     days: { 'YYYY-MM-DD': { t: [the things of that day], d: { thing: 1 when done }, k: how many done,
//                             g, w: the two quizzes' counts of questions answered when the day began, bn / rn: 教材 / 読解
//                             questions asked for, nn: new patterns asked for, ge: the patterns chosen, wa: the weaker area,
//                             bw: [[kind of question, % right]] for 苦手を練習, mr: the 模擬試験 to look back at,
//                             tr: the チューター's reviews due when the day began, miss: days before it with nothing done, lc: 1 a lighter day was taken / 2 not, go: studying on a day off,
//                             au: 1 a day of おまかせ, qg / qk / qv: questions of its 文法 / 漢字 / 語彙 quiz } },
//     full: ['YYYY-MM-DD'] the days finished in plans before this one (for the badge) }
// and, while a 実力チェック is being taken, in jlptStudyPathTest.
// The test day is the app's own 試験日 (設定): making a plan sets it, and a change made there moves the plan.
// The whole feature is this file and the lines of app.js that name MogiStudyPath; without the file they do nothing.
window.MogiStudyPath = (function() {
    var KEY = 'jlptStudyPath', WEEK = '日月火水木金土', MINS = [20, 30, 45, 60, 90], WE_MINS = [0, 60, 90, 120], QUIZ_N = 10, NEW_STEPS = [10, 20, 30, 50], PASS = 56;
    // the seal 済, for a thing that is done: its shape only (the colour is --shu), pressed four times, so that no two in a row are the same
    var SUMI = ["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"];
    var CHECK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.6l4.6 4.6L19 7.6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var KINDS = { base: ['土台づくり', '単語帳のカード、新しい文型、クイズ'], solve: ['問題を解く', '教材の問題を毎日。単語と文型もつづける'],
                  real: ['本番の形で', '週に1回の模擬試験。ほかの日は苦手と見直し'], final: ['仕上げ', 'まちがえた問題の見直し、単語、クイズ'] };
    // (おまかせ: what its periods hold)
    var AUTO_KINDS = { base: '単語帳のカード、新しい文型、レベルに合うクイズと読解', solve: '読解をふやして、レベルに合う問題を毎日', real: '週に1回の模擬試験と見直し。ほかの日はレベルに合う問題', final: '新しい文型は終わり。復習とレベルに合う問題' };
    var VOCAB = ['Kanji Reading', 'Orthography', 'Word Formation', 'Context', 'Paraphrases', 'Usage'], GRAM = ['Grammar', 'Composition', 'Text Grammar'];
    var AREAS = [['k', '漢字'], ['v', '語彙'], ['g', '文法'], ['r', '読解']], LV_PASS0 = 35, LV_PASS = 35, LV_NEAR = 4, LV_STEP = 6;
    // How a level is followed (step). It is kept with how far it may be off (sd). An answer moves it by what the answer tells: much for a hard
    // question answered right or an easy one answered wrong, little for what was to be expected, and the less the surer the level is. What is not sure
    // grows a little every day (LV_Q), since you learn. An answer given again (今日の復習, もう一度, a question met before) counts LV_AGAIN; a 模擬試験,
    // timed and without help, finds the level open to LV_MOCK. LV_S: over how many levels the odds of knowing an answer change tenfold. LV_S and LV_Q
    // were chosen on 5,800 answers (each day foretold from the ones before) and on made-up learners whose level was known
    var LV_S = 24, LV_Q = 0.4, LV_AGAIN = 0.3, LV_MOCK = 4, LV_TEST = 5, LV_KNOWN = 3;
    var pending = null;          // the thing opened from the plan and not yet come back from: { id }
    var form = null;             // the plan being made or changed (kept while the 教材 are chosen)
    var CSS = [
        '.sp-page .stat-card { padding: 16px; }',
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
        '.sp-ch { flex: none; width: 7px; height: 12px; background: var(--active-blue); -webkit-mask: var(--go) center / contain no-repeat; mask: var(--go) center / contain no-repeat; }',
        '.sp-row.done .sp-ch { visibility: hidden; }',
        '.sp-ev { display: flex; align-items: baseline; justify-content: space-between; gap: 12px; padding: 9px 0; border-top: 1px solid var(--border-light); font-size: 0.88rem; }',
        '.sp-ev:first-child { border-top: 0; padding-top: 2px; }',
        '.sp-ev:last-child, .sp-ev:last-of-type { padding-bottom: 2px; }',
        '.sp-ev span { font-size: 0.8rem; color: var(--text-sub); text-align: right; }',
        '.sp-note { margin: 12px 0 0; font-size: 0.78rem; line-height: 1.65; color: var(--text-sub); }',
        '.sp-lead { margin: 0 0 6px; font-size: 0.86rem; line-height: 1.7; color: var(--text-sub); }',
        '.sp-tabs { display: grid; grid-template-columns: 1fr 1fr; margin: 2px 0 14px; border-bottom: 1px solid var(--border-light); }',
        '.sp-tab { position: relative; min-height: 44px; padding: 0; border: 0; background: none; color: var(--text-sub); font: inherit; font-size: 0.9rem; font-weight: bold; cursor: pointer; }',
        '.sp-tab.on { color: var(--active-blue); }',
        '.sp-tab.on::after { content: ""; position: absolute; left: 6px; right: 6px; bottom: -1px; height: 3px; border-radius: 3px 3px 0 0; background: var(--active-blue); }',
        '.sp-mk .sp-mk-t u.w { opacity: 0.35; }',
        '.sp-lv { grid-template-columns: 3.4em minmax(0, 1fr) 3.2em; gap: 10px 12px; font-size: 0.88rem; }',
        '.sp-lv span { color: var(--text-main); }',
        '.sp-note b { color: var(--text-main); }',
        '.sp-big { padding: 6px 0 2px; text-align: center; }',
        '.sp-big span { display: block; font-size: 0.8rem; color: var(--text-sub); }',
        '.sp-big b { font-size: 2.6rem; line-height: 1.15; }',
        '.sp-big b small { font-size: 1rem; font-weight: normal; color: var(--text-sub); }',
        '.sp-modes.gx-qs-types { grid-template-columns: 1fr; margin: 4px 0 6px; }',
        '.sp-modes .gx-qs-type.on::after { content: none; }',
        '.sp-set .sp-so[hidden] { display: none; }',
        '.sp-page .sp-pt { margin-top: 0; }',
        '.sp-pt .option-btn.sp-dk { justify-content: center; min-height: 46px; color: var(--text-sub); }',
        '.sp-pt .option-btn.sp-on { border-color: var(--active-blue); box-shadow: 0 0 0 1px var(--active-blue); }',
        '.sp-pt .inline-slot { cursor: default; }',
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
        '.practice-btn.sp-ret { margin-bottom: 4px; }',
        "@media (prefers-reduced-motion: reduce) { .sr-hero *, .sr-hero *::before { animation: none !important; } }",
        "/* 全体: no boxes; the mountain from edge to edge, the squares, the diamond, and rows with a hairline */",
        ".sr { --ai: #24507f; --shu: #c0392b; --sumi: #23272e; --usu: #636a75; --kei: #dcdfe4; --mn: var(--mincho, serif); color: var(--text-main); font-variant-numeric: tabular-nums; }",
        "html.dark .sr { --ai: #8fb8e6; --shu: #ef8a7c; --sumi: #eceef1; --usu: #9aa3af; --kei: #363b44; }",
        ".sr h3 { margin: 34px 0 0; font: 600 1.02rem/1.4 var(--mn); color: var(--sumi); letter-spacing: 0.06em; }",
        ".sr-hero { position: relative; max-width: 620px; margin: -15px -16px 0; overflow: hidden; background: linear-gradient(#dfe8f1, #f4efe8 55%, var(--bg-paper)); --glow: #f6c9b8; --mist: 255,255,255; }",
        "html.dark .sr-hero { background: linear-gradient(#141d2b, #2a2f3d 55%, var(--bg-paper)); --glow: #d9694f; --mist: 143,166,194; }",
        ".sr-hero.sr-m { aspect-ratio: 411 / 318; } .sr-hero.sr-d { aspect-ratio: 411 / 196; }",
        "@media (min-width: 652px) { .sr-hero { margin: 0 auto; border-radius: 12px; } .sr-days, .sr-lv { max-width: 480px; margin-left: auto; margin-right: auto; } }",
        ".sr-l { position: absolute; left: 0; top: 0; display: block; width: 100%; height: 100%; }",
        ".sr-l .paper, .sr-hero .paper { stop-color: var(--bg-paper); }",
        ".sr-hero .a0 { stop-color: #bccbdb; } .sr-hero .b0 { stop-color: #93abc4; } .sr-hero .c0 { stop-color: #2f5580; } .sr-hero .c1 { stop-color: #7e9cba; } .sr-hero .d0 { stop-color: #dbe4ec; } .sr-hero .fade { stop-color: #f4efe8; stop-opacity: 0; } .sr-hero .fade2 { stop-color: #dfe7ee; } .sr-hero .haze { stop-color: #f4efe8; }",
        "html.dark .sr-hero .a0 { stop-color: #33435a; } html.dark .sr-hero .b0 { stop-color: #2d4260; } html.dark .sr-hero .c0 { stop-color: #4d79a8; } html.dark .sr-hero .c1 { stop-color: #2b4768; } html.dark .sr-hero .d0 { stop-color: #1f2a38; } html.dark .sr-hero .fade { stop-color: #2a2f3d; } html.dark .sr-hero .fade2 { stop-color: #1d2836; } html.dark .sr-hero .haze { stop-color: #2a2f3d; }",
        ".sr-sun { position: absolute; width: 10.4%; aspect-ratio: 1; margin: -5.2% 0 0 -5.2%; animation: sr-rise 2.6s cubic-bezier(0.2,0.7,0.25,1) backwards; will-change: transform; }",
        ".sr-sun b { position: absolute; inset: 0; border-radius: 50%; background: #cf4a3a; }",
        ".sr-sun i { position: absolute; inset: -120%; border-radius: 50%; background: radial-gradient(closest-side, var(--glow), transparent); opacity: 0.8; animation: sr-breathe 5s ease-in-out infinite alternate; }",
        "html.dark .sr-sun i { opacity: 0.45; }",
        ".sr-mist { position: absolute; left: 0; width: 100%; height: 26%; overflow: visible; pointer-events: none; }",
        ".sr-mist i { position: absolute; left: 0; top: 0; width: 200%; height: 100%; background-repeat: repeat-x; background-size: 50% 100%; will-change: transform; animation: sr-drift 58s linear infinite; }",
        ".sr-mist.m1 i { background-image: radial-gradient(34% 34% at 36% 50%, rgba(var(--mist),0.92), rgba(var(--mist),0)), radial-gradient(22% 22% at 74% 34%, rgba(var(--mist),0.7), rgba(var(--mist),0)); }",
        ".sr-mist.m2 i { background-image: radial-gradient(30% 26% at 66% 50%, rgba(var(--mist),0.7), rgba(var(--mist),0)), radial-gradient(18% 18% at 20% 66%, rgba(var(--mist),0.6), rgba(var(--mist),0)); animation-duration: 41s; animation-direction: reverse; }",
        "html.dark .sr-mist i { opacity: 0.24; }",
        ".sr-m .m1 { top: 51%; } .sr-m .m2 { top: 63%; } .sr-d .m1 { top: 46%; height: 34%; } .sr-d .m2 { top: 62%; height: 32%; }",
        ".sr-ring { position: absolute; width: 21px; height: 21px; margin: -10.5px 0 0 -10.5px; border-radius: 50%; background: var(--shu); opacity: 0; animation: sr-ripple 3.6s ease-out 2.8s infinite; will-change: transform, opacity; }",
        ".sr-hero.off *, .sr-hero.off { animation-play-state: paused; }",
        "@keyframes sr-rise { from { transform: translateY(var(--up)); } }",
        "@keyframes sr-breathe { from { transform: scale(0.94); } to { transform: scale(1.1); } }",
        "@keyframes sr-drift { to { transform: translateX(-50%); } }",
        "@keyframes sr-ripple { 0% { transform: scale(0.7); opacity: 0.5; } 70%, 100% { transform: scale(2.5); opacity: 0; } }",
        "@keyframes sr-go { from { stroke-dashoffset: 1; } }",
        "@keyframes sr-come { from { opacity: 0; } }",
        "@keyframes sr-twinkle { from { opacity: 1; } to { opacity: 0.35; } }",
        "@keyframes sr-lamp { from { transform: scale(0.82); opacity: 0.8; } to { transform: scale(1.12); opacity: 1; } }",
        // 灯り
        "html .sr-n .sr-left { color: #fff; text-shadow: 0 0 6px rgba(14,24,50,0.35); } html .sr-n .sr-mist { --mist: 255,255,255; } html .sr-n .sr-mist i { opacity: 1; }",
        ".sr-st { will-change: opacity; animation: sr-twinkle 3.1s ease-in-out infinite alternate; } .sr-st.s1 { animation-duration: 4.3s; animation-delay: -1.7s; } .sr-st.s2 { animation-duration: 5.7s; animation-delay: -3.2s; }",
        ".sr-dawn { position: absolute; left: 78.3%; top: 35%; width: 73%; aspect-ratio: 1.56; margin: 0 0 0 -36.5%; transform: translateY(-50%); } .sr-dawn i { position: absolute; inset: 0; background: radial-gradient(closest-side, #ffb27a, rgba(255,178,122,0)); animation: sr-breathe 7s ease-in-out infinite alternate; will-change: transform; }",
        ".sr-lts .no { fill: #cfdcf0; opacity: 0.75; } .sr-lts .lt { animation: sr-come 0.5s ease-out var(--d) backwards; }",
        ".sr-num { filter: drop-shadow(0 0 1px rgba(14,24,50,0.8)) drop-shadow(0 0 3px rgba(14,24,50,0.75)); } .sr-num text { font: 600 16.5px var(--mn); text-anchor: middle; fill: #fff; stroke: #fff; stroke-width: 0.7; } .sr-num text:not(.now) { opacity: 0.9; }",
        ".sr-num.ink { filter: drop-shadow(0 0 1px rgba(255,252,246,0.9)) drop-shadow(0 0 3px rgba(255,252,246,0.8)); } .sr-num.ink text { fill: #1d3553; stroke: #1d3553; opacity: 1; }",
        "html.dark .sr-o .sr-num.ink { filter: drop-shadow(0 0 1px rgba(14,20,32,0.8)) drop-shadow(0 0 3px rgba(14,20,32,0.75)); } html.dark .sr-o .sr-num.ink text { fill: #eef2f8; stroke: #eef2f8; }",
        ".sr-lamp { position: absolute; width: 0; height: 0; animation: sr-come 0.8s ease-out var(--d) backwards; } .sr-lamp i { position: absolute; left: -19px; top: -19px; width: 38px; height: 38px; border-radius: 50%; background: radial-gradient(closest-side, rgba(255,238,190,1), rgba(255,199,102,0.55) 38%, rgba(255,179,64,0)); animation: sr-lamp 1.9s ease-in-out infinite alternate; will-change: transform, opacity; } .sr-lamp b { position: absolute; left: -3.5px; top: -3.5px; width: 7px; height: 7px; border-radius: 50%; background: #fff8e2; }",
        // 日の出
        "@keyframes sr-flash { 0%, 45% { opacity: 1; } 75% { opacity: 0.12; } 100% { opacity: 1; } }",
        ".sr-dts .no { fill: #fff; stroke: rgba(29,53,83,0.55); stroke-width: 0.9; } .sr-dts .lt { fill: #c8402f; stroke: #fff; stroke-width: 1; animation: sr-come 0.4s ease-out var(--d) backwards; } .sr-dts .me { fill: #c8402f; stroke: #fff; stroke-width: 1.6; animation: sr-come 0.4s ease-out var(--d) backwards, sr-flash 1.4s ease-in-out calc(var(--d) + 0.4s) infinite; }",
        "html.dark .sr-dts .no { fill: #d5dfec; } html.dark .sr-dts .lt, html.dark .sr-dts .me { fill: #e25a47; }",
        // 地図
        "html .sr-hero.sr-map { background: var(--bg-paper); } .sr-ct path { fill: color-mix(in srgb, var(--ai) 4%, transparent); stroke: color-mix(in srgb, var(--ai) 26%, transparent); stroke-width: 0.7; stroke-dasharray: 1; animation: sr-go 1.3s cubic-bezier(0.45,0,0.4,1) var(--d) backwards; } .sr-ct .th { stroke: color-mix(in srgb, var(--ai) 58%, transparent); stroke-width: 1; } .sr-ct .ou { fill: none; }",
        "html .sr-map .sr-mist { opacity: 0.85; } html.dark .sr-map .sr-mist { opacity: 0.6; } .sr-map .m1 { top: 6%; height: 40%; } .sr-map .m2 { top: 44%; height: 34%; }",
        ".sr-tr .to { fill: none; stroke: var(--sumi); stroke-width: 1.5; stroke-dasharray: 4.5 3.6; animation: sr-come 0.7s ease-out 0.9s backwards; } .sr-tr .by { fill: none; stroke: var(--shu); stroke-width: 2.8; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 1; animation: sr-go var(--go) cubic-bezier(0.45,0,0.4,1) 1.1s backwards; }",
        ".sr-tr .up { fill: var(--shu); } .sr-tr text { font: 600 13px var(--mn); text-anchor: middle; fill: var(--shu); stroke: var(--bg-paper); stroke-width: 4; stroke-linejoin: round; paint-order: stroke; } .sr-tr .nm { font-size: 17px; fill: var(--sumi); stroke: var(--sumi); stroke-width: 0.8; } .sr-tr .nm.now { fill: var(--shu); stroke: var(--shu); } .sr-tr .nm.rim { stroke: var(--bg-paper); stroke-width: 6; }",
        ".sr-tr .st { animation: sr-come 0.7s ease-out 0.8s backwards; } .sr-tr .sq { fill: var(--bg-paper); stroke: var(--sumi); stroke-width: 1.3; } .sr-tr .sq.on { fill: var(--shu); stroke: var(--shu); }",
        ".sr-tr .me { animation: sr-come 0.5s ease-out calc(1.1s + var(--go)) backwards; } .sr-tr .me path { stroke: var(--shu); stroke-width: 1; } .sr-tr .me circle { fill: var(--shu); }",
        ".sr-left { position: absolute; left: 18px; top: 20px; font-family: var(--mn); color: #1d3553; line-height: 1; }",
        "html.dark .sr-left { color: #e8edf4; }",
        ".sr-left small { display: block; margin-bottom: 9px; font-size: 0.82rem; letter-spacing: 0.06em; }",
        ".sr-left b { font-family: inherit; font-size: 3.1rem; font-weight: 600; letter-spacing: -0.01em; } .sr-left i { margin-left: 3px; font-family: inherit; font-style: normal; font-size: 1rem; font-weight: 600; }",
        ".sr-left b.w { font-size: 1.5rem; letter-spacing: 0.04em; } .sr-left i:first-of-type { margin-right: 5px; }",
        ".sr-wk { display: grid; grid-template-columns: repeat(7, 1fr); margin-top: 16px; }",
        ".sr-wk span { display: flex; flex-direction: column; align-items: center; gap: 7px; font-size: 0.76rem; line-height: 1; color: var(--usu); } .sr-wk .now { font-weight: bold; color: var(--shu); }",
        ".sr-wk i { position: relative; width: 20px; height: 20px; box-sizing: border-box; border-radius: 4px; } .sr-wk .now i { box-shadow: 0 0 0 2px var(--bg-paper), 0 0 0 4px var(--shu); }",
        ".sr-wk .f { background: color-mix(in srgb, var(--ai) 13%, var(--bg-paper)); } .sr-wk .d3 { background: var(--ai); } .sr-wk .d2 { background: color-mix(in srgb, var(--ai) 62%, var(--bg-paper)); } .sr-wk .d1 { background: color-mix(in srgb, var(--ai) 38%, var(--bg-paper)); }",
        ".sr-wk .x { border: 1.2px solid var(--kei); } .sr-wk .k { border: 1.6px solid var(--ai); } .sr-wk .r { width: 7px; height: 7px; margin: 6.5px; border-radius: 50%; background: var(--kei); } .sr-wk .e { border-radius: 50%; background: var(--shu); } .sr-wk .o { width: 7px; height: 1.5px; margin: 9px 6.5px; border-radius: 0; background: var(--kei); }",
        ".sr-meta { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 18px; margin: 22px 0 0; font-size: 0.86rem; color: var(--usu); } .sr-meta b { font-weight: bold; color: var(--sumi); }",
        ".sr > .practice-btn { margin-top: 18px; }",
        ".sr-catch { margin-top: 22px; padding: 16px 0 18px; border-top: 1px solid var(--kei); border-bottom: 1px solid var(--kei); } .sr-catch > b { display: block; margin-bottom: 4px; font: 600 1.02rem/1.5 var(--mn); color: var(--sumi); } .sr-catch .sr-tx { margin: 0; }",
        ".sr-list { margin-top: 4px; }",
        ".sr .sp-row { padding: 12px 0; border-top: 0; border-bottom: 1px solid var(--kei); }",
        ".sr .sp-row:first-child { padding-top: 12px; } .sr .sp-row:last-child { padding-bottom: 12px; }",
        ".sr .sp-st { border: 1.4px solid var(--ai); background: var(--bg-paper); }",
        ".sr .sp-st.on { width: 36px; height: 36px; margin: -5px; border: 0; border-radius: 0; background: var(--shu); -webkit-mask: var(--sm) center / contain no-repeat; mask: var(--sm) center / contain no-repeat; }",          // (a thing done: the seal 済 over the circle)
        SUMI.map(function(d, i) { return '.sr .sp-row:nth-child(4n+' + (i + 1) + ') .sp-st { --sm: url(data:image/png;base64,' + d + '); }'; }).join(' '),
        ".sr .sp-t b { font-weight: bold; }",
        ".sr .sp-row { grid-template-columns: 28px minmax(0, 1fr) 40px 10px; } .sr .sp-m { min-width: 0; }",          // (how far it is stands under each: a line, as everywhere, and the count at the end of it)
        ".sp-pr { grid-column: 2; height: 4px; margin-top: 9px; border-radius: 2px; background: var(--kei); overflow: hidden; } .sp-pr i { display: block; height: 100%; border-radius: 2px; background: var(--ai); } .done > .sp-pr i { background: var(--shu); }",
        ".sp-pn { grid-column: 3 / 5; margin-top: 9px; font-size: 0.8rem; line-height: 1; color: var(--usu); text-align: right; white-space: nowrap; font-variant-numeric: tabular-nums; }",
        ".sr-days { margin-top: 16px; } .sr-days svg { display: block; width: 100%; }",
        ".sr-days .n { font: 600 13px var(--mn); fill: var(--ai); } .sr-days .n.on { fill: var(--shu); }",
        ".sr-days .m { font: 500 9.5px 'Helvetica Neue', Arial, sans-serif; fill: var(--usu); }",
        ".sr-days .f { fill: color-mix(in srgb, var(--ai) 13%, var(--bg-paper)); } .sr-days .d3 { fill: var(--ai); } .sr-days .d2 { fill: color-mix(in srgb, var(--ai) 62%, var(--bg-paper)); } .sr-days .d1 { fill: color-mix(in srgb, var(--ai) 38%, var(--bg-paper)); }",
        ".sr-days .x { fill: none; stroke: var(--kei); stroke-width: 1.2; } .sr-days .k { fill: none; stroke: var(--ai); stroke-width: 1.5; } .sr-days .t { fill: none; stroke: var(--shu); stroke-width: 2.2; } .sr-days .e { fill: var(--shu); } .sr-days .r { fill: var(--kei); }",
        ".sr-ph { margin-top: 10px; }",
        ".sr-ph > div { display: grid; grid-template-columns: 2.1em minmax(0, 1fr) 6.6em; align-items: baseline; padding: 9px 0; font-size: 0.92rem; color: var(--usu); }",
        ".sr-ph .no { font: 600 1rem var(--mn); color: var(--ai); } .sr-ph .dt { font-size: 0.86rem; text-align: right; white-space: nowrap; } .sr-ph .sp-pr { grid-column: 2; align-self: center; } .sr-ph .sp-pn { grid-column: 3; }",
        ".sr-ph .on { font-weight: bold; color: var(--sumi); } .sr-ph .on .no { color: var(--shu); } .sr-ph .on .dt, .sr-ph .on .sp-pn { font-weight: 400; color: var(--usu); }",
        ".sr-hd { display: flex; align-items: baseline; justify-content: space-between; } .sr-hd span { font-size: 0.86rem; color: var(--usu); } .sr-hd b { margin: 0 2px 0 6px; font: 600 1.5rem var(--mn); color: var(--sumi); } .sr-hd em { margin: 0 5px 0 1px; font-style: normal; font-weight: bold; font-size: 0.8rem; } .sr-hd em.up { color: var(--ai); }",
        ".sr-lv { margin-top: 8px; } .sr-lv svg { display: block; width: 100%; }",
        ".sr-lv .gr { fill: none; stroke: var(--kei); stroke-width: 1; } .sr-lv .ar { fill: color-mix(in srgb, var(--ai) 20%, transparent); stroke: var(--ai); stroke-width: 2; stroke-linejoin: round; } .sr-lv .pa { fill: none; stroke: var(--shu); stroke-width: 1.5; stroke-dasharray: 4 4; } .sr-lv .dt { fill: var(--ai); } .sr-lv .bd { fill: none; stroke: color-mix(in srgb, var(--ai) 38%, transparent); stroke-width: 8; stroke-linecap: round; } .sr-lv .wa, .sr-lv .w0 { fill: none; stroke: color-mix(in srgb, var(--ai) 62%, var(--bg-paper)); stroke-width: 1.5; stroke-linejoin: round; } .sr-lv .w0 { fill: var(--bg-paper); }",
        ".sr-lv .ln { font: 500 14px 'Helvetica Neue', Arial, 'Hiragino Kaku Gothic ProN', 'Hiragino Sans', Meiryo, sans-serif; fill: var(--usu); } .sr-lv .lv { font: 600 21px var(--mn); fill: var(--sumi); } .sr-lv .ch { font: bold 13px 'Helvetica Neue', Arial, sans-serif; fill: var(--usu); } .sr-lv .ch.up { fill: var(--ai); }",
        ".sr-lg { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 20px; margin-top: 6px; font-size: 0.78rem; color: var(--usu); } .sr-lg i { display: inline-block; width: 18px; height: 0; margin-right: 7px; border-top: 2px solid var(--ai); vertical-align: middle; } .sr-lg i.p { border-top: 1.5px dashed var(--shu); } .sr-lg i.w { border-top: 1.5px solid color-mix(in srgb, var(--ai) 62%, var(--bg-paper)); }",
        ".sr summary { display: flex; align-items: center; min-height: 44px; list-style: none; cursor: pointer; } .sr summary::-webkit-details-marker { display: none; }",
        ".sr-how summary { margin-top: 4px; gap: 6px; font-size: 0.84rem; font-weight: bold; color: var(--active-blue); }",
        ".sr-ch { display: inline-block; width: 5.5px; height: 10px; margin-left: 6px; background: var(--active-blue); -webkit-mask: var(--go) center / contain no-repeat; mask: var(--go) center / contain no-repeat; transition: transform 0.2s; } .sr details[open] > summary .sr-ch { transform: rotate(90deg); }",
        ".sr-tx { margin: 0 0 10px; font-size: 0.82rem; line-height: 1.75; color: var(--usu); }",
        ".sr-rows { margin-top: 8px; }",
        ".sr-row { display: flex; align-items: baseline; justify-content: space-between; gap: 16px; padding: 13px 0; border-bottom: 1px solid var(--kei); font-size: 0.92rem; }",
        ".sr-row > span:first-child { flex: none; } .sr-row > span:last-child { color: var(--usu); text-align: right; } .sr-row b { font-weight: bold; color: var(--sumi); }",
        ".sr-rows details { border-bottom: 1px solid var(--kei); } .sr-rows summary.sr-row { align-items: center; padding: 0; min-height: 49px; border-bottom: 0; } .sr-rows summary .sr-ch { margin-left: 8px; }",
        ".sr-rows details .sr-row:not(summary) { padding: 7px 0 7px 1em; border-bottom: 0; font-size: 0.86rem; } .sr-rows details .sr-tx { margin-top: 6px; }",
        ".sr-row.warn { display: block; } .sr-row.warn > span { display: block; text-align: left !important; } .sr-row.warn > span:last-child { margin-top: 3px; font-size: 0.84rem; color: var(--shu); }",
        ".sr-pr { display: inline-block; width: 0.5em; }",
        ".sr-act { display: block; min-height: 44px; padding: 0; border: 0; background: none; color: var(--active-blue); font: inherit; font-size: 0.9rem; font-weight: bold; } .sr .sp-pace { border-bottom: 0; }",
        ".sr .sp-edit { width: 100%; margin: 18px 0 6px; font-size: 0.95rem; text-align: center; }"
    ].join('\n');
    (function() { try { var st = document.createElement('style'); st.id = 'sp-style'; st.textContent = CSS; document.head.appendChild(st); } catch (e) {} })();

    // ----- the plan -----
    function load() { var P = null; try { P = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {} if (P && typeof P === 'object' && (!P.days || typeof P.days !== 'object')) P.days = {}; return P && typeof P === 'object' ? P : null; }
    function save(P) {
        var keys = Object.keys(P.days).sort(); while (keys.length > 400) delete P.days[keys.shift()];
        try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {}
    }
    // a new plan after one that was stopped: the days it finished stay counted (the badge 合格への道)
    function newPlan(old) {
        var f = {}, d = (old && old.days) || {}, P = { v: 1, days: {} };
        if (old && Array.isArray(old.full)) old.full.forEach(function(k) { f[k] = 1; });
        Object.keys(d).forEach(function(k) { var R = d[k]; if (R && Array.isArray(R.t) && R.t.length && R.k >= R.t.length) f[k] = 1; });
        if (Object.keys(f).length) P.full = Object.keys(f).sort();
        return P;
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
        if (P.mode === 'auto' && P.lv) LV_PASS = P.pass || LV_PASS0;          // (おまかせ: the pass guide of this plan)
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
    // the plan (to see where you stand; not in おまかせ) and every fourth after it; in 仕上げ once, about a week before the test
    function mockDay(P, key) {
        if (!mockLibs().length) return false;
        var d = parseYmd(key), left = gap(key, P.exam), ph = phaseOf(P, key), dow = mockDow(P); if (!ph || left <= 0 || key < P.start || d.getDay() !== dow) return false;
        if (ph.k === 'final') return left >= 5 && left <= 11;
        if (ph.k === 'real') return true;
        var first = parseYmd(P.start); while (first.getDay() !== dow) first = addDays(first, 1);
        var nth = Math.round((d - first) / 604800000);
        return nth % 4 === 0 && !(P.mode === 'auto' && nth === 0);          // (おまかせ: the 実力チェック has just been taken)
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
    // ----- おまかせ: the path the app sets. A level from 1 to 50 for each of 漢字・語彙・文法・読解 -----
    // A question has a level too, from its 難易度 on the app's scale: やさしい 14, ややかんたん 24, N1標準 34, むずかしい 44,
    // とてもむずかしい 54; a word or a pattern of N2 is 4 lower, one of N3 8 lower. At your own level a question is answered
    // right about six times in ten (one in four is chance), ten levels under yours more than eight in ten, ten over it four
    // in ten. LV_PASS, 35, is where N1標準 questions are answered right more often than that: a guide, not a measured pass mark.
    function lvOf(n, d) { return 10 * (d >= 1 && d <= 5 ? d : 3) + 4 - (n === 2 ? 4 : n === 3 ? 8 : 0); }
    // The shades between those five: the 難度 (metascore, 0–100) of a bank question that was measured in the question job says
    // where it stands inside its 難易度 (metascore.*.js; 35, 65 and 90 are the cuts between 難易度 2, 3, 4 and 5), and its level
    // runs across the ten levels of that 難易度 instead of sitting in their middle: 難度 35 → 29, 50 → 34, 65 → 39, 90 → 49.
    // A question that was not measured (the older half of the banks, all of 難易度 1 and 2, the 教材) stays in the middle.
    var META_SRC = 'metascore.bb2115ee.js', META = null, metaWait = null, META0 = { w: {}, f: {}, c: {}, p: {}, q: {}, x: {}, u: {}, pb: {} };          // (x: what the 実力チェック does not ask: { w, f, c, q } by the same keys; u: what it asks only when nothing else is near, its 難度 not being well measured: { w, f, c, p, q })
    function metaLoad(cb) {
        if (META) { cb(); return; }
        if (metaWait) { metaWait.push(cb); return; }
        metaWait = [cb];
        var sc = document.createElement('script'), done = function(ok) { if (ok && window.MogiMetascore) META = window.MogiMetascore; else if (sc.parentNode) sc.parentNode.removeChild(sc); var w = metaWait; metaWait = null; w.forEach(function(f) { try { f(); } catch (e) {} }); };
        sc.src = META_SRC; sc.onload = function() { done(true); }; sc.onerror = function() { done(false); };          // (not there: every question in the middle of its 難易度, and it is asked for again next time)
        document.head.appendChild(sc);
    }
    function fnv(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
    function lvFrom(m, d, n) { return (m >= 0 ? (m <= 35 ? 19 + m * 10 / 35 : m <= 65 ? 29 + (m - 35) / 3 : m <= 90 ? 39 + (m - 65) * 0.4 : 49 + (m - 90)) : lvOf(1, d)) - (n === 2 ? 4 : n === 3 ? 8 : 0); }
    function lvQ(q, blank) { var m = (META || META0).q || {}, v = blank >= 0 && m[q.id + '_' + blank] >= 0 ? m[q.id + '_' + blank] : m[q.id], d = diffOf(q); return lvFrom(v, d ? d[0] : 3, 1); }          // a question of the 教材 (文章の文法: a blank)
    function lvBlank(p, k) { var M = META || META0, b = (M.pb || {})[p.title]; return lvFrom(b && b[k] >= 0 ? b[k] : M.p[p.title], p.d, 1); }          // a blank of a 文章の文法 of the bank: its own 難度, or its passage's
    function lvWord(x) { return lvFrom((META || META0).w[x.k], x.d, x.lv); }          // a question of the 文字・語彙 bank
    function lvSent(e, kind, key, d) { return lvFrom((META || META0)[kind][fnv(key)], d, e ? e.lv : 1); }          // of the 文型 bank: 'f' by its sentence, 'c' by the sentence with its pieces in place
    function pKnow(th, b) { return 1 / (1 + Math.pow(10, (b - th) / LV_S)); }
    function pOk(th, b, fl) { var k = pKnow(th, b); return k + (1 - k) * (fl >= 0 ? fl : 0.25); }          // (fl: the share of the questions not known that are answered right by luck; a quarter when every question gets a pick)
    function areaOf(type) { return type === 'Kanji Reading' || type === 'Orthography' ? 'k' : type === 'Comprehension' ? 'r' : GRAM.indexOf(type) >= 0 ? 'g' : VOCAB.indexOf(type) >= 0 ? 'v' : ''; }
    // what answers ([[level of the question, right]]) say of a level: [the level that fits them best, how far it may be off (the
    // spread of the levels they allow)]. mu, sd: where the level stood before these answers and how sure that was (the middle
    // and wide when nothing is known)
    function fit(resp, fl, mu, sd) {
        var w = [], top = -Infinity, best = 26, sum = 0, m = 0, v = 0, th, i;
        if (!(mu >= 1)) { mu = 26; sd = 14; }
        for (th = 1; th <= 50; th++) {
            var ll = -Math.pow((th - mu) / sd, 2) / 2;
            for (i = 0; i < resp.length; i++) { var p = pOk(th, resp[i][0], fl); ll += Math.log(resp[i][1] ? p : 1 - p); }
            w.push(ll); if (ll > top) { top = ll; best = th; }
        }
        for (i = 0; i < 50; i++) { w[i] = Math.exp(w[i] - top); sum += w[i]; m += w[i] * (i + 1); }
        m /= sum; for (i = 0; i < 50; i++) v += w[i] * Math.pow(i + 1 - m, 2);
        return [best, Math.sqrt(v / sum)];
    }
    function estimate(resp, fl, mu, sd) { return fit(resp, fl, mu, sd)[0]; }
    function isAuto(P) { return P.mode === 'auto' && !!P.lv; }
    function lvR(P, a) { return Math.round(P.lv[a]); }
    function lvAll(L) { return Math.round(AREAS.reduce(function(n, a) { return n + L[a[0]]; }, 0) / AREAS.length); }
    // one answer: to a question of level b, w: how much it counts. L the levels, S how far each may be off
    function step(L, S, a, b, ok, w) {
        var k = pKnow(L[a], b), p = k + (1 - k) * 0.25, d = 0.75 * k * (1 - k) * Math.LN10 / LV_S, v = p * (1 - p), n = 1 / (1 / (S[a] * S[a]) + w * d * d / v);
        L[a] = Math.max(1, Math.min(50, L[a] + n * w * ((ok ? 1 : 0) - p) * d / v)); S[a] = Math.sqrt(n);
    }
    function widen(S, days) { if (days > 0) AREAS.forEach(function(x) { S[x[0]] = Math.min(Math.max(LV_TEST, S[x[0]]), Math.sqrt(S[x[0]] * S[x[0]] + LV_Q * LV_Q * Math.min(days, 60))); }); }
    // A level still open is shown as a range (38–46) and not as one number: until it is known to LV_KNOWN, and again when long without answers.
    // P.wide: the areas shown so (kept, so that a level at the edge does not go to and fro)
    function settle(P) { var W = P.wide || {}; AREAS.forEach(function(x) { var a = x[0]; if (P.sd[a] <= LV_KNOWN) delete W[a]; else if (!P.wide || P.sd[a] > LV_MOCK + 0.2) W[a] = 1; }); P.wide = W; }
    function isWide(P, a) { return !!P.sd && (P.wide ? !!P.wide[a] : P.sd[a] > LV_KNOWN); }
    function span(v, sd) { return [Math.max(1, Math.round(v - sd)), Math.min(50, Math.round(v + sd))]; }
    function lvSay(P, a) { if (!isWide(P, a)) return String(lvR(P, a)); var r = span(P.lv[a], P.sd[a]); return r[0] + '–' + r[1]; }
    function allWide(P) { return AREAS.filter(function(x) { return isWide(P, x[0]); }).length > 1; }
    function allSay(P) {
        if (!allWide(P)) return String(lvAll(P.lv));
        var v = 0, q = 0; AREAS.forEach(function(x) { v += P.lv[x[0]] / AREAS.length; q += P.sd[x[0]] * P.sd[x[0]]; }); var r = span(v, Math.sqrt(q) / AREAS.length); return r[0] + '–' + r[1];
    }
    function bump(P, a, b, ok, w) {
        if (!P.lv || !P.sd || !(P.lv[a] >= 1)) return;
        var t = tday(); if (P.sdDay !== t) { if (P.sdDay) widen(P.sd, gap(P.sdDay, t)); P.sdDay = t; }
        step(P.lv, P.sd, a, b, ok, w || 1); settle(P);
    }
    function aKey(x) { return x.id + '_' + (x.b >= 0 ? x.b : ''); }
    // a 模擬試験: its answers, each with its area and level
    function mockResp(M) { return mockItems(M.lib.id).map(function(it) { return [areaOf(it.q.type), lvQ(it.q, it.blank), (M.s.a || {})[it.key] === it.correct ? 1 : 0]; }).filter(function(x) { return x[0]; }); }
    // The levels counted again from every answer the app has kept (教材, the two quizzes, the last 模擬試験), in their order; the 実力チェック takes its
    // place among them (known to about LV_TEST), and the levels after it become lv0. For a plan from before the levels had their sd (its lvT: what
    // the 実力チェック itself said)
    function tally(P) {
        var L = { k: 30, v: 30, g: 30, r: 30 }, S = { k: 10, v: 10, g: 10, r: 10 }, N = { k: 0, v: 0, g: 0, r: 0 }, ev = [], seen = {}, at0 = P.lv0 ? P.lvFrom || 0 : 0, day = -1, M = lastMock();
        attemptLog.forEach(function(x) { var q = findQuestion(x.id), a = q && areaOf(q.type), k = aKey(x); if (a) ev.push([x.t, a, lvQ(q, x.b), x.ok, x.rv || seen[k] ? LV_AGAIN : 1]); seen[k] = 1; });
        var hist = function(key, f) { ((loadJSON(key, null) || {}).s || []).forEach(function(z) { (z.a || []).forEach(function(x, i) { if (x) f(x, z.at + i, z.r ? LV_AGAIN : 1); }); }); };
        hist('jlptWordQuizHist', function(x, t, w) { var q = vqBank.by[x[0]]; if (q && x[2] >= 0) ev.push([t, q.t === 'y' ? 'k' : 'v', lvWord(q), String(x[1]).charAt(x[2]) === '0' ? 1 : 0, w]); });
        var MT = META, sent = {};          // (the sentences of the 文型クイズ, by the key its history keeps of them: their levels)
        gidxE.forEach(function(e) { ['cloze', 'comp'].forEach(function(t) { (gidxBankAll(e, t === 'cloze' ? 'f' : 'c') || []).forEach(function(x) { var k = t === 'cloze' ? x[1] : x[1] + x.slice(2, 6).join('') + x[6]; sent[t + gidxQKey({ n: '' }, t, k)] = lvSent(e, t === 'cloze' ? 'f' : 'c', k, x[0]); }); }); });
        hist('jlptGramQuizHist', function(x, t, w) {
            if (x[0] === 'pass') { var pb = (MT.pb || {})[x[1]], n = String(x[4]).length; for (var i = 0; i < n; i++) { var o = String(x[3]).substr(i * 4, 4), b = pb && pb[i] >= 0 ? pb[i] : MT.p[x[1]]; ev.push([t, 'g', lvFrom(b, 3, 1), o.charAt(+String(x[4]).charAt(i)) === '0' ? 1 : 0, w]); } }
            else ev.push([t, 'g', x[0] === 'm2p' || x[0] === 'p2m' ? lvOf(1, 2) : sent[x[0] + x[2]] || lvOf(1, 3), x[5] ? 1 : 0, w]);
        });
        if (M) ev.push([M.s.end, 'M', mockResp(M)]);
        if (at0) ev.push([at0, 'T']);
        ev.sort(function(a, b) { return a[0] - b[0]; });
        var dn = function(t) { return Math.floor((t - new Date(t).getTimezoneOffset() * 60000) / 86400000); };
        ev.forEach(function(e) {
            var d = dn(e[0]); if (day >= 0) widen(S, d - day); day = Math.max(day, d);
            if (e[1] === 'M') { AREAS.forEach(function(x) { S[x[0]] = Math.max(S[x[0]], LV_MOCK); }); e[2].forEach(function(x) { step(L, S, x[0], x[1], x[2], 1); N[x[0]]++; }); }
            else if (e[1] === 'T') { P.lvT = P.lv0; AREAS.forEach(function(x) { var a = x[0], n = 1 / (1 / (S[a] * S[a]) + 1 / (LV_TEST * LV_TEST)); L[a] += n / (LV_TEST * LV_TEST) * (P.lv0[a] - L[a]); S[a] = Math.sqrt(n); }); P.lv0 = { k: L.k, v: L.v, g: L.g, r: L.r }; }
            else { step(L, S, e[1], e[2], e[3], e[4]); N[e[1]]++; }
        });
        if (day >= 0) widen(S, dn(Date.now()) - day);
        return { L: L, S: S, n: N, M: M };
    }
    function recount(P) {
        var R = tally(P), M = R.M;
        P.lv = R.L; P.sd = R.S; P.sdDay = tday(); settle(P); P.lvAt = attemptLog.length ? attemptLog[attemptLog.length - 1].t : Date.now(); if (M) P.lvMock = M.s.end;
        P.pass = 0; passMemo = null; P.pass = LV_PASS = passLevel();
    }
    var recWait = false;
    function recountSoon() {          // (it needs the 難度 and the banks of the two quizzes; the page is drawn again when it is done)
        if (recWait) return; recWait = true;
        metaLoad(function() { vqLoad(function() { gramLoad(function() { gidxLoad(function(failed) {
            recWait = false; var P = load(); if (failed || !META || !vqBank || !P || !P.on || !isAuto(P) || P.sd) return;
            recount(P); save(P); if (quizContainer.querySelector('.sp-page .sr') && isOpen()) page();
        }); }); }); });
    }
    // the answers given in the 教材 and its practice sets since the last look, and a 模擬試験 finished since the levels were
    // set (the two quizzes move the levels when their result is shown: see result)
    function learn(P) {
        if (!isAuto(P)) return false;
        if (!P.sd) { recountSoon(); LV_PASS = P.pass || LV_PASS0; return false; }
        var from = P.lvAt || 0, last = from, ch = false, i = attemptLog.length - 1, q, a, seen = null;
        while (i >= 0 && attemptLog[i].t > from) i--;
        if (i < attemptLog.length - 1) { seen = {}; for (var j = 0; j <= i; j++) seen[aKey(attemptLog[j])] = 1; }
        for (i = i + 1; i < attemptLog.length; i++) { q = findQuestion(attemptLog[i].id); a = q && areaOf(q.type); if (!a) continue; bump(P, a, lvQ(q, attemptLog[i].b), attemptLog[i].ok, attemptLog[i].rv || seen[aKey(attemptLog[i])] ? LV_AGAIN : 1); seen[aKey(attemptLog[i])] = 1; last = Math.max(last, attemptLog[i].t); ch = true; }
        var M = lastMock();
        if (M && M.s.end > (P.lvMock || 0)) {
            // a 模擬試験 is the best evidence there is: its answers move the levels more than others do (LV_MOCK), and what the levels foretold is kept beside what came out (cal), so the scale can be seen to hold or not
            if (M.s.end > (P.lvFrom || 0)) {
                var T = mockResp(M), n = T.length, pred = 0, real = 0;
                T.forEach(function(x) { pred += pOk(P.lv[x[0]], x[1]); real += x[2]; });
                AREAS.forEach(function(x) { P.sd[x[0]] = Math.max(P.sd[x[0]], LV_MOCK); });
                T.forEach(function(x) { bump(P, x[0], x[1], x[2]); });
                if (n) P.cal = (P.cal || []).concat([{ t: M.s.end, pred: Math.round(pred / n * 100), real: Math.round(real / n * 100) }]).slice(-6);
                P.pass = 0; passMemo = null;
            }
            P.lvMock = M.s.end; ch = true;
        }
        if (!P.pass && META) { P.pass = passLevel(); ch = true; }
        LV_PASS = P.pass || LV_PASS0;
        if (ch) P.lvAt = last;
        return ch;
    }
    // 合格の目安: the level at which a 模擬試験 is expected to come out at the pass mark (PASS %): of the tests taken, else of all
    // the app has, the middle one. Worked out from the levels of the tests' questions, so it moves when those are measured
    var passMemo = null;
    function passOf(libId) {
        var b = [], best = 0, top = 9; mockItems(libId).forEach(function(it) { if (areaOf(it.q.type)) b.push(lvQ(it.q, it.blank)); });
        if (b.length < 20) return 0;
        for (var th = 1; th <= 50; th++) { var sum = 0; for (var i = 0; i < b.length; i++) sum += pOk(th, b[i]); var d = Math.abs(sum / b.length - PASS / 100); if (d < top) { top = d; best = th; } }
        return best;
    }
    function passLevel() {
        if (passMemo && passMemo.m === !!META) return passMemo.v;
        var taken = Object.keys(mockHist).filter(function(id) { return Array.isArray(mockHist[id]) && mockHist[id].length > 0; }), ids = taken.length ? taken : mockLibs().map(function(l) { return l.id; });
        var v = ids.map(passOf).filter(Boolean).sort(function(x, y) { return x - y; });
        passMemo = { m: !!META, v: v.length ? v[v.length >> 1] : LV_PASS0 };
        return passMemo.v;
    }
    // the word book of おまかせ: the one studied most; with none studied, one for N2 while 語彙 is under 22, else the first for N1
    function autoDeck(L) {
        var best = null, top = 0, has = function(re) { return (WORD_DECKS.filter(function(d) { return re.test(d.title); })[0] || {}).id; };
        WORD_DECKS.forEach(function(d) { var saved = loadJSON('jlptDeck_' + d.id, []), n = (Array.isArray(saved) ? saved : []).filter(function(e) { return e && e.srs && e.srs.state && e.srs.state !== 'new'; }).length; if (n > top) { top = n; best = d.id; } });
        return best || (L < 22 && has(/N2/)) || has(/N1/) || (WORD_DECKS[0] || {}).id || '';
    }
    // The minutes of a day: CARD_MIN for the cards, the rest shared among the four areas by how far each is from the pass mark
    // (weights: the weakest gets the most; 読解 a third more from the second period on). A day is filled piece by piece, each time a piece for the area that is owed the
    // most: 5 読み方 questions (2.5 minutes), 5 語彙 questions (3), a 読解 question (4), and for 文法 first 3 new patterns (6),
    // then 5 questions at a time (4; after ten of them the new patterns become 5). What an area is owed grows by its share
    // every day and is paid down by its pieces, so with few minutes the areas take turns and with many all come every day.
    // At most 20 questions a quiz and 6 読解 questions (30 and 8 with 90 minutes).
    // The pieces of one area are one thing of the day: { t, nn (new patterns), qg, qk, qv (questions), rn (読解 questions) }.
    var CARD_MIN = 10, UNIT = { k: 2.5, v: 3, r: 4 }, autoMemo = null;
    function weights(L, k) { var w = {}, sum = 0; AREAS.forEach(function(a) { sum += (w[a[0]] = Math.max(4, LV_PASS + 7 - Math.round(L[a[0]])) * (a[0] === 'r' && k && k !== 'base' ? 1.3 : 1)); }); AREAS.forEach(function(a) { w[a[0]] /= sum; }); return w; }
    function planAuto(P, key) {
        var sig = [P.start, P.exam, P.min, P.minWe || 0, mockDow(P), P.noNew ? 1 : 0, LV_PASS].concat(AREAS.map(function(a) { return Math.round(P.lv[a[0]]); })).join('|');
        if (!autoMemo || autoMemo.sig !== sig) autoMemo = { sig: sig, c: { k: 0, v: 0, g: 0, r: 0 }, n: -1, days: {} };
        var M = autoMemo, last = gap(P.start, key), empty = { t: [], nn: 0, qg: 0, qk: 0, qv: 0, rn: 0 };
        if (last < 0 || last > 800) return empty;
        while (M.n < last) {
            M.n++;
            var k = dateKey(addDays(parseYmd(P.start), M.n)), ph = phaseOf(P, k), B = minsOf(P, k), out = { t: [], nn: 0, qg: 0, qk: 0, qv: 0, rn: 0 };
            M.days[k] = out;
            if (!ph) continue;
            if (mockDay(P, k)) { out.t = ['mock']; continue; }
            if (gap(k, P.exam) === 1) { out.t = ['review', 'words']; continue; }
            var c = M.c, w = weights(P.lv, ph.k), cap = B >= 90 ? 30 : 20, total = CARD_MIN, newOk = ph.k !== 'final' && !P.noNew, shut = {};
            AREAS.forEach(function(a) { c[a[0]] = Math.min(40, c[a[0]] + Math.max(0, B - CARD_MIN) * w[a[0]]); });
            for (var guard = 0; guard < 40; guard++) {
                var a = null; AREAS.forEach(function(x) { if (!shut[x[0]] && (a === null || c[x[0]] > c[a])) a = x[0]; });
                if (a === null) break;
                var fresh = a === 'g' && newOk && !out.nn && total + 6 <= B + 2, more = a === 'g' && newOk && out.nn === 3 && out.qg >= 10, cost = a === 'g' ? (fresh ? 6 : 4) : UNIT[a];
                if (total + cost > B + 2 || (a === 'r' && out.rn >= (B >= 90 ? 8 : 6)) || (a === 'k' && out.qk >= cap) || (a === 'v' && out.qv >= cap) || (a === 'g' && !fresh && !more && out.qg >= cap)) { shut[a] = 1; continue; }
                if (a === 'g') { if (fresh) out.nn = 3; else if (more) out.nn = 5; else out.qg += 5; } else if (a === 'r') out.rn++; else if (a === 'k') out.qk += 5; else out.qv += 5;
                c[a] -= cost; total += cost;
            }
            out.t = ['review', 'words', 'trev'].concat(out.nn ? ['tnew'] : [], out.qg ? ['gquiz'] : [], out.rn ? ['rset'] : [], out.qk ? ['kquiz'] : [], out.qv ? ['wquiz'] : []);
        }
        return M.days[key] || empty;
    }
    // the minutes a day of おまかせ gives to each area (the cards apart), over the first two weeks: for the result of the 実力チェック
    function splitOf(P) {
        var m = { k: 0, v: 0, g: 0, r: 0 }, n = 0;
        for (var i = 0; i < 14; i++) {
            var A = planAuto(P, dateKey(addDays(parseYmd(P.start), i)));
            if (!A.t.length || A.t[0] === 'mock' || A.t.indexOf('words') < 0 || A.t.length < 3) continue;
            n++; m.g += A.nn * 2 + A.qg * 0.8; m.r += A.rn * 4; m.k += A.qk * 0.5; m.v += A.qv * 0.6;
        }
        AREAS.forEach(function(a) { m[a[0]] = n ? Math.round(m[a[0]] / n) : 0; });
        return m;
    }
    // today's record, made at the first look of the day: the things that have nothing to do today are left out
    function dayRec(P) {
        var key = tday(), R = P.days[key]; if (R && Array.isArray(R.t)) return R;
        var old = R || {}, ph = phaseOf(P, key), B = minsOf(P, key), rv = todaysReview(), n = gap(P.start, key);
        var cats = computeCategoryStats(), wa = weakerArea(cats), hasRead = planBooks(P, 'r').length > 0, rest = isRest(P, key) && !old.go;
        var alt = planFor(P, key, wa, false).filter(function(x) { return x === 'gquiz' || x === 'wquiz'; })[0] || (n % 2 ? 'wquiz' : 'gquiz');
        partMemo = {};
        var A = isAuto(P) ? planAuto(P, key) : null;
        if (A) alt = { k: 'kquiz', v: 'wquiz', g: 'gquiz', r: 'rset' }[AREAS.slice().sort(function(a, b) { return P.lv[a[0]] - P.lv[b[0]]; })[0][0]];          // (a lighter day of おまかせ: the weakest area)
        var t = (rest ? [] : old.lc === 1 && !mockDay(P, key) ? ['review', 'words', alt, 'trev'] : A ? A.t : planFor(P, key, wa, hasRead)).filter(function(id) {
            return id === 'trev' ? tutorDueKeys().length > 0 : id === 'review' ? rv.ids.length > 0 : id === 'tnew' ? !P.noNew : id === 'words' ? !!deckById(P.deck) : id === 'read' ? !!nextPart(P, 'r') : true;
        });
        partMemo = null;
        var mr = old.mr || (rest ? null : followUp(P, key));
        if (mr && t.indexOf('mrev') < 0 && t[0] !== 'mock') t.unshift('mrev');
        var read = t.indexOf('read') >= 0, weak = !A && (ph.k === 'real' || ph.k === 'final') ? getWeakCategories(cats).map(function(c) { return [statCatName(c), Math.round(cats[c].ok / cats[c].att * 100)]; }) : [];
        R = P.days[key] = { t: t, d: old.d || {}, k: 0, g: old.g >= 0 ? old.g : gidxBadge().n || 0, w: old.w >= 0 ? old.w : vqSeen.n,
                            bn: Math.max(10, bookN(ph.k, B) - (read ? 10 : 0)), rn: B >= 60 ? 6 : 4, nn: newN(ph.k, B), miss: old.miss >= 0 ? old.miss : n > 0 ? missed(P, key) : 0 };
        if (A) { R.au = 1; R.rn = A.rn || 1; R.nn = A.nn || 3; R.qg = A.qg || 10; R.qk = A.qk || 10; R.qv = A.qv || 10; }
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
            seen++; if (!e.due || e.due <= t) due++; else if (st.last === t) did++;          // (did: gone through today, and not to come again today)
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
    // a チューター session, by its name: [patterns or questions learnt, how many], null before it is begun
    function tutorPr(title) { var s = tutorStore().s.filter(function(x) { return x.t === title; })[0]; return s && s.n > 0 ? [s.end ? s.n : s.dn || 0, s.n] : null; }
    // a 文字・語彙クイズ left in the middle (kq: the one of 漢字), as far as it has come
    function vqPr(kq, n) {
        var S = loadJSON(VQ_RESUME_KEY, null), it = S && Array.isArray(S.items) ? S.items : [];
        return it.length && it.every(function(k) { return /^y/.test(k); }) === kq ? Math.min(n, S.pos || 0) : 0;
    }
    // the 模擬試験 begun and not finished: [questions answered, questions]
    function mockPr() {
        var id = Object.keys(mockStore).filter(function(k) { var s = mockStore[k]; return s && !s.done && s.a && Object.keys(s.a).length; })[0], lb = mockLibs()[0];
        return id ? [Object.keys(mockStore[id].a).length, mockItems(id).length] : [0, lb ? mockItems(lb.id).length : 0];
    }
    // one thing of today: { id, title, sub, min, short, done, pr: how far it is, [done, of how many] }. lite (ホーム): only what the card shows
    function stateOf(P, R, id, rv, lite) {
        var key = tday(), s = { id: id, done: false, sub: '' }, ans, part, n;
        if (id === 'words') {
            var D = deckState(P.deck) || { title: '', fresh: 0, due: 0, did: 0 };
            s.done = D.fresh + D.due === 0;
            s.title = (R.au ? '語彙　' : '単語　') + ([D.fresh ? '新しい語 ' + D.fresh : '', D.due ? '復習 ' + D.due : ''].filter(Boolean).join('・') || '今日のカード'); s.sub = D.title + ' › カードで復習'; s.min = 10; s.short = '単語のカード'; s.pr = [D.did, D.did + D.fresh + D.due];
        } else if (id === 'tnew') {
            s.done = tutorEnded(tutorTitle(key)); n = R.ge ? R.ge.length : R.nn;
            s.title = (R.au ? '文法　' : '文型　') + '新しい文型 ' + n + 'つ'; s.sub = R.ge ? R.ge.join('・') : R.au ? 'レベル' + lvR(P, 'g') + '・チューター' : 'チューター › 説明カードと確認'; s.min = n * 2; s.short = '文型 ' + n + 'つ（チューター）'; s.pr = tutorPr(tutorTitle(key)) || [0, n];
        } else if (id === 'trev') {
            var due = tutorDueKeys().length;
            s.done = !due; s.title = '文型と言葉の復習' + (due ? '　' + due + '項目' : ''); s.sub = 'チューター › 復習'; s.min = 5; s.short = 'チューターの復習'; if (!(R.tr >= due)) R.tr = due; s.pr = [R.tr - due, R.tr];          // (R.tr: as many as there were when the day began)
        } else if (id === 'mrev') {
            s.done = tutorEnded(mrevTitle(R.mr.end)); if (s.done && P.mrev !== R.mr.end) { P.mrev = R.mr.end; save(P); }
            s.title = '模擬試験の見直し　' + R.mr.m.length + '問'; s.sub = R.mr.n > R.mr.m.length ? 'チューター › まちがえた' + R.mr.n + '問のうち' : 'チューター › まちがえた語彙・文法'; s.min = Math.min(20, R.mr.m.length * 2); s.short = '模擬試験の見直し'; s.pr = tutorPr(mrevTitle(R.mr.end)) || [0, R.mr.m.length];
        } else if (R.au && (id === 'gquiz' || id === 'wquiz' || id === 'kquiz')) {          // おまかせ: a quiz at the level of its area
            var ar = id === 'gquiz' ? 'g' : id === 'kquiz' ? 'k' : 'v', qn = (ar === 'g' ? R.qg : ar === 'k' ? R.qk : R.qv) || QUIZ_N;
            n = ar === 'g' ? Math.max(0, (gidxBadge().n || 0) - R.g) : 0;
            s.done = ar === 'g' && n >= qn;          // (the two 文字・語彙 quizzes are done when their result is shown: see result)
            s.title = (ar === 'g' ? '文法　' : ar === 'k' ? '漢字　読み方 ' : '語彙　') + qn + '問'; s.short = (ar === 'g' ? '文法 ' : ar === 'k' ? '漢字の読み方 ' : '語彙 ') + qn + '問';
            s.pr = [ar === 'g' ? n : vqPr(ar === 'k', qn), qn];
            s.sub = 'レベル' + lvR(P, ar) + '・' + (ar === 'g' ? '文型クイズ' : ar === 'k' ? '文字・語彙クイズ' : '文脈規定・言い換え・用法');
            s.min = Math.max(1, Math.round((ar === 'g' ? 8 : ar === 'k' ? 5 : 6) * qn / 10));
        } else if (id === 'rset') {
            n = answeredToday()[1];
            s.done = n >= R.rn; s.title = '読解　' + R.rn + '問'; s.short = '読解 ' + R.rn + '問'; s.min = R.rn * 4;
            s.sub = 'レベル' + lvR(P, 'r') + '・アプリがえらんだ文章'; s.pr = [n, R.rn];
        } else if (id === 'gquiz' || id === 'wquiz') {
            var g = id === 'gquiz'; n = Math.max(0, (g ? gidxBadge().n || 0 : vqSeen.n) - (g ? R.g : R.w));
            s.done = n >= QUIZ_N; s.title = (g ? '文型クイズ' : '文字・語彙クイズ') + '　' + QUIZ_N + '問'; s.sub = 'すぐに' + QUIZ_N + '問はじまります'; s.pr = [n, QUIZ_N];
            s.min = g ? 8 : 6; s.short = (g ? '文型クイズ' : '文字・語彙クイズ') + ' ' + QUIZ_N + '問';
        } else if (id === 'book') {
            ans = answeredToday(); n = R.t.indexOf('read') >= 0 ? ans[0] : ans[0] + ans[1];
            s.done = n >= R.bn; s.min = Math.round(R.bn * 0.75); s.pr = [n, R.bn];
            if (R.bw) { s.title = '苦手を練習　' + R.bn + '問'; s.short = '苦手を練習 ' + R.bn + '問'; s.sub = R.bw.map(function(x) { return x[0] + ' ' + x[1] + '%'; }).join('・'); }
            else {
                s.title = '教材　' + R.bn + '問'; s.short = '教材 ' + R.bn + '問';
                if (!lite) { part = nextPart(P, 'b'); var last = part ? null : getLastSession(); if (!part && last) part = { lib: getLib(last.lib), w: last.week, d: last.day }; s.sub = part ? partLabel(part) : '学ぶ › 教材からえらぶ'; }
            }
        } else if (id === 'read') {
            n = answeredToday()[1];
            s.done = n >= R.rn; s.title = '読解　' + R.rn + '問'; s.short = '読解 ' + R.rn + '問'; s.min = R.rn * 3; s.pr = [n, R.rn];
            if (!lite) { part = nextPart(P, 'r'); s.sub = part ? partLabel(part) : ''; }
        } else if (id === 'review') {
            s.done = rv.ids.length > 0 && !rv.remaining.length; s.title = '今日の復習　' + rv.ids.length + '問';
            s.sub = 'まちがえた問題の解き直し'; s.pr = [rv.done, rv.ids.length]; s.min = Math.max(5, Math.round(rv.ids.length / 2)); s.short = '今日の復習';
        } else if (id === 'mock') {
            var lb = mockLibs()[0];
            s.done = mockToday(); s.title = '模擬試験　1回分'; s.sub = '言語知識・読解　' + ((lb && lb.mockMinutes) || 110) + '分'; s.min = (lb && lb.mockMinutes) || 110; s.short = '模擬試験'; if (!lite) s.pr = mockPr();
        }
        return s;
    }
    // today as it stands: { R, list, k (done), n, next }. A thing once done stays done for the day.
    function now(P, lite) {
        var R = dayRec(P), rv = todaysReview(), changed = learn(P), tr = R.tr;
        if (isAuto(P)) metaLoad(function() {});          // (the 難度 of the questions, there before a quiz of the day ends)
        partMemo = {};
        var list = R.t.map(function(id) {
            var s = stateOf(P, R, id, rv, lite);
            if (R.d[id]) s.done = true; else if (s.done) { R.d[id] = 1; changed = true; }
            if (s.pr) s.pr = s.pr[1] > 0 ? [s.done ? s.pr[1] : Math.max(0, Math.min(s.pr[0], s.pr[1])), s.pr[1]] : null;
            return s;
        });
        partMemo = null;
        var k = list.filter(function(s) { return s.done; }).length;
        if (R.k !== k) { R.k = k; changed = true; }
        if (R.tr !== tr) changed = true;
        if (changed) save(P);
        return { R: R, list: list, k: k, n: list.length, next: list.filter(function(s) { return !s.done; })[0] || null };
    }

    // ----- opening the mode of a thing -----
    // 読解 of おまかせ: the passages of the 教材 nearest your level, one not read yet before one read, a passage with all its
    // questions; short passages only while 読解 is under 28, long ones, 統合理解 and 情報検索 from 36
    function readSet(P, n) {
        var L = P.lv.r, seen = {}, out = [], ok = L < 28 ? { short: 1 } : L < 36 ? { short: 1, mid: 1 } : null;
        attemptLog.forEach(function(a) { seen[a.id] = 1; });
        var list = readGroups().map(function(g) {
            return [(g.qs.some(function(q) { return seen[q.id]; }) ? 100 : 0) + (ok && !ok[g.kind] ? 40 : 0) + (g.qs.length > Math.max(1, n) ? 50 : 0) + Math.abs(g.lv - L) + Math.random() * 3, g];
        }).sort(function(a, b) { return a[0] - b[0]; });
        for (var i = 0; i < list.length && out.length < n; i++) { if (out.length && out.length + list[i][1].qs.length > n + 1) continue; list[i][1].qs.forEach(function(q) { out.push(q.id); }); }
        return out;
    }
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
                    var lvs = !R.au || P.lv.g >= 26 ? [1, 2, 3] : P.lv.g >= 16 ? [2, 1, 3] : [3, 2, 1];          // (おまかせ: the JLPT level your 文法 stands at comes first)
                    lvs.forEach(function(lv) { gidxE.forEach(function(e) { if (e.lv !== lv || !fresh(e)) return; if (lv === 1) left++; if (names.length < R.nn && names.indexOf(e.n) < 0) names.push(e.n); }); });
                    P.pat = { left: left, at: key };
                    if (!names.length) { P.noNew = 1; R.t = R.t.filter(function(x) { return x !== 'tnew'; }); save(P); pending = null; showToast('新しい文型は、もうありません'); if (isOpen()) page(); else returnHome(); return; }
                    R.ge = names; save(P);
                }
                tutorOpenFrom('home', tutorTitle(key), [], { ge: R.ge });
            }); });
        } else if (id === 'trev') { tutorHubOpen(); tutorReviewStart(); }
        else if (id === 'mrev') tutorOpenFrom('home', mrevTitle(R.mr.end), R.mr.m, {});
        else if (R.au && id === 'gquiz') {          // おまかせ: patterns of the JLPT level your 文法 stands at (N3 under 16, N2 under 26), the ones you have missed first; every kind of question but 文章の文法, the hard ones only from level 40
            openSub('learn', 'grammar');
            gramLoad(function() { gidxLoad(function(failed) {
                if (failed || !gidxE || navActiveTab() !== 'learn') return;
                if (gidxQzSaved()) { if (gidxQuizResume()) mine(); else gidxQuizSetup(); return; }
                var S = gidxQzSet, keep = { types: S.types, d: S.d }, L = P.lv.g, want = L < 16 ? 3 : L < 26 ? 2 : 1, cnt = gidxCounts();
                S.types = GIDX_QZ_IDS.filter(function(t) { return t !== 'pass'; }); S.d = L >= 40 ? 4 : 0;
                try {
                    var can = function(e) { return S.types.some(function(t) { return !!gidxQPick(e, t, false); }); };
                    var pool = shuffleInPlace(gidxE.filter(function(e) { return e.lv === want && can(e); }));
                    if (pool.length < R.qg) pool = pool.concat(shuffleInPlace(gidxE.filter(function(e) { return Math.abs(e.lv - want) === 1 && can(e); })));
                    if (pool.length < R.qg) pool = pool.concat(shuffleInPlace(gidxE.filter(function(e) { return pool.indexOf(e) < 0 && S.types.some(function(t) { return !!gidxQPick(e, t, true); }); })));
                    pool = pool.filter(function(e) { return gidxWeak(e, cnt); }).concat(pool.filter(function(e) { return !gidxWeak(e, cnt); }));
                    var ids = gidxKinTake(pool, R.qg, {}).map(function(e) { return e.i; });
                    if (ids.length) { gidxQuizCount(); gidxQuizStart(ids); }
                } finally { S.types = keep.types; S.d = keep.d; }
                if (gidxQuiz) { gidxQuiz.retry = false; mine(); gidxQzSave(); window.scrollTo(0, 0); } else gidxQuizSetup();          // (a quiz of its own, not one asked again)
            }); });
        } else if (R.au && (id === 'kquiz' || id === 'wquiz')) {          // おまかせ: 漢字読み, or the three 語彙 kinds in equal parts: the questions nearest your level, one answered wrong and due first, one that is resting last
            openSub('words', 'quiz');
            metaLoad(function() { vqLoad(function(failed) {
                if (failed || !vqBank || navActiveTab() !== 'words') return;
                if (vqSaved()) { if (vqResume()) mine(); else vqSetup(); return; }
                var kinds = id === 'kquiz' ? ['y'] : ['b', 'i', 'u'], L = P.lv[id === 'kquiz' ? 'k' : 'v'], N = id === 'kquiz' ? R.qk : R.qv, cap = Math.ceil(N / kinds.length), got = {}, seen = {}, keys = [];
                var c = vqBank.list.filter(function(x) { return kinds.indexOf(x.t) >= 0; }).map(function(x) {
                    var r = gidxQRank(x.k, vqSeen)[0];
                    return [r === 0 ? 0 : r >= 3 ? 2 : 1, Math.abs(lvWord(x) - L) + Math.random() * 4, x];
                }).sort(function(a, b) { return a[0] - b[0] || a[1] - b[1]; });
                for (var i = 0; i < c.length && keys.length < N; i++) { var x = c[i][2], w = vqStem(x.c.word); if (seen[w] || (got[x.t] || 0) >= cap) continue; seen[w] = 1; got[x.t] = (got[x.t] || 0) + 1; keys.push(x.k); }
                if (!keys.length) { vqSetup(); return; }
                gidxQuizCount(vqSeen, VQ_REST_KEY); vqStart(keys);
                if (gidxQuiz) { gidxQuiz.retry = false; mine(); vqSave(); } else vqSetup();
            }); });
        } else if (id === 'rset') {
            var rs = readSet(P, R.rn);
            if (!rs.length) { pending = null; showToast('このレベルの文章が見つかりませんでした'); return; }
            pendingOrigin = 'home'; pendingTitle = '読解';
            startListQuiz(rs, rs[0], false, 'practice');
        }
        else if (id === 'gquiz') {          // ten questions at once (a quiz left in the middle is taken up again); your own 出題形式 and 難易度
            openSub('learn', 'grammar');
            gramLoad(function() { gidxLoad(function(failed) {
                if (failed || !gidxE || navActiveTab() !== 'learn') return;
                if (gidxQzSaved()) { if (gidxQuizResume()) mine(); else gidxQuizSetup(); return; }
                var S = gidxQzSet, keep = { n: S.n, range: S.range };
                if (!gidxQzKinds(S).length) S.types = GIDX_QZ_IDS.slice();
                S.n = QUIZ_N;
                if (fromWeak(P, key) && gidxQzPool('weak', gidxCounts()).filter(function(e) { return gidxCanAskAny(e, S.types); }).length >= 5) S.range = 'weak';
                try { gidxQuizStart(); } finally { S.n = keep.n; S.range = keep.range; }
                if (gidxQuiz) { mine(); window.scrollTo(0, 0); } else gidxQuizSetup();
            }); });
        } else if (id === 'wquiz') {
            openSub('words', 'quiz');
            vqLoad(function(failed) {
                if (failed || !vqBank || navActiveTab() !== 'words') return;
                if (vqSaved()) { if (vqResume()) mine(); else vqSetup(); return; }
                var S = vqFixSet(), keep = { n: S.n, range: S.range };
                if (!S.types.length) S.types = VQ_IDS.slice();
                S.n = QUIZ_N;
                if (fromWeak(P, key) && vqPool(S, 'weak').length >= 5) S.range = 'weak';
                try { vqStart(); } finally { S.n = keep.n; S.range = keep.range; }
                if (gidxQuiz) mine(); else vqSetup();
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
    // the quiz on the screen is the plan's (begun or taken up again by it, or asked again from its result): × goes back to the plan's page.
    // A quiz begun elsewhere afterwards is another one, and is left as usual.
    function mine() { if (pending) pending.q = gidxQuiz; }
    // a mode opened from the plan is left: back to the plan's page (the cards, the チューター, a quiz are closed). true when it takes over
    function opened(kind) {          // is what is open now (kind) the plan's?
        if (!pending || pending.back) return false;
        var id = pending.id;
        return (kind === 'cards' ? id === 'words' : kind === 'tutor' ? id === 'tnew' || id === 'trev' || id === 'mrev' : kind === 'quiz' ? !!pending.q && pending.q === gidxQuiz : false) && !!active();
    }
    function left(kind) {
        if (!opened(kind)) return false;
        pending.back = 1;
        setTimeout(function() { returnHome(); }, 0);
        return true;
    }
    // the result of a quiz opened from the plan (root: its screen): the way back comes first
    function result(root) {
        try {
            var P0 = load(), Q = gidxQuiz;
            if (P0 && P0.on && isAuto(P0) && Q && !Q.hist && !Q.lvDone && Q.pos >= Q.items.length) {          // おまかせ: every answer of the quiz moves the level of its area (もう一度: less)
                Q.lvDone = 1; var w8 = Q.retry ? LV_AGAIN : 1;
                if (Q.w) Q.log.forEach(function(l) { var x = vqBank.by[l.k]; if (x) bump(P0, x.t === 'y' ? 'k' : 'v', lvWord(x), l.ok, w8); });
                else {
                    Q.past.forEach(function(w) { var q = w && w.q; if (q && q.t !== 'pass' && q.e) bump(P0, 'g', q.t === 'cloze' && q.sent ? lvSent(q.e, 'f', q.sent.replace(/\u0001/g, '（　　）'), q.d) : q.t === 'comp' && q.full ? lvSent(q.e, 'c', q.full, q.d) : lvOf(q.e.lv, q.t === 'm2p' || q.t === 'p2m' ? 2 : q.d || 3), w.ok, w8); });          // (a pattern told from its meaning, or the other way: ややかんたん)
                    Q.log.forEach(function(l) { var ps = l.t === 'pass' && gidxPass && gidxPass[l.b]; if (ps) bump(P0, 'g', lvBlank(ps, l.k), l.ok, w8); });
                }
                var R0 = P0.days[tday()], kq = Q.w && Q.items.length >= 5 ? (Q.items.every(function(it) { return it.t === 'y'; }) ? 'kquiz' : 'wquiz') : '';          // (the two 文字・語彙 quizzes count one counter: each is done when a quiz of its kind is finished)
                if (kq && R0 && R0.au && Array.isArray(R0.t) && R0.t.indexOf(kq) >= 0) R0.d[kq] = 1;
                save(P0);
            }
            if (!root || !pending || (pending.id !== 'gquiz' && pending.id !== 'wquiz' && pending.id !== 'kquiz') || !active() || root.querySelector('.sp-ret')) return;
            var first = root.querySelector('.practice-btn'), b = document.createElement('button');
            b.className = 'practice-btn sp-ret'; b.textContent = '合格への道にもどる';
            root.querySelectorAll('.practice-btn').forEach(function(x) { x.classList.add('sub'); });
            if (first) first.parentNode.insertBefore(b, first); else root.appendChild(b);
            b.addEventListener('click', function() { returnHome(); });
            if (pending.q === Q) root.querySelectorAll('.gx-qz-again, .gx-qz-redo').forEach(function(x) { x.addEventListener('click', function() { setTimeout(mine, 0); }); });          // (once it has begun: the new quiz is the plan's too)
        } catch (e) {}
    }

    // ----- drawing -----
    // ホーム: called when the page has been drawn and bound. With a plan the line of today (#home-goal) is the day: how many things are
    // left, a dash for each, and a tap opens 今日; 今日の復習 keeps its line only when it is not one of them. Without a plan a line says
    // how to make one. Coming back from a thing of the plan, it is the plan's page that opens.
    function home() {
        try {
            var goal = document.getElementById('home-goal'), rows = document.getElementById('home-rows'), P = active(); if (!goal || !rows || goal.tagName === 'BUTTON') return;
            if (pending && P) { pending = null; page('today'); return; }
            pending = null;
            var b = document.createElement('button'); b.className = 'hm-line';
            if (!P) {
                var TT = tLoad(), half = TT && TT.resp.length;
                b.innerHTML = '<b>合格への道</b><span>' + (half ? '実力チェックのつづき' : '試験日までの計画をつくる') + '</span><u>›</u>';
                b.addEventListener('click', function() { if (half) testIntro(); else setup(); });
                rows.appendChild(b); return;
            }
            var T = now(P, true), left = T.n - T.k, rv = document.getElementById('home-review'), k = 0;
            b.id = 'home-goal';          // (the dashes only count: the done ones first, whichever things they are)
            b.innerHTML = '<b>今日の分</b><span class="say">' + (T.R.rest ? 'お休み' : left > 0 ? 'あと ' + left + ' つ' : '完了') + '</span><span class="hm-dash" aria-hidden="true">' +
                (T.R.rest ? '' : T.list.map(function() { return '<i' + (k++ < T.k ? ' class="on"' : '') + '></i>'; }).join('')) + '</span><u>›</u>';
            b.setAttribute('aria-label', '合格への道：' + (T.R.rest ? '今日は休みの日です' : left > 0 ? '今日の分はあと' + left + 'つ' : '今日の分は終わりました'));
            b.addEventListener('click', function() { page('today'); });
            [].slice.call(rows.children).forEach(function(r) { if (r !== goal && (r !== rv || T.R.t.indexOf('review') >= 0 || r.disabled)) r.remove(); });
            goal.replaceWith(b);
        } catch (e) {}
    }
    // today, for the おみくじ: 'done' when every thing of the day is done, 'todo' when some are left, '' without a plan or on a day off
    function day() { try { var P = active(), T = P && now(P, true); return !T || T.R.rest || !T.n ? '' : T.k >= T.n ? 'done' : 'todo'; } catch (e) { return ''; } }
    function isOpen() { var el = quizContainer.querySelector('.sp-page'); return !!el && el.offsetParent !== null && navActiveTab() === 'home' && !document.body.classList.contains('in-quiz'); }
    function show(html) { quizContainer.innerHTML = '<div class="sp-page">' + html + '</div>'; window.scrollTo(0, 0); }
    function on(sel, f) { var b = quizContainer.querySelector(sel); if (b) b.addEventListener('click', f); }
    // the next 模擬試験: [day]
    function nextMock(P) {
        var key = tday(), d, k;
        for (var i = 0; i < 800; i++) {
            d = addDays(parseYmd(P.start), i); k = dateKey(d); if (k >= P.exam) return null;
            if (k >= key && mockDay(P, k) && !(k === key && mockToday())) return [k];
        }
        return null;
    }
    // ----- the pace: when the word book and the N1 patterns will have been gone through once, at what is asked a day -----
    // the day the count-th day of study from key falls on (days off and 模擬試験 days left out); '' when it is not before `until`
    function studyDay(P, key, count, until) {
        var d = parseYmd(key), n = 0;
        for (var i = 0; i < 800; i++) { var k = dateKey(addDays(d, i)); if (k >= until) return ''; if (isRest(P, k) || mockDay(P, k)) continue; if (++n >= count) return k; }
        return '';
    }
    function studyDays(P, key, until) { var d = parseYmd(key), n = 0; for (var i = 0; i < 800; i++) { var k = dateKey(addDays(d, i)); if (k >= until) break; if (!isRest(P, k) && !mockDay(P, k)) n++; } return n; }
    function row(name, say, warn) { return '<div class="sr-row' + (warn ? ' warn' : '') + '"><span>' + name + '</span><span>' + say.replace(/）$/, '<span class="sr-pr">）</span>') + '</span></div>'; }
    function paceHtml(P, R) {
        var key = tday(), s = spans(P), fin = s.filter(function(x) { return x.k === 'final'; })[0], until = fin && fin.from > key ? fin.from : P.exam, out = '', D = deckState(P.deck);
        if (D) {
            var left = D.total - D.seen, per = getSetting('srsNewPerDay', 20), end = per && left > 0 ? studyDay(P, key, Math.ceil(left / per), until) : '';
            var nm = '単語帳' + (left > 0 ? '　のこり' + left.toLocaleString() + '語' : '');
            if (left <= 0) out += row(nm, 'ひととおり学びました');
            else if (!per) out += row(nm, '新しいカードは無制限です');
            else if (end) out += row(nm, md(parseYmd(end)) + 'ごろに終わります');
            else {
                var want = Math.ceil(left / Math.max(1, studyDays(P, key, until))), step = NEW_STEPS.filter(function(x) { return x >= want && x > per; })[0];
                out += row(nm, '1日' + per + '語では、' + (until === P.exam ? '試験' : '仕上げの時期') + 'までに終わりません' + (step ? '' : '。1日' + NEW_STEPS[NEW_STEPS.length - 1] + '語でも足りません。小さい単語帳にするか、復習を中心にしてください。'), 1) +
                    (step ? '<button class="sr-act sp-pace" data-n="' + step + '">新しい語を1日' + step + '語にする</button>' : '');
            }
        }
        if (P.pat && P.pat.left > 0 && !P.noNew) {
            var pend = studyDay(P, key, Math.ceil(P.pat.left / Math.max(1, R.nn)), P.exam);
            out += row('N1の文型　のこり' + P.pat.left, pend ? md(parseYmd(pend)) + 'ごろに終わります' : '1日' + R.nn + 'つでは、試験までに終わりません', !pend);
        }
        return out;
    }
    // the 模擬試験 taken: the last one as a row that opens on the five before it and the pass mark (100 of 180 points)
    function mockHtml(P) {
        var all = [];
        Object.keys(mockHist).forEach(function(id) { (Array.isArray(mockHist[id]) ? mockHist[id] : []).forEach(function(h) { if (h && h.t && h.n) all.push(h); }); });
        if (!all.length) return '';
        all.sort(function(a, b) { return b.t - a.t; });
        var say = function(h) { return md(new Date(h.t)) + '　<b>' + Math.round(h.ok / h.n * 100) + '%</b>'; }, C = isAuto(P) && P.cal && P.cal.length ? P.cal[P.cal.length - 1] : null;
        return '<details><summary class="sr-row"><span>前の模擬試験</span><span>' + say(all[0]) + '<i class="sr-ch" aria-hidden="true"></i></span></summary>' +
            all.slice(1, 6).map(function(h, i) { return row(i ? '' : 'その前', say(h)); }).join('') +
            '<p class="sr-tx">合格の目安は' + PASS + '%（総合100点）です。聴解はふくみません。' + (C ? 'この前の模擬試験は、レベルからの予想が' + C.pred + '%、結果が' + C.real + '%でした。レベルと合格の目安は、この結果に合わせて直しました。' : '') + '</p></details>';
    }
    // ----- 合格への道, the page: 今日 (today's list) and 全体 (the whole road) -----
    // The landscape of 今日 and of 灯り in 全体 (see heroHtml) is drawn in layers, one over the other: the sky, the sun, far ridges, mist, the
    // mountain, mist, the ground, the way. What moves is a layer of its own, so that nothing is painted again, and it moves only while it is
    // seen: watchHero. WAY are the points of the path of 灯り, from the day the plan began (below, left) to the test (the summit).
    var NUM = '一二三四';
    var LAND = { far: "M0,318 L0,134.6 3,133.7 6,133.4 9,133.2 12,132.1 15,131.5 18,130.8 21,131.7 24,130.6 27,129.1 30,127.3 33,125.2 36,122.9 39,121.2 42,120.6 45,119.5 48,116.5 51,115.3 54,113.7 57,111.6 60,109.9 63,110.3 66,109.1 69,108 72,108.9 75,109 78,109.5 81,110.6 84,113 87,113.2 90,114.3 93,116.6 96,116.8 99,116.7 102,117.6 105,120.2 108,121.1 111,123.3 114,125.3 117,126.2 120,127 123,128.9 126,131 129,131.8 132,133.9 135,135.3 138,135.2 141,134.7 144,135.8 147,136.7 150,135.7 153,136.2 156,136.6 159,135.6 162,134.4 165,135.1 168,134 171,133.9 174,135 177,135.6 180,133.4 183,132.4 186,133.4 189,131.8 192,131.9 195,133.4 198,133.5 201,131.8 204,131.1 207,131.9 210,130.4 213,130.8 216,131.2 219,132.1 222,130.8 225,131 228,132.2 231,131.5 234,133.2 237,135.6 240,136.2 243,137.1 246,137.8 249,138.2 252,137.6 255,138.7 258,140.4 261,139.9 264,140.2 267,140 270,140 273,139.7 276,140.2 279,141.7 282,142.1 285,142.5 288,143.7 291,143.9 294,143 297,144.4 300,145.9 303,145.9 306,146.6 309,147.1 312,145.5 315,144.5 318,144.3 321,145.2 324,144 327,143.5 330,144.4 333,142.7 336,141.4 339,142.4 342,142.5 345,142.7 348,143.5 351,145.1 354,144.5 357,144 360,145.7 363,146.4 366,145.9 369,146.6 372,148.5 375,147.6 378,146.8 381,147.7 384,147.9 387,148.1 390,149.5 393,150.7 396,150.9 399,151.1 402,152 405,153.6 408,153.8 411,155.7 414,157.8 L411,318 Z",
        mid: "M0,318 L0,163 3,162 6,160 9,157.7 12,155.4 15,155.3 18,155.9 21,154.2 24,155.6 27,156.1 30,155.5 33,154.5 36,155.6 39,155.8 42,156.2 45,157.1 48,157.2 51,154.6 54,155 57,155.3 60,156.3 63,155.9 66,157.6 69,158 72,157.4 75,157.2 78,158.4 81,159.6 84,160.6 87,162.1 90,161.2 93,160 96,159.4 99,158.3 102,157.6 105,156.2 108,156 111,155.5 114,152.5 117,150.1 120,150.3 123,148 126,148.2 129,148.4 132,149 135,148.5 138,149.9 141,152.1 144,153.3 147,155 150,157.3 153,158.3 156,158.7 159,158.4 162,159.6 165,159.2 168,161.1 171,163.5 174,164.7 177,164.4 180,166 183,167 186,167.6 189,169.3 192,172.5 195,175.1 198,175.9 201,178.1 204,178.2 207,177.8 210,180.6 213,181.9 216,182.8 219,183.3 222,182.9 225,182.8 228,182 231,182.6 234,184.2 237,183.9 240,184.2 243,185.2 246,184.3 249,183.9 252,185.3 255,186.4 258,186.1 261,185.8 264,186.3 267,183.8 270,182.4 273,182.1 276,181.3 279,181.3 282,181.2 285,180.8 288,178.4 291,176.7 294,176.9 297,177.7 300,176.8 303,179.7 306,179.6 309,179.7 312,178.8 315,181.3 318,180.5 321,181.3 324,182.8 327,184.2 330,183.7 333,182.3 336,183.7 339,184.1 342,183.7 345,185.9 348,186.9 351,186.8 354,187.4 357,188.1 360,188.6 363,190.3 366,192.6 369,193.4 372,193.1 375,194 378,194.6 381,193.8 384,194.2 387,195.6 390,195 393,194 396,192.7 399,192 402,190.5 405,191.3 408,192.2 411,192.1 414,192.1 L411,318 Z",
        main: "M0,318 L0,267.5 3,265.2 6,263.4 9,264.8 12,264.7 15,265.3 18,265.1 21,265.4 24,262.9 27,261.8 30,263.5 33,263.3 36,262.8 39,262.8 42,263.2 45,262.2 48,260.4 51,262.1 54,260.9 57,261.3 60,262.4 63,260.6 66,259.3 69,258.3 72,257.2 75,256.4 78,257 81,257.2 84,257.5 87,255.5 90,255.8 93,254.9 96,254.5 99,254.4 102,256.1 105,256.7 108,254.9 111,254.7 114,254.2 117,252.7 120,252.1 123,252.4 126,252 129,248.7 132,248.2 135,246.7 138,243.6 141,243.6 144,244.2 147,242.4 150,239.9 153,239.8 156,236.3 159,235 162,233 165,232.5 168,231.4 171,227.5 174,226.1 177,222.3 180,219.1 183,217.1 186,215.2 189,210.5 192,208.5 195,205 198,200.3 201,195.8 204,194.5 207,192.3 210,188.3 213,184.9 216,183.1 219,177.2 222,172.4 225,169.8 228,168.5 231,164.9 234,165.3 237,163.8 240,160.2 243,156.9 246,156.9 249,154.5 252,152.9 255,152.3 258,150.6 261,147 264,143.9 267,142.1 270,138.7 273,135.3 276,134.9 279,132.3 282,125.9 285,122.3 288,119.4 291,115.4 294,110.9 297,108.1 300,105 303,99.7 306,96.2 309,91.8 312,89.5 315,86.4 318,86.1 321,89.4 324,90.1 327,93 330,97.4 333,100.1 336,105.6 339,111 342,115.7 345,117.7 348,122.8 351,126.6 354,128.6 357,133.4 360,139.1 363,144 366,147.3 369,151.4 372,155.5 375,158.6 378,163.2 381,169.3 384,172.8 387,175.3 390,179.5 393,182.9 396,184.9 399,189 402,193.7 405,195.9 408,197.5 411,200.4 414,202.4 L411,318 Z",
        near: "M0,318 L0,266 3,264.4 6,266.1 9,266.9 12,266 15,265.7 18,266.1 21,263.1 24,262.2 27,261.7 30,263.1 33,260.9 36,262.6 39,261.4 42,260.3 45,260.1 48,261.2 51,263.5 54,263.8 57,264.1 60,265.2 63,264.3 66,262.6 69,263.9 72,265.3 75,265 78,267 81,266.7 84,264.5 87,265.4 90,265.8 93,267.2 96,268.1 99,269.5 102,270.9 105,270.1 108,270.8 111,272.3 114,272.7 117,274.6 120,275.7 123,275.3 126,273.9 129,274.6 132,275.1 135,274.1 138,274.2 141,275.8 144,276.1 147,274.5 150,274.5 153,273.9 156,272.4 159,274.1 162,276.6 165,274.7 168,274.4 171,274.4 174,273.8 177,271.9 180,272.6 183,272.8 186,272.5 189,270.4 192,270.6 195,267.9 198,267.2 201,267.6 204,268.4 207,267.2 210,268.1 213,268.1 216,267.4 219,266.6 222,268.1 225,268.8 228,269.6 231,269.6 234,271.7 237,269.1 240,269.2 243,270.9 246,270.7 249,270.2 252,272.5 255,272.6 258,270.2 261,270.3 264,272.1 267,273.4 270,273.7 273,274.4 276,274.7 279,273.4 282,273.9 285,276 288,275.7 291,274.8 294,276 297,276.2 300,274.5 303,272.9 306,273 309,271.7 312,271.8 315,271.8 318,271.4 321,270.5 324,269.7 327,269 330,269.3 333,268.5 336,271.1 339,270.7 342,269 345,269.6 348,269.4 351,268.1 354,267.5 357,268.8 360,269 363,265.9 366,266.2 369,265.8 372,263.9 375,263.5 378,265.9 381,265.5 384,264.2 387,264.7 390,264.9 393,265.1 396,266.7 399,268.8 402,269.5 405,270 408,271.3 411,270.7 414,268.8 L411,318 Z",
        h1: "M0,196 L0.0,126.7 3.0,128.1 6.0,128.7 9.0,128.0 12.0,127.5 15.0,127.1 18.0,126.1 21.0,126.1 24.0,125.9 27.0,126.6 30.0,125.4 33.0,124.9 36.0,123.8 39.0,123.3 42.0,122.9 45.0,124.3 48.0,125.4 51.0,124.4 54.0,124.1 57.0,124.6 60.0,122.9 63.0,123.4 66.0,124.7 69.0,124.2 72.0,124.1 75.0,123.1 78.0,123.3 81.0,122.0 84.0,122.1 87.0,123.0 90.0,123.5 93.0,123.3 96.0,122.9 99.0,123.6 102.0,122.3 105.0,123.3 108.0,123.9 111.0,124.4 114.0,124.5 117.0,125.1 120.0,125.0 123.0,123.5 126.0,124.1 129.0,124.2 132.0,123.3 135.0,123.4 138.0,122.5 141.0,121.4 144.0,120.0 147.0,119.5 150.0,119.4 153.0,118.6 156.0,117.6 159.0,118.2 162.0,117.3 165.0,115.5 168.0,114.3 171.0,113.7 174.0,113.1 177.0,112.6 180.0,112.3 183.0,110.3 186.0,108.7 189.0,107.4 192.0,106.5 195.0,105.1 198.0,105.3 201.0,105.3 204.0,103.8 207.0,102.1 210.0,103.1 213.0,103.2 216.0,103.6 219.0,105.3 222.0,106.9 225.0,106.1 228.0,106.2 231.0,107.6 234.0,107.7 237.0,107.9 240.0,109.2 243.0,110.3 246.0,110.5 249.0,109.7 252.0,110.1 255.0,110.2 258.0,109.7 261.0,111.4 264.0,112.4 267.0,112.1 270.0,111.4 273.0,112.5 276.0,112.0 279.0,111.0 282.0,112.2 285.0,112.9 288.0,111.8 291.0,112.3 294.0,111.6 297.0,110.0 300.0,108.9 303.0,109.4 306.0,109.1 309.0,107.5 312.0,106.4 315.0,105.5 318.0,104.0 321.0,103.6 324.0,104.6 327.0,104.0 330.0,104.3 333.0,105.0 336.0,106.2 339.0,105.6 342.0,105.7 345.0,107.6 348.0,108.4 351.0,109.5 354.0,111.2 357.0,111.6 360.0,110.9 363.0,112.3 366.0,113.6 369.0,114.6 372.0,115.1 375.0,117.7 378.0,117.6 381.0,117.3 384.0,119.5 387.0,120.5 390.0,121.4 393.0,122.7 396.0,125.0 399.0,125.8 402.0,125.5 405.0,125.8 408.0,126.7 411.0,127.6 414.0,128.5 L411,196 Z",
        h2: "M0,196 L0.0,148.9 3.0,146.7 6.0,144.8 9.0,145.6 12.0,145.1 15.0,145.1 18.0,144.5 21.0,144.3 24.0,141.7 27.0,140.4 30.0,141.4 33.0,140.9 36.0,140.1 39.0,139.8 42.0,139.7 45.0,138.6 48.0,136.7 51.0,137.7 54.0,136.4 57.0,136.3 60.0,136.8 63.0,134.8 66.0,133.3 69.0,132.1 72.0,130.8 75.0,129.9 78.0,130.2 81.0,130.3 84.0,130.6 87.0,129.0 90.0,129.6 93.0,129.3 96.0,129.6 99.0,130.3 102.0,132.5 105.0,133.8 108.0,133.1 111.0,133.8 114.0,134.3 117.0,133.9 120.0,134.2 123.0,135.3 126.0,135.9 129.0,134.0 132.0,134.5 135.0,134.2 138.0,132.6 141.0,133.8 144.0,135.5 147.0,135.2 150.0,134.5 153.0,135.8 156.0,134.3 159.0,134.6 162.0,134.5 165.0,135.7 168.0,136.3 171.0,134.6 174.0,135.2 177.0,133.6 180.0,132.7 183.0,133.0 186.0,133.4 189.0,131.5 192.0,132.1 195.0,131.5 198.0,130.1 201.0,129.0 204.0,130.9 207.0,132.0 210.0,131.8 213.0,132.2 216.0,134.0 219.0,132.3 222.0,131.5 225.0,132.5 228.0,134.4 231.0,132.9 234.0,134.6 237.0,134.6 240.0,132.7 243.0,131.1 246.0,132.5 249.0,131.8 252.0,132.0 255.0,133.1 258.0,133.6 261.0,132.4 264.0,131.9 267.0,132.6 270.0,132.0 273.0,131.5 276.0,133.8 279.0,134.1 282.0,131.2 285.0,130.8 288.0,131.0 291.0,130.3 294.0,129.2 297.0,129.6 300.0,129.8 303.0,128.2 306.0,128.2 309.0,127.3 312.0,128.0 315.0,127.9 318.0,129.4 321.0,131.1 324.0,129.8 327.0,130.2 330.0,131.5 333.0,131.3 336.0,133.2 339.0,135.0 342.0,136.1 345.0,134.8 348.0,136.0 351.0,136.1 354.0,134.8 357.0,135.7 360.0,137.5 363.0,138.7 366.0,138.5 369.0,139.1 372.0,139.8 375.0,139.6 378.0,140.8 381.0,143.5 384.0,143.9 387.0,143.4 390.0,144.5 393.0,144.9 396.0,144.1 399.0,145.1 402.0,146.7 405.0,146.1 408.0,145.0 411.0,145.0 414.0,144.4 L411,196 Z",
        h3: "M0,196 L0.0,161.2 3.0,159.8 6.0,161.1 9.0,161.7 12.0,160.9 15.0,160.6 18.0,160.9 21.0,158.4 24.0,157.5 27.0,157.0 30.0,158.1 33.0,156.2 36.0,157.5 39.0,156.4 42.0,155.0 45.0,154.2 48.0,154.6 51.0,155.8 54.0,155.5 57.0,155.2 60.0,155.6 63.0,154.6 66.0,152.9 69.0,153.9 72.0,154.9 75.0,154.5 78.0,156.2 81.0,155.9 84.0,154.1 87.0,154.8 90.0,155.2 93.0,156.4 96.0,157.2 99.0,158.5 102.0,159.8 105.0,159.2 108.0,159.8 111.0,161.3 114.0,161.8 117.0,163.5 120.0,164.6 123.0,164.4 126.0,163.5 129.0,164.3 132.0,165.0 135.0,164.4 138.0,164.7 141.0,166.3 144.0,166.8 147.0,165.7 150.0,165.9 153.0,165.6 156.0,164.6 159.0,166.2 162.0,168.5 165.0,167.1 168.0,167.0 171.0,167.2 174.0,167.0 177.0,165.6 180.0,166.4 183.0,166.7 186.0,166.7 189.0,165.2 192.0,165.6 195.0,163.5 198.0,163.1 201.0,163.6 204.0,164.4 207.0,163.6 210.0,164.5 213.0,164.5 216.0,164.1 219.0,163.4 222.0,164.8 225.0,165.5 228.0,166.2 231.0,166.3 234.0,168.1 237.0,166.0 240.0,166.1 243.0,167.6 246.0,167.6 249.0,167.2 252.0,169.2 255.0,169.3 258.0,167.4 261.0,167.6 264.0,169.1 267.0,170.2 270.0,170.4 273.0,171.1 276.0,171.4 279.0,170.3 282.0,170.8 285.0,172.6 288.0,172.4 291.0,171.7 294.0,172.8 297.0,173.0 300.0,171.7 303.0,170.4 306.0,170.6 309.0,169.6 312.0,169.8 315.0,169.8 318.0,169.6 321.0,168.9 324.0,168.3 327.0,167.8 330.0,168.1 333.0,167.5 336.0,169.6 339.0,169.4 342.0,168.1 345.0,168.6 348.0,168.4 351.0,167.5 354.0,167.0 357.0,168.2 360.0,168.5 363.0,166.0 366.0,166.4 369.0,166.1 372.0,164.7 375.0,164.4 378.0,166.5 381.0,166.3 384.0,165.4 387.0,165.8 390.0,166.0 393.0,165.7 396.0,166.6 399.0,168.1 402.0,168.4 405.0,168.5 408.0,169.4 411.0,168.7 414.0,167.0 L411,196 Z" };
    var SHADE = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="sr-g1" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" class="a0"/><stop offset=".75" class="fade"/></linearGradient><linearGradient id="sr-g0" x1="0" y1="0" x2="0" y2="1"><stop offset=".3" class="a0"/><stop offset=".75" class="haze"/></linearGradient><linearGradient id="sr-g2" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" class="b0"/><stop offset=".8" class="fade"/></linearGradient><linearGradient id="sr-g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="c0"/><stop offset=".62" class="c1"/><stop offset="1" class="fade2"/></linearGradient><linearGradient id="sr-g4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="d0"/><stop offset=".9" class="paper"/></linearGradient></defs></svg>';
    function layer(H, d, g) { return '<svg class="sr-l" viewBox="0 0 411 ' + H + '" aria-hidden="true"><path d="' + d + '" fill="url(#sr-' + g + ')"/></svg>'; }
    // x, y: the middle of the sun on a drawing H high; from: how far below it begins to rise
    function sunHtml(x, y, H, from) { return '<div class="sr-sun" style="left:' + (x / 4.11).toFixed(2) + '%;top:' + (y / H * 100).toFixed(2) + '%;--up:' + from + '%"><i></i><b></b></div>'; }
    var MIST = function(n) { return '<div class="sr-mist m' + n + '"><i></i></div>'; }, heroIO = null;
    function watchHero() {          // (the drawing stands still while it is out of sight)
        if (heroIO) { heroIO.disconnect(); heroIO = null; }
        var el = quizContainer.querySelector('.sr-hero'); if (!el || !window.IntersectionObserver) return;
        heroIO = new IntersectionObserver(function(es) { es.forEach(function(e) { e.target.classList.toggle('off', !e.isIntersecting); }); });
        heroIO.observe(el);
    }
    var WAY = [[26.0,286.0],[28.6,285.3],[31.8,284.2],[35.6,282.9],[39.9,281.5],[44.6,280.0],[49.5,278.4],[54.6,276.9],[59.6,275.5],[64.6,274.2],[69.4,273.2],[73.9,272.4],[78.0,272.0],[81.7,272.0],[85.2,272.5],[88.6,273.3],[91.9,274.3],[95.0,275.5],[98.1,276.8],[101.2,278.1],[104.4,279.2],[107.6,280.2],[110.9,280.9],[114.4,281.2],[118.0,281.0],[121.9,280.4],[125.9,279.5],[130.1,278.3],[134.4,276.9],[138.7,275.3],[143.1,273.6],[147.5,271.7],[151.9,269.7],[156.1,267.8],[160.2,265.8],[164.2,263.8],[168.0,262.0],[171.7,260.2],[175.6,258.3],[179.5,256.3],[183.3,254.3],[187.1,252.3],[190.8,250.2],[194.2,248.1],[197.3,246.0],[200.2,244.0],[202.6,241.9],[204.6,239.9],[206.0,238.0],[206.7,236.1],[206.5,234.2],[205.7,232.3],[204.4,230.4],[202.7,228.6],[200.9,226.8],[199.1,224.9],[197.4,223.1],[196.1,221.3],[195.3,219.5],[195.2,217.8],[196.0,216.0],[197.6,214.3],[199.9,212.6],[202.7,210.9],[205.9,209.2],[209.5,207.5],[213.4,205.9],[217.4,204.2],[221.4,202.6],[225.4,201.0],[229.2,199.3],[232.8,197.7],[236.0,196.0],[239.1,194.3],[242.3,192.7],[245.5,191.0],[248.8,189.3],[252.0,187.7],[255.1,186.0],[258.0,184.3],[260.7,182.7],[263.1,181.0],[265.2,179.3],[266.8,177.7],[268.0,176.0],[268.5,174.3],[268.3,172.7],[267.5,171.0],[266.3,169.4],[264.8,167.8],[263.1,166.1],[261.5,164.5],[259.9,162.8],[258.7,161.1],[257.8,159.4],[257.6,157.7],[258.0,156.0],[259.2,154.2],[260.9,152.4],[263.1,150.6],[265.6,148.8],[268.5,147.0],[271.5,145.1],[274.6,143.3],[277.7,141.4],[280.7,139.5],[283.5,137.7],[285.9,135.8],[288.0,134.0],[289.7,132.2],[291.2,130.3],[292.6,128.5],[293.8,126.7],[294.9,124.9],[295.9,123.1],[296.8,121.2],[297.8,119.4],[298.7,117.6],[299.7,115.7],[300.8,113.9],[302.0,112.0],[303.3,110.1],[304.7,108.0],[306.2,105.8],[307.8,103.6],[309.3,101.4],[310.9,99.2],[312.4,97.1],[313.8,95.1],[315.1,93.3],[316.2,91.6],[317.2,90.2],[318.0,89.1]], WAYL = null;
    function wayAt(f) {          // the place at a share f of the way: [x, y, the next point]
        if (!WAYL) { WAYL = [0]; for (var n = 1; n < WAY.length; n++) WAYL.push(WAYL[n - 1] + Math.hypot(WAY[n][0] - WAY[n - 1][0], WAY[n][1] - WAY[n - 1][1])); }
        var s = Math.max(0, Math.min(1, f)) * WAYL[WAYL.length - 1], i = 1; while (i < WAYL.length - 1 && WAYL[i] < s) i++;
        var k = (s - WAYL[i - 1]) / (WAYL[i] - WAYL[i - 1] || 1), a = WAY[i - 1], b = WAY[i];
        return [Math.round((a[0] + (b[0] - a[0]) * k) * 10) / 10, Math.round((a[1] + (b[1] - a[1]) * k) * 10) / 10, i];
    }
    // ----- the picture of 全体: one of three, chosen in 設定 › 演出 › 合格への道の絵 (pathView) -----
    //   灯り (lights)  the climb at night: a light a week along the way (a day, in a plan of under six weeks), lit as far as you have come, your
    //                  own lamp where today is; the sky goes from night to dawn as the test comes near, and in the last weeks the sun
    //                  rises behind the summit. The lights come on one after another; the stars, the mist, the lamp move.
    //   地図 (map)     the mountain from above, as on a walker's map: its contour lines are drawn, then the way walked, in red; clouds
    //                  pass over it. A square where a period begins, its number clear of the way (aside).
    //   日の出 (sunrise) the first picture there was, a mountain in the morning with the sun beside it, and the dots of 灯り on it: white ahead, red
    //                  as far as you have come. Of the dots only today's flashes.
    // No mark stands on the first day itself but the lamp, today's dot, or the word 今日.
    function r1(v) { return Math.round(v * 10) / 10; }
    function lineOf(a) { return 'M' + a.map(function(q) { return r1(q[0]) + ',' + r1(q[1]); }).join(' L'); }
    // where a word of w by h stands beside the place p, off by the distance off: of the places round it, the one furthest from the way
    // (pts) and from what is there already (taken: [x, y, w, h], the middle and the size), beside it rather than above or below
    function aside(p, w, h, off, pts, taken) {
        var best = null, top = -1e9;
        for (var k = 0; k < 24; k++) {
            var a = k * Math.PI / 12, c = Math.cos(a), s = Math.sin(a), x = p[0] + c * (off + w / 2), y = p[1] + s * (off + h / 2);
            if (x < 8 + w / 2 || x > 403 - w / 2 || y < 14 + h / 2 || y > 292 - h / 2 || (x - w / 2 < 176 && y - h / 2 < 122)) continue;
            var d = 11;
            pts.forEach(function(q) { d = Math.min(d, Math.hypot(Math.max(0, Math.abs(q[0] - x) - w / 2), Math.max(0, Math.abs(q[1] - y) - h / 2))); });
            taken.forEach(function(t) { d = Math.min(d, Math.max(Math.abs(t[0] - x) - (w + t[2]) / 2, Math.abs(t[1] - y) - (h + t[3]) / 2)); });
            d += 1.6 * Math.abs(c); if (d > top) { top = d; best = [x, y]; }
        }
        best = best || [p[0], p[1] - off - h / 2];
        taken.push([best[0], best[1], w, h]);
        return best;
    }
    // a number, in strokes a little heavier than the typeface's own (its level strokes are thin, and these are 一, 二, 三), on a rim that keeps it clear of the lines behind it
    function numAt(q, y, x) { var a = ' x="' + r1(q[0]) + '" y="' + r1(q[1] + y) + '">' + NUM.charAt(x.no - 1) + '</text>', c = x.now ? ' now' : ''; return '<text class="nm rim"' + a + '<text class="nm' + c + '"' + a; }
    function heroHtml(P, s, cur) {
        var key = tday(), D = gap(P.start, P.exam), f = Math.max(0, Math.min(1, gap(P.start, key) / D)), v = getSetting('pathView', 'lights');
        var st = s.map(function(x) { return { f: gap(P.start, x.from) / D, no: x.no, now: x.no === cur.no }; });
        return '<div class="sr-hero sr-m ' + (v === 'map' ? 'sr-map' : v === 'sunrise' ? 'sr-o' : 'sr-n') + '" role="img" aria-label="試験日までの道。いまは第' + cur.no + '期 ' + cur.name + '">' + (v === 'map' ? mapHtml(P, f, st) : v === 'sunrise' ? sunriseHtml(f, D, st) : lightsHtml(f, D, st)) +
            '<div class="sr-left"><small>' + md(parseYmd(P.exam)) + 'の試験まで</small><b>' + gap(key, P.exam) + '</b><i>日</i></div></div>';
    }
    // where the numbers stand on a landscape: beside the place where the period begins, clear of every light (their glow reaches rl, the lamp's rm),
    // on one ground (not across the edge of the mountain), as near as that allows. White with a soft shadow, or where the ground is pale (pale(y,
    // ground)) in ink with a soft light; the two are layers of their own, over the lights
    var EDGE = {};
    function ground(x, y) { var over = ['near', 'main'].filter(function(k) { var a = EDGE[k] = EDGE[k] || LAND[k].split(' ').map(function(q) { return +q.split(',')[1]; }).slice(1, 139); return y > a[Math.max(0, Math.min(a.length - 1, Math.round(x / 3)))]; }); return over[0] || 'sky'; }
    function numbersHtml(st, pts, me, rl, rm, pale) {
        var W = 16, H = 14, taken = [], out = ['', ''];
        var from = function(q, x, y) { return Math.hypot(Math.max(0, Math.abs(q[0] - x) - W / 2), Math.max(0, Math.abs(q[1] - y) - H / 2)); };
        st.forEach(function(n) {
            var p = wayAt(n.f), best = null, low = 1e9;
            for (var r = 14; r < 46; r += 2) for (var k = 0; k < 24; k++) {
                var x = p[0] + r * Math.cos(k * Math.PI / 12), y = p[1] + r * Math.sin(k * Math.PI / 12);
                if (x < 16 || x > 394 || y < 20 || y > 254 || (x < 183 && y < 130)) continue;
                var over = pts.reduce(function(a, q) { return a + Math.max(0, rl - from(q, x, y)); }, 0) + Math.max(0, rm - from(me, x, y)), g = ground(x, y), c = r + 40 * over;
                [[-8, -7], [8, -7], [-8, 7], [8, 7]].forEach(function(d) { if (ground(x + d[0], y + d[1]) !== g) c += 5; });
                if (g === 'sky') c += 3;
                taken.forEach(function(q) { c += 20 * Math.max(0, 26 - Math.hypot(q[0] - x, q[1] - y)); });
                if (c < low) { low = c; best = [x, y]; }
            }
            taken.push(best); out[pale(best[1], ground(best[0], best[1])) ? 1 : 0] += '<text' + (n.now ? ' class="now"' : '') + ' x="' + r1(best[0]) + '" y="' + r1(best[1] + 5.9) + '">' + NUM.charAt(n.no - 1) + '</text>';
        });
        return out.map(function(o, i) { return o && '<svg class="sr-l sr-num' + (i ? ' ink' : '') + '" viewBox="0 0 411 318" aria-hidden="true">' + o + '</svg>'; }).join('');
    }
    // the places of the lights and the dots: a week apart (in a short plan a day, in a very long one so that there are about fifty)
    function stepsOf(D) { var step = D < 42 ? 1 : Math.max(7, Math.ceil(D / 52)), at = []; for (var i = 0; i * step < D - step * 0.4; i++) at.push(i * step / D); at.push(1); return at; }
    function sunriseHtml(f, D, st) {
        var at = stepsOf(D), me = wayAt(f), out = '', n = 0, wait = Math.min(0.11, 1.7 / Math.max(1, at.filter(function(x) { return x <= f; }).length)), pts = at.map(wayAt);
        pts.forEach(function(q, i) {
            if (Math.hypot(q[0] - me[0], q[1] - me[1]) < 8.6) return;          // (today's dot is there)
            var c = ' cx="' + q[0] + '" cy="' + q[1] + '"'; out += '<circle class="no"' + c + ' r="2"/>' + (at[i] <= f ? '<circle class="lt" style="--d:' + (0.5 + wait * n++).toFixed(2) + 's"' + c + ' r="3.1"/>' : '');
        });
        return SHADE + sunHtml(334, 88.1, 318, 90) + layer(318, LAND.far, 'g1') + layer(318, LAND.mid, 'g2') + MIST(1) + layer(318, LAND.main, 'g3') + MIST(2) + layer(318, LAND.near, 'g4') +
            '<svg class="sr-l sr-dts" viewBox="0 0 411 318" aria-hidden="true">' + out + '<circle class="me" style="--d:' + (0.6 + wait * n).toFixed(2) + 's" cx="' + me[0] + '" cy="' + me[1] + '" r="5"/></svg>' + numbersHtml(st, pts, me, 8, 11, function(y, g) { return g !== 'main' || y > 215; });
    }
    // night and dawn: the colours of the landscape's own shades (SHADE), and of the sky, at the two ends of the way
    var NIGHT = { a0: ['2b3760', '7e8cb2'], b0: ['212e54', '6274a0'], c0: ['0e1832', '284674'], c1: ['22325c', '7086b0'], d0: ['344068', 'c6c4d4'], fade: ['565480', 'fadec8'], fade2: ['464c76', 'd6ced6'], haze: ['565480', 'fadec8'],
                  top: ['131c3a', '6086b8'], mid: ['3a4270', 'f6c4a0'], low: ['70648e', 'ffe2c4'] };
    function lightsHtml(f, D, st) {
        var sky = function(k) { var a = NIGHT[k]; return 'rgb(' + [0, 2, 4].map(function(i) { var x = parseInt(a[0].substr(i, 2), 16), y = parseInt(a[1].substr(i, 2), 16); return Math.round(x + (y - x) * f); }).join(',') + ')'; };
        var at = stepsOf(D), i, n = 0, me = wayAt(f), out = '', stars = ['', '', ''], day = Math.max(0, 1 - f * 1.25);
        var lit = at.filter(function(x) { return x <= f; }).length, wait = Math.min(0.11, 1.7 / Math.max(1, lit));
        at.forEach(function(x) {
            var q = wayAt(x); if (Math.hypot(q[0] - me[0], q[1] - me[1]) < 5) return;          // (your own lamp is there)
            out += '<circle class="no" cx="' + q[0] + '" cy="' + q[1] + '" r="1.7"/>' + (x <= f ? '<g class="lt" style="--d:' + (0.5 + wait * n++).toFixed(2) + 's"><circle cx="' + q[0] + '" cy="' + q[1] + '" r="8.5" fill="url(#sr-lt)"/><circle cx="' + q[0] + '" cy="' + q[1] + '" r="2.1" fill="#fff3d0"/></g>' : '');
        });
        for (i = 0; i < 96 && day > 0; i++) {          // (the stars: always the same ones, none behind the words)
            var h = function(m) { var v = Math.sin(i * m + 1.7) * 43758.5453; return v - Math.floor(v); }, x = h(127.1) * 411, y = h(311.7) * 142; if (x < 168 && y > 10 && y < 108) continue;
            stars[i % 3] += '<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + (0.45 + h(74.7) * 0.75).toFixed(2) + '" opacity="' + ((0.4 + h(33.3) * 0.6) * day).toFixed(2) + '"/>';
        }
        return '<style>' + Object.keys(NIGHT).slice(0, 8).map(function(k) { return 'html .sr-hero.sr-n .' + k + '{stop-color:' + sky(k) + '}'; }).join('') + 'html .sr-hero.sr-n{background:linear-gradient(' + sky('top') + ',' + sky('mid') + ' 46%,' + sky('low') + ' 70%,var(--bg-paper))}</style>' +
            SHADE + stars.map(function(s, k) { return s ? '<svg class="sr-l sr-st s' + k + '" viewBox="0 0 411 318" fill="#fff" aria-hidden="true">' + s + '</svg>' : ''; }).join('') +
            '<div class="sr-dawn" style="opacity:' + (0.28 + 0.72 * f).toFixed(2) + '"><i></i></div>' + (f > 0.72 ? sunHtml(334 - (1 - f) * 40, 88.1 + (1 - f) * 330, 318, 90) : '') +
            layer(318, LAND.far, 'g1') + layer(318, LAND.mid, 'g2') + '<div style="opacity:' + (0.16 + 0.5 * f).toFixed(2) + '">' + MIST(1) + '</div>' + layer(318, LAND.main, 'g3') + '<div style="opacity:' + (0.16 + 0.5 * f).toFixed(2) + '">' + MIST(2) + '</div>' + layer(318, LAND.near, 'g4') +
            '<svg class="sr-l sr-lts" viewBox="0 0 411 318" aria-hidden="true"><defs><radialGradient id="sr-lt"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".95"/><stop offset=".35" stop-color="#ffc766" stop-opacity=".5"/><stop offset="1" stop-color="#ffb340" stop-opacity="0"/></radialGradient></defs>' + out + '</svg>' +
            '<div class="sr-lamp" style="left:' + (me[0] / 4.11).toFixed(2) + '%;top:' + (me[1] / 3.18).toFixed(2) + '%;--d:' + (0.6 + wait * n).toFixed(2) + 's"><i></i><b></b></div>' + numbersHtml(st, at.map(wayAt), me, 10.5, 23, function(y, g) { return g !== 'main' && f > 0.5 || y > 215 && f > 0.7; });
    }
    // the map: the summit, the contour lines round it (a little uneven, each like its neighbours), and the way in wide turns up to it
    var TOP = [300, 112], TURNS = [[26, 282], [70, 268], [112, 276], [150, 262], [176, 232], [206, 226], [232, 238], [262, 226], [262, 200], [232, 186], [226, 164], [252, 154], [290, 164], [330, 158], [338, 134], [318, 122], [300, 112]], TRAIL = null;
    function trail() {          // { p: points, l: how far along each is }
        if (TRAIL) return TRAIL;
        var p = [], l = [0], n = TURNS.length;
        for (var j = 0; j < n - 1; j++) for (var t = 0; t < 14; t++) {
            var a = TURNS[Math.max(0, j - 1)], b = TURNS[j], c = TURNS[j + 1], d = TURNS[Math.min(n - 1, j + 2)], v = t / 14;
            p.push([0, 1].map(function(i) { return 0.5 * (2 * b[i] + (c[i] - a[i]) * v + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * v * v + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * v * v * v); }));
        }
        p.push(TOP); for (var k = 1; k < p.length; k++) l.push(l[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]));
        return (TRAIL = { p: p, l: l });
    }
    function trailAt(f) { var T = trail(), s = Math.max(0, Math.min(1, f)) * T.l[T.l.length - 1], i = 1; while (i < T.l.length - 1 && T.l[i] < s) i++; var k = (s - T.l[i - 1]) / (T.l[i] - T.l[i - 1] || 1), a = T.p[i - 1], b = T.p[i]; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, i]; }
    function mapHtml(P, f, st) {
        var T = trail(), me = trailAt(f), begun = f > 0.02, ct = '', out = '', ex = parseYmd(P.exam), taken = [[TOP[0], TOP[1] - 9, 30, 32], [me[0], me[1], 8, 8]], len = 0.5 + 1.5 * f;
        for (var c = 1; c <= 15; c++) {
            var p = [], q = 0.9 + c * 0.085;
            for (var d = 0; d < 120; d++) {
                var a = d / 120 * 6.28318, r = c * 15.5 * (1 + Math.sin(a * 2 + q) * 0.1 + Math.sin(a * 3 + q * 1.7 + 1) * 0.075 + Math.sin(a * 5 + q * 0.6 + 2) * 0.04 + Math.sin(a * 8 + q * 2.1) * 0.018) * (1 + 0.02 * c * Math.max(0, Math.cos(a - 2.55)));
                p.push([TOP[0] + r * 1.12 * Math.cos(a), TOP[1] + r * 0.86 * Math.sin(a)]);
            }
            ct += '<path class="' + (c % 5 ? '' : 'th') + (c > 11 ? ' ou' : '') + '" pathLength="1" style="--d:' + ((15 - c) * 0.06).toFixed(2) + 's" d="' + lineOf(p) + 'Z"/>';
        }
        st = st.filter(function(x) { return x.no > 1 || f > 0.07; });
        st.forEach(function(x) { x.p = trailAt(x.f); taken.push([x.p[0], x.p[1], 8, 8]); });
        st.forEach(function(x) {
            var on = x.f <= f, w = aside(x.p, 16, 15, 11, T.p, taken);
            out += '<rect class="sq' + (on ? ' on' : '') + '" x="' + r1(x.p[0] - 3.6) + '" y="' + r1(x.p[1] - 3.6) + '" width="7.2" height="7.2"/>' + numAt(w, 6, x);
        });
        var w = aside(me, 27, 13, 15, T.p, taken), dx = w[0] - me[0], dy = w[1] - me[1], k = Math.min(15.5 / Math.max(0.01, Math.abs(dx)), 8.5 / Math.max(0.01, Math.abs(dy)));          // (今日, and a fine line to it: from the way to the edge of the word)
        return '<svg class="sr-l sr-ct" viewBox="0 0 411 318" aria-hidden="true">' + ct + '</svg>' + MIST(1) + MIST(2) +
            '<svg class="sr-l" viewBox="0 0 411 318" aria-hidden="true"><defs><linearGradient id="sr-f5" x1="0" y1="0" x2="0" y2="1"><stop offset=".86" class="paper" stop-opacity="0"/><stop offset="1" class="paper"/></linearGradient><radialGradient id="sr-f6" cx=".12" cy=".2" r=".42"><stop offset=".55" class="paper"/><stop offset="1" class="paper" stop-opacity="0"/></radialGradient></defs><rect width="411" height="318" fill="url(#sr-f5)"/><rect width="411" height="318" fill="url(#sr-f6)"/></svg>' +
            (begun ? '<div class="sr-ring" style="left:' + (me[0] / 4.11).toFixed(2) + '%;top:' + (me[1] / 3.18).toFixed(2) + '%"></div>' : '') +
            '<svg class="sr-l sr-tr" viewBox="0 0 411 318" style="--go:' + len.toFixed(2) + 's" aria-hidden="true"><path class="to" d="' + lineOf([me].concat(T.p.slice(me[2]))) + '"/>' + (begun ? '<path class="by" pathLength="1" d="' + lineOf(T.p.slice(0, me[2]).concat([me])) + '"/>' : '') +
            '<g class="st"><path class="up" d="M' + TOP[0] + ',' + (TOP[1] - 9) + ' l7.8,13.6 h-15.6 z"/><text class="dt" x="' + TOP[0] + '" y="' + (TOP[1] - 15) + '">' + (ex.getMonth() + 1) + '/' + ex.getDate() + '</text>' + out + '</g>' +
            '<g class="me"><path d="M' + r1(me[0]) + ',' + r1(me[1]) + ' L' + r1(w[0] - dx * k) + ',' + r1(w[1] - dy * k) + '"/>' + (begun ? '<circle cx="' + r1(me[0]) + '" cy="' + r1(me[1]) + '" r="3.4"/>' : '') + '<text x="' + r1(w[0]) + '" y="' + r1(w[1] + 4.8) + '">今日</text></g></svg>';
    }
    // Every day of the plan as a square, a column a week (Monday on top) and a space between the periods: how much of the day was
    // done (three shades), nothing done (empty), a day off (a dot), today (red), 模擬試験 to come (an outline), the test (a red dot)
    function daysHtml(P, s, cur) {
        var key = tday(), m0 = mondayOf(parseYmd(P.start)), D = gap(P.start, P.exam), off = gap(dateKey(m0), P.start), nW = Math.floor((D + off) / 7) + 1, G = 8, out = '', at = {}, first = parseYmd(P.start);
        var cw = Math.min(18, (379 - G * (s.length - 1)) / nW), cs = cw * 0.79, r2 = function(v) { return Math.round(v * 100) / 100; }, wk = [];
        for (var w = 0; w < nW; w++) { var k0 = dateKey(addDays(m0, w * 7)), ph = phaseOf(P, k0 < P.start ? P.start : k0 >= P.exam ? s[s.length - 1].to : k0); wk.push(ph.no - 1); if (at[ph.no] === undefined) at[ph.no] = w; }
        for (var i = 0; i <= D; i++) {
            var d = addDays(first, i), k = dateKey(d), c = Math.floor((i + off) / 7), y = 24 + (i + off) % 7 * cw, x = c * cw + wk[c] * G, R = P.days[k], n = R && R.t ? R.t.length : 0, did = R ? R.k || 0 : 0;
            if (k === P.exam) { out += '<circle class="e" cx="' + r2(x + cs / 2) + '" cy="' + r2(y + cs / 2) + '" r="' + r2(cs / 2 + 1.6) + '"/>'; }
            else {
                var part = n && did ? (did >= n ? 3 : did / n >= 0.5 ? 2 : 1) : 0, cl = part ? 'd' + part : k === key ? '' : (R ? R.rest : isRest(P, k)) ? 'r' : k < key ? 'x' : mockDay(P, k) ? 'k' : 'f', e = cl === 'x' || cl === 'k' ? 0.7 : cl === 'r' ? cs * 0.32 : 0;
                var rect = function(cl, e) { out += '<rect class="' + cl + '" x="' + r2(x + e) + '" y="' + r2(y + e) + '" width="' + r2(cs - 2 * e) + '" height="' + r2(cs - 2 * e) + '" rx="' + r2(Math.min(2, cs * 0.2)) + '"/>'; };
                if (cl) rect(cl, k === key ? 2.6 : e);
                if (k === key) rect('t', 1);          // (today: the red outline, with what is done inside it)
            }
            if (d.getDate() === 1) { var right = x > 355; out += '<text class="m"' + (right ? ' text-anchor="end"' : '') + ' x="' + r2(right ? 379 : x) + '" y="' + r2(24 + 7 * cw + 9) + '">' + (d.getMonth() + 1) + '月</text>'; }
        }
        s.forEach(function(x) { var c = at[x.no]; if (c !== undefined) out += '<text class="n' + (x.no === cur.no ? ' on' : '') + '" x="' + r2(c * cw + (x.no - 1) * G) + '" y="14">' + NUM.charAt(x.no - 1) + '</text>'; });
        var short = function(k) { var d = parseYmd(k); return (d.getMonth() + 1) + '/' + d.getDate(); };
        return '<div class="sr-days"><svg viewBox="0 0 379 ' + Math.ceil(24 + 7 * cw + 13) + '" role="img" aria-label="試験日までの毎日">' + out + '</svg></div>' +
            '<div class="sr-ph">' + s.map(function(x) {          // (the line: the days of the period gone by, today with them; red once it is over)
                var all = gap(x.from, x.to) + 1, n = Math.max(0, Math.min(all, gap(x.from, key) + 1));
                return '<div class="' + (x.no === cur.no ? 'on' : x.no < cur.no ? 'done' : '') + '"><span class="no" aria-label="第' + x.no + '期">' + NUM.charAt(x.no - 1) + '</span><span>' + x.name + '</span><span class="dt">' + short(x.from) + ' – ' + short(x.to) + '</span>' +
                    '<span class="sp-pr" aria-hidden="true"><i style="width:' + Math.round(n / all * 1000) / 10 + '%"></i></span><span class="sp-pn">' + n + ' / ' + all + '日</span></div>';
            }).join('') + '</div>';
    }
    // 今日: low hills, over which the sun rises as the day's things are done (none: a rim of it, all: clear of the hills)
    var sunWas = null;
    function dawnHtml(T) {
        var part = T.R.rest ? 1 : T.n ? T.k / T.n : 0, y = Math.round((112 - 70 * part) * 10) / 10, k = tday() + '|' + part, was = sunWas; sunWas = k;
        var d = parseYmd(tday()), left = T.n - T.k, say = T.R.rest ? '<b class="w">今日は休み</b>' : !left ? '<b class="w">今日の分は終わり</b>' : '<i>あと</i><b>' + left + '</b><i>つ</i>';
        return '<div class="sr-hero sr-d">' + SHADE + sunHtml(322, y, 196, was === k ? 0 : 110) + layer(196, LAND.h1, 'g0') + MIST(1) + layer(196, LAND.h2, 'g2') + MIST(2) + layer(196, LAND.h3, 'g4') +
            '<div class="sr-left"><small>' + mdw(d) + '</small>' + say + '</div></div>';
    }
    // this week as squares, as in 全体: a day's shade is how much of it was done
    function weekHtml(P) {
        var mon = mondayOf(new Date()), key = tday();
        return '<div class="sr-wk" role="img" aria-label="今週">' + ['月', '火', '水', '木', '金', '土', '日'].map(function(w, i) {
            var k = dateKey(addDays(mon, i)), R = P.days[k], n = R && R.t ? R.t.length : 0, did = R ? R.k || 0 : 0, part = n && did ? (did >= n ? 3 : did / n >= 0.5 ? 2 : 1) : 0;
            var cl = k < P.start || k > P.exam ? 'o' : k === P.exam ? 'e' : part ? 'd' + part : k === key ? '' : (R ? R.rest : isRest(P, k)) ? 'r' : k < key ? 'x' : mockDay(P, k) ? 'k' : 'f';
            return '<span class="' + (k === key ? 'now' : '') + '">' + w + '<i class="' + cl + '"></i></span>';
        }).join('') + '</div>';
    }
    // the four levels as a diamond, 50 at its corners, the pass mark inside it; behind them the levels the 実力チェック gave, and beside each number the change since
    function diamondHtml(P) {
        var L = P.lv, cx = 189.5, cy = 146, r = 98, V = ['k', 'r', 'g', 'v'].map(function(a) { return Math.round(L[a]); }), nm = ['漢字', '読解', '文法', '語彙'];
        var V0 = P.lv0 ? ['k', 'r', 'g', 'v'].map(function(a) { return Math.round(P.lv0[a]); }) : null, chg = function(d) { return d > 0 ? '＋' + d : d < 0 ? '−' + -d : '±0'; }, K = ['k', 'r', 'g', 'v'], ch = function(i) { var d = V0 && V[i] - V0[i]; return V0 && !isWide(P, K[i]) ? '<tspan class="ch' + (d > 0 ? ' up' : '') + '" dx="4">' + chg(d) + '</tspan>' : ''; }, dA = V0 ? lvAll(L) - lvAll(P.lv0) : 0;
        var pt = function(i, v) { return [[cx, cy - r * v / 50], [cx + r * v / 50, cy], [cx, cy + r * v / 50], [cx - r * v / 50, cy]][i].map(function(n) { return Math.round(n * 10) / 10; }); }, poly = function(c, v) { return '<polygon class="' + c + '" points="' + v.map(function(x, i) { return pt(i, x).join(','); }).join(' ') + '"/>'; };
        var at = function(i, x, y) { return '<text class="ln" x="' + x + '" y="' + (y - 23) + '">' + nm[i] + '</text><text class="lv" x="' + x + '" y="' + y + '">' + lvSay(P, K[i]) + ch(i) + '</text>'; };          // (the same at every corner: the name, under it the level, beside that the change)
        return '<div class="sr-hd"><h3>レベル</h3><span>ぜんたい<b>' + allSay(P) + '</b>' + (V0 && !allWide(P) ? '<em class="' + (dA > 0 ? 'up' : '') + '">' + chg(dA) + '</em>' : '') + '/ 50</span></div><div class="sr-lv"><svg viewBox="0 0 379 292" role="img" aria-label="' + V.map(function(v, i) { return nm[i] + ' ' + lvSay(P, K[i]) + (V0 && !isWide(P, K[i]) ? '（' + chg(v - V0[i]) + '）' : ''); }).join('、') + '。合格の目安 ' + LV_PASS + '">' +
            [10, 20, 30, 40, 50].map(function(v) { return poly('gr', [v, v, v, v]); }).join('') + '<path class="gr" d="M' + cx + ',' + (cy - r) + ' V' + (cy + r) + ' M' + (cx - r) + ',' + cy + ' H' + (cx + r) + '"/>' + poly('ar', V) + (V0 ? poly('wa', V0) + V0.map(function(v, i) { var q = pt(i, v); return '<circle class="w0" cx="' + q[0] + '" cy="' + q[1] + '" r="2.7"/>'; }).join('') : '') + poly('pa', [LV_PASS, LV_PASS, LV_PASS, LV_PASS]) +
            K.map(function(a, i) { if (!isWide(P, a)) return ''; var r = span(L[a], P.sd[a]), p = pt(i, r[0]), q = pt(i, r[1]); return '<path class="bd" d="M' + p + ' L' + q + '"/>'; }).join('') +          // (a level still open: its range)
            V.map(function(v, i) { var q = pt(i, v); return '<circle class="dt" cx="' + q[0] + '" cy="' + q[1] + '" r="4"/>'; }).join('') + at(0, cx - 14, 38) + at(1, cx + r + 14, cy + 11) + at(2, cx - 14, 288) + at(3, cx - r - 66, cy + 11) + '</svg>' +
            '<div class="sr-lg"><span><i></i>いま</span>' + (V0 ? '<span><i class="w"></i>はじめ' + (P.lvFrom ? '（' + md(new Date(P.lvFrom)) + '）' : '') + '</span>' : '') + '<span><i class="p"></i>合格の目安 ' + LV_PASS + '</span></div></div>' +
            '<details class="sr-how"><summary>レベルの見かた<i class="sr-ch" aria-hidden="true"></i></summary><p class="sr-tx">レベルは1から50までです。合格の目安（レベル' + LV_PASS + '）は、模擬試験で' + PASS + '%ほどになるレベルです。問題集・クイズ・模擬試験の答えで動きます。むずかしい問題の正解ほど大きく上がり、やさしい問題のまちがいほど大きく下がります。もう一度解いた問題は小さく数えます。' + (AREAS.some(function(a) { return isWide(P, a[0]); }) ? '「' + lvSay(P, AREAS.filter(function(a) { return isWide(P, a[0]); })[0][0]) + '」のような幅は、まだ答えが少なく、はっきりしていないしるしです。答えがたまると、ひとつの数字になります。' : '') + (P.lv0 && !allWide(P) ? 'はじめのレベルは' + lvAll(P.lv0) + 'でした。' : '') + '</p></details>';
    }
    // the four levels as bars out of 50, the pass mark on each, a range as a paler end of the bar (the result of the 実力チェック)
    function levelHtml(P) {
        return '<div class="sp-mk sp-lv">' + AREAS.map(function(a) { var w = isWide(P, a[0]), v = lvR(P, a[0]), r = w ? span(P.lv[a[0]], P.sd[a[0]]) : [v, v]; return '<span>' + a[1] + '</span><div class="sp-mk-t">' + (w ? '<u class="w" style="width:' + (r[1] * 2) + '%"></u>' : '') + '<u style="width:' + (r[0] * 2) + '%"></u><s style="left:' + (LV_PASS * 2) + '%"></s></div><b>' + lvSay(P, a[0]) + '</b>'; }).join('') + '</div>';
    }
    var tab = 'today';
    function page(which) {
        var P = active(); if (!P) { setup(); return; }
        if (which) tab = which;
        var T = now(P), R = T.R, ph = phaseOf(P, tday()), left = gap(tday(), P.exam), total = T.list.reduce(function(n, s) { return n + s.min; }, 0), body;
        var offer = R.miss > 0 && !R.lc && !R.rest && R.t[0] !== 'mock' && T.k === 0;
        if (tab === 'all') {
            var s = spans(P), nm = nextMock(P);
            body = '<div class="sr">' + heroHtml(P, s, ph) + daysHtml(P, s, ph) + (isAuto(P) ? diamondHtml(P) : '') +
                '<h3>これまでとこれから</h3><div class="sr-rows">' + mockHtml(P) + (nm ? row('次の模擬試験', mdw(parseYmd(nm[0]))) : '') + paceHtml(P, R) + '</div>' +
                '<p class="sr-tx" style="margin-top:14px">聴解はこのアプリにありません。別に時間をとってください。</p><button class="sr-act sp-edit">計画を変える</button></div>';
        } else body = '<div class="sr">' + dawnHtml(T) + weekHtml(P) +
            '<p class="sr-meta"><span>試験まで <b>' + left + '日</b></span><span>' + phaseName(ph) + '</span>' + (isAuto(P) ? '<span>レベル <b>' + allSay(P) + '</b></span>' : '') + '</p>' +
            (offer ? '<div class="sr-catch"><b>' + (R.miss === 1 ? 'きのうはお休みでした' : R.miss + '日あきました') + '</b><p class="sr-tx">今日は軽めにして、また流れにもどりませんか。単語のカードと復習、クイズだけにします。</p>' +
                '<div class="sp-two"><button class="practice-btn sp-light">軽めにする</button><button class="practice-btn sub sp-full">いつもどおり</button></div></div>' : '') +
            (R.rest ? '<p class="sr-tx" style="margin-top:18px">今日は計画のない日です。</p><button class="practice-btn sub sp-anyway">それでもやる</button>'
                : '<div class="sr-hd"><h3>今日やること</h3><span>' + (T.k ? T.k + ' / ' + T.n + '・' : '') + '約' + total + '分</span></div><div class="sr-list">' + T.list.map(function(s) {
                return '<' + (s.done ? 'div' : 'button') + ' class="sp-row' + (s.done ? ' done' : '') + '" data-id="' + s.id + '"><span class="sp-st' + (s.done ? ' on" role="img" aria-label="済' : '') + '"></span>' +
                    '<span class="sp-t"><b>' + escapeHtml(s.title) + '</b><span>' + escapeHtml(s.sub) + '</span></span><span class="sp-m">' + s.min + '分</span><span class="sp-ch" aria-hidden="true"></span>' +
                    (s.pr ? '<span class="sp-pr" aria-hidden="true"><i style="width:' + Math.round(s.pr[0] / s.pr[1] * 1000) / 10 + '%"></i></span><span class="sp-pn">' + s.pr[0] + ' / ' + s.pr[1] + '</span>' : '') + '</' + (s.done ? 'div' : 'button') + '>';
            }).join('') + '</div>') + '<button class="sr-act sp-edit">計画を変える</button></div>';
        show('<div class="pg-head"><h2>合格への道</h2><button class="pg-act sp-back">もどる</button></div>' +
            '<div class="sp-tabs" role="tablist">' + [['today', '今日'], ['all', '全体']].map(function(x) { return '<button role="tab" class="sp-tab' + (tab === x[0] ? ' on' : '') + '" data-tab="' + x[0] + '" aria-selected="' + (tab === x[0]) + '">' + x[1] + '</button>'; }).join('') + '</div>' +
            body);
        watchHero();
        on('.sp-back', function() { returnHome(); });
        quizContainer.querySelectorAll('.sp-tab').forEach(function(b) { b.addEventListener('click', function() { page(b.getAttribute('data-tab')); }); });
        on('.sp-edit', function() { form = null; setup(); });
        var redo = function(f) { var Q = active(); if (!Q) return; var D = dayRec(Q); f(D); delete D.t; save(Q); page(); };
        on('.sp-light', function() { redo(function(D) { D.lc = 1; }); });
        on('.sp-full', function() { redo(function(D) { D.lc = 2; }); });
        on('.sp-anyway', function() { redo(function(D) { D.go = 1; }); });
        on('.sp-pace', function() { setSetting('srsNewPerDay', +quizContainer.querySelector('.sp-pace').getAttribute('data-n')); page(); });
        quizContainer.querySelectorAll('button.sp-row').forEach(function(b) { b.addEventListener('click', function() { go(P, b.getAttribute('data-id')); }); });
    }
    // ----- 実力チェック: the placement test of おまかせ -----
    // The four areas in the order of the JLPT: 漢字読み; 語彙 (文脈規定, 言い換え類義, 用法 in turn); 文法 (例文の穴うめ, every third one
    // 文の組み立て); 読解 (five short passages, one passage with three questions, then short ones). An area is asked until its
    // level has settled (tArea): 26 questions at the least, 46 at the most. In each area the next question is the one nearest
    // the level the answers so far point to (fit), and always at least LV_STEP levels harder than a question just answered
    // right, or easier than one just answered wrong; among the questions that near it is taken at random, and none of the last
    // test's is asked, so no two tests are the same. The level an area begins from is what the app already knows of it (prior).
    // わからない is its own answer: the more it is used in place of a pick, the less a right answer is taken for luck (tFloor).
    // A level has to be earned on questions near it (tCap). Nothing is marked right or wrong on the way, and nothing is written
    // to the records of the quizzes or the 教材. Kept in jlptStudyPathTest until the plan is begun, so it can be left and taken up
    // again: { v, f: { exam, min }, pri: { area: [level to begin from, how sure, answers] }, resp: [[area, level of the question,
    // 1 right / 0 a wrong pick / 3 わからない / 2 none to ask]], fin: { area: 1 when finished }, used: { key: 1 },
    // cur: the question on the screen, mid: the ids of the passage with three questions }
    var TKEY = 'jlptStudyPathTest', readPool = null, T_MIN = { k: 6, v: 6, g: 11, r: 10 }, T_MAX = { k: 12, v: 12, g: 12, r: 10 }, T_SD = 5.2;
    function tKind(a, n) { return a === 'k' ? 'y' : a === 'v' ? 'biu'.charAt(n % 3) : a === 'g' ? (n >= 6 && n < 11 ? 'p' : n % 3 === 2 ? 'c' : 'f') : n >= 5 && n < 8 ? 'm' : n >= 8 && n < 10 ? 'x' : 's'; }          // (文法: six sentences, the five blanks of one 文章の文法, then sentences. 読解: five short passages, the passage of three questions, a 統合理解 of two, then short ones)
    function tOf(T, a) { return T.resp.filter(function(r) { return r[0] === a; }); }
    function tSum(o) { return AREAS.reduce(function(n, a) { return n + o[a[0]]; }, 0); }
    // the luck in a right answer: a quarter while every question not known gets a pick, less the more of them are answered わからない
    function tFloor(T) { var wrong = 0, dk = 0; T.resp.forEach(function(r) { if (r[2] === 0) wrong++; else if (r[2] === 3) dk++; }); var g = 2 + wrong * 4 / 3; return 0.25 * g / (g + dk); }
    function tFit(T, a) { var p = (T.pri || {})[a] || [26, 14]; return fit(tOf(T, a).filter(function(r) { return r[2] !== 2; }).map(function(r) { return [r[1], r[2] === 1 ? 1 : 0]; }), tFloor(T), p[0], p[1]); }
    // the area being asked: the first that is not finished. An area is finished after T_MAX questions, and from T_MIN on as
    // soon as its level has settled (the answers leave it no more than T_SD levels of play). Once finished it stays so.
    function tArea(T) {
        T.fin = T.fin || {};
        for (var i = 0; i < AREAS.length; i++) {
            var a = AREAS[i][0], n = tOf(T, a).length; if (T.fin[a]) continue;
            if (n >= T_MAX[a] || (n >= T_MIN[a] && tFit(T, a)[1] <= T_SD)) { T.fin[a] = 1; continue; }
            return a;
        }
        return '';
    }
    // What the last result in JLPTの成績 (jlptScoreRecords) says: { k, v, g, r: [level, how sure], say: 'N2・2025年12月', old: 1 when it is too old to tell
    // (from about two years on) }, null without one. A section's score is read as the share answered right in a test of that level; the levels of
    // the JLPT lie 4 apart here, as those of the questions do (lvOf), which is also how the JLPT's own CEFR table lays them side by side (N2 112 as
    // N1 100, N3 104 as N2 90). Good to 7 levels or so when new, and 6 more for every year since
    function fromJlpt() {
        var R = loadScoreRecords().filter(function(x) { return x && JLPT_SCORE_SPEC[x.level] && parseYmd(x.date) && x.date <= tday() && Array.isArray(x.s) && scoreTotal(x) > 0; }).sort(function(a, b) { return a.date < b.date ? 1 : a.date > b.date ? -1 : a.level < b.level ? -1 : 1; })[0];
        if (!R) return null;
        var n = +R.level.charAt(1), yr = gap(R.date, tday()) / 365, sd = Math.sqrt(49 + 36 * yr * yr), max = n > 3 ? 120 : 60, O = { say: R.level + '・' + scoreSessionLabel(R.date) };
        if (sd >= 14) { O.old = 1; return O; }
        AREAS.forEach(function(x) {
            var k = Math.min(0.75, Math.max(0.13, ((+R.s[n < 4 && x[0] === 'r' ? 1 : 0] || 0) / max - 0.25) / 0.75));
            O[x[0]] = [Math.max(1, Math.min(50, Math.round(39 - 4 * n + LV_S * Math.log(k / (1 - k)) / Math.LN10))), sd, 0];
        });
        return O;
    }
    // what the app already knows of each area, each answer with the level of its question: the 教材 (the last 300 answers an
    // area, a question answered again in 今日の復習 left out), the last 模擬試験, the 文字・語彙クイズ (its history) → the level to
    // begin from, held half as firmly as those answers alone would allow (they are older, and were given with the 解説 at hand). In an area with
    // hardly an answer, the last JLPT result (fromJlpt; say: named on the page of the result)
    function prior() {
        var H = { k: [], v: [], g: [], r: [] }, P = {}, i, q, a, J = fromJlpt();
        for (i = attemptLog.length - 1; i >= 0; i--) { if (attemptLog[i].rv) continue; q = findQuestion(attemptLog[i].id); a = q && areaOf(q.type); if (a && H[a].length < 300) H[a].push([lvQ(q, attemptLog[i].b), attemptLog[i].ok ? 1 : 0]); }
        var M = lastMock(); if (M) mockItems(M.lib.id).forEach(function(it) { a = areaOf(it.q.type); if (a && (M.s.a || {})[it.key] !== undefined) H[a].push([lvQ(it.q, it.blank), (M.s.a || {})[it.key] === it.correct ? 1 : 0]); });
        try { var W = JSON.parse(localStorage.getItem('jlptWordQuizHist') || 'null'); if (W && Array.isArray(W.s) && vqBank) W.s.slice(-40).forEach(function(S) { (S.a || []).forEach(function(x) { var w = x && vqBank.by[x[0]]; if (w && x[2] >= 0) H[w.t === 'y' ? 'k' : 'v'].push([lvWord(w), String(x[1]).charAt(x[2]) === '0' ? 1 : 0]); }); }); } catch (e) {}
        AREAS.forEach(function(x) { var h = H[x[0]]; if (h.length >= 12) { var f = fit(h, 0.25, 26, 14); P[x[0]] = [f[0], Math.max(6, Math.round(f[1] * 20) / 10), h.length]; } else if (J && !J.old) { P[x[0]] = J[x[0]]; P.say = J.say; } });
        return P;
    }
    function tLoad() { var T = null; try { T = JSON.parse(localStorage.getItem(TKEY) || 'null'); } catch (e) {} return T && T.v === 1 && Array.isArray(T.resp) && T.used ? T : null; }
    function tSave(T) { try { localStorage.setItem(TKEY, JSON.stringify(T)); } catch (e) {} }
    function tDrop() { try { localStorage.removeItem(TKEY); } catch (e) {} }
    function tNew(f) { return { v: 1, f: f || null, resp: [], used: {}, cur: null }; }
    function tLevel(T, a) { return tFit(T, a)[0]; }
    function tOver(T) { return !tArea(T); }
    // The level an area is given: the one that fits its answers, but a level has to be earned on questions near it: no more
    // than LV_NEAR above the second hardest question answered right (two, so that one lucky answer does not carry it).
    function tCap(T, a) { var r = T.resp.filter(function(x) { return x[0] === a && x[2] === 1; }).map(function(x) { return x[1]; }).sort(function(x, y) { return y - x; }); return r.length >= 2 ? r[1] + LV_NEAR : 50; }
    function tLevels(T) { var L = {}; AREAS.forEach(function(a) { L[a[0]] = Math.max(1, Math.min(tLevel(T, a[0]), Math.round(tCap(T, a[0])))); }); return L; }
    // The levels after a 実力チェック and how far each may be off: { L, S, kept: 1 when answers from before had a part in them }. In an area the app knows
    // nothing of, what the check says, as sure as its answers allow (to LV_TEST at the most: beyond it the first days swing more and are no nearer); else its answers are taken as some more on top of those before
    function tFinal(T) {
        var old = load(), H = null, L = tLevels(T), S = {}, kept = 0;
        if (old && old.lv && old.sd) { learn(old); H = { L: old.lv, S: old.sd }; if (old.sdDay) widen(H.S, gap(old.sdDay, tday())); }
        else if (META && vqBank && gidxE) H = tally({});
        AREAS.forEach(function(x) {
            var a = x[0], R = tOf(T, a).filter(function(r) { return r[2] !== 2; });
            if (!H || (H.n && H.n[a] < 12)) { S[a] = Math.min(LV_TEST, tFit(T, a)[1]); return; }
            kept = 1;
            if (H.S[a] <= LV_MOCK) R.forEach(function(r) { step(H.L, H.S, a, r[1], r[2] === 1, 1); });
            else { var f = fit(R.map(function(r) { return [r[1], r[2] === 1 ? 1 : 0]; }), tFloor(T), H.L[a], H.S[a]); H.L[a] = Math.min(f[0], Math.max(tCap(T, a), H.L[a])); H.S[a] = Math.min(LV_TEST, f[1]); }
            L[a] = H.L[a]; S[a] = H.S[a];
        });
        return { L: L, S: S, kept: kept };
    }
    // the passages of the 教材, a passage with all its questions: { key, qs, lv (the mean of its questions), kind, plain (set across, no picture or table) }
    function readGroups() {
        if (readPool && readPool.m === !!META) return readPool;
        var by = {}, out = [];
        quizData.forEach(function(q) {
            if (q.type !== 'Comprehension') return;
            var k = q.group || 'q' + q.id, g = by[k];
            if (!g) { g = by[k] = { key: k, qs: [] }; out.push(g); }
            g.qs.push(q);
        });
        out.forEach(function(g) {
            g.qs.sort(function(a, b) { return (a.qnum || 0) - (b.qnum || 0) || a.id - b.id; });
            g.lv = g.qs.reduce(function(n, q) { return n + lvQ(q); }, 0) / g.qs.length;
            g.kind = qReadKind(g.qs[0]); g.plain = !g.qs[0].vertical && !/<img|<table/.test(g.qs[0].passage || '');
            g.weak = g.qs.some(function(q) { return (((META || META0).u || {}).q || {})[q.id]; });          // (a question whose 難度 is not well measured: asked only when nothing else is near)
            g.no = g.qs.some(function(q) { return (((META || META0).x || {}).q || {})[q.id]; });          // (a question whose key is in doubt: the passage is not asked in the 実力チェック)
        });
        out.m = !!META;
        return (readPool = out);
    }
    // the next question: of those not asked yet (a word, a pattern and its look-alikes, a passage once), the one whose level is nearest.
    // One whose 難度 is not well measured (or that has none) counts as 20 levels further away, one already answered in a quiz as 12: such a
    // question is asked only when no other is near.
    function tMake(T, a) {
        var mine = tOf(T, a), n = mine.length, kind = tKind(a, n), L = tLevel(T, a), best = null, top = Infinity, last = null;
        if (kind === 'p' && !T.gp && n !== 6) kind = n % 3 === 2 ? 'c' : 'f';          // (a test begun before 文章の文法 and 統合理解 were asked, taken up again in the middle of their places: it goes on as it began)
        if (kind === 'x' && !T.ab && n !== 8) kind = 's';
        for (var i = n - 1; i >= 0 && !last; i--) if (mine[i][2] !== 2) last = mine[i];
        if (last) L = last[2] === 1 ? Math.max(L, last[1] + LV_STEP) : Math.min(L, last[1] - LV_STEP);          // (right: harder than the one just answered; wrong: easier)
        var MT = META || META0, U = MT.u || {}, SEEN = {}, see = function(keys, lv, make, plain, seen) { if (keys.some(function(k) { return T.used[k]; })) return; var s = Math.abs(lv - L) + Math.random() * 3 + (plain ? 20 : 0) + (seen ? 12 : 0); if (s < top) { top = s; best = [keys, lv, make]; } };          // (plain: not measured, or not well; seen: answered before in a quiz)
        if (a === 'r') attemptLog.forEach(function(x) { SEEN[x.id] = 1; });
        var seenG = function(g) { return g.qs.some(function(q) { return SEEN[q.id]; }); };
        if (a === 'k' || a === 'v') vqBank.list.forEach(function(x) { if (x.t === kind && !((MT.x || {}).w || {})[x.k]) see(['w' + vqStem(x.c.word)], lvWord(x), function() { return { t: 'w', k: x.k, ord: shuffleInPlace([0, 1, 2, 3]) }; }, !(MT.w[x.k] >= 0) || (U.w || {})[x.k], !!vqSeen.q[x.k]); });
        else if (kind === 'p') {          // 文章の文法: one passage of the bank, its blanks one after the other
            if (!T.gp) { (gidxPass || []).forEach(function(p) { see(['p' + p.b], lvFrom(MT.p[p.title], p.d, 1), function() { return [p.b]; }, !(MT.p[p.title] >= 0) || (U.p || {})[p.title], !!gidxSeen.q[gidxPassKey(p)]); }); T.gp = best ? best[2]() : [-1]; if (best) T.used['p' + T.gp[0]] = 1; best = null; }
            var gp = (gidxPass || [])[T.gp[0]], bk = n - 6;
            return gp && gp.bl[bk] ? { a: a, lv: Math.round(lvBlank(gp, bk) * 10) / 10, t: 'p', pb: gp.b, no: bk + 1, of: gp.bl.length, ord: shuffleInPlace([0, 1, 2, 3]) } : null;
        }
        else if (a === 'g') gidxE.forEach(function(e) {
            if (e.kd) return;
            (gidxBankAll(e, kind) || []).forEach(function(x, b) { if (kind === 'f' && /／/.test(x[2])) return; var key = kind === 'f' ? x[1] : x[1] + x.slice(2, 6).join('') + x[6]; if (((MT.x || {})[kind] || {})[fnv(key)]) return; see(['g' + e.i].concat(e.s >= 0 ? ['s' + e.s] : []), lvSent(e, kind, key, x[0]), function() { return { t: kind, i: e.i, b: b, ord: shuffleInPlace([0, 1, 2, 3]) }; }, !(MT[kind][fnv(key)] >= 0) || (U[kind] || {})[fnv(key)], !!gidxSeen.q[gidxBankKey(e, kind, x)]); });
        });
        else if (kind === 's') readGroups().forEach(function(g) { if (g.qs.length === 1 && g.kind === 'short' && g.plain && !g.no) see(['r' + g.key], g.lv, function() { return { t: 'r', id: g.qs[0].id }; }, g.weak, seenG(g)); });
        else {
            var slot = kind === 'm' ? 'mid' : 'ab', from = kind === 'm' ? 5 : 8, want = kind === 'm' ? 3 : 2;          // (the passage of three questions; the 統合理解, its first two questions)
            if (!T[slot]) { readGroups().forEach(function(g) { if ((kind === 'm' ? g.qs.length === 3 && g.kind === 'mid' : g.qs.length >= 2 && g.qs.length <= 3 && g.kind === 'compare') && g.plain && !g.no) see(['r' + g.key], g.lv, function() { return g.qs.slice(0, want).map(function(q) { return q.id; }); }, g.weak, seenG(g)); }); T[slot] = best ? best[2]() : []; if (best) best[0].forEach(function(k) { T.used[k] = 1; }); best = null; }
            var no = n - from, mq = findQuestion(T[slot][no]);
            return mq ? { a: a, lv: Math.round(lvQ(mq) * 10) / 10, t: 'r', id: mq.id, no: no + 1, of: want } : null;
        }
        if (!best) return null;
        best[0].forEach(function(k) { T.used[k] = 1; });
        var c = best[2](); c.a = a; c.lv = Math.round(best[1] * 10) / 10;
        return c;
    }
    // a question as it is drawn: { type, dir, body (what stands above the choices), opts (their html), labels, right (the place of the right one) }
    function tQuestion(c) {
        var x, e, q, sent = function(h) { return '<div class="sentence"><span class="sentence-text">' + h + '</span></div>'; };
        if (c.t === 'w') { x = vqBank.by[c.k]; return { type: (c.a === 'k' ? '漢字' : '語彙') + ' - ' + vqKindName(x.t), dir: VQ_DIR[x.t], body: sent(vqSentence(x, false)), opts: c.ord.map(function(o) { return vqOpt(x, o); }), right: c.ord.indexOf(0) }; }
        if (c.t === 'f' || c.t === 'c') {
            e = gidxE[c.i]; x = gidxBankAll(e, c.t)[c.b];
            if (c.t === 'f') return { type: '文法 - ' + gidxKindName('cloze'), dir: GIDX_QZ_DIR.cloze, body: sent(gidxQuizSentence({ e: e, t: 'cloze', sent: x[1].replace(/（　　）/g, '\u0001'), parts: x[2].split('／') }, false)), opts: c.ord.map(function(o) { return x[2 + o]; }), right: c.ord.indexOf(0) };
            var slot = 0;          // 文の組み立て as the test paper asks it: which piece stands at ★
            return { type: '文法 - ' + gidxKindName('comp'), dir: '次の文の★に入る最もよいものを、1・2・3・4から一つ選びなさい。',
                body: '<div class="comp-container"><div class="comp-sentence gx-ext">' + boxMarks(gidxRuby(x[1] + '\u0001\u0001\u0001\u0001' + x[6]), '\\u0001', function() { var star = slot++ === x[7]; return '<span class="inline-slot' + (star ? ' star-zone' : '') + '">' + (star ? '<span class="star-mark">★</span>' : '') + '</span>'; }) + '</div></div>',
                opts: c.ord.map(function(o) { return gidxRuby(x[2 + o]); }), right: c.ord.indexOf(x[7]) };
        }
        if (c.t === 'p') {
            var gp = gidxPass[c.pb], bl = gp.bl[c.no - 1];
            return { type: '文法 - 文章の文法', dir: GIDX_QZ_DIR.pass,
                body: '<div class="passage-tag">問' + c.no + ' / ' + c.of + (c.no > 1 ? '　<span class="passage-tag-sub">前の問題と同じ文章です</span>' : '') + '</div><div class="reading-box">' +
                    gidxPassParas(gp.t, function(par) { return boxMarks(par, '【([1-5])】', function(d) { return '<span class="blank-number' + (+d === c.no ? ' filled' : '') + '" style="cursor:default">' + d + '</span>'; }); }) +          // (the blanks as the app writes them in 文章の文法; the one asked now is the filled box)
                    '</div><div class="sentence question-text"><span class="sentence-text"><span class="blank-number filled" style="cursor:default">' + c.no + '</span> に入る最もよいものはどれですか。</span></div>',
                opts: c.ord.map(function(o) { return escapeHtml(bl[o]); }), right: c.ord.indexOf(0) };
        }
        q = findQuestion(c.id); var cn = mockNotes(q.passage, q);
        return { type: '読解 - ' + qTypeName(q), dir: q.direction || getLib(q.lib).direction || directions[q.type] || '',
            body: (c.no ? '<div class="passage-tag">問' + c.no + ' / ' + (c.of || 3) + (c.no > 1 ? '　<span class="passage-tag-sub">前の問題と同じ文章です</span>' : '') + '</div>' : '') + (q.intro ? '<div class="reading-intro">' + q.intro + '</div>' : '') +
                '<div class="reading-box passage-lined">' + cn.html + '</div>' + cn.notesHtml + '<div class="sentence question-text"><span class="sentence-text">' + q.sentence + '</span></div>',
            opts: q.options, labels: q.options.map(function(o, i) { return optLabel(q, i); }), right: q.correct };
    }
    function testIntro() {
        var T = tLoad(), n = T ? T.resp.length : 0;
        if (!T) { setup(); return; }
        if (n && tOver(T)) { testResult(); return; }
        var J = fromJlpt(), P0 = load(), known = !!(P0 && P0.lv && P0.sd), jl = known ? '' : J && !J.old ? 'JLPTの成績（' + J.say + '）も出発点にします。' : J ? 'JLPTの成績（' + J.say + '）は、古いので使いません。' : 'JLPTの成績があれば、それも出発点にします。';
        var span = function(a) { return (T_MIN[a] === T_MAX[a] ? '' : T_MIN[a] + '〜') + T_MAX[a] + '問'; };
        show('<div class="pg-head"><h2>実力チェック</h2><button class="pg-act sp-back">もどる</button></div>' +
            '<div class="stat-card"><div class="sp-big"><b>' + tSum(T_MIN) + '〜' + tSum(T_MAX) + '<small>問</small></b><span>およそ35〜50分・途中でやめても、つづきからできます</span></div></div>' +
            '<div class="stats-group-head">出る問題</div><div class="stat-card">' +
            [['漢字', '読み方', 'k'], ['語彙', '文脈規定・言い換え・用法', 'v'], ['文法', '例文の穴うめ・文の組み立て・文章の文法', 'g'], ['読解', '短い文章・中くらいの文章・統合理解', 'r']].map(function(x) { return '<div class="sp-ev"><b style="white-space:nowrap">' + x[0] + '</b><span>' + x[1] + '　<span style="white-space:nowrap;font-size:inherit">' + span(x[2]) + '</span></span></div>'; }).join('') +          // (on a narrow screen the kinds wrap; the name of the area and the number of questions do not break)
            '<p class="sp-note">問題は毎回ちがい、クイズでまだ答えていない問題から出ます。正解すると、つぎはすこしむずかしい問題が出て、まちがえるとやさしくなります。レベルがはっきりした分野は早く終わります。高いレベルは、むずかしい問題に正解してはじめて出ます。</p>' +
            '<p class="sp-note"><b>わからない問題は、あてずっぽうでえらばずに「わからない」をえらんでください。</b>そのほうがレベルが正しく出ます。これまでの答えがあれば、それを出発点にします。' + (n ? '' : jl) + '正解と解説は出ません。</p>' + (known || n ? '' : '<button class="sr-act sp-jl">JLPTの成績を' + (J ? '見る' : '記録する') + '</button>') + '</div>' +
            '<button class="practice-btn sp-tgo">' + (n ? 'つづきから（' + (n + 1) + '問め）' : 'はじめる') + '</button>' + (n ? '<button class="practice-btn sub sp-tnew">はじめからやりなおす</button>' : ''));
        on('.sp-back', function() { setup(); });
        on('.sp-tgo', function() { testRun(); });
        on('.sp-jl', function() {          // (once it is closed the page is drawn again, with the result now there)
            openScores();
            var ov = document.getElementById('score-overlay'), ob = new MutationObserver(function() { if (scoresOpen()) return; ob.disconnect(); if (quizContainer.querySelector('.sp-jl')) testIntro(); });
            ob.observe(ov, { attributes: true, attributeFilter: ['class'] });
        });
        on('.sp-tnew', function() { var N = tNew(T.f); N.used = T.used; tSave(N); testRun(); });          // (begun again: none of the questions already seen)
    }
    function testRun() {
        if (!tLoad()) { setup(); return; }
        if (!(vqBank && gidxE)) showToast('問題を準備しています…', 1500);
        metaLoad(function() { vqLoad(function(f1) { gramLoad(function() { gidxLoad(function(f2) {
            if (f1 || f2 || !vqBank || !gidxE) { showToast('問題を読み込めませんでした。通信できるときにもう一度開いてください。'); return; }
            var T = tLoad(); if (!T || !isOpen()) return;
            if (!T.pri || !T.resp.length) { T.pri = prior(); tSave(T); }
            tDraw(T);
        }); }); }); });
    }
    function tDraw(T) {
        var a = tArea(T);
        while (a && !T.cur) { T.cur = tMake(T, a); if (!T.cur) { T.resp.push([a, 0, 2]); a = tArea(T); } }          // (nothing left to ask there: it counts as asked)
        tSave(T);
        if (!a) { testResult(); return; }
        var c = T.cur, q = tQuestion(c), done = false, at = T.resp.length, ai = AREAS.map(function(x) { return x[0]; }).indexOf(a), pct = Math.round((ai + Math.min(1, tOf(T, a).length / T_MAX[a])) / AREAS.length * 100);
        show('<div class="pg-head"><h2>実力チェック</h2><button class="pg-act sp-back">中断する</button></div>' +
            '<div class="question-card sp-pt"><div class="question-header"><div class="q-progress-row"><div class="q-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><div class="q-progress-fill" style="width:' + pct + '%"></div></div>' +
            '<span class="q-progress-label">' + (at + 1) + '問め</span></div><div style="display: flex; justify-content: space-between; align-items: center; width: 100%;"><span class="question-type">' + q.type + '</span></div>' +
            '<div class="direction-box">' + dirHtml(q.dir) + '</div></div>' + q.body +
            '<div class="options">' + q.opts.map(function(o, k) { return '<button class="option-btn" data-k="' + k + '"><span class="option-prefix">' + (q.labels ? q.labels[k] : CIRCLED[k]) + '</span><span class="option-text">' + o + '</span></button>'; }).join('') +
            '<button class="option-btn sp-dk" data-k="-1"><span class="option-text">わからない</span></button></div></div>');
        quizContainer.querySelectorAll('.sp-pt .option-btn').forEach(function(b) { b.addEventListener('click', function() {
            if (done) return; done = true;
            b.classList.add('sp-on');
            var k = +b.getAttribute('data-k'); T.resp.push([c.a, c.lv, k === q.right ? 1 : k < 0 ? 3 : 0]); T.cur = null; tSave(T);          // (1 right, 0 a wrong pick, 3 わからない)
            setTimeout(function() { if (quizContainer.querySelector('.sp-pt')) tDraw(T); }, 160);
        }); });
        on('.sp-back', function() { testIntro(); });
    }
    // the result: the four levels, where the minutes of a day will go, and the plan begun with them
    function testResult() {
        var T = tLoad(); if (!T || !T.resp.length || !tOver(T)) { setup(); return; }
        var old = load(), tk = tday(), W = tFinal(T), L = W.L, N = { lv: L, sd: W.S }; settle(N); var open = AREAS.filter(function(a) { return isWide(N, a[0]); });
        LV_PASS = (old && old.pass) || passLevel();
        var f = T.f || {}, exam = parseYmd(f.exam) && f.exam > tk ? f.exam : getSetting('examDate', ''), min = MINS.indexOf(f.min) >= 0 ? f.min : 45;
        if (!(parseYmd(exam) && exam > tk)) { setup(); return; }
        var hasOld = !!(old && old.on), P = { start: hasOld && old.start <= tk && old.start < exam ? old.start : tk, exam: exam, min: min, minWe: 0, mockDow: 0, rest: [], mode: 'auto', lv: L };
        var m = splitOf(P), by = AREAS.slice().sort(function(a, b) { return L[a[0]] - L[b[0]]; }), what = { k: '読み方のクイズ', v: 'クイズ', g: '新しい文型とクイズ', r: 'レベルに合う文章' };
        var over = function(low) { return by.every(function(a) { return (low && isWide(N, a[0]) ? span(L[a[0]], W.S[a[0]])[0] : L[a[0]]) >= LV_PASS; }); }, ok = over(1), near = over(0);
        show('<div class="pg-head"><h2>実力チェックの結果</h2><button class="pg-act sp-back">もどる</button></div>' +
            '<div class="stat-card"><div class="sp-big"><span>いまのレベル</span><b>' + allSay(N) + '<small> / 50</small></b></div></div>' +
            '<div class="stats-group-head">分野ごと</div><div class="stat-card">' + levelHtml(N) +
            '<p class="sp-note">たての線は合格の目安（レベル' + LV_PASS + '：模擬試験で' + PASS + '%ほどになるレベル）です。' + (ok ? 'どの分野も目安をこえています。' : near ? 'どの分野も目安のあたりか、それより上です。' : 'いちばん伸ばすのは <b>' + by[0][1] + '</b>、つぎに <b>' + by[1][1] + '</b> です。') + 'レベルは、正解した問題のむずかしさできまります。' + (W.kept ? '' : 'あるレベルになるには、それに近いむずかしさの問題に2問は正解していることが必要です。') + '' + (W.kept ? 'これまでの答えも合わせて出しています。' : '') + ((T.pri || {}).say && !(old && old.sd) ? 'JLPTの成績（' + T.pri.say + '）も合わせて出しています。' : '') + (open.length ? '「' + lvSay(N, open[0][0]) + '」のような幅は、まだはっきりしていないしるしです。毎日の答えで、ひとつの数字になっていきます。' : '') + '</p></div>' +
            '<div class="stats-group-head">1日' + min + '分の分けかた</div><div class="stat-card"><div class="sp-ev"><b>単語帳</b><span>' + Math.min(CARD_MIN, min) + '分・毎日のカード</span></div>' +
            by.map(function(a) { return '<div class="sp-ev"><b>' + a[1] + '</b><span>' + (m[a[0]] ? '約' + m[a[0]] + '分・' : '') + what[a[0]] + '</span></div>'; }).join('') +
            '<p class="sp-note">教材はアプリがえらびます。レベルは、毎日の答えと模擬試験で上がり下がりします。</p></div>' +
            '<button class="practice-btn sp-take">この道ではじめる</button>');
        on('.sp-back', function() { setup(); });
        on('.sp-take', function() {
            var Q = hasOld ? old : newPlan(old);
            Q.start = P.start; if (Q.days[tk]) delete Q.days[tk].t;
            Q.on = 1; Q.v = 1; Q.exam = exam; Q.min = min; Q.minWe = 0; Q.rest = []; Q.mockDow = 0; Q.mode = 'auto'; if (!Array.isArray(Q.books)) Q.books = [];
            Q.lv = L; Q.lv0 = { k: L.k, v: L.v, g: L.g, r: L.r }; Q.sd = W.S; Q.sdDay = tk; Q.wide = N.wide; delete Q.lvT; Q.lvAt = Q.lvFrom = Date.now(); Q.lvMock = 0; Q.pass = LV_PASS; Q.deck = deckById(f.deck) ? f.deck : autoDeck(L.v); Q.tUsed = Object.keys(T.used).slice(-200);
            save(Q); setExamDate(exam); tDrop(); form = null;
            page('today');
        });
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
        var TT = tLoad(), tf = (TT && TT.f) || {}, hasLv = !!(old && old.lv);
        var F = form || (form = { mode: hasOld ? (old.mode === 'auto' ? 'auto' : 'self') : 'auto', exam: parseYmd(tf.exam) && tf.exam > tk ? tf.exam : parseYmd(cur) && cur > tk ? cur : days[0], min: MINS.indexOf(tf.min) >= 0 ? tf.min : old && MINS.indexOf(old.min) >= 0 ? old.min : 45, minWe: old && WE_MINS.indexOf(old.minWe) >= 0 ? old.minWe : 0,
            deck: old && deckById(old.deck) ? old.deck : defaultDeck(), books: old && Array.isArray(old.books) ? old.books.slice() : defaultBooks(), mockDow: old ? mockDow(old) : 0, rest: old && Array.isArray(old.rest) ? old.rest.slice() : [] });
        if (F.other === undefined) F.other = days.indexOf(F.exam) < 0;
        var dows = [1, 2, 3, 4, 5, 6, 0], chips = function(attr, list, label) { return list.map(function(v) { return '<button class="gx-qs-chip" data-' + attr + '="' + v + '" aria-pressed="false">' + label(v) + '</button>'; }).join(''); };
        show('<div class="pg-head"><h2>合格への道</h2><button class="pg-act sp-back">もどる</button></div>' +
            '<p class="sp-lead">試験日までの毎日の分を、このアプリの学習から組みます。つくりかたをえらんでください。あとから変えられます。</p>' +
            '<div class="gx-qs-types sp-modes" role="group" aria-label="つくりかた"><button class="gx-qs-type" data-mode="auto" aria-pressed="false"><b>おまかせ</b><span>実力チェックの結果から、教材と1日の量をアプリがきめます</span></button>' +
            '<button class="gx-qs-type" data-mode="self" aria-pressed="false"><b>自分で組む</b><span>単語帳、教材、休む日、模擬試験の日を自分でえらびます</span></button></div>' +
            '<div class="gx-qs-set sp-set">' +
            '<div class="gx-qs-h" id="sp-le">試験日</div><div class="gx-qs-grid" role="group" aria-labelledby="sp-le">' + days.map(function(k) { var d = parseYmd(k); return '<button class="gx-qs-chip" data-e="' + k + '" aria-pressed="false">' + md(d) + '<i>' + d.getFullYear() + '年</i></button>'; }).join('') +
            '<button class="gx-qs-chip" data-e="" aria-pressed="false">ほかの日<i>えらぶ</i></button></div>' +
            '<div class="sp-other" hidden><input type="date" class="sp-date" aria-label="試験日" min="' + dateKey(addDays(today, 1)) + '"></div>' +
            '<div class="gx-qs-h" id="sp-lm">1日の時間</div><div class="gx-qs-grid n5" role="group" aria-labelledby="sp-lm">' + chips('m', MINS, function(m) { return m + '分'; }) + '</div>' +
            '<div class="gx-qs-h sp-so" id="sp-lw">土日の時間</div><div class="gx-qs-grid n4 sp-so" role="group" aria-labelledby="sp-lw">' + chips('w', WE_MINS, function(m) { return m ? m + '分' : '同じ'; }) + '</div>' +
            '<div class="gx-qs-h sp-so" id="sp-lr">休む日</div><div class="gx-qs-grid n7 sp-so" role="group" aria-labelledby="sp-lr">' + chips('r', dows, function(d) { return WEEK.charAt(d); }) + '</div>' +
            (mockLibs().length ? '<div class="gx-qs-h sp-so" id="sp-lk">模擬試験の日</div><div class="gx-qs-grid n7 sp-so" role="group" aria-labelledby="sp-lk">' + chips('k', dows, function(d) { return WEEK.charAt(d); }) + '</div>' : '') +
            '<div class="gx-qs-h sp-dk" id="sp-ld">単語帳</div><div class="sp-dk"><select class="sp-deck" aria-labelledby="sp-ld">' + WORD_DECKS.map(function(d) { return '<option value="' + d.id + '">' + escapeHtml(d.title) + '（' + d.words.length.toLocaleString() + '語）</option>'; }).join('') + '</select></div>' +
            '<div class="gx-qs-h sp-so" id="sp-lb">教材</div><div class="sp-so"><button class="sp-pick" aria-labelledby="sp-lb"><span>' + escapeHtml(booksLabel(F.books)) + '</span><i>えらぶ<i class="go" aria-hidden="true"></i></i></button></div>' +
            '</div><div class="stats-group-head" style="margin-top:20px">この計画</div><div class="stat-card" id="sp-prev"></div>' +
            '<button class="practice-btn sp-save"></button><button class="practice-btn sub sp-retest" hidden>実力チェックをやりなおす</button>' +
            (hasOld ? '<button class="practice-btn sub sp-off">計画をやめる</button>' : ''));
        var other = quizContainer.querySelector('.sp-other'), dateIn = quizContainer.querySelector('.sp-date'), deckSel = quizContainer.querySelector('.sp-deck'), saveB = quizContainer.querySelector('.sp-save');
        deckSel.value = F.deck; if (F.other) dateIn.value = F.exam;
        var sync = function() {
            quizContainer.querySelectorAll('.sp-set .gx-qs-chip').forEach(function(b) {
                var has = function(a) { return b.hasAttribute('data-' + a); }, v = function(a) { return b.getAttribute('data-' + a); };
                gidxPressed(b, has('e') ? (F.other ? v('e') === '' : v('e') === F.exam) : has('m') ? +v('m') === F.min : has('w') ? +v('w') === F.minWe : has('r') ? F.rest.indexOf(+v('r')) >= 0 : +v('k') === F.mockDow);
            });
            other.hidden = !F.other;
            var auto = F.mode === 'auto', retest = quizContainer.querySelector('.sp-retest');
            quizContainer.querySelectorAll('.sp-modes .gx-qs-type').forEach(function(b) { gidxPressed(b, b.getAttribute('data-mode') === F.mode); });
            quizContainer.querySelectorAll('.sp-set .sp-so').forEach(function(el) { el.hidden = auto; });
            quizContainer.querySelectorAll('.sp-set .sp-dk').forEach(function(el) { el.hidden = auto && !hasLv; });          // (おまかせ picks the first word book from the levels; after that it can be changed here)
            saveB.textContent = auto && !hasLv ? (TT && TT.resp.length && tOver(TT) ? '実力チェックの結果へ' : TT && TT.resp.length ? '実力チェックのつづきへ' : '実力チェックへ') : hasOld ? 'この計画に変える' : 'この計画ではじめる';
            if (retest) { retest.hidden = !(auto && hasLv); retest.textContent = TT && TT.resp.length ? (tOver(TT) ? '実力チェックの結果へ' : '実力チェックのつづきへ') : '実力チェックをやりなおす'; }
            var ok = !!parseYmd(F.exam) && F.exam > tk, prev = document.getElementById('sp-prev');
            saveB.disabled = !ok;
            if (!ok) { prev.innerHTML = '<p class="sp-note" style="margin:0">試験日をえらんでください。</p>'; return; }
            var P = { start: hasOld && old.start <= tk && old.start < F.exam ? old.start : tk, exam: F.exam, min: F.min, deck: F.deck, mockDow: auto ? 0 : F.mockDow, rest: auto ? [] : F.rest, mode: F.mode }, s = spans(P), hasMock = mockLibs().length > 0, dn = WEEK.charAt(P.mockDow) + '曜';
            prev.innerHTML = s.map(function(x) {
                return '<div class="sp-ev sp-ph"><span class="sp-ph-h"><b>' + phaseName(x) + '</b><span>' + md(parseYmd(x.from)) + '〜' + md(parseYmd(x.to)) + '</span></span><span class="sp-ph-s">' + (auto ? AUTO_KINDS[x.k] : KINDS[x.k][1]) + '</span></div>';
            }).join('') + '<div class="sp-ev"><b>' + mdw(parseYmd(P.exam)) + '</b><span>JLPT N1・あと' + gap(tk, P.exam) + '日</span></div>' +
                '<p class="sp-note">' + (hasMock ? '模擬試験は' + dn + 'です。' + (auto ? '' : 'はじめの' + dn + 'に1回、そのあと') + '4週に1回、第' + ((s.filter(function(x) { return x.k === 'real'; })[0] || {}).no || s.length) + '期は毎週。' : '') +
                (auto ? (hasLv ? '' : '単語帳と') + '問題はアプリがえらびます。' : planBooks({ books: F.books }, 'r').length ? '' : '教材に読解の本をえらぶと、読解の日が入ります。') + '聴解はこのアプリにありません。別に時間をとってください。</p>';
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
        quizContainer.querySelectorAll('.sp-modes .gx-qs-type').forEach(function(b) { b.addEventListener('click', function() { F.mode = b.getAttribute('data-mode'); sync(); }); });
        var toTest = function(fresh) {
            var T = (!fresh && tLoad()) || tNew();
            if (!T.resp.length && !T.cur && old && Array.isArray(old.tUsed)) old.tUsed.forEach(function(k) { T.used[k] = 1; });          // (taken again: none of the questions of the last time)
            T.f = { exam: F.exam, min: F.min, deck: hasLv ? F.deck : '' }; tSave(T); testIntro();
        };
        on('.sp-retest', function() { toTest(!(TT && TT.resp.length)); });          // (one left in the middle is taken up again; its first page offers to begin again)
        dateIn.addEventListener('change', function() { F.exam = dateIn.value || ''; sync(); });
        deckSel.addEventListener('change', function() { F.deck = deckSel.value; });
        on('.sp-pick', function() { chooser(); });
        on('.sp-back', function() { form = null; if (active()) page(); else returnHome(); });
        on('.sp-save', function() {
            if (F.mode === 'auto' && !hasLv) { toTest(false); return; }          // (the plan is made when the result of the 実力チェック is taken)
            var P = hasOld ? old : newPlan(old);
            if (!hasOld && hasLv) { P.lv0 = null; ['lv', 'lv0', 'lvFrom', 'lvAt', 'lvMock', 'sd', 'sdDay', 'wide', 'lvT', 'pass'].forEach(function(k) { if (old[k]) P[k] = old[k]; }); }          // (a plan made again after one was stopped: the levels it had)
            if (!hasOld || !(P.start <= tk) || !(P.start < F.exam)) P.start = tk;
            if (P.days[tk]) delete P.days[tk].t;          // today's list is made again (what was done stays done)
            P.on = 1; P.exam = F.exam; P.min = F.min; P.books = F.books.slice(); P.v = 1; P.mode = F.mode;
            if (F.mode === 'auto') { P.minWe = 0; P.mockDow = 0; P.rest = []; P.deck = deckById(F.deck) ? F.deck : autoDeck(P.lv.v); if (!P.lvAt) P.lvAt = P.lvFrom = Date.now(); }
            else { P.minWe = F.minWe; P.deck = F.deck; P.mockDow = F.mockDow; P.rest = F.rest.slice(); }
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
    // ---------- 開発者メニュー › 難易度: the 難度 (0–100) of each question beside its 難易度, and the two banks as lists of their own ----------
    // The app calls devList at the end of its own list (one line there). Every 教材 row gets 「難度 N」 after its place, and two more tabs list
    // the questions of the 文字・語彙 bank and of the 文型 bank (what the 実力チェック asks) by kind: hardest first, easiest first, or those
    // whose 難度 stands furthest from their 難易度 first. Each list can be searched: words (of the question, its place and number, the word or
    // the 文型), a range of 難度, and what the list adds (with or without a 難度, 難易度, N1 / N2). A bank list draws at most DV_MAX rows.
    var dv = { tab: '', kind: 'y', sort: 'hi', wait: 0, q: '', lo: '', hi: '', st: 'all', mk: 'all', nl: 'all', t: 0 }, DV_MAX = 2000;
    var DV_NOTE = '難度は0〜100（本試験の問題とくらべた位置。35・65・90が難易度2・3・4・5の境目）。';
    // a 文章の文法: its 難度 is the mean of its blanks', so passages stand closer together than single questions; its 難易度 is cut among the real papers' passages (pc)
    function dvPassNote() { var c = (META || META0).pc; return c && c.length === 4 ? '文章の文法の難度は空欄の平均で、難易度は本試験の文章とくらべて決めます（難度 ' + c.map(function(v) { return Math.round(v); }).join('・') + ' が難易度2・3・4・5の境目）。' : ''; }
    function dvBand(m) { return m < 35 ? 2 : m <= 65 ? 3 : m <= 90 ? 4 : 5; }
    function dvSel(cls, opts, cur, label) { return '<select class="' + cls + '" aria-label="' + label + '">' + opts.map(function(o) { return '<option value="' + o[0] + '"' + (String(o[0]) === String(cur) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select>'; }
    function dvStyle() {
        if (document.getElementById('dv-style')) return;
        var st = document.createElement('style'); st.id = 'dv-style';
        st.textContent = '.dv-find{flex-wrap:wrap;align-items:center}.dv-find input{min-width:0;padding:8px;border:1px solid var(--border-light);border-radius:8px;background:var(--surface);color:var(--text-main);font:inherit;font-size:0.85rem}' +
            '.dv-find .dv-q{flex:1 1 100%}.dv-find .dv-n{flex:0 0 4.4em;width:4.4em}.dv-find .dv-rg{display:flex;align-items:center;gap:6px;font-size:0.85rem;color:var(--text-sub)}.dv-find select{flex:1 1 0}.dv-info{font-size:0.75rem;color:var(--text-sub);margin:0 0 10px}';
        document.head.appendChild(st);
    }
    // the search fields: words, a range of 難度, and what the list adds (more selects); under them a line that says what was found
    function dvFindHtml(hint, extra) {
        return '<div class="df-filters dv-find"><input class="dv-q" type="search" placeholder="さがす（' + hint + '）" aria-label="さがす">' +
            '<span class="dv-rg">難度 <input class="dv-n dv-lo" type="number" min="0" max="100" inputmode="numeric" placeholder="0" aria-label="難度の下限">〜<input class="dv-n dv-hi" type="number" min="0" max="100" inputmode="numeric" placeholder="100" aria-label="難度の上限"></span>' + extra + '</div><div class="dv-info" aria-live="polite"></div>';
    }
    function dvBind(box, run) {
        var later = function() { clearTimeout(dv.t); dv.t = setTimeout(run, 250); };
        [['.dv-q', 'q'], ['.dv-lo', 'lo'], ['.dv-hi', 'hi']].forEach(function(p) { var el = box.querySelector(p[0]); el.value = dv[p[1]]; el.addEventListener('input', function() { dv[p[1]] = el.value; later(); }); });
        [['.dv-st', 'st'], ['.dv-mk', 'mk'], ['.dv-nl', 'nl']].forEach(function(p) { var el = box.querySelector(p[0]); if (el) el.addEventListener('change', function() { dv[p[1]] = el.value; run(); }); });
    }
    function dvTest() {          // (words and range as one test of a row: its 難度 or -1, and its text when asked for)
        var q = dv.q.trim().toLowerCase(), lo = dv.lo === '' ? null : +dv.lo, hi = dv.hi === '' ? null : +dv.hi;
        return function(m, text) { if ((lo !== null || hi !== null) && (m < 0 || (lo !== null && m < lo) || (hi !== null && m > hi))) return false; return !q || text().indexOf(q) >= 0; };
    }
    function devList(v, again) {
        if (!META) { if (!dv.wait) { dv.wait = 1; metaLoad(function() { dv.wait = 0; if (META && v.classList.contains('active')) again(); }); } return; }
        dv.tab = ''; dvStyle();
        var M = META.q || {}, X = (META.x || {}).q || {}, isQ = typeof df === 'undefined' || df.mode === 'q', rows = isQ ? [].slice.call(v.querySelectorAll('.df-row[data-id]')) : [];
        rows.forEach(function(row) {
            var id = row.dataset.id, m = M[id], meta = row.querySelector('.df-meta'); row._m = m >= 0 ? m : -1; row._x = !!X[id];
            if (meta) meta.insertAdjacentHTML('beforeend', '　<b class="df-md">難度 ' + (X[id] ? '—（答えを確認中）' : m >= 0 ? m : '—') + '</b>');
        });
        var filters = v.querySelector('.df-filters');
        if (isQ && filters && !v.querySelector('.dv-find')) {
            filters.insertAdjacentHTML('afterend', dvFindHtml('語・文・教材・#番号', dvSel('dv-st', [['all', 'すべて'], ['has', '難度あり'], ['none', '難度なし'], ['x', '答えを確認中']], dv.st, '難度のあるなし')));
            var info = v.querySelector('.dv-info'), cnt = v.querySelector('.df-count'), total = cnt ? (cnt.textContent.split('/')[1] || '') : '';
            var run = function() {
                var ok = dvTest(), n = 0, sum = 0, k = 0;
                rows.forEach(function(row) {
                    var show = (dv.st === 'all' || (dv.st === 'has' ? row._m >= 0 : dv.st === 'x' ? row._x : row._m < 0 && !row._x)) && ok(row._m, function() { return row._t || (row._t = row.textContent.toLowerCase()); });
                    row.style.display = show ? '' : 'none'; if (show) { n++; if (row._m >= 0) { sum += row._m; k++; } }
                });
                info.textContent = '該当 ' + n + '問' + (k ? '・難度の平均 ' + Math.round(sum / k) + '（' + k + '問）' : '') + '。' + DV_NOTE + dvPassNote();
                if (cnt) cnt.textContent = n + ' /' + total;
            };
            dvBind(v, run); run();
        }
        var tabs = v.querySelector('.df-tabs'); if (!tabs || tabs.querySelector('[data-b]')) return;
        tabs.insertAdjacentHTML('beforeend', '<button data-b="w">語彙</button><button data-b="g">文型</button>');
        tabs.querySelectorAll('[data-b]').forEach(function(b) { b.addEventListener('click', function() { dv.tab = b.dataset.b; dv.kind = dv.tab === 'w' ? 'y' : 'f'; devBank(v, again); }); });
    }
    function devBank(v, again) {
        var body = v.querySelector('.rp-body'), W = dv.tab === 'w', tab = dv.tab; dvStyle();
        body.innerHTML = '<div class="df-note">読み込み中…</div>';
        var draw = function(failed) {
            if (dv.tab !== tab || !v.classList.contains('active')) return;
            if (failed) { body.innerHTML = '<div class="df-note">読み込めませんでした。</div>'; return; }
            var MT = META || META0, rows = [], kinds = W ? ['y', 'b', 'i', 'u'] : ['f', 'c', 'p'], name = W ? vqKindName : function(k) { return gidxKindName(k === 'f' ? 'cloze' : k === 'c' ? 'comp' : 'pass'); };          // (the app's names of the kinds: 穴うめ, 文の組み立て, 文章の文法)
            // a row: 難易度, 難度 or -1, what it is (html), the sentence (html), N level (1, 2; 0 for a 文型), its text for searching (made when first asked for)
            if (W) vqBank.list.forEach(function(x) { if (x.t === dv.kind) rows.push([x.d, MT.w[x.k] >= 0 ? MT.w[x.k] : -1, (x.lv === 2 ? 'N2' : 'N1') + '・' + escapeHtml(x.c.word), vqSentence(x, true), x.lv === 2 ? 2 : 1, '']); });
            else if (dv.kind === 'p') (gidxPass || []).forEach(function(p) {          // (a passage: its own 難度, under it the 難度 of each blank and how the passage begins; searched by its whole text)
                var m = MT.p[p.title], bl = (MT.pb || {})[p.title];
                rows.push([p.d, m >= 0 ? m : -1, escapeHtml(p.title), '空欄ごとの難度　' + (bl ? bl.join('・') : '—') + '<br>' + escapeHtml(p.t.replace(/¶/g, '').replace(/^[　\s]+/, '').slice(0, 42)) + '…', 0, (p.title + ' ' + p.t + ' ' + (bl || []).join(' ')).toLowerCase()]);
            });
            else gidxE.forEach(function(e) { (gidxBankAll(e, dv.kind) || []).forEach(function(x) {
                var key = dv.kind === 'f' ? x[1] : x[1] + x.slice(2, 6).join('') + x[6], m = MT[dv.kind][fnv(key)];
                rows.push([x[0], m >= 0 ? m : -1, escapeHtml(e.n), dv.kind === 'f' ? escapeHtml(x[1]).replace('（　　）', '<u>' + escapeHtml(x[2]) + '</u>') : escapeHtml((x[1] || '') + ' ' + x.slice(2, 6).join(' / ') + ' ' + (x[6] || '')), 0, '']);
            }); });
            var pcut = !W && dv.kind === 'p' && MT.pc && MT.pc.length === 4 ? MT.pc : null, gap = function(r) { return r[1] < 0 ? -1 : pcut ? Math.abs((r[1] < pcut[0] ? 1 : r[1] < pcut[1] ? 2 : r[1] <= pcut[2] ? 3 : r[1] <= pcut[3] ? 4 : 5) - r[0]) : Math.abs(dvBand(r[1]) - Math.max(2, r[0])); }, unit = !W && dv.kind === 'p' ? '編' : '問';          // (a passage's mark is cut among passages: pc)
            body.innerHTML = '<div class="df-tabs"><button data-m="q">問題</button><button data-m="p">文章</button><button data-b="w"' + (W ? ' class="on"' : '') + '>語彙</button><button data-b="g"' + (W ? '' : ' class="on"') + '>文型</button></div>' +
                '<div class="df-filters">' + dvSel('dv-kind', kinds.map(function(k) { return [k, escapeHtml(name(k))]; }), dv.kind, '問題の種類') + dvSel('dv-sort', [['hi', '難度が高い順'], ['lo', '難度が低い順'], ['gap', '難易度との差が大きい順']], dv.sort, '並べ方') + '</div>' +
                dvFindHtml(W ? '語・文' : '文型・文', dvSel('dv-mk', [['all', '難易度すべて'], [1, '難易度1'], [2, '難易度2'], [3, '難易度3'], [4, '難易度4'], [5, '難易度5']], dv.mk, '難易度') + (W ? dvSel('dv-nl', [['all', 'N1・N2'], [1, 'N1'], [2, 'N2']], dv.nl, 'レベル') : '')) + '<div class="dv-list"></div>';
            var list = body.querySelector('.dv-list'), info = body.querySelector('.dv-info'), cnt = v.querySelector('.df-count'), tmp = document.createElement('div');
            var fill = function() {
                var ok = dvTest(), sum = 0, n = 0;
                var hit = rows.filter(function(r) { return (dv.mk === 'all' || r[0] === +dv.mk) && (!W || dv.nl === 'all' || r[4] === +dv.nl) && ok(r[1], function() { if (!r[5]) { tmp.innerHTML = r[2] + ' ' + r[3]; r[5] = tmp.textContent.toLowerCase(); } return r[5]; }); });
                hit.sort(dv.sort === 'lo' ? function(a, b) { return (a[1] < 0) - (b[1] < 0) || a[1] - b[1]; } : dv.sort === 'gap' ? function(a, b) { return gap(b) - gap(a) || b[1] - a[1]; } : function(a, b) { return b[1] - a[1]; });
                hit.forEach(function(r) { if (r[1] >= 0) { sum += r[1]; n++; } });
                info.textContent = (W ? '文字・語彙クイズ' : '文型クイズ') + 'の問題。該当 ' + hit.length + unit + (n ? '・難度の平均 ' + Math.round(sum / n) : '') + (hit.length > DV_MAX ? '・はじめの' + DV_MAX + unit + 'を表示' : '') + '。左の数字は難易度（1〜5）。' + (unit === '編' && dvPassNote() ? dvPassNote() : DV_NOTE);
                list.innerHTML = hit.slice(0, DV_MAX).map(function(r) {
                    return '<details class="df-row" style="--lv:' + DIFF_COLORS[Math.max(1, Math.min(5, r[0])) - 1] + '"><summary><span class="df-lv">' + r[0] + '</span><span class="df-main"><span class="df-meta">' + r[2] + '　<b class="df-md">難度 ' + (r[1] >= 0 ? r[1] : '—') + '</b></span><div class="df-q">' + r[3] + '</div></span></summary></details>';
                }).join('');
                if (cnt) cnt.textContent = Math.min(DV_MAX, hit.length) + ' / ' + rows.length + unit;
            };
            list.addEventListener('click', function(e) { if (e.target.closest && e.target.closest('summary')) e.preventDefault(); });          // (nothing to open under a bank row)
            body.querySelectorAll('[data-m]').forEach(function(b) { b.addEventListener('click', function() { dv.tab = ''; if (typeof df !== 'undefined') df.mode = b.dataset.m; again(); }); });
            body.querySelectorAll('[data-b]').forEach(function(b) { b.addEventListener('click', function() { if (dv.tab === b.dataset.b) return; dv.tab = b.dataset.b; dv.kind = dv.tab === 'w' ? 'y' : 'f'; devBank(v, again); }); });
            body.querySelector('.dv-kind').addEventListener('change', function(e) { dv.kind = e.target.value; devBank(v, again); });
            body.querySelector('.dv-sort').addEventListener('change', function(e) { dv.sort = e.target.value; fill(); });
            dvBind(body, fill); fill(); body.scrollTop = 0;
        };
        metaLoad(function() { if (W) vqLoad(draw); else gramLoad(function() { gidxLoad(draw); }); });
    }
    // ---------- 開発者メニュー › レベル: what each level from 1 to 50 means, from the same sums the plan is made with ----------
    // A level is chosen with the line at the top (or by a tap on one of your own); everything under it follows: how often a question of each
    // 難易度 is answered right (pOk), what the app's 模擬試験 would come out at, the round levels side by side, a question of each area at that
    // level, what おまかせ changes and at which level, and how far one answer moves the level.
    var lx = { th: 0, b: null, seed: {} }, LX_B = [14, 24, 34, 44, 54], LX_N = ['やさしい（N2程度）', 'ややかんたん', 'N1標準', 'むずかしい', 'とてもむずかしい'];
    // [level, area, what comes from there on]
    var LX_CH = [[16, 'g', '新しい文型と文型クイズが、N3中心からN2中心になる'], [22, 'v', 'すすめる単語帳が、N2からN1になる（まだ使っている単語帳がないとき）'], [26, 'g', '新しい文型と文型クイズが、N1中心になる'],
        [28, 'r', '短い文章だけでなく、中くらいの文章も出る'], [36, 'r', '長い文章・統合理解・情報検索も出る'], [40, 'g', '文型クイズの穴うめと組み立てが、「むずかしい」以上だけになる']];
    function lxMock(th) {          // the share of the questions of a 模擬試験 answered right at a level, in %: of the tests taken, else of all (as passLevel)
        if (!lx.b || lx.m !== !!META) { lx.b = []; lx.m = !!META; var ids = Object.keys(mockHist).filter(function(id) { return Array.isArray(mockHist[id]) && mockHist[id].length > 0; }); (ids.length ? ids : mockLibs().map(function(l) { return l.id; })).forEach(function(id) { mockItems(id).forEach(function(it) { if (areaOf(it.q.type)) lx.b.push(lvQ(it.q, it.blank)); }); }); }
        return Math.round(lx.b.reduce(function(n, b) { return n + pOk(th, b); }, 0) / (lx.b.length || 1) * 100);
    }
    function lxPct(th, b) { return Math.round(pOk(th, b) * 100); }
    function lxStyle() {
        if (document.getElementById('lx-style')) return;
        var st = document.createElement('style'); st.id = 'lx-style';
        st.textContent = '.lx,.lx *{font-variant-numeric:tabular-nums}.lx{--ai:#24507f;--shu:#c0392b;--kei:#dcdfe4;--mn:var(--mincho,serif);color:var(--text-main);font-size:.88rem;line-height:1.7}html.dark .lx{--ai:#8fb8e6;--shu:#ef8a7c;--kei:#363b44}' +
            '#lv-view .rp-body{padding-top:0}.lx p{margin:0}.lx .u{color:var(--text-sub)}.lx h3{margin:0 0 8px;font:bold 1.02rem/1.5 var(--mn)}.lx section{padding:18px 0 16px;border-top:1px solid var(--kei)}' +
            '.lx-top{position:sticky;top:0;z-index:2;padding:14px 0 10px;background:var(--bg-paper)}.lx-now{display:flex;align-items:baseline;justify-content:space-between}.lx-now span{font:.95rem var(--mn)}.lx-now b{margin:0 0 0 8px;font:3rem/1 var(--mn);letter-spacing:-.02em}.lx-now span:last-child b{margin:0 2px 0 8px;font-size:1.6rem}' +
            '.lx input[type=range]{-webkit-appearance:none;appearance:none;display:block;width:100%;height:40px;margin:4px 0 0;padding:0;background:none;cursor:pointer}.lx input::-webkit-slider-runnable-track{height:2px;background:linear-gradient(90deg,var(--ai) var(--at),var(--kei) var(--at))}.lx input::-webkit-slider-thumb{-webkit-appearance:none;width:20px;height:20px;margin-top:-9px;border:0;border-radius:50%;background:var(--ai)}.lx input::-moz-range-track{height:2px;background:var(--kei)}.lx input::-moz-range-thumb{width:20px;height:20px;border:0;border-radius:50%;background:var(--ai)}' +
            '.lx-tk{position:relative;height:18px;margin:-6px 10px 0;font-size:.72rem;color:var(--text-sub)}.lx-tk span{position:absolute;transform:translateX(-50%);white-space:nowrap}' +
            '.lx button{margin:0;padding:6px 0;border:0;background:none;font:inherit;color:var(--ai);cursor:pointer;-webkit-tap-highlight-color:transparent}.lx-me{display:grid;grid-template-columns:repeat(5,1fr);padding:2px 0 10px}.lx-me small{grid-column:1/-1;font-size:.76rem;color:var(--text-sub)}.lx-me button{font-size:.8rem;line-height:1.5;text-align:center;color:var(--text-main)}.lx-me button b{display:block;font:1.35rem/1.2 var(--mn);color:var(--ai)}' +
            '.lx-say{font:1rem/1.85 var(--mn)}.lx-say b{font:bold 1em var(--mn)}' +
            '.lx-ba{display:grid;grid-template-columns:auto 1fr 3em;gap:0 12px;align-items:center}.lx-ba>span{padding:5px 0;white-space:nowrap}.lx-ba>span:nth-child(3n){text-align:right;font:1.05rem var(--mn)}.lx-ba>div{position:relative;height:6px;background:var(--kei)}.lx-ba i{display:block;height:100%;background:var(--ai);transition:width .18s}.lx-ba u{position:absolute;top:-4px;width:1.5px;height:14px;background:var(--shu);transition:left .18s}' +
            '.lx-nt{margin-top:8px!important;font-size:.78rem;line-height:1.65;color:var(--text-sub)}.lx-nt i{display:inline-block;width:1.5px;height:11px;margin:0 6px 0 1px;background:var(--shu);vertical-align:-1px}' +
            '.lx table{width:100%;border-collapse:collapse;font-size:.86rem}.lx th{padding:4px 0;font-weight:normal;font-size:.76rem;color:var(--text-sub);text-align:right}.lx th:first-child,.lx td:first-child{text-align:left}.lx td{padding:9px 0;border-top:1px solid var(--kei);text-align:right;font-family:var(--mn);font-size:1rem}.lx tr[data-v]{cursor:pointer}.lx tr.on td{color:var(--ai);font-weight:bold}.lx tr.ps td{color:var(--shu)}.lx td small{margin-left:8px;font-size:.74rem}' +
            '.lx-q{padding:12px 0;border-top:1px solid var(--kei)}.lx-q:first-of-type{border-top:0;padding-top:2px}.lx-q .h{display:flex;justify-content:space-between;align-items:baseline;gap:12px;font-size:.78rem;color:var(--text-sub)}.lx-q .h span{text-align:right}.lx-q .h b{flex:none;font:bold .95rem var(--mn);color:var(--text-main)}.lx-q .s{margin:4px 0;font:1rem/1.9 var(--mn)}.lx-q .s *{font-family:var(--mn)}.lx-q .o{font-size:.84rem;line-height:1.8;color:var(--text-sub)}.lx-q .o b{color:var(--ai)}' +
            '.lx-ch{display:grid;grid-template-columns:2.2em 2.6em 1fr;gap:0 8px;padding:8px 0;border-top:1px solid var(--kei);align-items:baseline;color:var(--text-sub);opacity:.62}.lx-ch.on{color:var(--text-main);opacity:1}.lx-ch b{font:1.15rem/1.4 var(--mn)}.lx-ch.on b{color:var(--ai)}.lx-ch span:nth-child(2){font-size:.78rem}';
        document.head.appendChild(st);
    }
    // a question of an area whose level is nearest to th (one of the nearest twenty, another at every 別の問題)
    function lxPick(list, th, a) {
        var l = list.map(function(x) { return [Math.abs(x[0] - th), x]; }).sort(function(p, q) { return p[0] - q[0]; }).slice(0, 20);
        return l.length ? l[(lx.seed[a] || 0) % l.length][1] : null;
    }
    function lxFair(lv, d, n) { return Math.abs(lv - lvOf(n || 1, d)) <= 6; }          // (its 難度 and its 難易度 say the same: an example that is not puzzling)
    function lxPlain(h) { var t = document.createElement('div'); t.innerHTML = String(h || '').replace(/<rt>[\s\S]*?<\/rt>|<rp>[\s\S]*?<\/rp>/g, ''); return t.textContent.replace(/\s+/g, ' ').trim(); }
    function lxOpts(right, others) { return '<p class="o"><b>' + escapeHtml(right) + '</b>　' + others.map(escapeHtml).join('　') + '</p>'; }
    function lxQuestion(a, th) {
        var hit, x;
        if (a === 'k' || a === 'v') {
            if (!vqBank) return null;
            if (!lx['L' + a]) lx['L' + a] = vqBank.list.filter(function(c) { return a === 'k' ? c.t === 'y' : c.t === 'b' || c.t === 'i'; }).map(function(c) { return [lvWord(c), c]; }).filter(function(c) { return lxFair(c[0], c[1].d, c[1].lv); });
            hit = lxPick(lx['L' + a], th, a); if (!hit) return null; x = hit[1];
            return [hit[0], x.d, vqKindName(x.t), '<p class="s">' + vqSentence(x, false) + '</p>' + lxOpts(x.opts[0], x.opts.slice(1))];
        }
        if (a === 'g') {
            if (!gidxE) return null;
            if (!lx.Lg) { lx.Lg = []; gidxE.forEach(function(e) { (gidxBankAll(e, 'f') || []).forEach(function(s) { var b = lvSent(e, 'f', s[1], s[0]); if (lxFair(b, s[0], e.lv)) lx.Lg.push([b, s, e]); }); }); }
            hit = lxPick(lx.Lg, th, a); if (!hit) return null; x = hit[1];
            return [hit[0], x[0], gidxKindName('cloze') + '・' + hit[2].n, '<p class="s">' + escapeHtml(x[1]) + '</p>' + lxOpts(x[2], x.slice(3, 6))];
        }
        if (!lx.Lr) lx.Lr = readGroups().filter(function(g) { var d = diffOf(g.qs[0]); return g.plain && !g.no && g.kind !== 'search' && d && lxFair(g.lv, d[0]); }).map(function(g) { return [g.lv, g]; });
        hit = lxPick(lx.Lr, th, a); if (!hit) return null; x = hit[1].qs[0];
        var s = lxPlain(x.passage), d = diffOf(x);
        return [hit[0], d ? d[0] : 3, qTypeName(x), '<p class="s">' + escapeHtml(s.slice(0, 90)) + (s.length > 90 ? '……' : '') + '</p><p class="o">' + escapeHtml(lxPlain(x.sentence).slice(0, 60)) + '</p><p class="o">' + escapeHtml(getLib(x.lib).title) + '・' + escapeHtml(placeLabel(getLib(x.lib), x.week, x.day)) + '・約' + s.length + '字</p>'];
    }
    function lxDraw() {
        var v = document.getElementById('lv-view'), box = v && v.querySelector('.lx'); if (!box) return;
        var th = lx.th, pass = passLevel(), P = active(), auto = P && isAuto(P), at = function(s) { return box.querySelector(s); }, m = lxMock(th), ten = function(b) { return Math.round(pOk(th, b) * 10); };
        if (auto) pass = LV_PASS;
        at('.lx-n').textContent = th; at('.lx-m').textContent = m + '%';
        var r = at('input'); r.value = th; r.style.setProperty('--at', (th - 1) / 49 * 100 + '%'); r.setAttribute('aria-valuetext', 'レベル' + th);
        at('.lx-say').innerHTML = 'N1標準の問題は10問のうち<b>' + ten(34) + '問</b>、むずかしい問題は<b>' + ten(44) + '問</b>ほど正解できる力です。模擬試験（文字・語彙・文法・読解）なら、およそ<b>' + m + '%</b>になります。' +
            (th === pass ? 'ちょうど合格の目安です。' : th > pass ? '合格の目安（レベル' + pass + '）を' + (th - pass) + 'こえています。' : '合格の目安（レベル' + pass + '）まで、あと' + (pass - th) + 'です。');
        at('.lx-ba').innerHTML = LX_B.map(function(b, i) { var p = lxPct(th, b); return '<span>' + LX_N[i] + '</span><div><i style="width:' + p + '%"></i>' + (th > 10 ? '<u style="left:' + lxPct(th - 10, b) + '%"></u>' : '') + '</div><span>' + p + '%</span>'; }).join('');
        at('.lx-gh').style.display = th > 10 ? '' : 'none'; at('.lx-gh b').textContent = th - 10;
        var rows = [10, 20, 30, 40, 50]; if (rows.indexOf(pass) < 0) rows.push(pass); rows.sort(function(x, y) { return x - y; });
        at('tbody').innerHTML = rows.map(function(x) { return '<tr data-v="' + x + '" class="' + (x === th ? 'on' : '') + (x === pass ? ' ps' : '') + '"><td>' + x + (x === pass ? '<small>合格の目安</small>' : '') + '</td><td>' + lxPct(x, 34) + '%</td><td>' + lxPct(x, 44) + '%</td><td>' + lxMock(x) + '%</td></tr>'; }).join('');
        at('.lx-cs').innerHTML = LX_CH.map(function(c) { return '<div class="lx-ch' + (th >= c[0] ? ' on' : '') + '"><b>' + c[0] + '</b><span>' + AREAS.filter(function(a) { return a[0] === c[1]; })[0][1] + '</span><span>' + c[2] + '</span></div>'; }).join('');
        var mv = function(x) { return (Math.round(x * 10) / 10).toFixed(1); };
        at('.lx-mv').innerHTML = [2, 3, 4].map(function(i) { var go = function(ok) { var L = { x: th }, S = { x: 1.5 }; for (var n = 0; n < 10; n++) step(L, S, 'x', LX_B[i], ok, 1); return mv(Math.abs(L.x - th)); }; return '<tr><td>' + LX_N[i] + '</td><td>＋' + go(1) + '</td><td>−' + go(0) + '</td></tr>'; }).join('');
        clearTimeout(lx.t); lx.t = setTimeout(lxDrawQ, 160);
    }
    function lxDrawQ() {
        var v = document.getElementById('lv-view'), box = v && v.querySelector('.lx-qs'); if (!box) return;
        box.innerHTML = AREAS.map(function(a) {
            var q = null; try { q = lxQuestion(a[0], lx.th); } catch (e) {}
            return '<div class="lx-q"><p class="h"><b>' + a[1] + '</b>' + (q ? '<span>' + escapeHtml(q[2]) + '・難易度' + q[1] + '・レベル' + Math.round(q[0]) + '</span>' : '') + '</p>' + (q ? q[3] + '<button data-a="' + a[0] + '">別の問題 ›</button>' : '<p class="o">' + (lx.fail ? '読み込めませんでした。' : '読み込み中…') + '</p>') + '</div>';
        }).join('');
    }
    function levels() {
        var v = document.getElementById('lv-view'), P = active(), auto = P && isAuto(P);
        lxStyle();
        if (!v) {
            v = document.createElement('div'); v.id = 'lv-view'; v.className = 'rp-view df-view'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'レベルのちがい');
            v.innerHTML = '<div class="rp-head"><button class="flash-close" aria-label="閉じる">✕</button><span class="rp-title">レベルのちがい</span></div><div class="rp-body"></div>';
            document.body.appendChild(v);
            v.querySelector('.flash-close').addEventListener('click', function() { v.classList.remove('active'); });
            v.addEventListener('input', function(e) { if (e.target.type === 'range') { lx.th = +e.target.value; lxDraw(); } });
            v.addEventListener('click', function(e) {
                var b = e.target.closest('[data-v],[data-a]'); if (!b) return;
                if (b.dataset.a) { lx.seed[b.dataset.a] = (lx.seed[b.dataset.a] || 0) + 1; lxDrawQ(); } else { lx.th = +b.dataset.v; lxDraw(); }
            });
        }
        if (!lx.th) lx.th = auto ? lvAll(P.lv) : passLevel();
        var tick = function(n, c) { return '<span' + (c ? ' class="' + c + '"' : '') + ' style="left:' + (n - 1) / 49 * 100 + '%">' + n + '</span>'; };
        v.querySelector('.rp-body').innerHTML = '<div class="lx"><div class="lx-top"><p class="lx-now"><span>レベル<b class="lx-n"></b></span><span>模擬試験で<b class="lx-m"></b></span></p>' +
            '<input type="range" min="1" max="50" step="1" aria-label="レベル"><div class="lx-tk" aria-hidden="true">' + [1, 10, 20, 30, 40, 50].map(function(n) { return tick(n); }).join('') + '</div></div>' +
            (auto ? '<p class="lx-me"><small>いまのレベル（タップでその説明）</small>' + [['', 'ぜんたい', lvAll(P.lv)]].concat(AREAS.map(function(a) { return [a[0], a[1], lvR(P, a[0])]; })).map(function(x) { return '<button data-v="' + x[2] + '"><b>' + x[2] + '</b>' + x[1] + '</button>'; }).join('') + '</p>' : '') +
            '<section><p class="lx-say"></p></section>' +
            '<section><h3>正解できる割合</h3><div class="lx-ba"></div><p class="lx-nt lx-gh"><i></i>10下のレベル（<b></b>）では、ここまで</p><p class="lx-nt">四択なので、まったく分からなくても25%は当たります。自分とちょうど同じレベルの問題は、10問のうち6問ほど正解できます。</p></section>' +
            '<section><h3>くらべる</h3><table><thead><tr><th>レベル</th><th>N1標準</th><th>むずかしい</th><th>模擬試験</th></tr></thead><tbody></tbody></table><p class="lx-nt">合格の目安は、模擬試験で' + PASS + '%ほどになるレベルです。' + (Object.keys(mockHist).length ? '受けた模擬試験の問題から計算しています。' : '') + 'アプリの中の目安で、JLPTが決めたものではありません。聴解は入っていません。</p></section>' +
            '<section><h3>このくらいの問題</h3><div class="lx-qs"></div></section>' +
            '<section><h3>おまかせで変わること</h3><div class="lx-cs"></div><p class="lx-nt">漢字と語彙は、いつもレベルにいちばん近い問題から出ます。1日の時間は、合格の目安から遠い分野ほど多くなります。</p></section>' +
            '<section><h3>10問でどれだけ動くか</h3><table><thead><tr><th>問題</th><th>10問とも正解</th><th>10問とも不正解</th></tr></thead><tbody class="lx-mv"></tbody></table><p class="lx-nt">はじめのレベルは実力チェックで決まります。そのあとは、文型クイズ、文字・語彙クイズ、教材と今日の復習の答えで動きます。答えがたまるほどレベルはたしかになり、動く幅は小さくなります。今日の復習や「もう一度」で解いた問題は、はじめて解いた問題の3割だけ数えます。模擬試験の答えは、ふだんより大きく数えます。単語帳のカードとチューターでは動きません。</p>' +
            (auto && P.cal && P.cal.length ? '<p class="lx-nt">模擬試験の予想と結果：' + P.cal.map(function(c) { return md(new Date(c.t)) + '　予想' + c.pred + '%・結果' + c.real + '%'; }).join('、') + '</p>' : '') + '</section></div>';
        v.classList.add('active'); v.querySelector('.rp-body').scrollTop = 0;
        lx.fail = 0; lxDraw(); syncNavHistory();
        var again = function() { if (v.classList.contains('active')) lxDraw(); };
        metaLoad(function() { lx.Lk = lx.Lv = lx.Lg = lx.Lr = null; again(); });
        vqLoad(function(f) { if (f) lx.fail = 1; again(); });
        gramLoad(function() { gidxLoad(function(f) { if (f) lx.fail = 1; again(); }); });
    }

    return { home: home, day: day, levels: levels, isOpen: isOpen, close: function() { returnHome(); }, left: left, opened: opened, result: result, devList: devList };
})();
