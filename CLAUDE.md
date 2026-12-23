# Notes for Claude

## Adding a book, a test or new questions

A question is not finished until it has everything the app shows for it: a difficulty rating (Q_DIFF / P_DIFF), a 解説 (EXPLAIN, or MOCK_EX for 模擬試験 問1〜25, one per blank for 文章の文法) and, for 読解, READ_EX help. These live in separate files (meta, explain, readex), so they are easy to miss.

- Run `node tools/check-data.js` before every commit that adds material; it must print `OK`. The pre-commit hook in `.githooks` runs it too (`git config core.hooksPath .githooks` in a new clone).
- When checking that new material "follows the conventions", run the check as part of it, and compare against an earlier book of the same series across all files, not only quiz.*.js.
- The same check refuses a question that is not written the way its type is written everywhere (blank, slots, underlines, spacing): see README.md › How a question is written. `node tools/format.js --write` rewrites what can be rewritten; then re-fingerprint quiz.*.js.
- See README.md › Adding material for what goes where.
