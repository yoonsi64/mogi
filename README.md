# mogi

## Files

The page loads these scripts in order (index.html); every `name.<hash>.js` is fingerprinted, so a change re-downloads only that file (sw.js keeps unchanged ones from the old cache).

| File | Holds |
|---|---|
| `quiz.*.js` | quotes, `wordDefinitions`, `quizData` (and its pushes, incl. the dictionary add-blocks and the `// ===== Added meanings…` marker), `LIBRARIES` |
| `words.*.js` | `WORD_DECKS`, `KANJI_READINGS`, `WAGARA` |
| `meta.*.js` | `Q_DIFF = /*DIFF*/`, `P_DIFF = /*PDIFF*/`, `MOCK_EX = /*MOCKEX*/` |
| `readings.*.js` | `READING_BOOKS` and every `READINGS[...]` (読解 books) |
| `model3d-*.js` | a 3D model for a reading's figure (`figs[n].model`: file, key, cap, credit; `full`: a full-detail file offered as フル in the viewer), loaded only when opened |
| `gramconn.*.js` | the 接続 questions of the 文型クイズ, loaded with the 文型さくいん. Made from the index's examples by `node tools/gramconn.js --write`, where the patterns, the verbs and the forms offered as wrong are decided by hand; a new pattern, verb or example is left out until it is added there |
| `wordbank.*.js` | the questions of the 文字・語彙クイズ (漢字読み, 文脈規定, 言い換え類義 and 用法 about words of the word books), loaded when that quiz is opened. A row names a card of `WORD_DECKS` by its `id` and adds the wrong choices, the ポイント and the notes; the sentence, readings and Korean are the card's. Its head says how a row is laid out |
| `badgeart.*.js`, `art/medals-*.webp`, `art/bookframes-*.webp` | the badges: a medal is a blank of its level's metal with the badge's emoji drawn on it; a book's badge is its cover in a slim edge of that metal (a new book needs nothing more than its `cover`) |
| `quizhist.*.js` | クイズの履歴 of the 文型クイズ and the 文字・語彙クイズ (`MogiQuizHist`): 最近の結果 on the two setup pages, a quiz opened again, 解いた問題. Its head says what is kept (`jlptGramQuizHist`, `jlptWordQuizHist`) and how. Code, not data, with its own styles: it only defines functions while loading, and app.js calls them in the lines that name `MogiQuizHist` or `Q.hist`, which do nothing without the file |
| `studypath.*.js` | 合格への道 (`MogiStudyPath`): a plan for every day up to the 試験日, made of the app's own modes (the word book's cards, the チューター, the two quizzes, the 教材 chosen, 今日の復習, 模擬試験). With a plan, the 今日 card of ホーム is the plan's day and opens the page: 今日 (today's list; a thing opened from it comes back to it) and 全体 (the road as one bar, the weeks so far, the 模擬試験 taken, what is coming, the pace). A thing is done when the mode's own record says so. Its head says how the days are cut into periods, what a day holds for each 1日の時間, how a day is fitted to what is answered worst, and what is kept (`jlptStudyPath`). Code with its own styles, like `quizhist.*.js`: app.js calls it in the lines that name `MogiStudyPath` |
| `app.*.js` | all the code; runs last and uses the globals above |

The data files are plain globals and run before app.js, so they must not call functions defined in app.js while loading. After editing, re-fingerprint and update the names in index.html and sw.js.

## Adding material

Every question needs more than the question itself. Before committing new material, run

    node tools/check-data.js

It prints `OK` or lists what is missing, and exits with code 1 if anything is. For each question (漢検 questions, which carry their explanation in `note`, are left out) it checks for:

| What | Where |
|---|---|
| a difficulty rating | `Q_DIFF[id]` in `meta.*.js` |
| a rating for every reading passage | `P_DIFF['p' + id]` (one-question passage) or `P_DIFF[group]` in `meta.*.js` |
| a 解説 shown after answering (文字・語彙・文法, and each blank of 文章の文法 as `id_i`) | `EXPLAIN` in `explain.*.js`; 模擬試験 問1〜25 use `MOCK_EX` in `meta.*.js` |
| 読解 help: the passage spans the answer rests on (`hl`, quoted exactly), `why`, and a note per choice | `READ_EX` in `readex.*.js` |

