/*!
 * dalm-module.js — «منبه النهارده» / Daily alarm module
 * نسخة 1.0 · 31 ديسمبر 2026
 *
 * موديول مستقل: ملف واحد، من غير أي مكتبات، بيتـmount في أي بناء جديد.
 *   var alarm = createDailyAlarm({ mount: el, getDayItem: fn, play: {...} });
 *   alarm.init();      // يبني الشاشة ويبدأ الجدولة
 *   alarm.render();    // يعيد الرسم (نفس الارتفاع بالظبط)
 *   alarm.cleanup();   // يشيل كل حاجة: مستمعين، تايمرات، عناصر، أنماط
 *
 * مش بيلمس أي global غير اللي بياخده في options. مش بيعمل scroll ولا animation.
 */
(function (root) {
  'use strict';

  var CSS_ID = 'dalm-css';
  var VERSION = '1.0.0';

  var DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  var TYPES = [
    ['rot', '🔁 بالتبادل'],
    ['pray', '🙏 صلاة النهارده'],
    ['verse', '📖 آية النهارده'],
    ['word', '💛 قول النهارده']
  ];
  var KIND_LABEL = { pray: '🙏 صلاة النهارده', verse: '📖 آية النهارده', word: '💛 قول النهارده' };

  function ar(x) { return String(x == null ? '' : x).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function dkey(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }

  var CSS = [
    '.dalm-wrap{box-sizing:border-box;width:100%;direction:rtl;font-family:inherit;contain:layout style}',
    '.dalm-wrap *{box-sizing:border-box}',
    '.dalm-cd{background:#fffdf5;border:2px solid #d4a017;border-radius:16px;padding:12px 12px 14px;margin:0 0 10px;text-align:center}',
    '.dalm-cd h3{margin:0 0 6px;font-size:17px;font-weight:900;color:#0b1f4d}',
    '.dalm-sm{font-size:13px;line-height:1.75;color:#4a5568;font-weight:700}',
    '.dalm-row{display:grid;grid-template-columns:104px minmax(0,1fr);gap:6px;align-items:center;margin:10px 0}',
    '.dalm-bt{font:inherit;font-weight:900;font-size:14px;border:2px solid #d4a017;border-radius:12px;background:#fff8dc;color:#0b1f4d;padding:10px 6px;cursor:pointer;min-width:0;line-height:1.2}',
    '.dalm-bt.pri{background:#f2c94c}',
    '.dalm-bt.sel{background:#f2c94c;border-color:#b8860b}',
    '.dalm-time{width:100%;min-width:0;font:inherit;font-weight:900;font-size:17px;padding:9px 4px;border:2px solid #d4a017;border-radius:12px;background:#fff;color:#0b1f4d;text-align:center}',
    '.dalm-grid4{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:6px 0 10px}',
    '.dalm-grid2{display:grid;grid-template-columns:1fr 1fr;gap:5px;margin:6px 0 10px}',
    '.dalm-act{display:grid;grid-template-columns:1fr auto;gap:6px;margin-top:8px}',
    '.dalm-st{margin-top:8px;min-height:44px;font-size:13.5px;line-height:1.8;font-weight:800;color:#0b1f4d;display:flex;align-items:center;justify-content:center;text-align:center}',
    '.dalm-truth{text-align:right}',
    '.dalm-trow{display:flex;gap:8px;border-top:1px dashed #d4a017;padding:8px 0;min-height:52px;align-items:flex-start}',
    '.dalm-trow:first-child{border-top:0}',
    '.dalm-trow i{font-style:normal;font-size:15px;line-height:1.4}',
    '.dalm-trow b{display:block;font-size:13.5px;margin-bottom:2px}',
    '.dalm-trow span{font-size:13px;line-height:1.7;color:#4a5568;font-weight:700}',
    '.dalm-log{height:156px;overflow:hidden;text-align:right}',
    '.dalm-lrow{display:flex;justify-content:space-between;gap:8px;border-top:1px dashed #d4a017;padding:7px 0;font-size:13.5px;font-weight:800;height:26px;align-items:center}',
    '.dalm-lrow:first-child{border-top:0}',
    '.dalm-empty{height:156px;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:700;color:#4a5568;text-align:center;padding:0 8px}',
    /* night */
    '.dalm-night .dalm-cd{background:#141a2b;border-color:#2b3350}',
    '.dalm-night .dalm-cd h3{color:#ffe9a8}',
    '.dalm-night .dalm-sm,.dalm-night .dalm-trow span{color:#c9d3ea}',
    '.dalm-night .dalm-bt{background:#1e2438;color:#ffe9a8;border-color:#d4a017}',
    '.dalm-night .dalm-bt.sel,.dalm-night .dalm-bt.pri{background:#d4a017;color:#0b1f4d;-webkit-text-fill-color:#0b1f4d}',
    '.dalm-night .dalm-time{background:#101a33;color:#ffe9a8;border-color:#d4a017}',
    '.dalm-night .dalm-st{color:#e8eefc}',
    '.dalm-night .dalm-st b{color:#ffe9a8}',
    '.dalm-night .dalm-trow b{color:#ffe9a8}',
    /* alarm screen */
    '.dalm-ov{position:fixed;inset:0;z-index:2147483000;display:none;flex-direction:column;justify-content:center;gap:10px;padding:16px 14px;overflow-y:auto;direction:rtl;font-family:inherit;background:#fffdf5;color:#0b1f4d}',
    '.dalm-ov.on{display:flex}',
    '.dalm-ov.night{background:#141a2b;color:#e8eefc}',
    '.dalm-ovhead{display:flex;align-items:center;justify-content:space-between;gap:8px}',
    '.dalm-ovhead b{font-size:19px;font-weight:900}',
    '.dalm-ovhead small{display:block;font-size:12px;font-weight:700;opacity:.8}',
    '.dalm-ovtime{font-size:15px;font-weight:900;background:#f2c94c;color:#0b1f4d;border-radius:999px;padding:4px 12px}',
    '.dalm-ovcard{background:#fff;border:2px solid #d4a017;border-radius:16px;padding:14px}',
    '.dalm-ov.night .dalm-ovcard{background:#1b2136}',
    '.dalm-ovtag{font-size:13px;font-weight:900;color:#b8860b;margin-bottom:8px}',
    '.dalm-ovtitle{font-size:16px;font-weight:900;margin-bottom:8px}',
    '.dalm-ovtext{font-size:19px;font-weight:800;line-height:1.95}',
    '.dalm-ovsrc{font-size:13px;font-weight:700;opacity:.85;margin-top:10px}',
    '.dalm-ovnote{font-size:12px;font-weight:700;opacity:.75;text-align:center}',
    '.dalm-ov2{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
    '.dalm-ovclose{width:100%;padding:14px;border-radius:12px;border:2px solid #0b1f4d;background:#0b1f4d;color:#ffe9a8;font:inherit;font-weight:900;font-size:16px;cursor:pointer}',
    '.dalm-ov.night .dalm-ovclose{background:#f2c94c;color:#0b1f4d;border-color:#f2c94c}'
  ].join('\n');

  function injectCSS(doc) {
    if (doc.getElementById(CSS_ID)) return;
    var s = doc.createElement('style');
    s.id = CSS_ID;
    s.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(s);
  }

  function createDailyAlarm(options) {
    var opt = options || {};
    var doc = opt.document || (typeof document !== 'undefined' ? document : null);
    if (!doc) throw new Error('dalm: document required');

    var mount = opt.mount || null;
    var storageKey = opt.storageKey || 'dalm';
    var footer = Math.max(0, +opt.footerHeight || 0);
    var getDayItem = typeof opt.getDayItem === 'function' ? opt.getDayItem : function (k) { return { kind: k, label: KIND_LABEL[k], title: '', text: '', source: '' }; };
    var play = opt.play || {};
    var onChange = typeof opt.onChange === 'function' ? opt.onChange : function () { };
    var isNight = typeof opt.isNight === 'function' ? opt.isNight : function () { return false; };
    var nowFn = typeof opt.now === 'function' ? opt.now : function () { return new Date(); };
    var onOpenMeal = typeof opt.onOpenMeal === 'function' ? opt.onOpenMeal : null;
    var store = opt.storage || null;
    var tickMs = clamp(+opt.tickMs || 20000, 5000, 60000);

    var els = { wrap: null, ov: null };
    var timers = [], listeners = [], started = false;

    /* ---------- storage ---------- */
    function ls() {
      if (store) return store;
      try { return doc.defaultView.localStorage; } catch (e) { return null; }
    }
    function cfg() {
      var s = ls(), d = null;
      try { d = s ? JSON.parse(s.getItem(storageKey) || 'null') : null; } catch (e) { d = null; }
      if (!d || typeof d !== 'object' || Array.isArray(d)) d = {};
      if (d.on == null) d.on = 1;
      if (!/^\d{1,2}:\d{2}$/.test(d.t || '')) d.t = '12:00';
      if (!Array.isArray(d.days) || !d.days.length) d.days = [0, 1, 2, 3, 4, 5, 6];
      d.days = d.days.filter(function (x) { return x >= 0 && x <= 6; });
      if (!d.days.length) d.days = [0, 1, 2, 3, 4, 5, 6];
      if (['rot', 'pray', 'verse', 'word'].indexOf(d.type) < 0) d.type = 'rot';
      if (d.sound == null) d.sound = 1;
      if (!Array.isArray(d.log)) d.log = [];
      return d;
    }
    function save(d) { var s = ls(); try { if (s) s.setItem(storageKey, JSON.stringify(d)); } catch (e) { } }

    /* ---------- محتوى اليوم ---------- */
    function dayIndex(d) {
      var s = new Date(d.getFullYear(), 0, 0);
      return Math.floor((d - s) / 864e5);
    }
    function pickKind(d) {
      if (d.type && d.type !== 'rot') return d.type;
      return ['pray', 'verse', 'word'][dayIndex(nowFn()) % 3];
    }
    function item() {
      var d = cfg(), k = pickKind(d), it = null;
      try { it = getDayItem(k) || {}; } catch (e) { it = {}; }
      if (!it.kind) it.kind = k;
      if (!it.label) it.label = KIND_LABEL[k] || '';
      return it;
    }

    /* ---------- صوت ---------- */
    function playItem(it) {
      try { if (it.audioId && typeof play.clip === 'function') { play.clip(it.audioId); return 'clip'; } } catch (e) { }
      try { if (it.audioUrl && typeof play.url === 'function') { play.url(it.audioUrl); return 'clip'; } } catch (e) { }
      try { if (it.text && typeof play.speak === 'function') { play.speak(it.text); return 'tts'; } } catch (e) { }
      return 'none';
    }
    function stopItem() { try { if (typeof play.stop === 'function') play.stop(); } catch (e) { } }

    /* ---------- إشعار النظام ---------- */
    function perm() {
      try { return (typeof root.Notification === 'undefined') ? 'unsupported' : root.Notification.permission; } catch (e) { return 'unsupported'; }
    }
    function notify(it) {
      try {
        if (perm() !== 'granted') return 'noperm';
        var n = new root.Notification('⏰ منبه النهارده · ' + String(it.label || '').replace(/^[^\s]+\s/, ''), {
          body: (it.title ? it.title + ' — ' : '') + String(it.text || '').slice(0, 120),
          tag: 'dalm', dir: 'rtl', lang: 'ar'
        });
        n.onclick = function () { try { root.focus(); } catch (e) { } try { n.close(); } catch (e) { } showOverlay(it, ''); };
        return 'ok';
      } catch (e) { return 'err'; }
    }

    /* ---------- شاشة المنبه ---------- */
    function buildOverlay() {
      if (els.ov) return els.ov;
      var o = doc.createElement('div');
      o.className = 'dalm-ov';
      o.setAttribute('data-dalm', 'overlay');
      o.style.paddingBottom = (16 + footer) + 'px';
      doc.body.appendChild(o);
      els.ov = o;
      return o;
    }
    function showOverlay(it, lateTxt) {
      var o = buildOverlay();
      var now = nowFn();
      o.className = 'dalm-ov on' + (isNight() ? ' night' : '');
      var day = '';
      try { day = now.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }); } catch (e) { day = DAYS[now.getDay()]; }
      o.innerHTML =
        '<div class="dalm-ovhead"><div><b>⏰ منبه النهارده</b><small>' + esc(day) + '</small></div>' +
        '<div class="dalm-ovtime">' + ar(pad(now.getHours()) + ':' + pad(now.getMinutes())) + '</div></div>' +
        (lateTxt ? '<div class="dalm-sm" style="color:#a33;font-weight:900">' + esc(lateTxt) + '</div>' : '') +
        '<div class="dalm-ovcard">' +
        '<div class="dalm-ovtag">' + esc(it.label || '') + '</div>' +
        (it.title ? '<div class="dalm-ovtitle">' + esc(it.title) + '</div>' : '') +
        '<div class="dalm-ovtext">' + esc(it.text || '—') + '</div>' +
        (it.source && it.source !== it.title ? '<div class="dalm-ovsrc">' + esc(it.source) + '</div>' : '') +
        '</div>' +
        '<div class="dalm-ov2">' +
        '<button type="button" class="dalm-bt pri" data-dalm-ov="play" style="padding:13px 8px;font-size:16px">🔊 اسمع</button>' +
        '<button type="button" class="dalm-bt" data-dalm-ov="go" style="padding:13px 8px;font-size:15px">📖 وجبة النهارده</button>' +
        '</div>' +
        '<button type="button" class="dalm-ovclose" data-dalm-ov="close">✓ تمام، قفل المنبه</button>' +
        '<div class="dalm-ovnote">الصوت بيشتغل لوحده — لو الموبايل منعه دوس «اسمع»</div>';
      o.querySelector('[data-dalm-ov="play"]').onclick = function () { if (playItem(it) === 'none') { /* مفيش صوت متاح */ } };
      o.querySelector('[data-dalm-ov="close"]').onclick = function () { stopItem(); o.className = 'dalm-ov'; };
      o.querySelector('[data-dalm-ov="go"]').onclick = function () { stopItem(); o.className = 'dalm-ov'; try { if (onOpenMeal) onOpenMeal(); } catch (e) { } };
      return o;
    }
    function hideOverlay() { if (els.ov) els.ov.className = 'dalm-ov'; }

    /* ---------- التشغيل ---------- */
    function fire(reason) {
      var d = cfg(), now = nowFn();
      var key = dkey(now) + '|' + d.t, hm = d.t.split(':');
      var slot = new Date(now.getFullYear(), now.getMonth(), now.getDate(), +hm[0], +hm[1], 0, 0);
      var late = Math.max(0, Math.round((now - slot) / 60000));
      if (reason !== 'test' && d.log.some(function (x) { return x.key === key; })) return false;
      var it = item();
      var voice = d.sound ? playItem(it) : 'off';
      var nt = notify(it);
      d.log.unshift({ key: key, at: now.toISOString(), t: d.t, kind: it.kind, src: reason || 'timer', late: late, voice: voice });
      d.log = d.log.slice(0, 20);
      save(d);
      try { if (root.navigator && root.navigator.vibrate) root.navigator.vibrate([200, 90, 200, 90, 400]); } catch (e) { }
      showOverlay(it, (reason !== 'test' && late >= 2) ? ('فات ميعاده ' + ar(late) + ' دقيقة — رن دلوقتي') : '');
      render();
      try { onChange(d); } catch (e) { }
      return { ok: true, at: now.toISOString(), kind: it.kind, late: late, voice: voice, notif: nt };
    }

    /* ---------- الجدولة ---------- */
    function nextAt(d) {
      var now = nowFn();
      for (var i = 0; i < 8; i++) {
        var x = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
        if (d.days.indexOf(x.getDay()) < 0) continue;
        var hm = d.t.split(':');
        x.setHours(+hm[0], +hm[1], 0, 0);
        if (x.getTime() <= now.getTime()) continue;
        if (d.log.some(function (l) { return l.key === dkey(x) + '|' + d.t; })) continue;
        return x;
      }
      return null;
    }
    function tick() {
      var d = cfg();
      if (d.on) {
        var now = nowFn();
        if (d.days.indexOf(now.getDay()) >= 0) {
          var hm = d.t.split(':');
          var slot = new Date(now.getFullYear(), now.getMonth(), now.getDate(), +hm[0], +hm[1], 0, 0);
          var dt = now - slot;
          if (dt >= 0 && dt < 12 * 3600 * 1000 && !d.log.some(function (x) { return x.key === dkey(now) + '|' + d.t; })) fire('timer');
        }
      }
      schedule();
    }
    function schedule() {
      clearTimers();
      var id = setTimeout(tick, tickMs);
      timers.push(id);
    }
    function clearTimers() { timers.forEach(function (t) { clearTimeout(t); }); timers = []; }

    /* ---------- الرسم ---------- */
    function fmtNext(x) {
      try { return x.toLocaleDateString('ar-EG', { weekday: 'long', day: 'numeric', month: 'long' }) + ' · ' + ar(pad(x.getHours()) + ':' + pad(x.getMinutes())); }
      catch (e) { return DAYS[x.getDay()] + ' · ' + ar(pad(x.getHours()) + ':' + pad(x.getMinutes())); }
    }
    function statusHTML() {
      var d = cfg();
      if (!d.on) return '<div><b>مقفول</b> — مفيش منبه هيرن لحد ما تشغّله.</div>';
      var nx = nextAt(d);
      if (!nx) return '<div><b>مفيش ميعاد جاي</b> — اختار يوم من الأسبوع.</div>';
      var it = item();
      return '<div>المنبه الجاي: <b>' + esc(fmtNext(nx)) + '</b><br>هيفتح على <b>' + esc(String(it.label || '').replace(/^[^\s]+\s/, '')) + '</b></div>';
    }
    function truthHTML() {
      var d = cfg(), p = perm();
      var native = typeof opt.hasNativeAlarm === 'function' ? !!opt.hasNativeAlarm() : false;
      var rows = [
        ['✅', 'البرنامج مفتوح أو في الخلفية', 'المنبه بيرن في ميعاده، بيشغّل صوت اللي بتاع اليوم، وبيفتح على شاشته. لو التاب اتأخر في الخلفية ممكن يتأخر دقيقة، والوقت الحقيقي بيتسجل في السجل.'],
        ['❌', 'البرنامج مقفول خالص (متصفح)', 'مش هيرن. المتصفح مش بيسمح لصفحة من غير سيرفر تنبّه وهي مقفولة، وده قيد المتصفح مش عيب في البرنامج.'],
        [native ? '✅' : '⚠️', 'نسخة الأندرويد (APK)', native ? 'منبه النظام متاح — بيرن والبرنامج مقفول.' : 'مفيش منبه نظام في النسخة دي. في نسخة الأندرويد المنبه بيرن والبرنامج مقفول.'],
        [p === 'granted' ? '✅' : p === 'denied' ? '❌' : '⚠️', 'إشعارات النظام', p === 'granted' ? 'مسموح — هيجيلك إشعار بره البرنامج كمان.' : p === 'denied' ? 'مقفولة من إعدادات المتصفح/الموبايل.' : p === 'unsupported' ? 'المتصفح ده مش بيدعم الإشعارات.' : 'لسه مش مسموح — دوس «فعّل الإشعارات».']
      ];
      return '<div class="dalm-truth">' + rows.map(function (r) {
        return '<div class="dalm-trow"><i>' + r[0] + '</i><div><b>' + esc(r[1]) + '</b><span>' + esc(r[2]) + '</span></div></div>';
      }).join('') + '</div>';
    }
    function logHTML() {
      var d = cfg();
      if (!d.log.length) return '<div class="dalm-empty">لسه مفيش تنبيهات. أول ما المنبه يرن هتلاقي هنا الوقت اللي رن فيه بالظبط.</div>';
      return '<div class="dalm-log">' + d.log.slice(0, 6).map(function (x) {
        var dt = '';
        try { var z = new Date(x.at); dt = z.toLocaleDateString('ar-EG', { day: 'numeric', month: 'short' }) + ' · ' + ar(pad(z.getHours()) + ':' + pad(z.getMinutes())); } catch (e) { dt = x.at; }
        var kn = x.kind === 'verse' ? 'آية' : x.kind === 'word' ? 'قول' : 'صلاة';
        var tail = x.src === 'test' ? 'تجربة' : (x.late >= 2 ? 'متأخر ' + ar(x.late) + ' د' : 'في ميعاده');
        return '<div class="dalm-lrow"><span>' + dt + '</span><span>' + kn + ' · ' + tail + '</span></div>';
      }).join('') + '</div>';
    }
    function chips(d) {
      return DAYS.map(function (n, i) {
        var on = d.days.indexOf(i) >= 0;
        return '<button type="button" class="dalm-bt' + (on ? ' sel' : '') + '" data-dalm-day="' + i + '">' + n + '</button>';
      }).join('');
    }
    function types(d) {
      return TYPES.map(function (t) {
        return '<button type="button" class="dalm-bt' + (d.type === t[0] ? ' sel' : '') + '" data-dalm-type="' + t[0] + '">' + t[1] + '</button>';
      }).join('');
    }
    function html() {
      var d = cfg(), p = perm();
      var night = isNight() ? ' dalm-night' : '';
      return '<div class="dalm-wrap' + night + '" data-dalm="wrap">' +
        '<div class="dalm-cd"><h3>⏰ منبه النهارده</h3>' +
        '<div class="dalm-sm">منبه واحد كل يوم في الوقت اللي تحدده. بيرن لوحده، بيشغّل صوت اللي بتاع اليوم، وبيفتح على صلاته وآيته وقوله.</div>' +
        '<div class="dalm-row">' +
        '<button type="button" class="dalm-bt' + (d.on ? ' pri' : '') + '" data-dalm-on="1">' + (d.on ? '✅ شغال' : '⏸ مقفول') + '</button>' +
        '<input type="time" lang="ar-EG" class="dalm-time" data-dalm-time="1" value="' + esc(d.t) + '">' +
        '</div>' +
        '<div class="dalm-sm">أيام الأسبوع</div><div class="dalm-grid4">' + chips(d) + '</div>' +
        '<div class="dalm-sm">يفتح على إيه؟</div><div class="dalm-grid2">' + types(d) + '</div>' +
        '<div class="dalm-act">' +
        '<button type="button" class="dalm-bt" data-dalm-test="1">🔔 جرّب المنبه دلوقتي</button>' +
        '<button type="button" class="dalm-bt" data-dalm-stop="1" style="padding:10px 12px">⏹ وقّف</button>' +
        '</div>' +
        '<div class="dalm-st" data-dalm-status="1">' + statusHTML() + '</div>' +
        '</div>' +
        '<div class="dalm-cd"><h3>🔔 إشعارات النظام</h3>' +
        '<div class="dalm-sm">لو سمحت بالإشعارات، هتلاقي إشعار بره البرنامج في ميعاد المنبه — على المتصفحات اللي بتسمح بده.</div>' +
        '<button type="button" class="dalm-bt" data-dalm-perm="1" style="width:100%;margin-top:8px">' +
        (p === 'granted' ? 'الإشعارات مسموحة ✅' : p === 'denied' ? 'مقفولة من إعدادات الموبايل' : p === 'unsupported' ? 'المتصفح مش بيدعمها' : 'فعّل الإشعارات') + '</button></div>' +
        '<div class="dalm-cd"><h3>الحقيقة بالكامل</h3>' + truthHTML() + '</div>' +
        '<div class="dalm-cd"><h3>آخر التنبيهات</h3>' + logHTML() +
        (d.log.length ? '<button type="button" class="dalm-bt" data-dalm-clearlog="1" style="width:100%;margin-top:8px">🧹 امسح السجل</button>' : '') +
        '</div></div>';
    }

    function render(container) {
      if (container) mount = container;
      if (!mount) return null;
      var first = !els.wrap || !els.wrap.parentNode;
      if (first) {
        els.wrap = doc.createElement('div');
        els.wrap.setAttribute('data-dalm', 'root');
        els.wrap.addEventListener('click', onClick);
        els.wrap.addEventListener('change', onChange2);
        mount.appendChild(els.wrap);
      }
      els.wrap.innerHTML = html();
      return els.wrap;
    }

    function onClick(e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-dalm-on],[data-dalm-day],[data-dalm-type],[data-dalm-test],[data-dalm-stop],[data-dalm-perm],[data-dalm-clearlog]') : null;
      if (!t || !els.wrap.contains(t)) return;
      var d = cfg();
      if (t.hasAttribute('data-dalm-on')) { d.on = d.on ? 0 : 1; save(d); render(); onChange(d); return; }
      if (t.hasAttribute('data-dalm-day')) {
        var i = +t.getAttribute('data-dalm-day'), ix = d.days.indexOf(i);
        if (ix >= 0) { if (d.days.length === 1) return; d.days.splice(ix, 1); } else d.days.push(i);
        d.days.sort(); save(d); render(); onChange(d); return;
      }
      if (t.hasAttribute('data-dalm-type')) { d.type = t.getAttribute('data-dalm-type'); save(d); render(); onChange(d); return; }
      if (t.hasAttribute('data-dalm-test')) { fire('test'); return; }
      if (t.hasAttribute('data-dalm-stop')) { stopItem(); hideOverlay(); return; }
      if (t.hasAttribute('data-dalm-clearlog')) { d.log = []; save(d); render(); onChange(d); return; }
      if (t.hasAttribute('data-dalm-perm')) {
        try {
          if (perm() === 'unsupported') return;
          root.Notification.requestPermission().then(function () { render(); }).catch(function () { render(); });
        } catch (err) { }
      }
    }
    function onChange2(e) {
      var t = e.target;
      if (t && t.hasAttribute && t.hasAttribute('data-dalm-time')) {
        var d = cfg();
        if (/^\d{1,2}:\d{2}$/.test(t.value || '')) { d.t = t.value; save(d); render(); onChange(d); }
      }
    }

    /* ---------- دورة الحياة ---------- */
    function onVis() { if (!doc.hidden) { tick(); render(); } }
    function onFocus() { tick(); render(); }
    function init(container) {
      injectCSS(doc);
      if (container) mount = container;
      render();
      if (!started) {
        started = true;
        doc.addEventListener('visibilitychange', onVis);
        root.addEventListener('focus', onFocus);
        listeners.push([doc, 'visibilitychange', onVis], [root, 'focus', onFocus]);
        schedule();
        tick();
      }
      return api;
    }
    function cleanup() {
      clearTimers();
      listeners.forEach(function (l) { try { l[0].removeEventListener(l[1], l[2]); } catch (e) { } });
      listeners = [];
      started = false;
      hideOverlay();
      if (els.ov && els.ov.parentNode) els.ov.parentNode.removeChild(els.ov);
      els.ov = null;
      if (els.wrap && els.wrap.parentNode) els.wrap.parentNode.removeChild(els.wrap);
      els.wrap = null;
      var st = doc.getElementById(CSS_ID);
      if (st && st.parentNode) st.parentNode.removeChild(st);
    }

    var api = {
      version: VERSION,
      init: init,
      render: render,
      cleanup: cleanup,
      fire: fire,
      tick: tick,
      cfg: cfg,
      setCfg: function (patch) { var d = cfg(); for (var k in patch) if (Object.prototype.hasOwnProperty.call(patch, k)) d[k] = patch[k]; save(d); render(); onChange(d); return d; },
      nextAt: function () { return nextAt(cfg()); },
      item: item,
      status: function () { return { cfg: cfg(), next: nextAt(cfg()), item: item(), permission: perm() }; }
    };
    return api;
  }

  root.createDailyAlarm = createDailyAlarm;
  if (typeof module !== 'undefined' && module.exports) module.exports = createDailyAlarm;
})(typeof window !== 'undefined' ? window : this);
