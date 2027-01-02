/* ============================================================
   السنكسار — موديول مستقل
   namespace: window.SMX (واحد بس)
   صفر مراقبة DOM · صفر مؤقتات متكرّرة · صفر تمرير أوتوماتيك
   كل النصوص من window.SMX_DATA (منقولة من موقع الأنبا تكلا)
   ============================================================ */
(function (w, doc) {
  'use strict';

  var NS = (w.SMX = w.SMX || {});
  if (NS.__ready) { return; }
  NS.__ready = true;
  NS.version = '1.0.0';

  var AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  var COPTIC_MONTHS = ['توت', 'بابة', 'هاتور', 'كيهك', 'طوبة', 'أمشير', 'برمهات',
                       'برمودة', 'بشنس', 'بؤونة', 'أبيب', 'مسرى', 'النسئ'];
  var WEEKDAYS = ['الأحد', 'الاتنين', 'الثلاثا', 'الأربعا', 'الخميس', 'الجمعة', 'السبت'];
  var GREG_MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو',
                     'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  var EPOCH = 1825030; /* JDN ليوم 1 توت سنة 1 للشهداء */

  /* ---------- أدوات ---------- */
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (c) { return AR_DIGITS[+c]; });
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function gregToJDN(y, m, d) {
    var a = Math.floor((14 - m) / 12);
    var yy = y + 4800 - a;
    var mm = m + 12 * a - 3;
    return d + Math.floor((153 * mm + 2) / 5) + 365 * yy +
      Math.floor(yy / 4) - Math.floor(yy / 100) + Math.floor(yy / 400) - 32045;
  }
  function jdnToGreg(j) {
    var a = j + 32044;
    var b = Math.floor((4 * a + 3) / 146097);
    var c = a - Math.floor(146097 * b / 4);
    var dd = Math.floor((4 * c + 3) / 1461);
    var e = c - Math.floor(1461 * dd / 4);
    var m = Math.floor((5 * e + 2) / 153);
    return {
      y: 100 * b + dd - 4800 + Math.floor(m / 10),
      m: m + 3 - 12 * Math.floor(m / 10),
      d: e - Math.floor((153 * m + 2) / 5) + 1
    };
  }
  function jdnToCoptic(j) {
    var days = j - EPOCH;
    var y = Math.floor((days * 4 + 3) / 1461) + 1;
    var start = EPOCH + 365 * (y - 1) + Math.floor(y / 4);
    if (j < start) { y -= 1; start = EPOCH + 365 * (y - 1) + Math.floor(y / 4); }
    var doy = j - start;
    var ylen = 365 + (y % 4 === 3 ? 1 : 0);
    if (doy >= ylen) { y += 1; start = EPOCH + 365 * (y - 1) + Math.floor(y / 4); doy = j - start; }
    return { y: y, m: Math.floor(doy / 30) + 1, d: (doy % 30) + 1 };
  }
  function copticToJDN(y, m, d) {
    return EPOCH + 365 * (y - 1) + Math.floor(y / 4) + 30 * (m - 1) + d - 1;
  }
  function weekdayOfJDN(j) { return (j + 1) % 7; } /* 0 = الأحد */

  /* تحويل أي مدخل (Date أو {y,m,d} أو "YYYY-MM-DD") لـ {y,m,d} ميلادي */
  function toYMD(v) {
    if (!v) { return todayYMD(); }
    if (typeof v === 'string') {
      var p = v.split('-');
      return { y: +p[0], m: +p[1], d: +p[2] };
    }
    if (typeof v.getFullYear === 'function') {
      return { y: v.getFullYear(), m: v.getMonth() + 1, d: v.getDate() };
    }
    return { y: +v.y, m: +v.m, d: +v.d };
  }
  function todayYMD() {
    var n = new Date();
    return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
  }
  function addDays(ymd, n) {
    return jdnToGreg(gregToJDN(ymd.y, ymd.m, ymd.d) + n);
  }
  function sameDay(a, b) { return a.y === b.y && a.m === b.m && a.d === b.d; }
  function daysInMonth(y, m) { return new Date(y, m, 0).getDate(); }

  /* ---------- الواجهة البرمجية ---------- */
  NS.months = COPTIC_MONTHS.slice();
  NS.coptic = function (date) {
    var g = toYMD(date);
    return jdnToCoptic(gregToJDN(g.y, g.m, g.d));
  };
  NS.toGregorian = function (cy, cm, cd) { return jdnToGreg(copticToJDN(cy, cm, cd)); };
  NS.today = function () { return todayYMD(); };
  NS.monthName = function (m) { return COPTIC_MONTHS[m - 1] || ''; };
  NS.copticLabel = function (c) { return ar(c.d) + ' ' + COPTIC_MONTHS[c.m - 1] + ' ' + ar(c.y); };
  NS.gregLabel = function (g) {
    var wd = WEEKDAYS[weekdayOfJDN(gregToJDN(g.y, g.m, g.d))];
    return wd + ' ' + ar(g.d) + ' ' + GREG_MONTHS[g.m - 1] + ' ' + ar(g.y);
  };
  NS.dayInfo = function (cm, cd) {
    var data = w.SMX_DATA && w.SMX_DATA.days ? w.SMX_DATA.days[cm + '-' + cd] : null;
    return data || null;
  };
  NS.entries = function (cm, cd) {
    var info = NS.dayInfo(cm, cd);
    return info ? info.e : null;
  };
  NS.sourceUrl = function (cm, cd) {
    var info = NS.dayInfo(cm, cd);
    return info ? info.u : null;
  };
  NS.coverage = function () {
    var days = (w.SMX_DATA && w.SMX_DATA.days) || {};
    var keys = Object.keys(days);
    var entries = 0, empty = 0;
    for (var i = 0; i < keys.length; i++) {
      var e = days[keys[i]].e || [];
      entries += e.length;
      if (!e.length) { empty += 1; }
    }
    return { days: keys.length, entries: entries, emptyDays: empty };
  };

  /* ---------- التخزين المحلي (اختياري وآمن) ---------- */
  function readTheme() {
    try { return w.localStorage.getItem('smx-theme') || ''; } catch (e) { return ''; }
  }
  function writeTheme(t) {
    try { w.localStorage.setItem('smx-theme', t); } catch (e) {}
  }
  NS.setTheme = function (theme) {
    var night = theme === 'night' || theme === 'dark';
    doc.documentElement.classList.toggle('smx-night', night);
    writeTheme(night ? 'night' : 'day');
    return night ? 'night' : 'day';
  };
  NS.getTheme = function () {
    return doc.documentElement.classList.contains('smx-night') ? 'night' : 'day';
  };

  /* ---------- بناء العناصر ---------- */
  function el(tag, cls, text) {
    var n = doc.createElement(tag);
    if (cls) { n.className = cls; }
    if (text !== undefined && text !== null) { n.textContent = text; }
    return n;
  }

  function buildCard(entry, index, total, url) {
    var card = el('article', 'smx-card');

    var head = el('div', 'smx-card-head');
    head.appendChild(el('span', 'smx-chip', ar(index + 1) + '/' + ar(total)));
    var title = el('h3', 'smx-card-title', entry.t || 'تذكار');
    head.appendChild(title);
    card.appendChild(head);

    var body = el('div', 'smx-card-body');
    var paras = (entry.p && entry.p.length) ? entry.p : ['المصدر مبيذكرش تفاصيل لليوم ده.'];
    for (var i = 0; i < paras.length; i++) {
      body.appendChild(el('p', 'smx-p', paras[i]));
    }
    card.appendChild(body);

    card.appendChild(el('div', 'smx-card-fade'));

    var foot = el('div', 'smx-card-foot');
    var link = el('a', 'smx-src-link', 'المصدر: الأنبا تكلا ↗');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    foot.appendChild(link);
    foot.appendChild(el('span', 'smx-card-note', 'منقول حرفياً'));
    card.appendChild(foot);

    return card;
  }

  /* ---------- التركيب ---------- */
  NS.mount = function (root, options) {
    if (!root) { throw new Error('SMX.mount: مفيش عنصر'); }
    var opts = options || {};
    var state = { ymd: toYMD(opts.date), theme: null, opts: opts };

    root.classList.add('smx');
    root.innerHTML = '';
    if (opts.cardHeight) { root.style.setProperty('--smx-card-h', opts.cardHeight + 'px'); }

    var head = el('div', 'smx-head');
    if (opts.hideHeader) { head.style.display = 'none'; }
    var eyebrow = el('div', 'smx-eyebrow', 'السنكسار — سير القديسين');
    var copEl = el('div', 'smx-cop', '');
    var gregEl = el('div', 'smx-greg', '');
    var themeBtn = el('button', 'smx-theme', '🌙');
    themeBtn.type = 'button';
    themeBtn.setAttribute('aria-label', 'تبديل الوضع الليلي');
    head.appendChild(eyebrow);
    head.appendChild(copEl);
    head.appendChild(gregEl);
    head.appendChild(themeBtn);
    root.appendChild(head);

    var nav = el('div', 'smx-nav');
    if (opts.hideHeader) { nav.style.display = 'none'; }
    var prevBtn = el('button', 'smx-btn', '‹ اليوم اللي فات');
    var todayBtn = el('button', 'smx-btn smx-btn-today', 'النهاردة');
    var nextBtn = el('button', 'smx-btn', 'اليوم اللي جاي ›');
    prevBtn.type = todayBtn.type = nextBtn.type = 'button';
    nav.appendChild(prevBtn);
    nav.appendChild(todayBtn);
    nav.appendChild(nextBtn);
    root.appendChild(nav);

    var pick = el('div', 'smx-pick');
    pick.appendChild(el('span', 'smx-pick-label', 'تاريخ مخصّص'));
    var fields = el('div', 'smx-pick-fields');

    var daySel = doc.createElement('select');
    daySel.className = 'smx-sel';
    daySel.setAttribute('aria-label', 'اليوم');
    var i, o;
    for (i = 1; i <= 31; i++) {
      o = doc.createElement('option');
      o.value = String(i);
      o.textContent = ar(i);
      daySel.appendChild(o);
    }
    var monSel = doc.createElement('select');
    monSel.className = 'smx-sel';
    monSel.setAttribute('aria-label', 'الشهر');
    for (i = 1; i <= 12; i++) {
      o = doc.createElement('option');
      o.value = String(i);
      o.textContent = GREG_MONTHS[i - 1];
      monSel.appendChild(o);
    }
    var yearSel = doc.createElement('select');
    yearSel.className = 'smx-sel';
    yearSel.setAttribute('aria-label', 'السنة');
    for (i = 1990; i <= 2060; i++) {
      o = doc.createElement('option');
      o.value = String(i);
      o.textContent = ar(i);
      yearSel.appendChild(o);
    }
    fields.appendChild(daySel);
    fields.appendChild(monSel);
    fields.appendChild(yearSel);
    pick.appendChild(fields);
    root.appendChild(pick);

    var list = el('div', 'smx-list');
    root.appendChild(list);

    var foot = el('div', 'smx-foot');
    foot.appendChild(el('span', null, 'النصوص كلها منقولة حرفياً من كتاب السنكسار على موقع الأنبا تكلا هيمانوت. '));
    var footLink = el('a', null, 'موقع الأنبا تكلا');
    footLink.href = 'https://st-takla.org/Full-Free-Coptic-Books/Synaxarium-or-Synaxarion/';
    footLink.target = '_blank';
    footLink.rel = 'noopener noreferrer';
    foot.appendChild(footLink);
    root.appendChild(foot);

    function render() {
      var cop = NS.coptic(state.ymd);
      var info = NS.dayInfo(cop.m, cop.d);
      var url = info ? info.u : 'https://st-takla.org/Full-Free-Coptic-Books/Synaxarium-or-Synaxarion/';

      copEl.textContent = NS.copticLabel(cop);
      gregEl.textContent = NS.gregLabel(state.ymd);
      daySel.value = String(state.ymd.d);
      monSel.value = String(state.ymd.m);
      yearSel.value = String(state.ymd.y);
      themeBtn.textContent = NS.getTheme() === 'night' ? '☀️' : '🌙';

      while (list.firstChild) { list.removeChild(list.firstChild); }

      if (!info || !info.e || !info.e.length) {
        var empty = el('div', 'smx-empty');
        empty.appendChild(el('div', null, 'مفيش تذكار مسجّل في المصدر لليوم ده.'));
        empty.appendChild(el('div', null, 'اليوم ' + NS.copticLabel(cop)));
        list.appendChild(empty);
      } else {
        for (var i = 0; i < info.e.length; i++) {
          var card = buildCard(info.e[i], i, info.e.length, url);
          list.appendChild(card);
          var body = card.querySelector('.smx-card-body');
          if (body.scrollHeight > body.clientHeight + 2) {
            card.classList.add('smx-has-more');
          }
        }
      }
      if (typeof opts.onDay === 'function') { opts.onDay(cop, state.ymd); }
    }

    prevBtn.addEventListener('click', function () { state.ymd = addDays(state.ymd, -1); render(); });
    nextBtn.addEventListener('click', function () { state.ymd = addDays(state.ymd, 1); render(); });
    todayBtn.addEventListener('click', function () { state.ymd = todayYMD(); render(); });
    function onPick() {
      var y = +yearSel.value;
      var m = +monSel.value;
      var d = +daySel.value;
      var dim = daysInMonth(y, m);
      if (d > dim) { d = dim; }
      state.ymd = { y: y, m: m, d: d };
      render();
    }
    daySel.addEventListener('change', onPick);
    monSel.addEventListener('change', onPick);
    yearSel.addEventListener('change', onPick);
    themeBtn.addEventListener('click', function () {
      NS.setTheme(NS.getTheme() === 'night' ? 'day' : 'night');
      themeBtn.textContent = NS.getTheme() === 'night' ? '☀️' : '🌙';
    });

    if (opts.theme) { NS.setTheme(opts.theme); }
    render();

    return {
      goTo: function (v) { state.ymd = toYMD(v); render(); },
      next: function () { state.ymd = addDays(state.ymd, 1); render(); },
      prev: function () { state.ymd = addDays(state.ymd, -1); render(); },
      today: function () { state.ymd = todayYMD(); render(); },
      get date() { return state.ymd; },
      get coptic() { return NS.coptic(state.ymd); }
    };
  };
})(window, document);