**Word books.** Every card of a book in `WORD_DECKS` (`words.*.js`) also needs its kind of word (品詞): one letter per card in the book's `pos` string, in the order of its `words`. The 四択クイズ and 穴埋め › 選ぶ take their wrong choices only from cards with the same letter: from the book in use first, then from the other books, never from マイ単語帳 (`quizOthers` in `app.*.js`). After adding a book or building one again, run `node tools/word-types.js --write`: cards that had a letter keep it, new ones get one from the other books or from their form, and the ones marked `?` in its list are to be read. The check refuses a book without them.

In 言葉→読み every wrong reading also fits the kana the word shows (衰える: …える); where too few words do, it is made from the readings of other kanji (`quizMade`). A word that has a second right reading, such as 描く (えがく・かく), goes into `QUIZ_ALSO` in `app.*.js`, unless the word books already give both. A meaning never shows its own word in a question (`quizNote`).

**文字・語彙クイズ.** Its questions rest on the cards: after a card's sentence, word or reading is corrected, the check says which rows of `wordbank.*.js` no longer fit it. The questions are written to the level of the real test (公式問題集, 尚岸) and checked by readers who solved both blind; new ones are written the same way: two or three wrong choices a good N2 learner would weigh, near in meaning and of the same field; a sentence that does not give the word away, as long as in the test (文脈規定 about 30 characters, each sentence of 用法 about 29, 言い換え類義 and 漢字読み about 19); in 用法 all four sentences alike in length and in their use of 「、」; no words that are basic or explain themselves. A row ends in its own sentence and its Korean, `[sentence, Korean]`, when the card's is too short or gives the word away; its 難易度 is the one those readers gave the whole question. A wrong word of a 文脈規定 has the answer's part of speech and form, and must be clearly wrong in that sentence; a wrong reading must not be a second right reading of the word. In 言い換え類義 the right choice says the same as the word in that sentence, and each wrong one is noted with a word that it does paraphrase (「無口な」は「寡黙な」の言い換え). In 用法 the card's sentence, or the row's own, is the right one; each wrong sentence, written for the app, is noted with the word that belongs in it, and the asked word must be wrong there in every one of its senses. A question is remembered by its kind and card id.

**難易度 of the questions added to the quiz banks in December 2026** (10,000 in `wordbank.*.js`; 9,553 穴うめ and 447 文の組み立て in `grambank.*.js` with their notes in `gramwhy.*.js` and `compwhy.*.js`; 100 passages in `grampass.*.js`). The grammar questions and the passages were each written from a question a book asks (the pattern it tests and what it is set against), with a sentence of their own. The vocabulary questions ask words of the N1 word books: about half of them words that a book's question asks or offers as a wrong choice, written from that question, the rest from the word's card alone. Every question was then read blind by a panel together with questions of the real papers (公式問題集 第1・2集 and the 尚岸 papers): a solver, a judge who also says whether exactly one choice is right, and a guesser who sees only the four choices. One number comes out of that reading (did the solver miss it, how sure was it, did the judge have to weigh the choices, how many candidates the judge expects to get it right), and the same number for the real questions gives the scale, kind by kind: below the real papers' 35th percentile a question is not added; up to the 65th it is 難易度 3, up to the 90th 4, above that 5. Also left out: a question the judge answers differently from its key or finds a second answer in, one the judge calls far below N1, and, kind by kind, the easiest of those the guesser finds from the choices alone, until that happens no more often than on the real papers. So 難易度 3 here means "as hard as the middle of a real paper", not "easy". Wrong choices are as long and of the same shape as the right one (in a real 文脈規定 the answer is the single longest of the four once in sixty questions).

