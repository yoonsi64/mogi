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

`.githooks/pre-commit` runs the same check on every commit; turn it on in a clone with `git config core.hooksPath .githooks`.

A book's lesson can carry its word table: `sheet: { t: title, g: [{ h: group heading, r: [[word HTML, meaning], ...], n: note }] }` on the part in `LIBRARIES` (`units[].parts[]`). It is shown above that lesson's questions, open on the first one (see `partSheetHtml` in `app.*.js`; ドリル&模試 テーマ別ミニ特訓講座 uses it).

Where a book's questions came from a different printing than the user's own copy, the ids are listed in `tools/sources/` (for 20日で合格 N1: `20nichi-n1-watermark.json`), so those questions can be checked or replaced when the user's pages arrive. A day tag may hold `|` to break a long saying onto two lines in its day box (`'三つ子の|魂百まで'`); the `|` is removed everywhere else.
