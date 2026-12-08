# mogi

## Files

The page loads these scripts in order (index.html); every `name.<hash>.js` is fingerprinted, so a change re-downloads only that file (sw.js keeps unchanged ones from the old cache).

| File | Holds |
|---|---|
| `quiz.*.js` | quotes, `wordDefinitions`, `quizData` (and its pushes, incl. the dictionary add-blocks and the `// ===== Added meanings…` marker), `LIBRARIES` |
| `words.*.js` | `WORD_DECKS`, `KANJI_READINGS`, `WAGARA` |
| `meta.*.js` | `Q_DIFF = /*DIFF*/`, `P_DIFF = /*PDIFF*/`, `MOCK_EX = /*MOCKEX*/` |
| `readings.*.js` | `READING_BOOKS` and every `READINGS[...]` (読解 books) |
| `app.*.js` | all the code; runs last and uses the globals above |

The data files are plain globals and run before app.js, so they must not call functions defined in app.js while loading. After editing, re-fingerprint and update the names in index.html and sw.js.
