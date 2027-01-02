/*!
 * prod4-quiz-player.js — وحدة مستقلة (بدون أي اعتماديات)
 * ------------------------------------------------------------------
 * ١) sealedQuiz : كارت سؤال/كويز الجواب بتاعه مقفول (مش في الـDOM ولا في
 *    أي بيانات مقروءة) لحد ما المستخدم يجاوب/يفتح الإجابة بنفسه.
 * ٢) shareText  : شير النص العادي (السؤال/النتيجة) مع fallback نسخ.
 * ٣) miniPlayer : ميني بلاير ثابت تحت، بيكمّل الصوت لوحده لما المستخدم
 *    يتنقل بين الشاشات/التابات، من غير أي إزاحة في الصفحة.
 *
 * التركيب:  <script src="prod4-quiz-player.js"></script>  ->  window.Prod4
 * أو ESM/CJS:  const Prod4 = require('./prod4-quiz-player.js')
 *
 * واجهة سريعة:
 *   const q = Prod4.sealedQuiz({ mount, labels, onShare });
 *   q.render({ id, question, answer | answerSealed, verse | verseSealed, reference | referenceSealed });
 *   q.reveal() / q.conceal() / q.isRevealed() / q.text() / q.destroy();
 *
 *   const mp = Prod4.miniPlayer({ height: 56, bottomOffset: 0, reserveIn: document.body });
 *   mp.attach(mediaElement, { title: 'اسم اللي شغال' }) / mp.detach() / mp.destroy();
 *
 *   Prod4.shareText(text, { title, onCopied });
 *   Prod4.seal(value) / Prod4.unseal(value)   // لتجهيز البيانات مقفولة من البناء
 * ------------------------------------------------------------------
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else if (typeof define === 'function' && define.amd) { define([], factory); }
  else { root.Prod4 = factory(); }
}(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  /* ================= أدوات ================= */

  var LABELS = {
    question: 'سؤال النهارده:',
    reveal: 'اظهر الإجابة 👀',
    conceal: 'إخفاء الإجابة 🙈',
    answer: 'الإجابة:',
    share: '📤 شارك',
    shareTitle: 'شباب المسيح',
    signature: 'منقول من برنامج شباب المسيح\nshabab-el-masih.github.io',
    playerIdle: 'صوت شغّال',
    play: '▶',
    pause: '⏸',
    stop: '✕',
    stopLabel: 'إيقاف الصوت',
    copied: 'اتنسخ ✓',
    shareFailed: 'الشير مش متاح — النص اتنسخ'
  };

  function merge(a, b) {
    var o = {}, k;
    for (k in a) { if (a.hasOwnProperty(k)) { o[k] = a[k]; } }
    for (k in b) { if (b && b.hasOwnProperty(k)) { o[k] = b[k]; } }
    return o;
  }

  /* base64 UTF-8 — بيشتغل مع أي نص عربي وأي محرف غريب */
  function b64encode(str) {
    try {
      var s = String(str), i, bin = '';
      if (typeof TextEncoder !== 'undefined') {
        var bytes = new TextEncoder().encode(s);
        for (i = 0; i < bytes.length; i++) { bin += String.fromCharCode(bytes[i]); }
      } else {
        var u = unescape(encodeURIComponent(s));
        for (i = 0; i < u.length; i++) { bin += String.fromCharCode(u.charCodeAt(i)); }
      }
      return btoa(bin);
    } catch (e) { return ''; }
  }
  function b64decode(b64) {
    try {
      var bin = atob(String(b64)), i, out = '';
      if (typeof TextDecoder !== 'undefined') {
        var arr = new Uint8Array(bin.length);
        for (i = 0; i < bin.length; i++) { arr[i] = bin.charCodeAt(i); }
        return new TextDecoder().decode(arr);
      }
      for (i = 0; i < bin.length; i++) { out += String.fromCharCode(bin.charCodeAt(i)); }
      return decodeURIComponent(escape(out));
    } catch (e) { return ''; }
  }

  /* ================= ستايل مشترك (بيتحقن مرة واحدة) ================= */

  var CSS_ID = 'prod4-css';
  var CSS = [
    ':root{--prod4-mp-h:56px;--prod4-mp-bottom:0px;--prod4-ink:#0b1f4d;--prod4-ink-soft:#2b3858;',
    '--prod4-card:#fffdf5;--prod4-line:#d4a017;--prod4-gold:#f2c94c;--prod4-on-gold:#0b1f4d;--prod4-bar:#0b1f4d;--prod4-on-bar:#ffe9a8}',
    'html.v7n,html.night,body[data-night="1"]{--prod4-ink:#ffe9a8;--prod4-ink-soft:#e6ecf8;--prod4-card:#131a2b;--prod4-line:#2b3350;--prod4-bar:#0f1626}',
    '@media (prefers-color-scheme:dark){html.prod4-auto-dark{--prod4-ink:#ffe9a8;--prod4-ink-soft:#e6ecf8;--prod4-card:#131a2b;--prod4-line:#2b3350;--prod4-bar:#0f1626}}',

    '.prod4-quiz{box-sizing:border-box;width:100%;margin:0;padding:12px 10px;border:2px solid var(--prod4-line);border-radius:16px;',
    'background:var(--prod4-card);color:var(--prod4-ink);direction:rtl;text-align:center;font-family:inherit}',
    '.prod4-quiz *{box-sizing:border-box}',
    '.prod4-q{margin:0 0 10px;font-size:16.5px;font-weight:900;line-height:1.7;color:var(--prod4-ink)}',
    '.prod4-a{margin:0 0 8px;font-size:15px;font-weight:700;line-height:1.9;color:var(--prod4-ink-soft);text-align:center;overflow-wrap:anywhere}',
    '.prod4-a[hidden]{display:none}',
    '.prod4-v{margin:0 0 8px;padding:8px;border:2px solid var(--prod4-line);border-radius:12px;background:transparent;',
    'font-size:14.5px;font-weight:800;line-height:1.8;color:var(--prod4-ink);text-align:center;overflow-wrap:anywhere}',
    '.prod4-v[hidden]{display:none}',
    '.prod4-ref{margin:0 0 8px;font-size:14px;font-weight:800;color:var(--prod4-line)}',
    '.prod4-ref[hidden]{display:none}',
    '.prod4-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.prod4-actions button{width:100%;min-height:44px;padding:10px 8px;border-radius:12px;border:2px solid var(--prod4-line);',
    'background:transparent;color:var(--prod4-ink);font:inherit;font-size:15px;font-weight:900;cursor:pointer}',
    '.prod4-actions .prod4-reveal{background:var(--prod4-gold);color:var(--prod4-on-gold)}',

    '.prod4-mp{position:fixed;left:0;right:0;bottom:var(--prod4-mp-bottom,0px);z-index:2147483000;',
    'height:var(--prod4-mp-h,56px);display:flex;align-items:center;gap:8px;padding:0 10px;',
    'background:var(--prod4-bar);color:var(--prod4-on-bar);border-top:2px solid var(--prod4-line);',
    'direction:rtl;font-family:inherit;visibility:hidden;pointer-events:none}',
    '.prod4-mp.is-on{visibility:visible;pointer-events:auto}',
    '.prod4-mp-title{flex:1 1 auto;min-width:0;font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.prod4-mp-btn{flex:0 0 auto;width:40px;height:40px;border-radius:50%;border:2px solid var(--prod4-line);',
    'background:transparent;color:var(--prod4-on-bar);font:inherit;font-size:16px;font-weight:900;line-height:1;padding:0;cursor:pointer}',
    '.prod4-mp-prog{position:absolute;left:0;right:0;bottom:0;height:3px;background:transparent;overflow:hidden}',
    '.prod4-mp-prog i{display:block;height:100%;width:100%;background:var(--prod4-gold);transform:scaleX(0);transform-origin:right center}'
  ].join('');

  function injectCss() {
    if (typeof document === 'undefined') { return; }
    if (document.getElementById(CSS_ID)) { return; }
    var st = document.createElement('style');
    st.id = CSS_ID;
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* ================= ١) كارت الكويز المقفول ================= */

  function sealedQuiz(opts) {
    var o = opts || {};
    var L = merge(LABELS, o.labels);
    var mount = o.mount || null;
    var onShare = typeof o.onShare === 'function' ? o.onShare : null;

    var el = null, qEl = null, aEl = null, vEl = null, rEl = null, btnEl = null, shareEl = null;
    var seal = null;      /* {a:base64, v:base64, r:base64} — جوه الـclosure بس */
    var revealed = false;
    var meta = { id: null };   /* بيانات السؤال بدون الجواب */

    function build() {
      injectCss();
      el = document.createElement('div');
      el.className = 'prod4-quiz';
      qEl = document.createElement('p'); qEl.className = 'prod4-q';
      aEl = document.createElement('div'); aEl.className = 'prod4-a'; aEl.hidden = true;
      vEl = document.createElement('div'); vEl.className = 'prod4-v'; vEl.hidden = true;
      rEl = document.createElement('div'); rEl.className = 'prod4-ref'; rEl.hidden = true;
      var row = document.createElement('div'); row.className = 'prod4-actions';
      btnEl = document.createElement('button'); btnEl.type = 'button'; btnEl.className = 'prod4-reveal';
      btnEl.textContent = L.reveal;
      btnEl.onclick = function () { if (revealed) { conceal(); } else { reveal(); } };
      shareEl = document.createElement('button'); shareEl.type = 'button'; shareEl.className = 'prod4-share';
      shareEl.textContent = L.share;
      shareEl.onclick = function () { var t = text(); if (onShare) { onShare(t); } else { shareText(t, { title: L.shareTitle }); } };
      row.appendChild(btnEl); row.appendChild(shareEl);
      el.appendChild(qEl); el.appendChild(aEl); el.appendChild(vEl); el.appendChild(rEl); el.appendChild(row);
    }

    /* يقفل الجواب: بياخده مرة واحدة، بيشفّره، وبيفضّي أي أثر في الـDOM */
    function sealFrom(q) {
      var a = q.answerSealed || (q.answer != null ? b64encode(q.answer) : '');
      var v = q.verseSealed || (q.verse != null ? b64encode(q.verse) : '');
      var r = q.referenceSealed || (q.reference != null ? b64encode(q.reference) : '');
      seal = { a: a, v: v, r: r };
      meta = { id: q.id != null ? q.id : null };
      aEl.textContent = ''; aEl.hidden = true;
      vEl.textContent = ''; vEl.hidden = true;
      rEl.textContent = ''; rEl.hidden = true;
      revealed = false;
      btnEl.textContent = L.reveal;
      btnEl.setAttribute('aria-expanded', 'false');
    }

    function render(q) {
      if (!el) { build(); }
      q = q || {};
      qEl.textContent = q.question != null ? String(q.question) : '';
      sealFrom(q);
      if (mount && el.parentNode !== mount) { mount.innerHTML = ''; mount.appendChild(el); }
      return api;
    }

    /* فك القفل عند طلب المستخدم فقط — مع الحفاظ على مكان السكرول بالظبط */
    function reveal() {
      if (!seal) { return false; }
      var box = scrollParent(el), y = box ? box.scrollTop : 0;
      var a = b64decode(seal.a), v = b64decode(seal.v), r = b64decode(seal.r);
      aEl.textContent = a || '';
      aEl.hidden = !a;
      vEl.textContent = v || '';
      vEl.hidden = !v;
      rEl.textContent = r || '';
      rEl.hidden = !r;
      revealed = true;
      btnEl.textContent = L.conceal;
      btnEl.setAttribute('aria-expanded', 'true');
      if (box) { box.scrollTop = y; }
      return true;
    }
    function conceal() {
      var box = scrollParent(el), y = box ? box.scrollTop : 0;
      aEl.textContent = ''; aEl.hidden = true;
      vEl.textContent = ''; vEl.hidden = true;
      rEl.textContent = ''; rEl.hidden = true;
      rEl.removeAttribute('data-verse');
      revealed = false;
      btnEl.textContent = L.reveal;
      btnEl.setAttribute('aria-expanded', 'false');
      if (box) { box.scrollTop = y; }
    }

    function text() {
      var q = qEl ? qEl.textContent : '';
      var a = revealed ? (aEl.textContent || '') : '';
      var r = revealed ? (rEl.textContent || '') : '';
      var v = revealed && vEl ? (vEl.textContent || '') : '';
      var out = L.question + '\n' + q;
      if (a) { out += '\n\n' + L.answer + '\n' + a; }
      if (v) { out += '\n\n' + v; }
      if (r) { out += '\n\n' + r; }
      if (L.signature) { out += '\n\n' + L.signature; }
      return out;
    }

    function scrollParent(node) {
      var n = node && node.parentNode;
      while (n && n.nodeType === 1) {
        var cs = window.getComputedStyle(n);
        if (/(auto|scroll)/.test(cs.overflowY) && n.scrollHeight > n.clientHeight) { return n; }
        n = n.parentNode;
      }
      return null;
    }

    function destroy() {
      if (el && el.parentNode) { el.parentNode.removeChild(el); }
      el = qEl = aEl = vEl = rEl = btnEl = shareEl = null;
      seal = null; revealed = false;
    }

    var api = {
      get el() { return el; },
      render: render,
      reveal: reveal,
      conceal: conceal,
      isRevealed: function () { return revealed; },
      text: text,
      destroy: destroy
    };
    build();
    if (mount) { mount.appendChild(el); }
    return api;
  }

  /* ================= ٢) شير النص العادي ================= */

  function copyText(tx, done) {
    function fb() {
      try {
        var t = document.createElement('textarea');
        t.value = tx;
        t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
        document.body.appendChild(t); t.select(); document.execCommand('copy'); t.remove();
        if (done) { done(true); }
      } catch (e) { if (done) { done(false); } }
    }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(tx).then(function () { if (done) { done(true); } }, fb);
        return;
      }
    } catch (e) {}
    fb();
  }

  function shareText(tx, opts) {
    var o = opts || {};
    var L = merge(LABELS, o.labels);
    var done = function (ok) {
      if (typeof o.onCopied === 'function') { o.onCopied(ok); }
      else if (typeof o.toast === 'function') { o.toast(ok ? L.copied : L.shareFailed); }
    };
    try {
      if (navigator.share) {
        var p = navigator.share({ text: tx, title: o.title || L.shareTitle });
        if (p && p.then) {
          p.then(function () { done(true); }, function () { copyText(tx, done); });
        }
        return;
      }
    } catch (e) {}
    copyText(tx, done);
  }

  /* ================= ٣) الميني بلاير الثابت ================= */

  function miniPlayer(opts) {
    var o = opts || {};
    var L = merge(LABELS, o.labels);
    var H = o.height || 56;
    var bottom = o.bottomOffset || 0;
    var reserveIn = o.reserveIn || (typeof document !== 'undefined' ? document.body : null);
    var reservePadding = o.reservePadding !== false;

    var bar = null, titleEl = null, ppEl = null, stopEl = null, progEl = null;
    var media = null, hooked = false, timer = null;

    function build() {
      injectCss();
      var d = document.documentElement;
      d.style.setProperty('--prod4-mp-h', H + 'px');
      d.style.setProperty('--prod4-mp-bottom', bottom + 'px');

      bar = document.createElement('div');
      bar.className = 'prod4-mp';
      bar.setAttribute('role', 'region');
      bar.setAttribute('aria-label', 'المشغّل');
      titleEl = document.createElement('div'); titleEl.className = 'prod4-mp-title'; titleEl.textContent = L.playerIdle;
      ppEl = document.createElement('button'); ppEl.type = 'button'; ppEl.className = 'prod4-mp-btn'; ppEl.textContent = L.pause;
      ppEl.setAttribute('aria-label', 'تشغيل/إيقاف');
      ppEl.onclick = function () { toggle(); };
      stopEl = document.createElement('button'); stopEl.type = 'button'; stopEl.className = 'prod4-mp-btn'; stopEl.textContent = L.stop;
      stopEl.setAttribute('aria-label', L.stopLabel);
      stopEl.onclick = function () { stop(); };
      progEl = document.createElement('div'); progEl.className = 'prod4-mp-prog';
      progEl.appendChild(document.createElement('i'));
      bar.appendChild(titleEl); bar.appendChild(ppEl); bar.appendChild(stopEl); bar.appendChild(progEl);
      (document.body || document.documentElement).appendChild(bar);

      /* ارتفاع محجوز مقدمًا: مرة واحدة قبل أي رسم، فالظهور مش بيزحزح حاجة */
      if (reservePadding && reserveIn) {
        var cs = window.getComputedStyle(reserveIn);
        var cur = parseFloat(cs.paddingBottom) || 0;
        reserveIn.style.paddingBottom = (cur + H + bottom) + 'px';
        reserveIn.setAttribute('data-prod4-reserved', String(H + bottom));
      }
    }

    function paint() {
      if (!bar || !media) { return; }
      ppEl.textContent = media.paused ? L.play : L.pause;
      var d = media.duration, t = media.currentTime;
      var f = (d && isFinite(d)) ? Math.max(0, Math.min(1, t / d)) : 0;
      progEl.firstChild.style.transform = 'scaleX(' + f.toFixed(4) + ')';
    }
    function show() { if (bar) { bar.classList.add('is-on'); } }
    function hide() { if (bar) { bar.classList.remove('is-on'); } }

    function onTime() { paint(); }
    function onState() {
      paint();
      if (media && media.ended) { detach(); return; }
      if (media && media.paused) { paint(); }
    }

    function attach(m, info) {
      if (!bar) { build(); }
      if (media && media !== m) { unhook(); }
      media = m;
      if (!media) { return api; }
      if (info && info.title) { titleEl.textContent = String(info.title); }
      if (!hooked) {
        hooked = true;
        media.addEventListener('play', onState);
        media.addEventListener('pause', onState);
        media.addEventListener('ended', onState);
        media.addEventListener('timeupdate', onTime);
        media.addEventListener('loadedmetadata', onState);
      }
      show(); paint();
      return api;
    }
    function unhook() {
      if (media && hooked) {
        try {
          media.removeEventListener('play', onState);
          media.removeEventListener('pause', onState);
          media.removeEventListener('ended', onState);
          media.removeEventListener('timeupdate', onTime);
          media.removeEventListener('loadedmetadata', onState);
        } catch (e) {}
      }
      hooked = false;
    }
    function detach() {
      unhook();
      media = null;
      hide();
      if (titleEl) { titleEl.textContent = L.playerIdle; }
      if (progEl) { progEl.firstChild.style.transform = 'scaleX(0)'; }
      return api;
    }
    function toggle() {
      if (!media) { return; }
      if (media.paused) { var p = media.play(); if (p && p.catch) { p.catch(function () {}); } }
      else { media.pause(); }
      paint();
    }
    function stop() {
      try { if (media) { media.pause(); media.currentTime = 0; } } catch (e) {}
      detach();
    }
    function setTitle(t) { if (titleEl) { titleEl.textContent = t == null ? L.playerIdle : String(t); } }

    function destroy() {
      unhook();
      if (timer) { clearInterval(timer); timer = null; }
      if (bar && bar.parentNode) { bar.parentNode.removeChild(bar); }
      if (reservePadding && reserveIn && reserveIn.getAttribute('data-prod4-reserved')) {
        var cs = window.getComputedStyle(reserveIn);
        var cur = parseFloat(cs.paddingBottom) || 0;
        reserveIn.style.paddingBottom = Math.max(0, cur - parseFloat(reserveIn.getAttribute('data-prod4-reserved'))) + 'px';
        reserveIn.removeAttribute('data-prod4-reserved');
      }
      bar = titleEl = ppEl = stopEl = progEl = null;
      media = null;
    }

    var api = {
      get el() { return bar; },
      attach: attach,
      detach: detach,
      setTitle: setTitle,
      toggle: toggle,
      stop: stop,
      isOpen: function () { return !!(bar && bar.classList.contains('is-on')); },
      destroy: destroy
    };
    if (o.mount !== false) { build(); }
    return api;
  }

  /* ================= الواجهة العامة ================= */

  return {
    sealedQuiz: sealedQuiz,
    shareText: shareText,
    copyText: copyText,
    miniPlayer: miniPlayer,
    seal: b64encode,
    unseal: b64decode,
    labels: LABELS,
    version: '1.0.0'
  };
}));
