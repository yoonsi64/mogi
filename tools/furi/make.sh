#!/bin/sh
# tools/furi/make.sh <a clone of github.com/takuyaa/kuromoji.js> <an empty work folder>: makes furi.new.js there (about 15 minutes, 400 MB). Needs node and python3.
# corp.js: the texts of the app that can stand on a 解説 card, and the readings the app already has · tok.js: cut and read by kuromoji.js · stem.py, fix.py (the
# corrections: rules, counters, single kanji), marks.py: a reading for every run of kanji · count.py: how often · build.py: the shortest keys with which the
# longest match reads all of it · emit.py: the file. Then: copy it over furi.*.js, re-fingerprint, node tools/check-data.js.
set -e
H=$(cd "$(dirname "$0")" && pwd); cd "$2"
node "$H/corp.js"; node "$H/tok.js" "$1"; python3 "$H/stem.py"; python3 "$H/marks.py"; python3 "$H/count.py" > /dev/null; python3 "$H/build.py"
python3 "$H/emit.py" furi.new.js "$(ls "$H"/../../app.*.js | grep -v orig | head -1)"
