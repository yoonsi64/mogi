// The badges as medals: a blank in the metal of the level (art/medals-*.webp) with the badge's emoji in the middle.
// <badge-medal e="emoji" k="1…5 | once | none" [ring n="next level" f="0…1"]> paints itself when it comes on screen, with the way to the
// next level as a ring round it. Every emoji is measured first, so that all stand exactly in the middle and look equally large.
(function() {
    var SRC = 'art/medals-f6e34305.webp', Z = 300, ORDER = ['none', '1', '2', '3', '4', '5', 'once'], ready = null, sheet = null, seen = {};
    // the ring towards a level: that level's colour, from light to deep
    var RING = { 1: ['#c9704a', '#8c3b1c'], 2: ['#b4bcc5', '#7b858f'], 3: ['#f6d23a', '#d29d06'], 4: ['#2fb8b0', '#0a7a76'], 5: ['#9adbfa', '#3d9fe2'] };
    // a fine line of the medal's own metal round the emoji, as round the enamel of a pin: lit from the upper left like the medal
    var LINE = { 1: ['#f3c3a4', '#9c4c2a', '#4f200f'], 2: ['#ffffff', '#c3c7cc', '#6f757c'], 3: ['#fff6bd', '#e2b93a', '#8a6410'], 4: ['#ffffff', '#c6cccb', '#636b6b'], 5: ['#ffffff', '#dff3ff', '#7ec0ea'], once: ['#fff0b8', '#d2aa48', '#7a5514'], none: ['#f0f1f3', '#bfc3c8', '#84898f'] };
    function load() {
        return ready || (ready = new Promise(function(ok, no) { var im = new Image(); im.onload = function() { sheet = im; ok(); }; im.onerror = function(e) { ready = null; no(e); }; im.src = SRC; }));
    }
    function emoji(e) {
        if (seen[e]) return seen[e];
        var P = 220, cv = document.createElement('canvas'), x; cv.width = cv.height = P; x = cv.getContext('2d', { willReadFrequently: true });
        x.font = '150px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, P / 2, P / 2);
        var d = x.getImageData(0, 0, P, P).data, l = P, t = P, r = 0, b = 0, n = 0, X, Y, far = 0;
        for (Y = 0; Y < P; Y++) for (X = 0; X < P; X++) if (d[(Y * P + X) * 4 + 3] > 60) { n++; if (X < l) l = X; if (X > r) r = X; if (Y < t) t = Y; if (Y > b) b = Y; }
        var cx = (l + r + 1) / 2, cy = (t + b + 1) / 2;
        for (Y = t; Y <= b; Y++) for (X = l; X <= r; X++) if (d[(Y * P + X) * 4 + 3] > 60) far = Math.max(far, (X - cx) * (X - cx) + (Y - cy) * (Y - cy));
        return seen[e] = { cv: cv, cx: cx, cy: cy, size: .62 * Math.sqrt(far) + .38 * Math.sqrt(n / Math.PI) * 1.12 };
    }
    function paint(el) {
        var box = el.clientWidth || 64, dpr = Math.min(3.5, window.devicePixelRatio || 1), S = Math.round(box * dpr), cv = document.createElement('canvas'), x = cv.getContext('2d');
        var k = el.getAttribute('k'), n = el.getAttribute('n'), f = +el.getAttribute('f') || 0, ring = el.hasAttribute('ring'), r = S / 2;
        cv.width = cv.height = S; x.imageSmoothingQuality = 'high';
        if (ring && n) {
            var lw = S * .042, rr = r - lw / 2 - S * .004, cols = RING[n], gr;
            x.lineWidth = lw; x.strokeStyle = 'rgba(128,140,154,.24)'; x.beginPath(); x.arc(r, r, rr, 0, 7); x.stroke();
            if (f > .012) {
                gr = x.createLinearGradient(0, 0, S, S);
                cols.forEach(function(c, i) { gr.addColorStop(i / (cols.length - 1), c); });
                x.strokeStyle = gr; x.lineCap = f < 1 ? 'round' : 'butt'; x.beginPath(); x.arc(r, r, rr, -Math.PI / 2, -Math.PI / 2 + 2 * Math.PI * Math.min(1, f)); x.stroke();
            }
        }
        var w = S * (ring ? .80 : .94), o = (S - w) / 2, off = k === 'none';
        if (off) x.globalAlpha = .5; else { x.shadowColor = 'rgba(18,24,34,.34)'; x.shadowBlur = S * .028; x.shadowOffsetY = S * .012; }
        x.drawImage(sheet, ORDER.indexOf(k) * Z, 0, Z, Z, o, o, w, w);
        x.shadowColor = 'transparent';
        // the emoji
        var m = emoji(el.getAttribute('e')), z = w * .28 / m.size, P = m.cv.width * z, t = document.createElement('canvas'), q = t.getContext('2d'), T = t.width = t.height = Math.ceil(w), px = T / 2 - m.cx * z, py = T / 2 - m.cy * z, lineW = w * .014;
        q.imageSmoothingQuality = 'high';
        {
            for (var a = 0; a < 20; a++) q.drawImage(m.cv, px + Math.cos(a * Math.PI / 10) * lineW, py + Math.sin(a * Math.PI / 10) * lineW, P, P);
            q.globalCompositeOperation = 'source-in'; var lg = q.createLinearGradient(T * .22, T * .18, T * .78, T * .82); LINE[k].forEach(function(c, i) { lg.addColorStop(i / 2, c); }); q.fillStyle = lg; q.fillRect(0, 0, T, T); q.globalCompositeOperation = 'source-over';
        }
        q.drawImage(m.cv, px, py, P, P);
        if (off) { x.filter = 'grayscale(1)'; x.globalAlpha = .55; } else { x.shadowColor = 'rgba(10,10,14,.60)'; x.shadowBlur = w * .032; x.shadowOffsetX = w * .014; x.shadowOffsetY = w * .022; }
        x.drawImage(t, (S - T) / 2, (S - T) / 2);
        el.textContent = ''; el.appendChild(cv);
        if (box >= 50) gleam(el, k);
    }
    // 金・プラチナ gleam: every few seconds a soft band of light passes over the page, and each medal catches it as it goes by (one light for
    // all, so they follow each other from the upper left). ダイヤ sparkles as a cut stone does when the light moves:
    // whole facets light up and go dark (the same stone, traced under five other lights, fading into each other), and the brightest one throws a glint.
    // Only while on screen; not at all where the device asks for less motion.
    var EVERY = 7, calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    var lit = 'IntersectionObserver' in window && new IntersectionObserver(function(es) {
        es.forEach(function(e) {
            var g = e.target; if (!g.isConnected) { lit.unobserve(g); return; }
            if (e.isIntersecting && g.className.indexOf('gleam') === 0) { var r = e.boundingClientRect; g.firstChild.style.animationDelay = (((r.left + scrollX) + (r.top + scrollY) * .6) / 620 % EVERY - performance.now() / 1000 % EVERY - EVERY).toFixed(2) + 's'; }
            g.classList.toggle('on', e.isIntersecting);
        });
    });
    function gleam(el, k) {
        if (calm || !lit || !(k >= 3)) return;
        var g = document.createElement('span'), at = el.querySelector('.bb-f');
        if (+k === 5) {
            // every badge starts at another moment, so that no two flash together
            var seed = 0; (el.getAttribute('c') || el.getAttribute('e') || '').split('').forEach(function(c) { seed = (seed * 31 + c.charCodeAt(0)) % 9973; });
            var start = seed % 90 / 10, order = [0, 3, 1, 4, 2];
            g.className = 'stone' + (el.hasAttribute('ring') || at ? '' : ' big');
            for (var j = 0; j < 5; j++) {
                var i = document.createElement('i'), when = -start + j * 1.8;
                i.style.cssText = 'background-image:url(' + (at ? 'art/bookspark-56e44599.webp' : 'art/sparkle-651f526b.webp') + ');background-position:' + order[j] * 25 + '% 0;animation-delay:' + (when - 9).toFixed(1) + 's'; g.appendChild(i);
                if (j % 2) continue;
                var b = document.createElement('b'), p = at ? [[99, 6 + seed % 23], , [1, 40 + seed % 37], , [20 + seed % 61, 99.5]][j] : [[87.8,77.0],[92.9,34.4],[16.3,82.0],[60.6,95.2],[67.3,6.8]][order[j]];
                b.style.cssText = 'background-image:url(art/flare-c6b15776.webp);left:' + p[0] + '%;top:' + p[1] + '%;animation-delay:' + (when - 8.75).toFixed(1) + 's'; g.appendChild(b);
            }
        } else { g.className = 'gleam'; g.appendChild(document.createElement('i')); }
        (at || el).appendChild(g); lit.observe(g);
    }
    // a few at a time, so that the page never stops for them
    var line = [], going = false;
    function next() {
        var t = performance.now();
        while (line.length && performance.now() - t < 12) { var el = line.shift(); if (el.isConnected) paint(el); }
        if (line.length) requestAnimationFrame(next); else going = false;
    }
    function due(els) { load().then(function() { line = line.concat(els); if (!going) { going = true; next(); } }, function() { els.forEach(function(el) { el.textContent = el.getAttribute('e'); }); }); }   // no picture (never opened online yet): the plain emoji
    var see = 'IntersectionObserver' in window && new IntersectionObserver(function(es) {
        var d = es.filter(function(e) { return e.isIntersecting; }).map(function(e) { see.unobserve(e.target); return e.target; });
        if (d.length) due(d);
    }, { rootMargin: '300px' });
    // <book-badge c="book id" k="1…5 | none" [ring f="0…1"]>: a book's badge is its own cover, whole and in colour, in a slim frame of the level's
    // metal (ダイヤ: cut stone); with ring, a thin bar under it shows how much of the book is done.
    function book(el) {
        el.innerHTML = '<span class="bb-f">' + (window.badgeCover ? badgeCover(el.getAttribute('c')) : '') + '</span>' + (el.hasAttribute('ring') ? '<span class="bb-bar"><i style="width:' + (+el.getAttribute('f') || 0) * 100 + '%"></i></span>' : '');
        if (el.clientWidth >= 50) gleam(el, el.getAttribute('k'));
    }
    var seeB = 'IntersectionObserver' in window && new IntersectionObserver(function(es) { es.forEach(function(e) { if (e.isIntersecting) { seeB.unobserve(e.target); book(e.target); } }); }, { rootMargin: '400px' });
    customElements.define('book-badge', class extends HTMLElement {
        connectedCallback() { if (!this.firstChild) { if (seeB) seeB.observe(this); else book(this); } }
        disconnectedCallback() { if (seeB) seeB.unobserve(this); }
    });
    customElements.define('badge-medal', class extends HTMLElement {
        connectedCallback() { if (!this.firstChild) { if (see) see.observe(this); else due([this]); } }
        disconnectedCallback() { if (see) see.unobserve(this); }
    });
})();
