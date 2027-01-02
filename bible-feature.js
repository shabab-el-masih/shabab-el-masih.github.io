/* ==========================================================================
   bible-feature.js  —  وحدة "الكتاب المقدس" لبرنامج شباب المسيح
   نسخة 1.0  ·  ملف واحد مستقل · من غير أي اعتماد على باقي البرنامج
   --------------------------------------------------------------------------
   الاستخدام:
     var f = BibleFeature.create({
        mount: document.getElementById('bible-slot'),
        getBible: function(){ return Promise.resolve(BIB); },   // بيانات الكتاب
        theme: 'day'                                            // أو 'night'
     });
     f.init();                      // يبني الواجهة ويحمّل البيانات
     f.render({book:0,chapter:1});  // يفتح سفر/أصحاح
     f.cleanup();                   // يوقف الصوت ويفرّغ المكان

   البيانات (getBible): مصفوفة من [معرّف, الاسم, الأصحاحات]
     الأصحاحات = [ [ "آية ١", "آية ٢", ... ], ... ]
     النص بيتعرض زي ما هو بالحرف — الوحدة مش بتغيّر ولا بتولّد نص.
   ========================================================================== */
(function (root) {
  'use strict';

  var VERSION = '1.0';

  /* ---------- أدوات ---------- */
  var AR = function (x) { return String(x).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  function esc(t) {
    return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function norm(t) {
    return String(t || '')
      .replace(/[\u064B-\u065F\u0670\u0640]/g, '')
      .replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ').trim();
  }
  function nowTok() { return 'bb' + (++nowTok.n); }
  nowTok.n = 0;

  var COLORS = ['#fff3a0', '#c8f2c2', '#bfe3ff', '#ffd3e0', '#e5d0ff'];

  var CSS = [
    '.bbf{--bb-bg:#FFF8DE;--bb-card:#FFFDF2;--bb-ink:#09204A;--bb-line:#C9A648;--bb-sub:#5b6b8c;--bb-accent:#C9A648;--bb-on:#09204A;',
    ' direction:rtl;text-align:right;font-family:inherit;color:var(--bb-ink);box-sizing:border-box;position:relative}',
    '.bbf.bbf-night{--bb-bg:#0e1424;--bb-card:#101a33;--bb-ink:#FFF8DE;--bb-line:#C9A648;--bb-sub:#c9cde0;--bb-accent:#d4a017;--bb-on:#09204A}',
    '.bbf *{box-sizing:border-box}',
    '.bbf .bbf-bar{display:flex;gap:8px;align-items:center;height:52px;min-height:52px;max-height:52px}',
    'html body #scr .bbf .bbf-bar .bbf-b, html body #scr .bbf .bbf-bar .bbf-c{flex:1 1 0!important;min-width:0!important;width:auto!important;max-width:none!important;font-size:15px!important;padding:0 8px!important;text-align:right!important}',
    '.bbf select,.bbf input[type=search]{flex:1 1 0;min-width:0;height:44px;border:2px solid var(--bb-line);border-radius:12px;',
    ' background:var(--bb-card);color:var(--bb-ink);font:inherit;font-size:15px;font-weight:700;padding:0 10px}',
    '.bbf .bbf-b{flex:1 1 auto;min-width:0;height:44px;min-height:44px;border:2px solid var(--bb-line);border-radius:12px;background:var(--bb-card);color:var(--bb-ink);font:inherit;font-weight:800;font-size:16px;padding:0 10px;cursor:pointer}',
    '.bbf .bbf-btn{height:44px;min-height:44px;border:2px solid var(--bb-line);border-radius:12px;background:var(--bb-card);',
    ' color:var(--bb-ink);font:inherit;font-size:15px;font-weight:800;padding:0 12px;white-space:nowrap;cursor:pointer}',
    '.bbf .bbf-btn.bbf-pri{background:var(--bb-accent);color:var(--bb-on)}',
    '.bbf .bbf-acts{display:flex;gap:8px;align-items:center;height:48px;min-height:48px;max-height:48px;margin-top:6px}',
    '.bbf .bbf-acts .bbf-btn{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis}',
    '.bbf .bbf-acts .bbf-listen{flex:1.5 1 0}',
    '.bbf .bbf-acts .bbf-notes{flex:1.2 1 0}',
    '.bbf .bbf-auto{display:inline-flex;align-items:center;gap:6px;height:44px;font-size:14px;font-weight:800;color:var(--bb-sub);white-space:nowrap}',
    '.bbf .bbf-body{min-height:var(--bb-reserve,60vh);padding-bottom:var(--bb-safe,96px)}',
    '.bbf .bbf-card{background:var(--bb-card);border:2px solid var(--bb-line);border-radius:14px;padding:12px;margin:0 0 10px}',
    '.bbf .bbf-sm{font-size:14px;font-weight:700;color:var(--bb-sub);line-height:1.7}',
    '.bbf .bbf-h{font-size:18px;font-weight:900;margin:0 0 6px;text-align:center}',
    '.bbf .bbf-tx{font-size:21px;line-height:2.1}',
    'html body #scr .bbf .bbf-tx, html body #scr .bbf .bbf-tx p{text-align:right!important}',
    '.bbf .bbf-tx p{margin:6px 0;cursor:pointer}',
    '.bbf .bbf-tx p sup{color:var(--bb-accent);font-weight:800;font-size:.7em;margin-inline-end:4px}',
    '.bbf .bbf-note{font-size:14px;line-height:1.7;margin-top:4px;border-inline-end:3px solid var(--bb-line);padding:4px 8px;color:var(--bb-sub)!important;background:rgba(201,166,72,.14);border-radius:6px;display:block}',
    '.bbf .bbf-nv{display:flex;gap:8px}',
    '.bbf .bbf-nv .bbf-btn{flex:1 1 0}',
    '.bbf .bbf-row{display:flex;gap:8px;align-items:center;justify-content:space-between;font-size:14px;font-weight:800;color:var(--bb-sub)}',
    '.bbf .bbf-dot{display:inline-block;width:13px;height:13px;border-radius:50%;border:1px solid #999;vertical-align:-2px}',
    '.bbf .bbf-sheet{position:fixed;inset:0;z-index:9990;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;padding:12px}',
    '.bbf .bbf-sheet>div{width:100%;max-width:520px;background:var(--bb-card);border:2px solid var(--bb-line);border-radius:16px;padding:12px;color:var(--bb-ink)}',
    '.bbf .bbf-sheet .bbf-btn{width:100%;margin-top:8px}',
    '.bbf .bbf-sheet .bbf-2{display:flex;gap:8px;margin-top:8px}',
    '.bbf .bbf-sheet .bbf-2 .bbf-btn{flex:1 1 0;margin-top:0}',
    '.bbf textarea{width:100%;min-height:110px;border:2px solid var(--bb-line);border-radius:12px;padding:10px;font:inherit;font-size:17px;',
    ' line-height:1.8;background:var(--bb-bg);color:var(--bb-ink);resize:vertical}',
    '.bbf .bbf-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}',
    '.bbf .bbf-chip{width:38px;height:38px;border-radius:50%;border:1px solid #999;cursor:pointer;padding:0}',
    '.bbf .bbf-chip.bbf-on{border:3px solid var(--bb-ink)}',
    '.bbf .bbf-hit{cursor:pointer}',
    '.bbf .bbf-hl{outline:3px solid var(--bb-accent);outline-offset:2px;border-radius:8px}',
    '.bbf .bbf-empty{padding:18px;text-align:center}'
  ].join('\n');

  /* ---------- الصوت ---------- */
  function makeSpeaker(opt) {
    var token = 0, pending = null, current = null, vcTries = 0;
    function stop() {
      token++; pending = null; current = null; vcTries = 0;
      try { if (window.__ttsAllow) { window.__ttsAllow = true; } } catch (e) {}
      try { if (opt.stopSpeak) opt.stopSpeak(); } catch (e) {}
      try { if (window.AndroidTTS && AndroidTTS.stop) AndroidTTS.stop(); } catch (e) {}
      try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch (e) {}
    }
    function pickVoice() {
      try {
        var vs = window.speechSynthesis.getVoices() || [], i;
        for (i = 0; i < vs.length; i++) if (/^ar[-_]EG/i.test(vs[i].lang)) return vs[i];
        for (i = 0; i < vs.length; i++) if (/^ar/i.test(vs[i].lang)) return vs[i];
      } catch (e) {}
      return null;
    }
    function say(text, done) {
      var tok = ++token, used = false, finished = false;
      current = tok;
      function fin() { if (finished) return; finished = true; if (tok !== token) return; done && done(); }
      var wd = setTimeout(function () { if (tok === token) fin(); },
        Math.max(12000, String(text).length * 220 + 8000));   // حماية من التعليق
      // 1) محوّل الصوت اللي البرنامج بيديه
      try {
        if (typeof opt.speak === 'function') {
          var r = opt.speak(String(text), function () { clearTimeout(wd); fin(); });
          if (r !== false) used = true;
        }
      } catch (e) { used = false; }
      // 2) جسر الأندرويد (نفس اللي البرنامج بيستخدمه)
      if (!used) {
        try {
          if (window.AndroidTTS && typeof AndroidTTS.speak === 'function') {
            var t = nowTok();
            pending = { tok: tok, id: t, cb: function () { clearTimeout(wd); fin(); } };
            var rr = AndroidTTS.speak(String(text), 'ar-EG', t);
            if (rr !== false) used = true; else pending = null;
          }
        } catch (e) { pending = null; used = false; }
      }
      // 3) متصفح
      if (!used) {
        try {
          if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
            /* v1110: لو الجهاز مفيهوش أصوات خالص، منسيبش الشاشة تلف في حلقة */
            var ss = window.speechSynthesis;
            var vs0 = (ss.getVoices && ss.getVoices()) || [];
            if (!vs0.length) { clearTimeout(wd); return false; }
            var u = new SpeechSynthesisUtterance(String(text));
            u.lang = 'ar-EG'; u.rate = 0.95;
            var v = pickVoice(); if (v) u.voice = v;
            try { window.__ttsAllow = true; } catch (e) {}   /* v1110: الكتاب المقدس بس */
            u.onend = function () { clearTimeout(wd); fin(); };
            u.onerror = function () { clearTimeout(wd); fin(); };
            window.speechSynthesis.speak(u); used = true;
          }
        } catch (e) {}
      }
      if (!used) { clearTimeout(wd); return false; }
      return true;
    }
    function bridgeDone(id) {
      if (!pending || pending.id !== id) return false;
      var p = pending; pending = null;
      if (p.tok !== token) return true;
      try { p.cb(); } catch (e) {}
      return true;
    }
    return { say: say, stop: stop, bridgeDone: bridgeDone };
  }

  /* ---------- الوحدة ---------- */
  function create(options) {
    var opt = options || {};
    var mount = opt.mount;
    if (!mount) throw new Error('BibleFeature: mount مطلوب');
    var store = opt.storage || {
      get: function (k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } },
      set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    };
    var KEY = opt.storageKey || 'bbf.v1';
    var SAFE = opt.footerSafePx == null ? 96 : opt.footerSafePx;
    var RESERVE = opt.reserveHeight || '60vh';
    var FOLLOW = !!opt.followAlong;

    var BIB = null, ready = null, root = null, bodyEl = null;
    var S = {
      book: 0, chapter: 1, view: 'read', q: '', results: [], notes: {},
      listening: false, i: 0, list: [], auto: true, sel: null,
      fav: store.get('bbf_fav_v1') || {},
      set: store.get('bbf_set_v1') || { diac: 1, nums: 1, lines: 0 },
      last: store.get('bbf_last_v1') || null
    };
    var speaker = makeSpeaker(opt);
    var listeners = [];
    var prevDone = (typeof window !== 'undefined') ? window.onAndroidTTSDone : null;
    try {
      window.onAndroidTTSDone = function (tok) {
        try { prevDone && prevDone(tok); } catch (e) {}
        try { speaker.bridgeDone(String(tok)); } catch (e) {}
      };
    } catch (e) {}

    function on(el, ev, fn) { el.addEventListener(ev, fn); listeners.push([el, ev, fn]); }
    function fire(name, payload) { try { (opt.on || {})[name] && opt.on[name](payload); } catch (e) {} }

    /* --- بيانات: مصفوفة جاهزة، أو base64(gzip) تتفك جوه الوحدة --- */
    function gunzipB64(b64) {
      var clean = String(b64).replace(/\s+/g, '');
      var bin = atob(clean), u = new Uint8Array(bin.length), i;
      for (i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
      if (typeof DecompressionStream !== 'undefined' && typeof Blob !== 'undefined' && typeof Response !== 'undefined') {
        return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip')))
          .text().then(function (t) { return JSON.parse(t); });
      }
      if (window.pako && typeof window.pako.ungzip === 'function') {
        return Promise.resolve(JSON.parse(window.pako.ungzip(u, { to: 'string' })));
      }
      return Promise.reject(new Error('BibleFeature: فك الضغط محتاج DecompressionStream أو pako'));
    }
    function toArray(d) {
      if (!d) return [];
      if (Array.isArray(d)) return d;
      if (typeof d === 'string') return gunzipB64(d);
      if (typeof d === 'object') {
        if (typeof d.gz === 'string') return gunzipB64(d.gz);
        if (typeof d.b64 === 'string') return gunzipB64(d.b64);
        if (d.default) return toArray(d.default);
      }
      return [];
    }
    function load() {
      if (ready) return ready;
      var src = opt.data != null ? opt.data : (typeof opt.getBible === 'function' ? opt.getBible() : opt.getBible);
      ready = Promise.resolve(src)
        .then(toArray)
        .then(function (d) {
          BIB = (Array.isArray(d) ? d : []) || [];
          S.notes = store.get(KEY) || {};
          return BIB;
        });
      return ready;
    }

    /* --- بناء الهيكل: ارتفاع محجوز مقدّمًا، من غير أنيميشن --- */
    function build() {
      var css = document.getElementById('bbf-css');
      if (css) css.parentNode.removeChild(css);
      if (opt.injectCss !== false) {
        var st = document.createElement('style'); st.id = 'bbf-css'; st.textContent = CSS;
        (document.head || document.documentElement).appendChild(st);
        var st2 = document.getElementById('bbf-css2');
        if (!st2) { st2 = document.createElement('style'); st2.id = 'bbf-css2';
          st2.textContent = '.bbf-set{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:center;margin-top:8px}' +
            '.bbf-setl{display:inline-flex;align-items:center;gap:5px;font-size:13px;font-weight:800;opacity:.9}' +
            '.bbf-star{background:none;border:0;font-size:19px;line-height:1;padding:0 2px;margin-inline-start:6px;color:#d4a017;cursor:pointer;vertical-align:middle}' +
            '.bbf-star-on{color:#e8a600}' +
            '.bbf-lines .bbf-tx p{display:block;border-bottom:1px dashed rgba(0,0,0,.08);padding-bottom:6px}' +
            '.bbf-resume{border:2px solid #d4a017}';
          (document.head || document.documentElement).appendChild(st2); }
      }
      root = document.createElement('div');
      root.className = 'bbf' + (opt.theme === 'night' ? ' bbf-night' : '');
      root.style.setProperty('--bb-safe', SAFE + 'px');
      root.style.setProperty('--bb-reserve', RESERVE);
      root.innerHTML =
        '<div class="bbf-bar">' +
        '  <select class="bbf-b" aria-label="السفر"></select>' +
        '  <select class="bbf-c" aria-label="الأصحاح"></select>' +
        '</div>' +
        '<div class="bbf-bar" style="margin-top:6px">' +
        '  <input type="search" class="bbf-q" placeholder="ابحث في الكتاب كله…">' +
        '  <button type="button" class="bbf-btn bbf-pri bbf-go">بحث</button>' +
        '</div>' +
        '<div class="bbf-acts">' +
        '  <button type="button" class="bbf-btn bbf-listen">🔊 اسمع الأصحاح</button>' +
        '  <label class="bbf-auto"><input type="checkbox" class="bbf-auto-cb" checked> تلقائي</label>' +
        '  <button type="button" class="bbf-btn bbf-notes"></button>' +
        '</div>' +
        '<div class="bbf-set">' +
        '  <label class="bbf-setl"><input type="checkbox" class="bbf-set-diac"> تشكيل</label>' +
        '  <label class="bbf-setl"><input type="checkbox" class="bbf-set-nums"> أرقام</label>' +
        '  <label class="bbf-setl"><input type="checkbox" class="bbf-set-lines"> سطر لكل آية</label>' +
        '  <button type="button" class="bbf-btn bbf-favs">⭐ مفضلتي</button>' +
        '</div>' +
        '<div class="bbf-body"></div>';
      mount.innerHTML = '';
      mount.appendChild(root);
      bodyEl = root.querySelector('.bbf-body');

      on(root.querySelector('.bbf-b'), 'change', function () { open(+this.value, 1); });
      on(root.querySelector('.bbf-c'), 'change', function () { open(S.book, +this.value); });
      on(root.querySelector('.bbf-go'), 'click', function () { doSearch(root.querySelector('.bbf-q').value); });
      on(root.querySelector('.bbf-q'), 'keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); doSearch(this.value); } });
      on(root.querySelector('.bbf-listen'), 'click', function () { S.listening ? stopListen() : startListen(); });
      on(root.querySelector('.bbf-notes'), 'click', function () { S.view = 'notes'; paint(); });
      on(root.querySelector('.bbf-auto-cb'), 'change', function () { S.auto = !!this.checked; });
      root.querySelector('.bbf-auto-cb').checked = S.auto;
      var sd = root.querySelector('.bbf-set-diac'), sn = root.querySelector('.bbf-set-nums'), sl = root.querySelector('.bbf-set-lines');
      sd.checked = !!S.set.diac; sn.checked = !!S.set.nums; sl.checked = !!S.set.lines;
      on(sd, 'change', function () { S.set.diac = this.checked ? 1 : 0; store.set('bbf_set_v1', S.set); paint(); });
      on(sn, 'change', function () { S.set.nums = this.checked ? 1 : 0; store.set('bbf_set_v1', S.set); paint(); });
      on(sl, 'change', function () { S.set.lines = this.checked ? 1 : 0; store.set('bbf_set_v1', S.set); paint(); });
      on(root.querySelector('.bbf-favs'), 'click', function () { S.view = 'fav'; paint(); });
    }

    /* --- الرسم --- */
    function paintBooks() {
      var sb = root.querySelector('.bbf-b');
      sb.innerHTML = BIB.map(function (b, i) { return '<option value="' + i + '">' + esc(b[1]) + '</option>'; }).join('');
      sb.value = String(S.book);
    }
    function paintChapters() {
      var b = BIB[S.book] || [, , []], sc = root.querySelector('.bbf-c');
      var h = '';
      for (var i = 1; i <= b[2].length; i++) if (b[2][i - 1] && b[2][i - 1].length) h += '<option value="' + i + '">' + AR(i) + '</option>';
      sc.innerHTML = h;
      sc.value = String(S.chapter);
    }
    function refName() { try { return BIB[S.book][1] + ' ' + AR(S.chapter); } catch (e) { return ''; } }
    function verseNote(b, c, v) { var o = S.notes[b + '.' + c + '.' + v]; return o || null; }

    function paintRead() {
      var b = BIB[S.book]; if (!b) { bodyEl.innerHTML = '<div class="bbf-card bbf-empty bbf-sm">مفيش بيانات.</div>'; return; }
      var vs = b[2][S.chapter - 1] || [], h = '';
      if (S.last && !S.resumeSeen && (+S.last.book !== S.book || +S.last.chapter !== S.chapter)) {
        var lb = BIB[+S.last.book];
        if (lb) h += '<div class="bbf-card bbf-resume"><div class="bbf-sm">كمّل من حيث وقفت</div>' +
          '<div class="bbf-row"><b>' + esc(lb[1]) + ' ' + AR(S.last.chapter) + '</b>' +
          '<button type="button" class="bbf-btn bbf-pri bbf-resume-go">افتح</button></div></div>';
      }
      h += '<div class="bbf-card"><div class="bbf-h">' + esc(refName()) + '</div><div class="bbf-tx">';
      for (var i = 0; i < vs.length; i++) {
        if (!vs[i]) continue;
        var o = verseNote(S.book, S.chapter, i + 1);
        var vt = vs[i];
        if (!S.set.diac) vt = String(vt).replace(/[\u064B-\u0652\u0670\u0640]/g, '');
        var isF = !!S.fav[S.book + '.' + S.chapter + '.' + (i + 1)];
        h += '<p data-v="' + (i + 1) + '"' + (o && o.c != null ? ' style="background:' + COLORS[o.c] + ';color:#111;border-radius:8px"' : '') + '>' +
          (S.set.nums ? '<sup>' + AR(i + 1) + '</sup> ' : '') + esc(vt) +
          '<button type="button" class="bbf-star' + (isF ? ' bbf-star-on' : '') + '" data-fv="' + (i + 1) + '" aria-label="مفضلة">' + (isF ? '★' : '☆') + '</button>' +
          (o && o.n ? '<span class="bbf-note">📝 ' + esc(o.n) + '</span>' : '') + '</p>';
      }
      h += '</div></div><div class="bbf-nv"><button type="button" class="bbf-btn bbf-prev"' + (S.chapter <= 1 ? ' disabled' : '') + '>الأصحاح اللي قبله</button>' +
        '<button type="button" class="bbf-btn bbf-next"' + (S.chapter >= b[2].length ? ' disabled' : '') + '>الأصحاح اللي بعده</button></div>';
      bodyEl.innerHTML = h;
      bodyEl.classList.toggle('bbf-lines', !!S.set.lines);
      var rg = bodyEl.querySelector('.bbf-resume-go');
      if (rg) on(rg, 'click', function () { open(+S.last.book, +S.last.chapter); });
      [].forEach.call(bodyEl.querySelectorAll('.bbf-star'), function (bt) {
        on(bt, 'click', function (ev) {
          ev.stopPropagation(); ev.preventDefault();
          var v = bt.getAttribute('data-fv'), k = S.book + '.' + S.chapter + '.' + v;
          if (S.fav[k]) delete S.fav[k]; else S.fav[k] = 1;
          store.set('bbf_fav_v1', S.fav); paint();
        });
      });
      S.resumeSeen = 1;
      S.last = { book: S.book, chapter: S.chapter }; store.set('bbf_last_v1', S.last);
      var pv = bodyEl.querySelector('.bbf-prev'), nx = bodyEl.querySelector('.bbf-next');
      if (pv) on(pv, 'click', function () { step(-1); });
      if (nx) on(nx, 'click', function () { step(1); });
      [].forEach.call(bodyEl.querySelectorAll('.bbf-tx p[data-v]'), function (p) {
        on(p, 'click', function () { openVerse(+p.getAttribute('data-v')); });
      });
      paintListen();
    }

    function paintSearch() {
      var h = '<div class="bbf-card bbf-sm">' + (S.results.length ? 'لقيت ' + AR(S.total || S.results.length) + ' آية' + ((S.total || 0) > 100 ? ' (بعرض أول ١٠٠)' : '') : 'مفيش نتيجة. جرّب كلمة تانية.') + '</div>';
      S.results.forEach(function (r) {
        var tx = BIB[r[0]][2][r[1] - 1][r[2] - 1] || '';
        h += '<div class="bbf-card bbf-hit" data-b="' + r[0] + '" data-c="' + r[1] + '" data-v="' + r[2] + '">' +
          '<div class="bbf-sm" style="font-weight:900">' + esc(BIB[r[0]][1]) + ' ' + AR(r[1]) + ': ' + AR(r[2]) + '</div>' +
          '<div class="bbf-tx" style="font-size:17px;line-height:1.9">' + esc(tx) + '</div></div>';
      });
      bodyEl.innerHTML = h;
      [].forEach.call(bodyEl.querySelectorAll('.bbf-hit'), function (e) {
        on(e, 'click', function () { open(+e.getAttribute('data-b'), +e.getAttribute('data-c'), +e.getAttribute('data-v')); });
      });
    }

    function paintNotes() {
      var ks = Object.keys(S.notes).filter(function (k) { return /^\d+\.\d+\.\d+$/.test(k); });
      ks.sort(function (a, b) { var A = a.split('.').map(Number), B = b.split('.').map(Number); return A[0] - B[0] || A[1] - B[1] || A[2] - B[2]; });
      var h = '<div class="bbf-card"><div class="bbf-h">📝 ملاحظاتي وتلويناتي</div><div class="bbf-sm">' +
        (ks.length ? AR(ks.length) + ' آية محفوظة على موبايلك. دوس على أي واحدة تروح للآية على طول.' : 'لسه مفيش حاجة محفوظة. دوس على أي آية في القراية، واختار لون أو اكتب ملاحظة.') + '</div></div>';
      if (ks.length) h += '<div class="bbf-card" style="padding:8px"><button type="button" class="bbf-btn bbf-back" style="width:100%">↩ رجوع للقراية</button></div>';
      ks.forEach(function (k) {
        var p = k.split('.'), o = S.notes[k] || {};
        var bk = (BIB[+p[0]] && BIB[+p[0]][1]) || '';
        var tx = (BIB[+p[0]] && BIB[+p[0]][2][+p[1] - 1] && BIB[+p[0]][2][+p[1] - 1][+p[2] - 1]) || '';
        h += '<div class="bbf-card bbf-hit" data-b="' + p[0] + '" data-c="' + p[1] + '" data-v="' + p[2] + '">' +
          '<div class="bbf-row"><span>' + esc(bk) + ' ' + AR(p[1]) + ': ' + AR(p[2]) + '</span>' +
          (o.c != null ? '<span class="bbf-dot" style="background:' + COLORS[o.c] + '"></span>' : '') + '</div>' +
          (tx ? '<div class="bbf-tx" style="font-size:17px;line-height:1.9">' + esc(tx) + '</div>' : '') +
          (o.n ? '<div class="bbf-note">📝 ' + esc(o.n) + '</div>' : '') + '</div>';
      });
      bodyEl.innerHTML = h;
      var back = bodyEl.querySelector('.bbf-back');
      if (back) on(back, 'click', function () { S.view = 'read'; paint(); });
      [].forEach.call(bodyEl.querySelectorAll('.bbf-hit'), function (e) {
        on(e, 'click', function () { open(+e.getAttribute('data-b'), +e.getAttribute('data-c'), +e.getAttribute('data-v')); });
      });
    }

    function paintFav() {
      var ks = Object.keys(S.fav);
      ks.sort(function (a, b) { var A = a.split('.').map(Number), B = b.split('.').map(Number); return A[0] - B[0] || A[1] - B[1] || A[2] - B[2]; });
      var h = '<div class="bbf-card"><div class="bbf-h">⭐ مفضلتي</div><div class="bbf-sm">' +
        (ks.length ? AR(ks.length) + ' آية في المفضلة. دوس على أي واحدة تروحلها.' : 'لسه مفيش آية في المفضلة. دوس على النجمة ☆ جنب أي آية.') + '</div></div>';
      h += '<div class="bbf-card" style="padding:8px"><button type="button" class="bbf-btn bbf-back" style="width:100%">↩ رجوع للقراية</button></div>';
      ks.forEach(function (k) {
        var p = k.split('.'), bk = (BIB[+p[0]] && BIB[+p[0]][1]) || '';
        var tx = (BIB[+p[0]] && BIB[+p[0]][2][+p[1] - 1] && BIB[+p[0]][2][+p[1] - 1][+p[2] - 1]) || '';
        h += '<div class="bbf-card bbf-hit" data-b="' + p[0] + '" data-c="' + p[1] + '" data-v="' + p[2] + '">' +
          '<div class="bbf-row"><span>' + esc(bk) + ' ' + AR(p[1]) + ': ' + AR(p[2]) + '</span>' +
          '<button type="button" class="bbf-btn bbf-unfav" data-fk="' + k + '">✕</button></div>' +
          (tx ? '<div class="bbf-tx" style="font-size:17px;line-height:1.9">' + esc(tx) + '</div>' : '') + '</div>';
      });
      bodyEl.innerHTML = h;
      var back = bodyEl.querySelector('.bbf-back');
      if (back) on(back, 'click', function () { S.view = 'read'; paint(); });
      [].forEach.call(bodyEl.querySelectorAll('.bbf-unfav'), function (bt) {
        on(bt, 'click', function (ev) {
          ev.stopPropagation(); delete S.fav[bt.getAttribute('data-fk')]; store.set('bbf_fav_v1', S.fav); paint();
        });
      });
      [].forEach.call(bodyEl.querySelectorAll('.bbf-hit'), function (e) {
        on(e, 'click', function () { open(+e.getAttribute('data-b'), +e.getAttribute('data-c'), +e.getAttribute('data-v')); });
      });
    }

    function paint() {
      if (!BIB) return;
      paintBooks(); paintChapters();
      var n = Object.keys(S.notes).length;
      root.querySelector('.bbf-notes').textContent = '📝 ملاحظاتي (' + AR(n) + ')';
      if (S.view === 'search') paintSearch();
      else if (S.view === 'notes') paintNotes();
      else if (S.view === 'fav') paintFav();
      else paintRead();
    }

    /* --- التنقل --- */
    function open(b, c, v) {
      stopListen();
      if (!BIB || !BIB[b]) return;
      S.book = b; S.chapter = Math.max(1, Math.min(c || 1, BIB[b][2].length));
      S.view = 'read'; S.q = '';
      root.querySelector('.bbf-q').value = '';
      paint();
      if (v) setTimeout(function () {
        var p = bodyEl.querySelector('.bbf-tx p[data-v="' + v + '"]');
        if (p && root.scrollIntoView) { try { p.scrollIntoView({ block: 'center' }); } catch (e) {} }
        if (p) openVerse(v);
      }, 30);
      fire('navigate', { book: S.book, chapter: S.chapter });
    }
    function step(d) {
      var b = S.book, c = S.chapter + d;
      if (c < 1) { if (b === 0) return; b--; c = BIB[b][2].length; }
      if (c > BIB[b][2].length) { if (b >= BIB.length - 1) return; b++; c = 1; }
      open(b, c);
    }

    /* --- البحث --- */
    var IDX = null;
    function buildIndex() {
      if (IDX) return IDX;
      IDX = [];
      for (var b = 0; b < BIB.length; b++) {
        var bk = [];
        for (var c = 0; c < BIB[b][2].length; c++) {
          var ch = BIB[b][2][c], arr = [];
          for (var v = 0; v < ch.length; v++) arr.push(ch[v] ? norm(ch[v]) : '');
          bk.push(arr);
        }
        IDX.push(bk);
      }
      return IDX;
    }
    function doSearch(q) {
      stopListen();
      q = norm(q);
      S.q = q;
      if (!q) { S.view = 'read'; paint(); return; }
      var idx = buildIndex();
      var res = [], tot = 0, b, c, v, ch;
      for (b = 0; b < idx.length; b++) {
        for (c = 0; c < idx[b].length; c++) {
          ch = idx[b][c];
          for (v = 0; v < ch.length; v++) {
            if (!ch[v]) continue;
            if (ch[v].indexOf(q) > -1) { tot++; if (res.length < 100) res.push([b, c + 1, v + 1]); }
          }
        }
      }
      S.results = res; S.total = tot; S.view = 'search'; paint();
      fire('search', { q: q, total: tot });
    }

    /* --- لوحة الآية: نسخ / تلوين / ملاحظة --- */
    function openVerse(v) {
      S.sel = v;
      var tx = (BIB[S.book][2][S.chapter - 1] || [])[v - 1] || '';
      var o = verseNote(S.book, S.chapter, v) || {};
      var sheet = root.querySelector('.bbf-sheet');
      if (sheet) sheet.parentNode.removeChild(sheet);
      var d = document.createElement('div');
      d.className = 'bbf-sheet';
      d.innerHTML = '<div>' +
        '<div class="bbf-row"><b>' + esc(refName()) + ': ' + AR(v) + '</b><button type="button" class="bbf-btn bbf-x" style="height:34px;min-height:34px;padding:0 10px">✕</button></div>' +
        '<div class="bbf-tx" style="font-size:17px;line-height:1.9;max-height:96px;overflow:auto;margin:6px 0">' + esc(tx) + '</div>' +
        '<div class="bbf-2"><button type="button" class="bbf-btn bbf-copy">📋 نسخ</button><button type="button" class="bbf-btn bbf-noteb">📝 ملاحظة' + (o.n ? ' (تعديل)' : '') + '</button></div>' +
        '<div class="bbf-sm" style="margin-top:8px">لوّن الآية:</div>' +
        '<div class="bbf-chips">' + COLORS.map(function (c, i) {
          return '<button type="button" class="bbf-chip' + (o.c === i ? ' bbf-on' : '') + '" data-i="' + i + '" style="background:' + c + '" aria-label="لون"></button>';
        }).join('') + '<button type="button" class="bbf-btn bbf-nocolor" style="height:38px;min-height:38px">إزالة اللون</button></div>' +
        '<div class="bbf-msg bbf-sm" style="min-height:18px;margin-top:6px"></div>' +
        '</div>';
      root.appendChild(d);
      d.querySelector('.bbf-x').onclick = function () { d.parentNode.removeChild(d); };
      d.addEventListener('click', function (e) { if (e.target === d) d.parentNode.removeChild(d); });
      d.querySelector('.bbf-copy').onclick = function () { copyText(tx + '\n(' + refName() + ': ' + AR(v) + ')', d.querySelector('.bbf-msg')); };
      d.querySelector('.bbf-noteb').onclick = function () { openNote(v, d); };
      [].forEach.call(d.querySelectorAll('.bbf-chip'), function (b) {
        b.onclick = function () { setMark(v, { c: +b.getAttribute('data-i') }); d.parentNode.removeChild(d); openVerse(v); };
      });
      d.querySelector('.bbf-nocolor').onclick = function () { setMark(v, { c: null }); d.parentNode.removeChild(d); openVerse(v); };
      fire('verse-open', { book: S.book, chapter: S.chapter, verse: v });
    }

    function setMark(v, patch) {
      var k = S.book + '.' + S.chapter + '.' + v;
      var o = S.notes[k] || {};
      if ('c' in patch) { if (patch.c == null) delete o.c; else o.c = patch.c; }
      if ('n' in patch) { var t = String(patch.n || '').replace(/\s+/g, ' ').trim(); if (t) o.n = t; else delete o.n; }
      if (o.c == null && !o.n) delete S.notes[k]; else S.notes[k] = o;
      store.set(KEY, S.notes);
      S.view = 'read'; paint();
      fire('note-saved', { key: k, note: o });
    }

    function openNote(v, parentSheet) {
      if (parentSheet && parentSheet.parentNode) parentSheet.parentNode.removeChild(parentSheet);
      var k = S.book + '.' + S.chapter + '.' + v, o = S.notes[k] || {};
      var d = document.createElement('div');
      d.className = 'bbf-sheet';
      d.innerHTML = '<div><div class="bbf-h">📝 ملاحظة على ' + esc(refName()) + ': ' + AR(v) + '</div>' +
        '<div class="bbf-sm" style="margin-bottom:6px">الملاحظة بتتحفظ على موبايلك بس.</div>' +
        '<textarea placeholder="اكتب اللي انت عايزه…"></textarea>' +
        '<div class="bbf-2"><button type="button" class="bbf-btn bbf-pri bbf-save">حفظ</button><button type="button" class="bbf-btn bbf-cancel">إلغاء</button></div>' +
        (o.n ? '<button type="button" class="bbf-btn bbf-del">🗑 امسح الملاحظة</button>' : '') + '</div>';
      root.appendChild(d);
      var ta = d.querySelector('textarea'); ta.value = o.n || '';
      setTimeout(function () { try { ta.focus(); } catch (e) {} }, 60);
      d.querySelector('.bbf-save').onclick = function () { var val = ta.value; d.parentNode.removeChild(d); setMark(v, { n: val }); };
      d.querySelector('.bbf-cancel').onclick = function () { d.parentNode.removeChild(d); };
      var del = d.querySelector('.bbf-del');
      if (del) del.onclick = function () { d.parentNode.removeChild(d); setMark(v, { n: '' }); };
    }

    function copyText(t, msgEl) {
      function ok() { if (msgEl) msgEl.textContent = 'تم النسخ ✓'; }
      function fb() {
        try {
          var a = document.createElement('textarea'); a.value = t;
          a.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
          document.body.appendChild(a); a.select();
          var r = document.execCommand('copy'); a.parentNode.removeChild(a);
          if (msgEl) msgEl.textContent = r ? 'تم النسخ ✓' : 'النسخ مش شغال عندك';
        } catch (e) { if (msgEl) msgEl.textContent = 'النسخ مش شغال عندك'; }
      }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t).then(ok, fb); return; }
      } catch (e) {}
      fb();
    }

    /* --- الاستماع --- */
    function paintListen() {
      var b = root.querySelector('.bbf-listen');
      if (!b) return;
      b.textContent = S.listening ? '⏹ وقّف الاستماع' : '🔊 اسمع الأصحاح';
      b.classList.toggle('bbf-pri', S.listening);
    }
    function clearHl() { [].forEach.call(root.querySelectorAll('.bbf-hl'), function (p) { p.classList.remove('bbf-hl'); }); }
    function hlVerse(v) {
      clearHl();
      var p = bodyEl.querySelector('.bbf-tx p[data-v="' + v + '"]');
      if (!p) return;
      p.classList.add('bbf-hl');
      if (FOLLOW) { try { p.scrollIntoView({ block: 'nearest' }); } catch (e) {} }   // بس لو البرنامج طلبها
    }
    function chapterList() {
      var vs = (BIB[S.book] && BIB[S.book][2][S.chapter - 1]) || [], out = [];
      for (var i = 0; i < vs.length; i++) if (vs[i]) out.push({ v: i + 1, t: vs[i] });
      return out;
    }
    function startListen() {
      S.list = chapterList();
      if (!S.list.length) return;
      S.i = 0; S.listening = true; paintListen(); fire('listen-start', { book: S.book, chapter: S.chapter }); speakAt();
    }
    function speakAt() {
      if (!S.listening) return;
      if (S.i >= S.list.length) { nextChapter(); return; }
      var it = S.list[S.i], i = S.i;
      hlVerse(it.v);
      var ok = speaker.say(it.t, function () { if (!S.listening) return; S.i = i + 1; speakAt(); });
      if (ok === false) { stopListen(); fire('listen-unsupported', {}); }
    }
    function nextChapter() {
      if (!S.auto) { stopListen(); return; }
      var b = S.book, c = S.chapter + 1;
      if (c > BIB[b][2].length) { if (b >= BIB.length - 1) { stopListen(); return; } b++; c = 1; }
      S.book = b; S.chapter = c; S.view = 'read';
      paint();
      S.list = chapterList();
      if (!S.list.length) { stopListen(); return; }
      S.i = 0; paintListen(); speakAt();
    }
    function stopListen() {
      if (!S.listening) { clearHl(); return; }
      S.listening = false; speaker.stop(); try { window.__ttsAllow = false; } catch (e) {} clearHl(); paintListen(); fire('listen-stop', {});
    }

    /* ---------- الواجهة العامة ---------- */
    var api = {
      VERSION: VERSION,
      el: null,
      init: function () {
        try { if (window.speechSynthesis && speechSynthesis.getVoices) speechSynthesis.getVoices(); } catch (e) {}
        try { window.__bfStop = function () { try { stopListen(); } catch (e) {} try { window.__ttsAllow = false; } catch (e) {} }; } catch (e) {}
        build();
        api.el = root;
        return load().then(function () { paint(); return api; });
      },
      render: function (o) {
        o = o || {};
        return load().then(function () {
          if (o.view === 'notes') { S.view = 'notes'; paint(); return; }
          if (o.q) { doSearch(o.q); return; }
          open(o.book == null ? S.book : o.book, o.chapter == null ? S.chapter : o.chapter, o.verse);
        });
      },
      openChapter: function (b, c, v) { return api.render({ book: b, chapter: c, verse: v }); },
      search: function (q) { return load().then(function () { doSearch(q); }); },
      setNight: function (on) { root && root.classList.toggle('bbf-night', !!on); },
      setTheme: function (t) { api.setNight(t === 'night'); },
      getState: function () { return { book: S.book, chapter: S.chapter, view: S.view, listening: S.listening, notes: Object.keys(S.notes).length }; },
      stopListen: stopListen,
      cleanup: function () {
        try { stopListen(); } catch (e) {}
        listeners.forEach(function (l) { try { l[0].removeEventListener(l[1], l[2]); } catch (e) {} });
        listeners = [];
        try { window.onAndroidTTSDone = prevDone; } catch (e) {}
        if (root && root.parentNode) root.parentNode.removeChild(root);
        root = null; bodyEl = null;
        var st = document.getElementById('bbf-css'); if (st && opt.injectCss !== false) st.parentNode.removeChild(st);
      },
      destroy: function () { api.cleanup(); BIB = null; ready = null; }
    };
    return api;
  }

  root.BibleFeature = { create: create, VERSION: VERSION };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.BibleFeature;
})(typeof window !== 'undefined' ? window : this);