**The re-rating of 25 December 2026** put two sets on the real papers' scale again. All 1,302 文の組み立て were read a second time, one by one, shuffled together with the 90 of the real papers; and a small character model, trained on the app's texts without the tested sentences, was made to put the pieces of each in order (it manages 28 % of the real ones, 46 % of the textbooks' and 47 % of the quiz's). Both say that the quiz's are easier than the real ones, by different amounts: a question's place in the order comes from the reading, the model and the former 難易度 together, and how many fall into each level is the mean of the two measures. Most were therefore 難易度 2, which only すべて asks; **the same evening 814 of those 990 were written anew**, so that 1,124 of the 1,302 (86 %) are 3 or more, and the other 178 stay as warm-ups. The new ones keep the pattern and have pieces of 5–13 characters that begin with a content word, mostly two or three clauses before nouns that grammar would let change places and only the meaning puts in order. Each was solved with its pieces scrambled among the real ones, and a sentence with a second right order was changed (an adverbial, a を or a は phrase that stands free is what usually makes one: tie each piece to the next). The model puts 24 % of them in order. They have 3 when they are at least as hard as the easiest question that had 3 before (92 % of the real ones are), and 4 or 5 only for as many as the two measures give on average against the real papers. By the reading they are still a little easier than the average real one. The 500 passages written on that day (they had 4 and 5 from their writers) were found to be as hard as the average real passage in two blind samples: they are 3, and 4 where the independent readers had found no blank that is easy at a glance. The 穴うめ came out level with the real papers and kept their 難易度, and so did the vocabulary. A new 文の組み立て that is to be 3 or more needs longer pieces that can be joined in more than one way and a longer sentence (in the real papers about 60 characters, 6 to a piece).

**What is saved of a word book.** Only what the learner changed: `jlptDeck_<id>` holds the cards that differ from the book, each with its `id` and the fields that differ (reviews, an edited word, reading or meaning; `deckPack`, `deckCards` in `app.*.js`). So a card corrected in `words.*.js` is correct on every phone at the next start. Until 2026-12-24 one studied card saved the whole book; such saves can still arrive from an old backup or another device, and their old texts would pass for the learner's own: when a correction concerns a card that was in the app before that day, add its former text to `WORD_DECK_WAS` in the same file. A card's `id` must never change.

