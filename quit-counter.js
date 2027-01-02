/*!
 * Quit Counter — «عداد أيام البطولة» — standalone module v1.0
 * Self-contained: no dependencies, injects its own CSS, one file.
 * Public API: window.QuitCounter.create(options) -> instance
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else (typeof window !== 'undefined' ? window : globalThis).QuitCounter = factory();
})(typeof window !== 'undefined' ? window : this, function () {
  'use strict';
  var W = (typeof window !== 'undefined') ? window : (typeof globalThis !== 'undefined' ? globalThis : this);

  var VERSION = '1.0';
  var CSS = ".qc-ov[data-theme='day'] .qc-input{color-scheme:light}.qc-ov[data-theme='night'] .qc-input{color-scheme:dark}\n.qc-card,.qc-ov{\n  --qc-bg:#FFF8DE;--qc-bd:#C9A648;--qc-fg:#09204A;--qc-mut:#5F6F93;--qc-acc:#0B6B3A;\n  --qc-chip-bg:#E8F7EE;--qc-btn-bg:#FFFFFF;--qc-btn-fg:#0B1F4D;--qc-prev-bg:#FFF8DC;\n  --qc-save-bg:#0B1F4D;--qc-save-fg:#FFE9A8;\n}\n.qc-card[data-theme=\"night\"],.qc-ov[data-theme=\"night\"]{\n  --qc-bg:#101A33;--qc-bd:#C9A648;--qc-fg:#FFF8DE;--qc-mut:#C9D2E6;--qc-acc:#9BE8B8;\n  --qc-chip-bg:#12331F;--qc-btn-bg:#101A33;--qc-btn-fg:#FFF8DE;--qc-prev-bg:#0F1730;\n  --qc-save-bg:#C9A648;--qc-save-fg:#09204A;\n}\n.qc-card{display:block;width:100%;box-sizing:border-box;min-height:var(--qc-card-h,236px);padding:12px;\n  background:var(--qc-bg);border:2px solid var(--qc-bd);border-radius:14px;color:var(--qc-fg);\n  direction:rtl;text-align:right;font:inherit;contain:layout paint}\n.qc-card *,.qc-ov *{box-sizing:border-box}\n.qc-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 2px}\n.qc-title{font-size:15px;font-weight:900;line-height:1.35;color:var(--qc-fg)}\n.qc-chip{font-size:13px;font-weight:900;line-height:1.6;color:var(--qc-acc);background:var(--qc-chip-bg);\n  border:1px solid var(--qc-acc);border-radius:999px;padding:2px 9px;white-space:nowrap}\n.qc-body{min-height:var(--qc-body-h,104px);display:flex;flex-direction:column;justify-content:center}\n.qc-big{font-size:30px;font-weight:900;line-height:1.3;color:var(--qc-acc);text-align:center;margin:2px 0}\n.qc-line{font-size:14px;font-weight:800;line-height:1.7;color:var(--qc-mut);text-align:center}\n.qc-empty{padding-top:26px}\n.qc-btn{display:block;width:100%;margin:8px 0 0;font:inherit;font-size:15px;font-weight:900;padding:10px 8px;\n  border-radius:12px;border:2px solid var(--qc-bd);background:var(--qc-btn-bg);color:var(--qc-btn-fg);cursor:pointer}\n.qc-hint{font-size:13px;font-weight:800;line-height:1.4;color:var(--qc-mut);text-align:center;margin:8px 0 0}\nhtml.qc-lock{overflow:hidden}\n.qc-ov{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;\n  background:rgba(6,12,30,.62);padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));\n  direction:rtl;font:inherit;color:var(--qc-fg)}\n.qc-sheet{width:100%;max-width:420px;overflow:auto;max-height:calc(100% - var(--qc-footer-h,0px));\n  background:var(--qc-bg);border:2px solid var(--qc-bd);border-radius:18px;padding:14px;\n  box-shadow:0 14px 44px rgba(0,0,0,.45);color:var(--qc-fg)}\n.qc-shead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 0 6px}\n.qc-shead b{font-size:17px;font-weight:900;color:var(--qc-fg)}\n.qc-x{background:transparent;border:0;font-size:22px;line-height:1;color:var(--qc-fg);padding:2px 8px;cursor:pointer}\n.qc-sub{font-size:14px;font-weight:800;color:var(--qc-mut);text-align:center;margin:0 0 10px}\n.qc-input{display:block;width:100%;height:48px;font:inherit;font-size:17px;font-weight:800;padding:6px 8px;\n  border:2px solid var(--qc-bd);border-radius:12px;background:var(--qc-prev-bg);color:var(--qc-fg);\n  direction:ltr;text-align:center;-webkit-text-fill-color:currentColor}\n.qc-quick{display:flex;gap:8px;margin:8px 0 10px}\n.qc-quick button{flex:1 1 0;font:inherit;font-size:14px;font-weight:900;padding:9px 6px;border-radius:11px;\n  border:2px solid var(--qc-bd);background:var(--qc-btn-bg);color:var(--qc-btn-fg);cursor:pointer}\n.qc-warn{display:none;font-size:14px;font-weight:900;color:#B3261E;text-align:center;margin:0 0 8px}\n.qc-ov.qc-bad .qc-warn{display:block}\n.qc-prev{border:2px dashed var(--qc-bd);border-radius:14px;background:var(--qc-prev-bg);padding:10px;\n  text-align:center;margin:0 0 10px;min-height:86px}\n.qc-prev-big{font-size:26px;font-weight:900;line-height:1.35;color:var(--qc-acc)}\n.qc-prev-l1,.qc-prev-l2{font-size:14px;font-weight:800;line-height:1.75;color:var(--qc-mut);min-height:20px}.qc-prev-date{font-size:13px;font-weight:800;line-height:1.6;color:var(--qc-mut);min-height:18px}\n.qc-actions{display:flex;gap:8px}\n.qc-actions button{flex:1 1 0;font:inherit;font-size:16px;font-weight:900;padding:12px 8px;border-radius:12px;\n  border:2px solid var(--qc-bd);cursor:pointer}\n.qc-save{background:var(--qc-save-bg);color:var(--qc-save-fg);border-color:var(--qc-save-bg)}\n.qc-cancel{background:var(--qc-btn-bg);color:var(--qc-btn-fg)}\n@media (prefers-reduced-motion:reduce){.qc-card,.qc-ov,.qc-sheet{transition:none!important;animation:none!important}}\n";

  var DEF = {
    storeKey: 'quit3',
    sheetTitle: 'تاريخ آخر تبطيل',
    hint: 'لو النهارده صعب، ده هدفك بكرة',
    emptyText: 'لسه مفيش تاريخ — حدّد امتى بطلت',
    chipText: 'محافظ',
    titleSuffix: ' · عداد أيام البطولة',
    btnEdit: '📅 عدّل التاريخ',
    btnSet: '📅 حدّد تاريخ آخر تبطيل',
    save: 'حفظ',
    cancel: 'إلغاء',
    today: 'النهارده',
    yesterday: 'امبارح',
    lastWeek: 'من أسبوع',
    future: 'التاريخ ده في المستقبل — اختار يوم لحد النهارده',
    pickFirst: 'اختار التاريخ الأول',
    saved: 'اتحفظ ✓ — العداد اتحدّث',
    bad: 'اختار تاريخ صح'
  };

  /* ---------- arabic digits + plural ---------- */
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function p2(n) { return (n < 10 ? '0' : '') + n; }
  function plural(n, one, two, few, many) {
    if (n === 1) return one;
    if (n === 2) return two;
    if (n >= 3 && n <= 10) return ar(n) + ' ' + few;
    return ar(n) + ' ' + many;
  }
  var wDay = function (n) { return n === 1 ? 'يوم واحد' : n === 2 ? 'يومين' : (n >= 3 && n <= 10 ? ar(n) + ' أيام' : ar(n) + ' يوم'); };
  var wWeek = function (n) { return n === 1 ? 'أسبوع واحد' : n === 2 ? 'أسبوعين' : (n >= 3 && n <= 10 ? ar(n) + ' أسابيع' : ar(n) + ' أسبوع'); };
  var wMonth = function (n) { return n === 1 ? 'شهر واحد' : n === 2 ? 'شهرين' : (n >= 3 && n <= 10 ? ar(n) + ' شهور' : ar(n) + ' شهر'); };
  var wYear = function (n) { return n === 1 ? 'سنة' : n === 2 ? 'سنتين' : (n >= 3 && n <= 10 ? ar(n) + ' سنين' : ar(n) + ' سنة'); };

  /* ---------- dates ---------- */
  function todayISO() { var d = new Date(); return d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate()); }
  function parseISO(v) {
    if (!v) return null;
    var p = String(v).split('-'); if (p.length !== 3) return null;
    var y = +p[0], m = +p[1], d = +p[2]; if (!y || !m || !d) return null;
    var dt = new Date(y, m - 1, d);
    if (isNaN(dt.getTime()) || dt.getFullYear() !== y || dt.getMonth() !== m - 1 || dt.getDate() !== d) return null;
    return dt;
  }
  function addMonths(f, m) {
    var tot = f.getMonth() + m, y = f.getFullYear() + Math.floor(tot / 12), mo = ((tot % 12) + 12) % 12;
    var dim = new Date(y, mo + 1, 0).getDate();
    return new Date(y, mo, Math.min(f.getDate(), dim));
  }
  /** days since iso (0 = today), and the y/m/d breakdown, in calendar terms */
  function breakdown(iso) {
    var f = parseISO(iso); if (!f) return null;
    var t = new Date(), to = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    var total = Math.round((to - f) / 864e5); if (total < 0) total = 0;
    var months = (to.getFullYear() - f.getFullYear()) * 12 + (to.getMonth() - f.getMonth());
    var anchor = addMonths(f, months);
    if (anchor > to) { months--; anchor = addMonths(f, months); }
    if (months < 0) months = 0;
    var days = Math.round((to - anchor) / 864e5); if (days < 0) days = 0;
    return { totalDays: total, totalMonths: months, y: Math.floor(months / 12), m: months % 12, d: days };
  }
  function compose(b) {
    if (!b) return '';
    if (b.totalDays === 0) return 'النهارده أول يوم';
    var p = [];
    if (b.y > 0) p.push(wYear(b.y));
    if (b.m > 0) p.push(wMonth(b.m));
    if (b.d > 0) p.push(wDay(b.d));
    return p.length ? p.join(' و ') : wDay(b.totalDays);
  }
  function describe(iso) {
    var b = breakdown(iso); if (!b) return null;
    var weeks = Math.floor(b.totalDays / 7);
    return {
      date: iso, days: b.totalDays, weeks: weeks, months: b.totalMonths, years: b.y,
      daysText: wDay(b.totalDays), weeksText: weeks >= 1 ? wWeek(weeks) : '',
      monthsText: wMonth(b.totalMonths), partsText: compose(b),
      dateText: ar(+iso.split('-')[2]) + '/' + ar(+iso.split('-')[1]) + '/' + ar(+iso.split('-')[0])
    };
  }

  /* ---------- storage ---------- */
  function ls() { try { return W.localStorage; } catch (e) { return null; } }
  function readStore(key) {
    try { var o = JSON.parse(ls().getItem(key) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
  }
  function writeStore(key, obj) { try { ls().setItem(key, JSON.stringify(obj)); return true; } catch (e) { return false; } }
  function readDate(key, topic) {
    var o = readStore(key), v = o[topic.key];
    if (!v && topic.legacyKey) v = o[topic.legacyKey];
    return parseISO(v) ? v : '';
  }

  /* ---------- theme ---------- */
  function autoNight() {
    try {
      var h = W.document.documentElement, b = W.document.body;
      if (h.classList.contains('v7n') || h.classList.contains('night') || h.classList.contains('rdn795')) return true;
      if (b && (b.getAttribute('data-night') === '1' || b.classList.contains('night'))) return true;
      if (W.matchMedia && W.matchMedia('(prefers-color-scheme: dark)').matches) return true;
    } catch (e) {}
    return false;
  }

  /* ---------- css ---------- */
  function ensureCSS() {
    var d = W.document;
    if (d.getElementById('qc-css')) return;
    var s = d.createElement('style'); s.id = 'qc-css'; s.textContent = CSS;
    (d.head || d.documentElement).appendChild(s);
  }
  function el(tag, cls, html) {
    var e = W.document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(x) { return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- instance ---------- */
  function create(options) {
    var o = options || {};
    var S = {}; for (var k in DEF) S[k] = DEF[k];
    for (var k2 in (o.strings || {})) S[k2] = o.strings[k2];
    var storeKey = o.storeKey || S.storeKey;
    var topics = o.topics || (o.topic ? [o.topic] : []);
    if (!topics.length) throw new Error('QuitCounter: topics required');
    var host = typeof o.host === 'string' ? W.document.querySelector(o.host) : o.host;
    if (!host) throw new Error('QuitCounter: host required');
    var themeFn = typeof o.theme === 'function' ? o.theme : autoNight;
    var onChange = typeof o.onChange === 'function' ? o.onChange : function () {};
    var toastFn = typeof o.toast === 'function' ? o.toast : function () {};
    var nodes = {};      // topic.key -> card element
    var sheet = null, lastFocus = null, destroyed = false;

    ensureCSS();

    function state(topic) {
      var v = readDate(storeKey, topic);
      var d = v ? describe(v) : null;
      return { topic: topic.key, label: topic.label, date: v, days: d ? d.days : null, info: d };
    }

    function cardHTML(topic) {
      var st = state(topic), d = st.info;
      var h = '<div class="qc-head"><span class="qc-title">' + esc(topic.label || '') + esc(S.titleSuffix) + '</span>' +
              '<span class="qc-chip">' + esc(S.chipText) + '</span></div>' +
              '<div class="qc-body">';
      if (!d) {
        h += '<div class="qc-line qc-empty">' + esc(S.emptyText) + '</div>';
      } else {
        h += '<div class="qc-big">' + d.daysText + '</div>';
        if (d.partsText !== d.daysText) h += '<div class="qc-line">' + d.partsText + '</div>';
        h += '<div class="qc-line">' + (d.weeksText || '&nbsp;') + '</div>';
        h += '<div class="qc-line qc-date">بدأت من ' + d.dateText + '</div>';
      }
      h += '</div><button type="button" class="qc-btn">' + (d ? esc(S.btnEdit) : esc(S.btnSet)) + '</button>' +
           '<div class="qc-hint">' + esc(S.hint) + '</div>';
      return h;
    }

    function paintCard(topic) {
      var n = nodes[topic.key]; if (!n) return;
      n.innerHTML = cardHTML(topic);
      n.setAttribute('data-theme', themeFn() ? 'night' : 'day');
      n.querySelector('.qc-btn').addEventListener('click', function (ev) {
        ev.preventDefault(); ev.stopPropagation(); openSheet(topic.key);
      });
    }

    function render() {
      if (destroyed) return;
      var want = {};
      topics.forEach(function (t) {
        var n = nodes[t.key];
        if (!n) {
          n = el('div', 'qc-card'); n.setAttribute('data-qc-topic', t.key);
          host.appendChild(n); nodes[t.key] = n;
        }
        want[t.key] = 1; paintCard(t);
      });
      Object.keys(nodes).forEach(function (k3) { if (!want[k3]) { nodes[k3].remove(); delete nodes[k3]; } });
      if (sheet) sheet.setAttribute('data-theme', themeFn() ? 'night' : 'day');
      return api;
    }

    function setTheme(name) {
      var v = name || (themeFn() ? 'night' : 'day');
      Object.keys(nodes).forEach(function (k4) { nodes[k4].setAttribute('data-theme', v); });
      if (sheet) sheet.setAttribute('data-theme', v);
      return api;
    }

    /* ----- the small date screen ----- */
    function buildSheet(topic) {
      var st = state(topic);
      var wrap = el('div', 'qc-ov');
      wrap.innerHTML =
        '<div class="qc-sheet" role="dialog" aria-modal="true" aria-label="' + esc(S.sheetTitle) + '">' +
          '<div class="qc-shead"><b>' + esc(S.sheetTitle) + '</b><button type="button" class="qc-x" aria-label="إغلاق">✕</button></div>' +
          '<div class="qc-sub">' + esc(topic.label || '') + '</div>' +
          '<input type="date" class="qc-input" max="' + todayISO() + '" value="' + esc(st.date) + '">' +
          '<div class="qc-quick">' +
            '<button type="button" data-q="-0">' + esc(S.today) + '</button>' +
            '<button type="button" data-q="-1">' + esc(S.yesterday) + '</button>' +
            '<button type="button" data-q="-7">' + esc(S.lastWeek) + '</button>' +
          '</div>' +
          '<div class="qc-warn">' + esc(S.future) + '</div>' +
          '<div class="qc-prev"><div class="qc-prev-big">—</div><div class="qc-prev-l1"></div><div class="qc-prev-l2"></div><div class="qc-prev-date"></div></div>' +
          '<div class="qc-actions"><button type="button" class="qc-save">' + esc(S.save) + '</button>' +
          '<button type="button" class="qc-cancel">' + esc(S.cancel) + '</button></div>' +
        '</div>';
      wrap.setAttribute('data-theme', themeFn() ? 'night' : 'day');
      return wrap;
    }

    function preview() {
      if (!sheet) return;
      var inp = sheet.querySelector('.qc-input');
      var big = sheet.querySelector('.qc-prev-big'), l1 = sheet.querySelector('.qc-prev-l1'), l2 = sheet.querySelector('.qc-prev-l2'), l3 = sheet.querySelector('.qc-prev-date');
      var v = inp.value;
      sheet.classList.remove('qc-bad');
      if (!v) { big.textContent = '—'; l1.textContent = S.pickFirst; l2.textContent = ''; l3.textContent = ''; return; }
      if (v > todayISO()) { sheet.classList.add('qc-bad'); big.textContent = '—'; l1.textContent = ''; l2.textContent = ''; l3.textContent = ''; return; }
      var d = describe(v);
      if (!d) { sheet.classList.add('qc-bad'); big.textContent = '—'; l1.textContent = ''; l2.textContent = ''; l3.textContent = ''; return; }
      big.textContent = d.daysText;
      l1.textContent = (d.partsText === d.daysText ? '' : d.partsText);
      l2.textContent = d.weeksText;
      l3.textContent = 'من ' + d.dateText;
    }

    function openSheet(topicKey) {
      var topic = topics.filter(function (t) { return t.key === topicKey; })[0];
      if (!topic || destroyed) return;
      close();
      lastFocus = W.document.activeElement;
      sheet = buildSheet(topic);
      W.document.body.appendChild(sheet);
      var inp = sheet.querySelector('.qc-input');
      inp.addEventListener('input', preview);
      inp.addEventListener('change', preview);
      sheet.querySelector('.qc-x').addEventListener('click', function (e) { e.preventDefault(); close(); });
      sheet.querySelector('.qc-cancel').addEventListener('click', function (e) { e.preventDefault(); close(); });
      sheet.addEventListener('click', function (e) { if (e.target === sheet) close(); });
      Array.prototype.forEach.call(sheet.querySelectorAll('[data-q]'), function (b) {
        b.addEventListener('click', function (e) {
          e.preventDefault();
          var d = new Date(); d.setDate(d.getDate() + (+b.getAttribute('data-q')));
          inp.value = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
          preview();
        });
      });
      sheet.querySelector('.qc-save').addEventListener('click', function (e) {
        e.preventDefault();
        var v = inp.value;
        if (!parseISO(v) || v > todayISO()) { sheet.classList.add('qc-bad'); preview(); toastFn(S.bad); return; }
        save(topic, v); close(); toastFn(S.saved);
      });
      W.document.documentElement.classList.add('qc-lock');
      preview();
      return api;
    }

    function close() {
      if (!sheet) return;
      sheet.remove(); sheet = null;
      W.document.documentElement.classList.remove('qc-lock');
      try { if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); } catch (e) {}
    }

    function save(topic, iso) {
      var o2 = readStore(storeKey);
      o2[topic.key] = iso;
      if (topic.legacyKey && o2[topic.legacyKey]) delete o2[topic.legacyKey];
      writeStore(storeKey, o2);
      var st = state(topic);
      paintCard(topic);
      onChange(st);
      return st;
    }

    function onKey(ev) { if (ev.key === 'Escape') close(); }
    W.document.addEventListener('keydown', onKey, true);

    var api = {
      version: VERSION,
      render: render,
      openSheet: openSheet,
      close: close,
      setTheme: setTheme,
      save: save,
      getState: function () { return topics.map(state); },
      element: function (key) { return nodes[key] || null; },
      destroy: function () {
        destroyed = true;
        close();
        Object.keys(nodes).forEach(function (k5) { nodes[k5].remove(); });
        nodes = {};
        W.document.removeEventListener('keydown', onKey, true);
        W.document.documentElement.classList.remove('qc-lock');
      }
    };
    return api;
  }

  return {
    version: VERSION,
    create: create,
    describe: describe,
    breakdown: breakdown,
    plural: { day: wDay, week: wWeek, month: wMonth, year: wYear },
    todayISO: todayISO
  };
});
