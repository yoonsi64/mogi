// モギ offline helper.
// The page itself (index.html) is always asked for fresh, so updates show right away; the big script and style
// files carry a fingerprint in their names and never change once published, so they are kept on the device and
// served from there, and only re-downloaded when a new version has a new name.
var ASSETS = ["furi.cf36f783.js", "wordja.e78b5535.js", "story.5023cbef.js", "karuta.84e9cf2c.js", "joya.b27bc97d.js", "season.a1a4758d.js", "colloc.0142adb2.js", "traps.d9c86fd6.js", "badgeart.60586450.js", "kankenprac.a5ce6863.js", "hanjastrokes.1a0b52ba.js", "kanjistrokes.9f373bbe.js", "glyphs.d5166e4c.js", "ambience.93936ef4.js", "atmos.edf64384.js", "quiz.fd0f6413.js", "words.11cf81c8.js", "gairai.524ad0e9.js", "compwhy.d516664f.js", "meta.651f965b.js", "readings.ab64b0e0.js", "app.7fd362fb.js", "tworead.047c14d1.js", "studypath.f9a7ed14.js", "metascore.bb2115ee.js", "quizhist.37dff0c5.js", "explain.fab7a170.js", "readex.f2553c54.js", "garden.213f7b7b.js", "gistsync.e1ea2ccd.js", "omikuji.1d4e41e4.js", "opening.2f048875.js", "styles.65e1323e.css", "town.e996b882.js", "wordseg.aecbce52.js", "grampat.835cfba4.js", "gramidx.0bdf11ee.js", "applybank.a235571f.js", "grambank.2e2561ee.js", "grampass.38bd7a88.js", "gramconn.3fe4bba0.js", "wordbank.b78133ac.js", "gramwhy.1afb562c.js", "gramko.52f4f5f0.js", "vocko.5e684281.js", "ttssafe.3624e9c8.js"];
var CACHE = 'mogi-' + ASSETS.join('|').length + '-' + ASSETS.map(function(a) { return a.split('.')[1]; }).join('');
var FINGERPRINTED = /\.[0-9a-f]{8}\.(js|css)$/;
var PREV = 'mogi-prev';           // the files of the version before that have changed since: see 'activate'
var ART = 'mogi-art-1';           // the prints: kept across app updates
self.addEventListener('install', function(e) {
    // a new version: only the files whose name changed are downloaded. A file that is already saved from the version
    // before (same fingerprinted name, so the same content) is copied over from there, so an update that changes one
    // file no longer downloads all of them again (some 8 MB) while the page is loading.
    e.waitUntil(caches.open(CACHE).then(function(c) {
        return caches.keys().then(function(keys) {
            var old = keys.filter(function(k) { return k !== CACHE && k !== ART && /^mogi-/.test(k); });
            return Promise.all(ASSETS.map(function(a) {
                var url = new URL('./' + a, self.location).href;
                return old.reduce(function(p, k) {
                    return p.then(function(hit) { return hit || caches.open(k).then(function(oc) { return oc.match(url); }); });
                }, Promise.resolve(null)).then(function(hit) {
                    if (hit) return c.put(url, hit);
                    return fetch(url).then(function(res) { if (res && res.ok) return c.put(url, res); }).catch(function() {});
                });
            }));
        });
    }).catch(function() {}).then(function() { return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e) {
    // For some minutes after an update the site may still hand out the page of the version before, whose files are gone
    // from it by then (a white screen). So its files stay on the device until the next update.
    e.waitUntil(caches.keys().then(function(keys) {
        var old = keys.filter(function(k) { return k !== CACHE && k !== ART && k !== PREV; });
        if (!old.length) return;
        return caches.delete(PREV).then(function() { return caches.open(PREV); }).then(function(pc) {
            return Promise.all(old.map(function(k) { return caches.open(k).then(function(c) { return c.keys().then(function(rs) {
                return Promise.all(rs.filter(function(r) { var n = new URL(r.url).pathname; return FINGERPRINTED.test(n) && ASSETS.indexOf(n.split('/').pop()) < 0; })
                    .map(function(r) { return c.match(r).then(function(hit) { return hit && pc.put(r, hit); }); }));
            }); }); }));
        }).catch(function() {}).then(function() { return Promise.all(old.map(function(k) { return caches.delete(k); })); });
    }).catch(function() {}).then(function() { return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e) {
    var req = e.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
    if (FINGERPRINTED.test(new URL(req.url).pathname)) {
        // a published file never changes: use the saved copy (or the one of the version before), fetch it once if we don't have it
        e.respondWith(caches.open(CACHE).then(function(c) {
            return c.match(req).then(function(hit) {
                return hit || caches.open(PREV).then(function(pc) { return pc.match(req); }).then(function(was) {
                    return was || fetch(req).then(function(res) {
                        // not there (yet): ask once more past the copies on the way
                        return res && res.ok ? res : fetch(req.url.split('?')[0] + '?r=' + Date.now(), { cache: 'reload' }).then(function(r2) { return r2 && r2.ok ? r2 : res; }, function() { return res; });
                    }).then(function(res) { if (res && res.ok) c.put(req, res.clone()); return res; });
                });
            });
        }));
        return;
    }
    if (/\/art\/[^/]+\.(webp|jpg|woff)$/.test(new URL(req.url).pathname)) {
        // a print: show the saved copy immediately; check the site in the background so a replaced print shows next time
        e.respondWith(caches.open(ART).then(function(c) {
            return c.match(req).then(function(hit) {
                var net = fetch(req, { cache: 'no-cache' }).then(function(res) { if (res && res.status === 200) c.put(req, res.clone()); return res; });
                if (hit) { e.waitUntil(net.catch(function() {})); return hit; }
                return net;
            });
        }));
        return;
    }
    // the page and the icons: the newest from the site, the saved copy when there is no internet
    e.respondWith(
        fetch(req, { cache: 'no-cache' }).then(function(res) {
            if (res && res.status === 200) { var copy = res.clone(); caches.open(CACHE).then(function(c) { return c.put(req.mode === 'navigate' ? req.url.split('?')[0] : req, copy); }).catch(function() {}); }
            return res;
        }).catch(function() {
            return caches.match(req).then(function(hit) { return hit || caches.match('./index.html') || caches.match('./'); });
        })
    );
});
