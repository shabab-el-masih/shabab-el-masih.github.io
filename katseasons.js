/* ===== قطمارس المواسم — katseasons.js =====
   البصخة · الصوم الكبير · الخماسين
   البيانات: data/kats1.js (بصخة) · kats2.js (صوم) · kats3.js (خماسين)
   كل ملف مخزون gzip+base64 وبيتحمّل عند الطلب بس.
   قواعد: مفيش مؤقتات، مفيش تمرير تلقائي، مفيش مكتبات خارجية. */
(function (root) {
  'use strict';
  var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(s) { return String(s).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  /* dd/mm/yyyy */
  function dmy(iso) {
    var p = String(iso || '').split('-');
    if (p.length !== 3) return esc(iso || '');
    return ar(p[2] + '/' + p[1] + '/' + p[0]);
  }
  /* المرجع: اسم السفر عربي (يمين) + الأرقام LTR معزولة عشان ما تتقلبش */
  function refHtml(ref) {
    var t = String(ref || '');
    var m = t.match(/^(.*?)(\d[\d\s:\-\u2013,\u060c.]*)$/);
    if (!m) return esc(t);
    return esc(m[1]) + '<span class="ks-num" dir="ltr">' + esc(m[2].trim()) + '</span>';
  }
  function b64u8(b) {
    var bin = atob(b), n = bin.length, u = new Uint8Array(n);
    for (var i = 0; i < n; i++) u[i] = bin.charCodeAt(i);
    return u;
  }
  function ungz(b64) {
    if (typeof DecompressionStream !== 'function') return Promise.reject(new Error('no DS'));
    var s = new Blob([b64u8(b64)]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(s).text();
  }
  var CACHE = {};
  var PARTS = [
    { i: 1, name: 'البصخة', sub: 'أسبوع الآلام · ٢٠ يوم' },
    { i: 2, name: 'الصوم الكبير', sub: '٣٤ يوم' },
    { i: 3, name: 'الخماسين', sub: '٥٠ يوم' }
  ];
  function load(i) {
    if (CACHE[i]) return Promise.resolve(CACHE[i]);
    var g = '__KATS' + i;
    var get = root[g] ? Promise.resolve() : new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'data/kats' + i + '.js';
      s.onload = function () { res(); };
      s.onerror = function () { rej(new Error('load ' + i)); };
      document.head.appendChild(s);
    });
    return get.then(function () {
      if (!root[g]) throw new Error('no data ' + i);
      return ungz(root[g]);
    }).then(function (t) {
      var o = JSON.parse(t);
      CACHE[i] = o;
      return o;
    });
  }

  function readingHtml(r) {
    var ty = r[0] || 'قراءة', ref = r[1] || '', txt = r[2] || '';
    var head = '<div class="ks-rh"><span class="ks-ty">' + esc(ty) + '</span>' +
      '<span class="ks-rf">' + refHtml(ref) + '</span>' + (txt ? '<i class="ks-ch">⌄</i>' : '') + '</div>';
    if (!txt) return '<article class="ks-rd ks-notext">' + head + '</article>';
    return '<article class="ks-rd">' + head + '<div class="ks-rb"><p>' + esc(txt) + '</p></div></article>';
  }

  function dayHtml(day, mode, k) {
    var g = day[0], w = day[1] || '', c = day[2] || '', t = day[3] || '';
    var body = '';
    var n = 0;
    if (mode === 'services') {
      var sv = day[4] || [];
      sv.forEach(function (s) {
        body += '<div class="ks-svc"><div class="ks-svn">' + esc(s[0] || '') + '</div>';
        (s[1] || []).forEach(function (r) { body += readingHtml(r); n++; });
        body += '</div>';
      });
    } else {
      (day[4] || []).forEach(function (r) { body += readingHtml(r); n++; });
    }
    return '<article class="ks-day" data-k="' + k + '">' +
      '<div class="ks-dh"><div class="ks-dl"><b>' + esc(w) + ' <span class="ks-date" dir="ltr">' + dmy(g) + '</span></b>' +
      '<span>' + esc(ar(c)) + '</span></div>' +
      '<div class="ks-dt">' + esc(ar(t)) + '<em>' + ar(n) + ' قراءة</em></div>' +
      '<i class="ks-ch">⌄</i></div>' +
      '<div class="ks-db">' + body + '</div></article>';
  }

  function mount(host) {
    if (!host || host.querySelector('.ks')) return;
    var wrap = document.createElement('div');
    wrap.className = 'ks';
    var bar = '<div class="ks-bar">';
    PARTS.forEach(function (p) {
      bar += '<button type="button" class="ks-b" data-s="' + p.i + '"><b>' + p.name + '</b><span>' + p.sub + '</span></button>';
    });
    bar += '</div><div class="ks-out"></div>';
    wrap.innerHTML = bar;
    host.insertBefore(wrap, host.firstChild);
    var out = wrap.querySelector('.ks-out');
    var open = 0;

    function closeSeason() {
      open = 0;
      out.innerHTML = '';
      host.classList.remove('ks-open');
      var bs = wrap.querySelectorAll('.ks-b');
      for (var i = 0; i < bs.length; i++) bs[i].classList.remove('on');
    }

    function paint(i) {
      if (open === i) { closeSeason(); return; }
      open = i;
      host.classList.add('ks-open');
      var bs = wrap.querySelectorAll('.ks-b');
      for (var j = 0; j < bs.length; j++) bs[j].classList.toggle('on', +bs[j].getAttribute('data-s') === i);
      out.innerHTML = '<div class="ks-load">بيتحمّل…</div>';
      load(i).then(function (o) {
        var today = new Date();
        var tkey = today.getFullYear() + '-' + ('0' + (today.getMonth() + 1)).slice(-2) + '-' + ('0' + today.getDate()).slice(-2);
        var hit = -1;
        o.days.forEach(function (d, k) { if (d[0] === tkey) hit = k; });
        var h = '<div class="ks-hd"><button type="button" class="ks-back">← رجوع لقراءات النهارده</button>' +
          '<h3>' + esc(ar(o.t)) + '</h3>' +
          '<div class="ks-range"><span class="ks-date" dir="ltr">' + dmy(o.f) + '</span> ← <span class="ks-date" dir="ltr">' + dmy(o.to) + '</span> · ' + ar(o.days.length) + ' يوم</div></div>';
        o.days.forEach(function (d, k) { h += dayHtml(d, o.mode, k); });
        out.innerHTML = h;
        if (hit >= 0) {
          var el = out.querySelector('.ks-day[data-k="' + hit + '"]');
          if (el) { el.classList.add('open'); el.classList.add('now'); }
        }
        out.scrollIntoView ? null : null;
      }).catch(function () {
        out.innerHTML = '<div class="ks-load">تعذّر تحميل الجزء ده — جرّب تاني.</div>';
      });
    }

    wrap.addEventListener('click', function (ev) {
      var n = ev.target;
      while (n && n !== wrap) {
        if (n.classList) {
          if (n.classList.contains('ks-b')) { paint(+n.getAttribute('data-s')); return; }
          if (n.classList.contains('ks-back')) { closeSeason(); return; }
          if (n.classList.contains('ks-rd')) { n.classList.toggle('open'); return; }
          if (n.classList.contains('ks-day')) { n.classList.toggle('open'); return; }
        }
        n = n.parentNode;
      }
    });
  }

  root.KATSEASONS = { mount: mount, load: load, parts: PARTS };
})(typeof window !== 'undefined' ? window : globalThis);
