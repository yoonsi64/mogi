// モギ offline helper.
// The page itself (index.html) is always asked for fresh, so updates show right away; the big script and style
// files carry a fingerprint in their names and never change once published, so they are kept on the device and
// served from there, and only re-downloaded when a new version has a new name.
var ASSETS = ["story.5023cbef.js", "karuta.c02cfc84.js", "joya.bd23e972.js", "colloc.0142adb2.js", "traps.d9c86fd6.js", "badgeart.60586450.js", "kankenprac.a5ce6863.js", "hanjastrokes.1a0b52ba.js", "kanjistrokes.9f373bbe.js", "glyphs.d5166e4c.js", "ambience.b10e0dbf.js", "atmos.92fc37cc.js", "quiz.fd0f6413.js", "words.11cf81c8.js", "gairai.4ce8e4d2.js", "compwhy.d516664f.js", "meta.651f965b.js", "readings.ab64b0e0.js", "app.dee63ee1.js", "tworead.047c14d1.js", "studypath.28ec4fde.js", "metascore.bb2115ee.js", "quizhist.1e8317c5.js", "explain.fab7a170.js", "readex.f2553c54.js", "garden.26c04ae0.js", "gistsync.cbedb9a0.js", "omikuji.606efe25.js", "opening.a40b72dd.js", "styles.b4dcfe1e.css", "town.53aa548d.js", "wordseg.aecbce52.js", "grampat.835cfba4.js", "gramidx.0bdf11ee.js", "applybank.a235571f.js", "grambank.2e2561ee.js", "grampass.38bd7a88.js", "gramconn.3fe4bba0.js", "wordbank.1501fbe9.js", "gramwhy.1afb562c.js", "gramko.52f4f5f0.js", "vocko.5e684281.js", "ttssafe.3624e9c8.js"];
var CACHE = 'mogi-' + ASSETS.join('|').length + '-' + ASSETS.map(function(a) { return a.split('.')[1]; }).join('');
var FINGERPRINTED = /\.[0-9a-f]{8}\.(js|css)$/;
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
    e.waitUntil(caches.keys().then(function(keys) {
        return Promise.all(keys.filter(function(k) { return k !== CACHE && k !== ART; }).map(function(k) { return caches.delete(k); }));
    }).then(function() { return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e) {
    var req = e.request;
    if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
    if (FINGERPRINTED.test(new URL(req.url).pathname)) {
        // a published file never changes: use the saved copy, fetch it once if we don't have it
        e.respondWith(caches.open(CACHE).then(function(c) {
            return c.match(req).then(function(hit) {
                return hit || fetch(req).then(function(res) { if (res && res.ok) c.put(req, res.clone()); return res; });
            });
        }));
        return;
    }
    if (/\/art\/[^/]+\.(webp|jpg)$/.test(new URL(req.url).pathname)) {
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
            if (res && res.status === 200) { var copy = res.clone(); caches.open(CACHE).then(function(c) { return c.put(req, copy); }).catch(function() {}); }
            return res;
        }).catch(function() {
            return caches.match(req).then(function(hit) { return hit || caches.match('./index.html') || caches.match('./'); });
        })
    );
});
