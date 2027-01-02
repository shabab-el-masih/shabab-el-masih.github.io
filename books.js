/* ===== قصص من الكتاب — books.js =====
   البيانات: data/books_youth.json (٦٤ قصة · القمص تادرس يعقوب ملطي · موقع الأنبا تكلا).
   النصوص منقولة حرفيًا من المصدر — مفيش كلمة من عندنا.
   قواعد: مفيش مؤقتات، مفيش تمرير تلقائي، تحميل عند الطلب. */
(function (root) {
  'use strict';
  var D = null, loading = null;
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c];
    });
  }
  var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function ar(s) { return String(s).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function load() {
    if (D) return Promise.resolve(D);
    if (loading) return loading;
    loading = fetch('data/books_youth.json', { cache: 'force-cache' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) { D = j; return j; });
    return loading;
  }
  function listHtml(d) {
    var b = d.book || {};
    var h = '<div class="cd"><h3>📚 ' + esc(b.title || 'قصص قصيرة') + '</h3>' +
      '<div class="sm">' + esc(b.author || '') + ' · ' + ar(d.stories.length) + ' قصة</div></div>';
    h += '<div class="cd bk-list">';
    d.stories.forEach(function (s) {
      h += '<button type="button" class="bk-item" data-n="' + s.n + '">' +
        '<span class="bk-num">' + ar(s.n) + '</span>' +
        '<span class="bk-tt">' + esc(s.title) + '</span></button>';
    });
    h += '</div>';
    return h;
  }
  function storyHtml(d, n) {
    var s = null;
    for (var i = 0; i < d.stories.length; i++) if (d.stories[i].n === n) { s = d.stories[i]; break; }
    if (!s) return '<div class="cd"><div class="sm">القصة مش موجودة.</div></div>';
    var h = '<div class="cd"><button type="button" class="bk-back">← رجوع للقايمة</button>' +
      '<h3>' + esc(s.title) + '</h3>' +
      '<div class="sm">قصة ' + ar(s.n) + ' من ' + ar(d.stories.length) + '</div></div>';
    h += '<div class="cd bk-body">' + String(s.body || '').split(/\n+/).filter(function (p) { return p.trim(); })
      .map(function (p) { return '<p>' + esc(p) + '</p>'; }).join('') + '</div>';
    if (s.source_url) {
      h += '<div class="cd"><div class="sm">المصدر: ' + esc((d.book || {}).publisher_site || 'موقع الأنبا تكلا') +
        ' — <a href="' + esc(s.source_url) + '" target="_blank" rel="noopener">القصة الأصلية</a></div></div>';
    }
    return h;
  }
  function mount(host, opts) {
    var setScreen = opts && opts.setScreen;
    var open = 0;
    function paint() {
      var h;
      if (!D) h = '<div class="cd"><div class="sm">بيتحمّل…</div></div>';
      else h = open ? storyHtml(D, open) : listHtml(D);
      host.innerHTML = h;
      try { host.scrollTop = 0; var sc = document.getElementById('scr'); if (sc) sc.scrollTop = 0; } catch (e) {}
    }
    host.addEventListener('click', function (ev) {
      var n = ev.target;
      while (n && n !== host) {
        if (n.classList) {
          if (n.classList.contains('bk-item')) { open = +n.getAttribute('data-n'); paint(); return; }
          if (n.classList.contains('bk-back')) { open = 0; paint(); return; }
        }
        n = n.parentNode;
      }
    });
    paint();
    load().then(function () { paint(); }).catch(function () {
      host.innerHTML = '<div class="cd"><div class="sm">تعذّر تحميل القصص — جرّب تاني.</div></div>';
    });
    return { paint: paint };
  }
  root.BOOKS = { mount: mount, load: load };
})(typeof window !== 'undefined' ? window : globalThis);
