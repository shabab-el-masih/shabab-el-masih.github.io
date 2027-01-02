/* sm-offline-audio.js — تنزيل صوت البرنامج مرة واحدة (نسخة الأندرويد بس)
   بيظهر بس لو التطبيق وفّر AndroidTTS.dlStart، يعني جوه الـAPK مش على الموقع.
   الملفات بتتنزّل على تخزين التطبيق، والسيرفر الداخلي بيقدّمها بعد كده بدل النت. */
(function () {
  'use strict';
  var B = window.AndroidTTS;
  if (!B || typeof B.dlStart !== 'function') return;

  /* النداء التلقائي بتاع الترانيم (warm-audio) بيتقفل جوه الـAPK:
     مش هنستهلك 55 ميجا من نت المستخدم من غير علمه. التنزيل بقى بدوسة منه. */
  try {
    if (window.ServiceWorker && ServiceWorker.prototype && ServiceWorker.prototype.postMessage) {
      var __pm = ServiceWorker.prototype.postMessage;
      ServiceWorker.prototype.postMessage = function (msg) {
        try { if (msg && msg.type === 'warm-audio') return; } catch (e) { }
        return __pm.apply(this, arguments);
      };
    }
  } catch (e) { }
  if (window.__smOfflineAudio) return;
  window.__smOfflineAudio = 1;

  var HIDE_KEY = 'sm_offline_hidden';
  var groups = {
    prayers: { label: 'الـ366 صلاة', size: '15.4 ميجا', big: false, paths: null },
    meal: { label: 'وجبة النهاردة', size: '4.6 ميجا', big: false, paths: null },
    all: { label: 'كل الأصوات (1177 ملف)', size: '55.4 ميجا', big: true, paths: null }
  };

  function pad3(n) { return ('00' + n).slice(-3); }

  function prayerPaths() {
    if (groups.prayers.paths) return groups.prayers.paths;
    var out = [];
    for (var i = 1; i <= 366; i++) out.push('a/audio/S' + pad3(i) + '.mp3');
    groups.prayers.paths = out;
    return out;
  }

  function allPaths() {
    if (groups.all.paths) return Promise.resolve(groups.all.paths);
    return fetch('data/offline-manifest.json').then(function (r) { return r.json(); }).then(function (m) {
      var out = [];
      (m && m.audio ? m.audio : []).forEach(function (u) { if (u) out.push(String(u).replace(/^\//, '')); });
      groups.all.paths = out;
      return out;
    });
  }

  function mealPaths() {
    if (groups.meal.paths) return Promise.resolve(groups.meal.paths);
    return fetch('data/d_meal366.json').then(function (r) { return r.json(); }).then(function (list) {
      var seen = {}, out = [];
      (list || []).forEach(function (x) {
        var p = x && x.au;
        if (p && !seen[p]) { seen[p] = 1; out.push(p); }
      });
      groups.meal.paths = out;
      return out;
    });
  }

  var css = '' +
    '.smoa-panel{background:var(--card,#fffdf6);color:var(--ink,#0b1f4d);' +
    'border:2px solid #f2c94c;border-radius:16px;padding:14px;margin:14px 0;font:14px/1.6 system-ui,sans-serif}' +
    '.smoa-panel h3{margin:0 0 4px;font-size:15px}' +
    '.smoa-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 0;' +
    'border-top:1px solid #efe6c8}' +
    '.smoa-row:first-of-type{border-top:0}' +
    '.smoa-row button{border:0;border-radius:10px;padding:8px 12px;background:#0b1f4d;color:#fff;' +
    'font:600 13px/1 system-ui,sans-serif;cursor:pointer}' +
    '.smoa-row button[disabled]{opacity:.45}' +
    '.smoa-note{font-size:12px;color:#5b6b86;margin-top:6px}' +
    '.smoa-sz{color:#8a6d00;font-weight:800;font-size:12px}' +
    '.smoa-x{position:absolute;top:6px;left:8px;border:0;background:transparent;font-size:18px;' +
    'color:#5b6b86;cursor:pointer}';

  function injectCss() {
    if (document.getElementById('smoa-css')) return;
    var st = document.createElement('style');
    st.id = 'smoa-css';
    st.textContent = css;
    (document.head || document.documentElement).appendChild(st);
  }

  var fab, panel, note, timer = null;

  function status() {
    try { return JSON.parse(B.dlStatus() || '{}'); } catch (e) { return {}; }
  }

  function render() {
    var s = status();
    if (!note) return;
    var saved = s.saved || 0;
    if (s.running) {
      note.innerHTML = 'بننزّل ' + s.done + ' من ' + s.total +
        ' — <button type="button" id="smoa-stop" style="border:0;background:#8a2b2b;color:#fff;border-radius:8px;padding:4px 10px;font:600 12px system-ui">وقف</button>';
      var st = panel.querySelector('#smoa-stop');
      if (st) st.onclick = function () { try { B.dlStop(); } catch (e) { } };
    } else if (s.total && s.done >= s.total) {
      note.textContent = 'خلص التنزيل ✔ متاح أوفلاين: ' + saved + ' ملف';
    } else if (s.failed) {
      note.textContent = 'نزّل ' + s.done + ' من ' + s.total + ' — فشل ' + s.failed + ' (جرّب تاني والنت شغال)';
    } else {
      note.textContent = 'متاح أوفلاين دلوقتي: ' + saved + ' ملف';
    }
    var btns = panel.querySelectorAll('button[data-g]');
    for (var i = 0; i < btns.length; i++) btns[i].disabled = !!s.running;
  }

  function poll() {
    if (timer) return;
    timer = setInterval(function () {
      render();
      var s = status();
      if (!s.running) { clearInterval(timer); timer = null; }
    }, 1500);
  }

  function start(group) {
    var go = group === 'meal' ? mealPaths() : (group === 'all' ? allPaths() : Promise.resolve(prayerPaths()));
    go.then(function (paths) {
      if (!paths || !paths.length) { note.textContent = 'مش لاقي قائمة الملفات'; return; }
      B.dlStart(JSON.stringify(paths), groups[group].label);
      note.textContent = 'بدأنا ننزّل ' + groups[group].label + ' (' + paths.length + ' ملف)…';
      poll();
    }).catch(function () { note.textContent = 'مش قادر أقرأ قائمة الملفات'; });
  }

  function buildPanel() {
    panel = document.createElement('div');
    panel.className = 'smoa-panel';
    panel.setAttribute('dir', 'rtl');
    panel.innerHTML =
      '<h3>نزّل الصوت مرة واحدة</h3>' +
      '<div class="smoa-note" style="margin:0 0 6px">يتنزّل على الموبايل ويفضل شغّال من غير نت.</div>' +
      '<div class="smoa-row"><span>الـ366 صلاة <b class="smoa-sz">15.4 ميجا</b></span><button type="button" data-g="prayers">نزّل</button></div>' +
      '<div class="smoa-row"><span>وجبة النهاردة <b class="smoa-sz">4.6 ميجا</b></span><button type="button" data-g="meal">نزّل</button></div>' +
      '<div class="smoa-row"><span>كل الأصوات (1177 ملف) <b class="smoa-sz">55.4 ميجا</b></span><button type="button" data-g="all">نزّل</button></div>' +
      '<div class="smoa-note" id="smoa-note">…</div>';
    note = panel.querySelector('#smoa-note');
    var btns = panel.querySelectorAll('button[data-g]');
    for (var i = 0; i < btns.length; i++) {
      (function (b) {
        var armed = 0;
        b.onclick = function () {
          var g = b.getAttribute('data-g');
          var cfg = groups[g];
          if (cfg && cfg.big && !armed) {
            armed = 1;
            b.textContent = 'متأكد؟ ' + cfg.size;
            b.style.background = '#8a2b2b';
            setTimeout(function () { armed = 0; b.textContent = 'نزّل'; b.style.background = ''; }, 6000);
            return;
          }
          b.textContent = 'نزّل';
          b.style.background = '';
          armed = 0;
          start(g);
        };
      })(btns[i]);
    }
    render();
    var s = status();
    if (s.running) poll();
  }

  /* الشاشة بتتبني من جديد كل مرة، فبنحط الكارت بعد ما شاشة الإعدادات تفتح */
  function mountInto() {
    var scr = document.getElementById('scr');
    if (!scr) return;
    if (scr.querySelector('.smoa-panel')) { render(); return; }
    if (!panel) buildPanel();
    scr.appendChild(panel);
    render();
  }

  /* لو ملف صوت/فيديو فشل والجهاز أوفلاين: نقولها صريح بدل الفشل الصامت */
  var toastEl = null, toastTimer = null;
  function needsNet() {
    try { if (navigator.onLine === false) return true; } catch (e) { }
    return false;
  }
  function toast(msg) {
    try {
      if (!toastEl) {
        toastEl = document.createElement('div');
        toastEl.id = 'smoa-toast';
        toastEl.setAttribute('dir', 'rtl');
        toastEl.style.cssText = 'position:fixed;left:10px;right:10px;bottom:92px;z-index:99950;' +
          'background:#0b1f4d;color:#ffe9a8;font:600 13px/1.6 system-ui,sans-serif;padding:11px 14px;' +
          'border-radius:14px;box-shadow:0 6px 20px rgba(0,0,0,.4);text-align:center;display:none';
        document.body.appendChild(toastEl);
      }
      toastEl.textContent = msg;
      toastEl.style.display = '';
      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toastEl.style.display = 'none'; }, 6000);
    } catch (e) { }
  }

  function watchMedia() {
    document.addEventListener('error', function (e) {
      try {
        var t = e.target;
        if (!t || !t.tagName) return;
        var tag = String(t.tagName).toLowerCase();
        if (tag !== 'audio' && tag !== 'video' && tag !== 'source') return;
        if (!needsNet()) return;
        toast('الصوت ده محتاج نت — نزّله مرة واحدة من الإعدادات ← «نزّل الصوت مرة واحدة»');
      } catch (x) { }
    }, true);
    window.addEventListener('offline', function () {
      toast('النت اتقطع — الصوت اللي مش متحمّل مش هيشتغل');
    });
  }

  function boot() {
    injectCss();
    watchMedia();
    document.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== document) {
        if (t.getAttribute && t.getAttribute('data-go') === 'set') {
          setTimeout(mountInto, 350);
          setTimeout(mountInto, 900);
          return;
        }
        t = t.parentNode;
      }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
