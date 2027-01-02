/* ===== تجسد الكلمة — tjasad.js =====
   البيانات: data/tjasad.json (١١ قسم · ملخص بأسلوب شبابي من كتاب «تجسد الكلمة» للقديس أثناسيوس).
   الاقتباسات اللي مالهاش مرجع بتتعرض بلون مختلف ومكتوب عليها «بدون مرجع».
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
    loading = fetch('data/tjasad.json', { cache: 'force-cache' })
      .then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) { D = j; return j; });
    return loading;
  }
  function sectionHtml(s, i) {
    var h = '<div class="cd tj-sec">';
    h += '<h3>' + ar(i + 1) + ' — ' + esc(s.title_from_book || '') + '</h3>';
    if (s.intro) h += '<p class="tj-in">' + esc(s.intro) + '</p>';
    if (s.points && s.points.length) {
      h += '<ul class="tj-pts">';
      s.points.forEach(function (p) { h += '<li>' + esc(p) + '</li>'; });
      h += '</ul>';
    }
    if (s.note) h += '<p class="tj-note">' + esc(s.note) + '</p>';
    (s.verses || []).forEach(function (v) {
      h += '<div class="tj-v"><div class="tj-vr">' + esc(v.ref || '') + '</div><div class="tj-vt">' + esc(v.text || '') + '</div></div>';
    });
    (s.quotes_no_ref || []).forEach(function (q) {
      h += '<div class="tj-q"><span class="tj-qt">' + esc(q.text || '') + '</span>' +
        '<span class="tj-ql">اقتباس بدون مرجع' + (q.where_in_book ? ' · ' + esc(q.where_in_book) : '') + '</span></div>';
    });
    h += '</div>';
    return h;
  }
  function mount(host) {
    function paint() {
      if (!D) { host.innerHTML = '<div class="cd"><div class="sm">بيتحمّل…</div></div>'; return; }
      var m = D.meta || {};
      var src = m.source_book || {};
      var h = '<div class="cd"><h3>✝️ ' + esc(m.title || 'تجسد الكلمة') + '</h3>' +
        '<div class="sm">' + esc(src.title || '') + ' · ' + esc(src.saint || '') + ' · إعداد ' + esc(src.prepared_by || '') + '</div></div>';
      D.sections.forEach(function (s, i) { h += sectionHtml(s, i); });
      host.innerHTML = h;
      try { var sc = document.getElementById('scr'); if (sc) sc.scrollTop = 0; } catch (e) {}
    }
    paint();
    load().then(paint).catch(function () {
      host.innerHTML = '<div class="cd"><div class="sm">تعذّر تحميل المحتوى — جرّب تاني.</div></div>';
    });
  }
  root.TJASAD = { mount: mount, load: load };
})(typeof window !== 'undefined' ? window : globalThis);
