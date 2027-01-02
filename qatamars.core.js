/* ===== القطمارس — qatamars.core.js =====
   قراءات الكنيسة القبطية الأرثوذكسية اليومية.
   مصدر البيانات: صفحات القطمارس على موقع الأنبا تكلا هيمانوت (st-takla.org).
   قواعد: مفيش مراقب DOM، مفيش مؤقتات متكررة، مفيش تمرير تلقائي،
   مفيش مكتبات خارجية. كل حاجة بتترسم مرة واحدة بشكل متزامن من بيانات محلية. */
(function (root) {
  'use strict';

  var RAW = root.QATAMARS_RAW || { fix: {}, mov: {} };

  var LABELS = ['مزمور العشية','إنجيل العشية','مزمور باكر','إنجيل باكر','البولس','الكاثوليكون','الإبركسيس','مزمور القداس','إنجيل القداس',''];
  var MONTHS = ['توت','بابة','هاتور','كيهك','طوبة','أمشير','برمهات','برمودة','بشنس','بؤونة','أبيب','مسرى','النسئ'];
  var WD = ['الأحد','الاتنين','الثلاثاء','الأربعاء','الخميس','الجمعة','السبت'];
  var GM = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
  var SRC_BASE = 'https://st-takla.org/zJ/index.php/ar-readings-katamares?c=0&dbl=ar&iday=';
  var SRC_SITE = 'https://st-takla.org/zJ/index.php/ar-readings-katamares';
  var LENT_FROM = -55, PENT_TO = 49;   /* حدود الأيام اللي بتتغير مع عيد القيامة */

  /* ---------- تقويم ---------- */
  function jdn(y, m, d) {
    var a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
    return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 + Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  }
  function coptic(date) {
    var n = jdn(date.getFullYear(), date.getMonth() + 1, date.getDate()) - 1825030;
    var y = Math.floor((4 * n) / 1461) + 1;
    while (365 * (y - 1) + Math.floor(y / 4) > n) y--;
    while (365 * y + Math.floor((y + 1) / 4) <= n) y++;
    var doy = n - (365 * (y - 1) + Math.floor(y / 4));
    return { y: y, m: Math.floor(doy / 30) + 1, d: (doy % 30) + 1 };
  }
  /* عيد القيامة (الشرقي) بالتاريخ الميلادي */
  function easter(y) {
    var a = y % 4, b = y % 7, c = y % 19;
    var d = (19 * c + 15) % 30;
    var e = (2 * a + 4 * b - d + 34) % 7;
    var month = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
    var j = jdn(y, month, day) + 13;   /* يوليانى ← جريجورى */
    var dt = new Date(Date.UTC(2000, 0, 1));
    dt.setUTCDate(dt.getUTCDate() + (j - jdn(2000, 1, 1)));
    return new Date(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate());
  }
  function dayDiff(a, b) {
    return Math.round((Date.UTC(b.getFullYear(), b.getMonth(), b.getDate()) - Date.UTC(a.getFullYear(), a.getMonth(), a.getDate())) / 86400000);
  }

  /* ---------- أرقام عربية ---------- */
  var AR_D = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(s) {
    return String(s).replace(/[0-9]/g, function (d) { return AR_D[+d]; });
  }
  function fmt(cfg, s) { return cfg.digits === 'en' ? String(s) : ar(s); }

  /* ---------- فكّ الترميز ---------- */
  var cache = {};
  function decodeDay(rec) {
    if (!rec) return null;
    var key = rec[0] + '|' + rec[1].length;
    var out = [];
    for (var i = 0; i < rec[1].length; i++) {
      var e = rec[1][i];
      out.push({ label: LABELS[e[0]] || '', name: e[1] || '', ref: e[2] || '', noref: !!e[4], verses: e[3] });
    }
    cache[key] = out;
    return out;
  }
  function sourceUrl(fetched) {   /* fetched = 'YYYY-MM-DD' */
    var p = String(fetched).split('-');
    return SRC_BASE + (+p[2]) + '&imonth=' + (+p[1]) + '&iyear=' + p[0];
  }

  /* ---------- قراءات يوم ---------- */
  function get(date, cfg) {
    cfg = cfg || {};
    var d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    var c = coptic(d);
    var off = dayDiff(easter(d.getFullYear()), d);
    var mode = 'annual', rec = null;
    if (off >= LENT_FROM && off <= PENT_TO) {
      rec = RAW.mov[String(off)] || null;
      if (rec) mode = 'seasonal';
    }
    if (!rec) rec = RAW.fix[c.m + '-' + c.d] || null;
    var res = {
      date: d,
      coptic: { y: c.y, m: c.m, d: c.d, name: MONTHS[c.m - 1] },
      offset: off,
      mode: mode,
      src: rec ? sourceUrl(rec[0]) : '',
      readings: rec ? decodeDay(rec) : [],
      note: ''
    };
    if (!rec) {
      if (off >= -7 && off <= 0) res.note = 'holyweek';
      else if (c.m === 4 && c.d === 30) res.note = 'k30';
      else res.note = 'none';
    }
    return res;
  }

  /* ---------- نصوص الواجهة ---------- */
  function dateLine(r, cfg) {
    var g = r.date;
    return WD[g.getDay()] + ' ' + fmt(cfg, g.getDate()) + ' ' + GM[g.getMonth()] + ' ' + fmt(cfg, g.getFullYear()) +
      '  ·  ' + fmt(cfg, r.coptic.d) + ' ' + r.coptic.name + ' ' + fmt(cfg, r.coptic.y);
  }
  function copticLine(r, cfg) {
    return fmt(cfg, r.coptic.d) + ' ' + r.coptic.name + ' ' + fmt(cfg, r.coptic.y) + ' للشهداء';
  }
  var NOTES = {
    holyweek: '<b>قراءات أسبوع البصخة المقدسة مش متوفرة في النسخة دي.</b><br>صفحة اليوم في المصدر بتعرض ساعات البصخة في صفحات منفصلة مش بتتنزّل معاها، فمش هنحط قراءات من عندنا. تقدر تراجعها على موقع الأنبا تكلا في <a href="https://st-takla.org/books/fr-antonios-fekry/readings/katamares-pascha/" target="_blank" rel="noopener">كتاب قطمارس أسبوع الآلام</a>، أو من قطمارس البصخة في الكنيسة.',
    k30: '<b>المصدر بيقول مفيش قراءات مستقلة النهارده.</b><br>يوم ٣٠ كيهك بيتقرا فيه فصول اليوم لحد ما يجي يوم الأحد اللي بعده.',
    none: '<b>مفيش قراءات متاحة لليوم ده من المصدر.</b><br>مش هنكتب قراءات من عندنا.'
  };

  /* ---------- الرسم ---------- */
  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; });
  }
  function cardHtml(rd, idx, cfg) {
    var lbl = rd.label || 'قراءة';
    var head = '<div class="qm-row1"><span class="qm-lbl">' + esc(lbl) + '</span><span class="qm-ref">' + fmt(cfg, rd.ref || rd.name || '') + '</span><span class="qm-chev">⌄</span></div>';
    var prev = '';
    var first = rd.verses.length ? rd.verses[0] : null;
    var hasText = !!(first && first.length > 2 && first[2]);
    if (hasText) prev = esc(first[2]);
    var body = '<div class="qm-body">';
    if (!hasText) {
      body += '<p class="qm-v">النص مش مضمّن في نسخة الشواهد — اقراه من الكتاب المقدس.</p>';
    } else {
      for (var i = 0; i < rd.verses.length; i++) {
        var v = rd.verses[i];
        body += '<p class="qm-v"><b>' + fmt(cfg, v[1]) + '</b>' + esc(v[2]) + '</p>';
      }
    }
    body += '</div>';
    return '<article class="qm-card" data-i="' + idx + '" role="button" tabindex="0">' + head +
      '<div class="qm-prev">' + prev + '</div>' +
      body + '</article>';
  }

  function mount(el, opts) {
    var cfg = { digits: 'ar', header: true, onDayChange: null };
    for (var k in opts) if (Object.prototype.hasOwnProperty.call(opts, k)) cfg[k] = opts[k];
    var today = new Date();
    var cur = opts && opts.date ? new Date(opts.date.getFullYear(), opts.date.getMonth(), opts.date.getDate())
      : new Date(today.getFullYear(), today.getMonth(), today.getDate());

    el.className = 'qm';
    el.setAttribute('dir', 'rtl');
    var html = '';
    if (cfg.header) {
      html += '<header class="qm-hd"><h1>القطمارس</h1><div class="qm-sub" id="qm-sub"></div><div class="qm-tag">قراءات الكنيسة القبطية الأرثوذكسية</div></header>';
    }
    html += '<nav class="qm-nav">' +
      '<button type="button" class="qm-btn" data-nav="-1">‹ اليوم اللي فات</button>' +
      '<button type="button" class="qm-btn today" data-nav="0">النهارده</button>' +
      '<button type="button" class="qm-btn" data-nav="1">اليوم اللي بعده ›</button>' +
      '</nav><main class="qm-list" id="qm-list"></main><div class="qm-src" id="qm-src"></div>';
    el.innerHTML = html;

    var listEl = el.querySelector('#qm-list');
    var subEl = el.querySelector('#qm-sub');
    var srcEl = el.querySelector('#qm-src');
    var state = { r: null };

    function paint() {
      try{
        var nav0 = el.querySelector('[data-nav="0"]');
        if (nav0) {
          var isT = (cur.getFullYear() === today.getFullYear() && cur.getMonth() === today.getMonth() && cur.getDate() === today.getDate());
          nav0.classList.toggle('today', isT);
        }
      }catch(e){}
      var r = get(cur, cfg);
      state.r = r;
      if (subEl) subEl.textContent = dateLine(r, cfg);
      var out = '';
      if (!r.readings.length) {
        out = '<div class="qm-note">' + (NOTES[r.note] || NOTES.none) + '</div>';
      } else {
        for (var i = 0; i < r.readings.length; i++) out += cardHtml(r.readings[i], i, cfg);
      }
      listEl.innerHTML = out;
      srcEl.innerHTML = 'المصدر: موقع الأنبا تكلا هيمانوت<br>' +
        (r.src ? '<a href="' + r.src + '" target="_blank" rel="noopener">صفحة ' + fmt(cfg, r.date.getDate()) + ' ' + GM[r.date.getMonth()] + ' ' + fmt(cfg, r.date.getFullYear()) + '</a>'
               : '<a href="' + SRC_SITE + '" target="_blank" rel="noopener">صفحة القطمارس</a>');
      if (cfg.onDayChange) cfg.onDayChange(r);
    }

    el.addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== el && !t.getAttribute) t = t.parentNode;
      var nav = t && t.getAttribute ? t.getAttribute('data-nav') : null;
      if (nav !== null && nav !== undefined) {
        if (nav === '0') cur = new Date(today.getFullYear(), today.getMonth(), today.getDate());
        else cur = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + (+nav));
        paint();
        return;
      }
      var card = ev.target;
      while (card && card !== el && !(card.className && String(card.className).indexOf('qm-card') === 0)) card = card.parentNode;
      if (card && card !== el && card.className.indexOf('qm-card') === 0) card.classList.toggle('open');
    });
    el.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') {
        var c = ev.target;
        if (c && c.className && String(c.className).indexOf('qm-card') === 0) { c.classList.toggle('open'); ev.preventDefault(); }
      }
    });

    paint();
    return {
      paint: paint,
      go: function (date) { cur = new Date(date.getFullYear(), date.getMonth(), date.getDate()); paint(); },
      current: function () { return state.r; }
    };
  }

  root.QATAMARS = {
    mount: mount,
    get: get,
    coptic: coptic,
    easter: easter,
    sourceUrl: sourceUrl,
    months: MONTHS,
    labels: LABELS,
    stats: function () {
      return { fixedDays: Object.keys(RAW.fix).length, movableOffsets: Object.keys(RAW.mov).length };
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