**マイ単語帳: what a saved word gets by itself** (`app.*.js`, from `// ---------- 辞書形・読み・意味を自動で` on). A word is saved as it stands in its sentence (引き返した), with its 辞書形 in a field of its own (`dictForm`: 引き返す), never as the first line of the meaning; its Korean meaning in another (`ko`, from the `kr` of the dictionary or the 解説, else a word book), never at the end of the Japanese one; its reading (`sureReadings`: the word books, `r` in `wordDefinitions`, 漢字読み answers, furigana over the whole word, the 読解 books' word lists, else worked out from its 辞書形, never pieced together kanji by kanji); and its meaning (`wordNote`, the surest source first: the question's own note, `wordDefinitions` for the word and then its 辞書形, the 解説 of the question, the books' notes and word lists, the same word written in かな or 漢字). `ownWordsPass` looks through the list a few seconds after every start, so a word saved before the app knew it is filled in later. To give a word a meaning, add it to `wordDefinitions`: `{jp, kr}`, and `r` (in ひらがな) when no word book has the word. The words of the books' sentences that no question, 解説 or word book explains stand in the block `// <text words>` of `quiz.*.js` (word, `jp`, `kr`, `r`; `g`: the general meaning of a word whose entry explains only one pattern or one place, which is what a saved word takes); お店, 寒さ, 進め方, 言える and 咲かせる take theirs from the word they are made of.

`.githooks/pre-commit` runs the same check on every commit; turn it on in a clone with `git config core.hooksPath .githooks`.

### How a question is written

Questions of one type are written the same way in every book, whatever the book's own typography. The check above refuses anything else; `node tools/format.js` lists what is off the standard and `node tools/format.js --write` rewrites it in `quiz.*.js` (then give the file its new fingerprint).

| Type | `sentence` | Choices |
|---|---|---|
| 漢字読み・表記・言い換え類義 | the word in question in `<u>…</u>`, once | four |
| 用法 | the word alone, in `<u>…</u>` | four sentences, the word as it is used there in `<u>…</u>` (the whole inflected form: `<u>ほつれて</u>きた`) |
| 文脈規定・語形成 | one blank `[    ]` (four spaces), no space beside it: `…には[    ]、…`. A space stays only next to `⇔ → ≒ ＝` | four |
| 文法形式 | the same blank; two blanks when the answer has two parts | a two-part choice is `といい / といい` (half-width slash, a space each side) |
| 文の組み立て | three `[  ]` (two spaces) and one `[★]`, one space between slots and between words and a slot, none beside `、。`: `…ついに [  ] [★] [  ] [  ]。` | `fragments` ×4, `correctOrder`, `starIndex` |
| 文章の文法 | paragraphs split by `\n` with no leading `　`; markers `[[1]]`, one space between words and a marker, none beside `、。`; the source last, in `<p class="reading-source">（…）</p>` | `blanks[i].options`; a blank with a second place, `[[5]]` … `[[5b]]`, has `ab: true` and choices written `a／b`, so that each part goes in its own place |
| 読解 | `passage` (paragraphs as `<p>`), the question in `sentence` | four; all end with `。` or none does, unless they are different kinds of phrase. A 〇× statement has two, 合っている and 違っている, with `optPrefix: ['〇', '×']` (kept in this order on screen); a list the book letters a, b, c … has `optPrefix` too |

The blank is `[    ]` in the data only: before it is answered the screen draws it as （　　）, the way the directions name it (`BLANK_HTML` in `app.*.js`; the question screen, the 文型クイズ and the 誤答ノート and ブックマーク lists).

In any type: a scene note before the sentence and a source line under a passage are in full-width parentheses (`（電話で）<br>…`); in a dialogue the speaker's name is plain and `「` follows it directly (`部長「…」<br>安田「…」`); a direction that names the star says `＿★＿`, which the screen draws as the slot's ★ on a short line, as on the test paper (`dirHtml` in `app.*.js`). Books differ in the wording of their directions, in labels, in how many choices a drill has and in how much furigana they print; those are kept as the book has them.

**A reading after は or へ.** The voice is given most furigana words in kana, and right after は or へ it took the two together (主人は目が高い: はめ・が). There a word of `SAY_HA` (`app.*.js`) stays in kanji and any other gets a comma before it. A word that is said wrong there: take it out of the list, or put it in as `kanji:reading`.

**君 after a name.** The voice is given くん for 君 after a name (`KUN_NAME` in `app.*.js`; names in katakana, 〇〇君 and K君 count by themselves), because it often says きみ there. The check stops at a kanji word before 君 that it does not know: add a name to `KUN_NAME`, any other word (主君, 今日君に) to `KUN_NOT` in `tools/check-data.js`. 君 that has furigana is said as the furigana says.

**Furigana: no reading runs into another.** One word is one `<ruby>` with its whole reading, `<ruby>中堅<rt>ちゅうけん</rt></ruby>`, not one `<ruby>` for each kanji (the check refuses that). On screen (`rubyFit` in `app.*.js`) each kanji has its own reading where the readings fit side by side; where they would cross, the word has one reading, centred over it; and two words whose readings are longer than their kanji get a little space between them, never inside a word. In a reading book a word broken at the end of the book's line is written as two `{r|…}`; where the lines run on (横書き) it is one word again (`arLinesJoin`).

**Source lines: no break inside a word.** A source line (`<p class="reading-source">`, the credit line `{>|…}` of a reading book, the source on its 作者 page) that is too long for the screen is broken, best first: between author, title and publisher; at a dash, a space or a 、 inside the title; between phrases. These are never broken: a word and the particle or ending after it, a person's or a publisher's name, a number and its unit (10月, 第5集), a closing `』による）`. It is worked out on screen for the width there is (`srcBreaks`, `srcPlan`, `srcFit` in `app.*.js`), so nothing is written into the data; a `<br>` in a source line (before and after a web address) stays where it is.

**No line begins with 、。」） or ends with 「（.** The browser sees to that in plain text but breaks a line on either side of a box, so wherever a blank's number, an answer or a slot is drawn, the marks beside it are kept on its line (`boxMarks` in `app.*.js`): draw a new kind of box through it.

Answers are saved as the text of the chosen choice. When a choice is respelled (furigana, an underline, spacing, a closing `。`), `rematchAnswer` in `app.*.js` matches saved answers again on the plain text, so respelling is safe; changing the words of a choice is not.

A book's lesson can carry its word table: `sheet: { t: title, g: [{ h: group heading, r: [[word HTML, meaning], ...], n: note }] }` on the part in `LIBRARIES` (`units[].parts[]`). It is shown above that lesson's questions, open on the first one (see `partSheetHtml` in `app.*.js`; ドリル&模試 テーマ別ミニ特訓講座 uses it).

Where a book's questions came from a different printing than the user's own copy, the ids are listed in `tools/sources/` (for 20日で合格 N1: `20nichi-n1-watermark.json`), so those questions can be checked or replaced when the user's pages arrive. A day tag may hold `|` to break a long saying onto two lines in its day box (`'三つ子の|魂百まで'`); the `|` is removed everywhere else.

## How a list page looks

教材, 誤答ノート, ブックマーク, 文型, 単語 and 記録 begin the same way, under the tabs: one line (`pgHead` in `app.*.js`) with what is listed and how many on the left, and on the right what can be chosen there.

- A choice (the shelf, the order, a filter) is a word with ▾ that opens a menu: `pkBtn` makes the button (its name is the menu's title), `pickBind` or `pickOpen` the menu, `pkSay` changes what it says. A filter in force is blue. Every menu is a sheet at the bottom of the screen (`.pk-sheet`): rows of 52px, how many there are on the right, a tick at the one in force; it closes with a choice, a tap above it, a pull downwards, Escape or the phone's Back.
- Something to do there (編集, クイズ, 書き出す, すべて開く) is a blue word: `pg-act`. A switch (覚えた語を隠す) is `pg-tog`.
- No grey boxes, no pills; cards, search boxes and buttons have the same corners (8–10px), and cards stand 8px apart.
- The cards of 漢検 書き取り練習 and 漢字 쓰기 練習 show the level's own page (`hjWall`): every character of it, pale until written, black after ○, red after ×. The 漢字 目錄 is set like a dictionary, in two columns (`hjListRender`).
- 한글 anywhere on the page is marked as Korean by itself (`koText`), so that it is set in one typeface.
- 設定 is such a page too. Its groups are cards folded to one line that says what is set (`SET_SUMS`); a title opens its card, and all are folded again when 設定 is opened anew. In a row, what is chosen is a word with ▾ or, for on and off, a `pg-tog`. The row of buttons (`.seg`) or the `select` behind the word stays in the page, hidden, and the word presses it (`setFaceBuild`), so a new setting is still written as a `.seg` or a `select` with its own listener, and gets its word by itself. A row that another screen points at is shown with `setShowRow`, which opens its group.

## How a card looks

A box that explains or instructs looks the same wherever it is: 教材, the two クイズ, the チューター, 模擬試験, 文型さくいん.

- The 解説 card and the instruction box (`.explain-card`, `.direction-box`, `.rationale-box`) are one frame: a thin box with 10px corners, the page's surface, and a 3px blue edge down the left. Nothing else has that edge.
- Inside a card: a small grey title, then parts divided by hairlines, each under a small grey label (`.explain-sub`, `.gx-key`). No box inside the box, no dashed lines, no coloured fills: what was yours is said by a red label (`.tt-mine`) or the tag あなたの答え.
- The other choices are rows (`eoRow`: `ul.explain-opts.eo`): the number, the word in bold, the note. A choice that is a whole sentence, or a note that begins with the word, has the number only.
- A pattern's details (`gidxDetailHtml`) are written once and look the same in the index, its sheet and the チューター's card; a look-alike pattern is a row with ›.
- The result is a line with a tick or a cross (`.feedback`). The main button is blue with 10px corners (`#next-btn`, `.practice-btn`, `.check-btn`); a second button beside it has a thin outline (`.practice-btn.sub`, `.reset-btn`, `.unsure-btn`).
- The cards of 誤答ノート and ブックマーク follow the list page; your answer and the right one stand under a hairline, the right one in green.
