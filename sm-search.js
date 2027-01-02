/*! sm-search.js — موديول البحث الشامل لبرنامج شباب المسيح · v1.0.0
 *  HTML + JS + CSS مستقلين. من غير أي مكتبة خارجية.
 *  namespace واحد: window.SM.Search
 *
 *  القواعد الملتزم بها:
 *   - مفيش MutationObserver، مفيش setInterval، مفيش setTimeout متكرر.
 *     فيه setTimeout واحد بس (debounce) وبيتلغي مع كل حرف.
 *   - مفيش scrollTo ولا أي تمرير أوتوماتيك. الأبعاد محجوزة سلفاً.
 *   - الفهرس بيتبني مرة واحدة (وقت التركيب أو وقت تشغيل البرنامج).
 *
 *  الاستخدام:
 *    SM.Search.mount(document.getElementById('search'), {
 *      sources: [{ type:'bible', label:'الكتاب المقدس', icon:'📖',
 *                  items:[{ id:'...', title:'مزمور 23: 1', text:'...', meta:'', needsSource:false }] }],
 *      onOpen: function (item, source) { }
 *    });
 */
(function (global, doc) {
  'use strict';

  var SM = global.SM = global.SM || {};
  if (SM.Search && SM.Search.__v) { return; }

  var VERSION = '1.0.0';
  var TOP = 5;                 // أول ٥ من كل نوع
  var DEBOUNCE_MS = 90;        // debounce واحد بسيط
  var MAX_PER_GROUP = 300;     // سقف اللي بيتخزن لكل نوع بعد الترتيب
  var PREFIX_TOKEN_CAP = 1200; // أقصى عدد كلمات بادئة بتتوسّع في المرة

  /* ============================ تطبيع عربي ============================ */

  var DIAC_RE = /[\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed\u0640]/;
  var AR_DIGITS = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';

  function mapChar(c) {
    switch (c) {
      case '\u0623': case '\u0625': case '\u0622': case '\u0671': return '\u0627'; // أ إ آ ٱ -> ا
      case '\u0649': case '\u0626': return '\u064a';                                // ى ئ -> ي
      case '\u0624': return '\u0648';                                                // ؤ -> و
      case '\u0621': return '\u0627';                                                // ء -> ا (مش بتتشال، عشان «ماء» متبقاش «ما»)
      case '\u0629': return '\u0647';                                                // ة -> ه
    }
    var d = AR_DIGITS.indexOf(c);
    if (d >= 0) { return String(d); }
    var code = c.charCodeAt(0);
    if (code >= 48 && code <= 57) { return c; }                       // 0-9
    if (code >= 97 && code <= 122) { return c; }                      // a-z
    if (code >= 65 && code <= 90) { return String.fromCharCode(code + 32); } // A-Z
    if (code >= 0x621 && code <= 0x64a) { return c; }                 // حروف عربية
    if (code >= 0x750 && code <= 0x77f) { return c; }                 // عربي موسّع
    return ' ';
  }

  // بيرجّع { text, map } — map[i] = مكان الحرف ده في النص الأصلي
  function normMap(s) {
    s = (s == null) ? '' : String(s);
    var out = '', map = [], lastSpace = true, i, c, n;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      if (DIAC_RE.test(c)) { continue; }
      n = mapChar(c);
      if (n === '') { continue; }
      if (n === ' ') {
        if (lastSpace) { continue; }
        out += ' '; map.push(i); lastSpace = true;
        continue;
      }
      out += n; map.push(i); lastSpace = false;
    }
    if (out && out.charAt(out.length - 1) === ' ') { out = out.slice(0, -1); map.pop(); }
    return { text: out, map: map };
  }

  function normalize(s) { return normMap(s).text; }

  /* ============================== أدوات ============================== */

  function now() {
    return (global.performance && global.performance.now)
      ? global.performance.now() : Date.now();
  }
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return AR_DIGITS.charAt(+d); });
  }
  function arMs(ms) {
    var v = ms < 10 ? ms.toFixed(1) : String(Math.round(ms));
    return ar(v).replace('.', '\u066b');
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function lowerBound(vocab, p) {
    var lo = 0, hi = vocab.length, mid;
    while (lo < hi) {
      mid = (lo + hi) >> 1;
      if (vocab[mid] < p) { lo = mid + 1; } else { hi = mid; }
    }
    return lo;
  }
  function dedupe(arr) {
    arr.sort(function (a, b) { return a - b; });
    var out = [], i;
    for (i = 0; i < arr.length; i++) {
      if (i === 0 || arr[i] !== arr[i - 1]) { out.push(arr[i]); }
    }
    return out;
  }
  function intersect(a, b) {
    var out = [], i = 0, j = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { out.push(a[i]); i++; j++; }
      else if (a[i] < b[j]) { i++; } else { j++; }
    }
    return out;
  }

  /* ============================== الفهرس ============================== */

  function buildIndex(sources) {
    var t0 = now();
    var docs = [], postings = Object.create(null), scanDocs = Object.create(null), si, ii, it, t, body, meta, hay, toks, k, w, seen, id;
    sources = sources || [];
    for (si = 0; si < sources.length; si++) {
      var items = sources[si].items || [];
      /* v1104i: مصدر scan بيتخزن نصه بس من غير فهرس كلمات — بيتفحص وقت البحث */
      var isScan = !!sources[si].scan;
      if (isScan) { scanDocs[si] = []; }
      for (ii = 0; ii < items.length; ii++) {
        it = items[ii] || {};
        t = normalize(it.title);
        meta = normalize(it.meta);
        body = normalize(it.text);
        hay = (t ? t + ' ' : '') + (meta ? meta + ' ' : '') + body;
        id = docs.length;
        docs.push({ i: id, s: si, it: it, hay: hay, tl: t.length });
        if (isScan) { scanDocs[si].push(id); continue; }
        toks = hay ? hay.split(' ') : [];
        seen = Object.create(null);
        for (k = 0; k < toks.length; k++) {
          w = toks[k];
          if (!w || seen[w]) { continue; }
          seen[w] = 1;
          if (postings[w]) { postings[w].push(id); } else { postings[w] = [id]; }
        }
      }
    }
    var vocab = Object.keys(postings).sort();
    return {
      docs: docs,
      postings: postings,
      vocab: vocab,
      sources: sources,
      scanDocs: scanDocs,
      buildMs: now() - t0
    };
  }

  function expandPrefix(idx, prefix) {
    var vocab = idx.vocab, i = lowerBound(vocab, prefix), out = [], n = 0, w, arr, k;
    for (; i < vocab.length; i++) {
      w = vocab[i];
      if (w.lastIndexOf(prefix, 0) !== 0) { break; }
      arr = idx.postings[w];
      for (k = 0; k < arr.length; k++) { out.push(arr[k]); }
      if (++n >= PREFIX_TOKEN_CAP) { break; }
    }
    return out.length > 1 ? dedupe(out) : out;
  }

  function scanContains(idx, needle) {
    var docs = idx.docs, out = [], i;
    for (i = 0; i < docs.length; i++) {
      if (docs[i].hay.indexOf(needle) >= 0) { out.push(i); }
    }
    return out;
  }

  function scoreDoc(doc, phrase, tokens) {
    var title = doc.hay.slice(0, doc.tl);
    var sc = 0, i, t, from, c, p;
    if (title.indexOf(phrase) >= 0) { sc += 120; }
    else if (doc.hay.indexOf(phrase) >= 0) { sc += 60; }
    for (i = 0; i < tokens.length; i++) {
      t = tokens[i];
      if (title.indexOf(t) >= 0) { sc += 14; }
      from = 0; c = 0;
      while (c < 4) {
        p = doc.hay.indexOf(t, from);
        if (p < 0) { break; }
        c++; from = p + t.length;
      }
      sc += c * 3;
    }
    sc += Math.max(0, 40 - Math.floor(doc.hay.length / 40));
    return sc;
  }

  function runSearch(engine, q) {
    var t0 = now();
    var idx = engine.idx;
    var phrase = normalize(q);
    var res = { raw: q, phrase: phrase, empty: !phrase, groups: [], total: 0, ms: 0, tokens: [] };
    if (!phrase) { res.ms = now() - t0; return res; }

    var tokens = phrase.split(' ');
    var sets = [], i, set, failed = false;
    for (i = 0; i < tokens.length; i++) {
      set = expandPrefix(idx, tokens[i]);
      if (!set.length && tokens[i].length > 3 && tokens[i].lastIndexOf('\u0627\u0644', 0) === 0) {
        set = expandPrefix(idx, tokens[i].slice(2)); // «ال» في أول الكلمة
      }
      if (!set.length) {
        set = expandPrefix(idx, '\u0627\u0644' + tokens[i]); // يمكن الكلمة في النص معرّفة بـ«ال»
      }
      if (!set.length) { failed = true; break; }
      sets.push(set);
    }

    var cand = [];
    if (!failed) {
      sets.sort(function (a, b) { return a.length - b.length; });
      cand = sets[0];
      for (i = 1; i < sets.length && cand.length; i++) { cand = intersect(cand, sets[i]); }
    }
    if (!cand.length) { cand = scanContains(idx, phrase); } // احتياطي: بحث جوه النص

    var bySource = [], j, s, d, scored;
    for (j = 0; j < idx.sources.length; j++) { bySource.push([]); }
    for (j = 0; j < cand.length; j++) {
      d = idx.docs[cand[j]];
      bySource[d.s].push({ i: d.i, sc: scoreDoc(d, phrase, tokens) });
    }

    var groups = [];
    for (s = 0; s < bySource.length; s++) {
      scored = bySource[s];
      if (!scored.length) { continue; }
      scored.sort(function (a, b) { return b.sc - a.sc || a.i - b.i; });
      if (scored.length > MAX_PER_GROUP) { scored = scored.slice(0, MAX_PER_GROUP); }
      groups.push({
        type: idx.sources[s].type,
        label: idx.sources[s].label,
        icon: idx.sources[s].icon || '\u25aa',
        count: scored.length,
        hits: scored
      });
      res.total += scored.length;
    }

    /* v1104i: مصادر المسح المباشر — نفس التغطية بدون فهرس */
    var sdl = idx.scanDocs || {}, sk;
    for (sk in sdl) {
      var sidx = +sk, sres = [], list = sdl[sk], pj;
      for (pj = 0; pj < list.length; pj++) {
        var sd = idx.docs[list[pj]];
        if (sd.hay.indexOf(phrase) < 0) { continue; }
        sres.push({ i: sd.i, sc: scoreDoc(sd, phrase, tokens) });
      }
      if (!sres.length) { continue; }
      sres.sort(function (a, b) { return b.sc - a.sc || a.i - b.i; });
      if (sres.length > MAX_PER_GROUP) { sres = sres.slice(0, MAX_PER_GROUP); }
      groups.push({
        type: idx.sources[sidx].type, label: idx.sources[sidx].label,
        icon: idx.sources[sidx].icon || '\u25aa', count: sres.length, hits: sres, _si: sidx
      });
      res.total += sres.length;
    }
    if (groups.length > 1 && groups.some(function (g) { return g._si != null; })) {
      groups.sort(function (a, b) {
        var ai = a._si != null ? a._si : idx.sources.map(function (x) { return x.type; }).indexOf(a.type);
        var bi = b._si != null ? b._si : idx.sources.map(function (x) { return x.type; }).indexOf(b.type);
        return ai - bi;
      });
    }
    // ترتيب الأنواع ثابت زي ما الباني مررها (الكتاب المقدس الأول… إلخ)
    // — مش بيتغيّر من بحث لبحث، عشان الشاشة تبقى متوقعة.

    res.groups = groups;
    res.tokens = tokens;
    res.ms = now() - t0;
    return res;
  }

  /* =========================== نص + تظليل =========================== */

  function snippet(text, tokens, maxLen) {
    text = String(text || '');
    maxLen = maxLen || 120;
    var nm = normMap(text), hit = -1, i, p;
    for (i = 0; i < tokens.length; i++) {
      p = nm.text.indexOf(tokens[i]);
      if (p >= 0 && (hit < 0 || p < hit)) { hit = p; }
    }
    var fromN = hit < 0 ? 0 : Math.max(0, hit - 18);
    var from = (fromN <= 0 || !nm.map.length) ? 0 : nm.map[fromN];
    if (from > 0) {
      var sp = text.indexOf(' ', from);
      if (sp >= 0 && sp - from < 14) { from = sp + 1; }
    }
    var slice = text.slice(from, from + maxLen);
    return (from > 0 ? '\u2026 ' : '') + highlight(slice, tokens) + (from + maxLen < text.length ? ' \u2026' : '');
  }

  function highlight(slice, tokens) {
    var nm = normMap(slice);
    var ranges = [], i, p, from, end, k;
    for (i = 0; i < tokens.length; i++) {
      from = 0; k = 0;
      while (k < 6) {
        p = nm.text.indexOf(tokens[i], from);
        if (p < 0) { break; }
        end = p + tokens[i].length - 1;
        if (nm.map[p] != null && nm.map[end] != null) { ranges.push([nm.map[p], nm.map[end] + 1]); }
        from = p + tokens[i].length;
        k++;
      }
    }
    if (!ranges.length) { return esc(slice); }
    ranges.sort(function (a, b) { return a[0] - b[0]; });
    var merged = [ranges[0]], cur;
    for (i = 1; i < ranges.length; i++) {
      cur = merged[merged.length - 1];
      if (ranges[i][0] <= cur[1]) { cur[1] = Math.max(cur[1], ranges[i][1]); }
      else { merged.push(ranges[i]); }
    }
    var out = '', pos = 0;
    for (i = 0; i < merged.length; i++) {
      out += esc(slice.slice(pos, merged[i][0]));
      out += '<mark>' + esc(slice.slice(merged[i][0], merged[i][1])) + '</mark>';
      pos = merged[i][1];
    }
    out += esc(slice.slice(pos));
    return out;
  }

  /* ============================== الواجهة ============================== */

  var IDLE_HTML =
    '<div class="sm-idle">' +
      '<div class="sm-idle__ico" aria-hidden="true"><i class="sm-mag sm-mag--big"></i></div>' +
      '<p class="sm-idle__t">اكتب أي كلمة وهتلاقيها في الكتاب المقدس والتفسير والصلوات والترانيم والحكايات والأقوال.</p>' +
    '</div>';

  function rowHtml(doc, tokens) {
    var it = doc.it;
    var chip = it.needsSource ? '<span class="sm-r__n">محتاج مصدر</span>' : '';
    return '<button class="sm-r" type="button" role="listitem" data-i="' + doc.i + '">' +
      '<span class="sm-r__top"><span class="sm-r__t">' + esc(it.title || '') + '</span>' + chip + '</span>' +
      '<span class="sm-r__x">' + snippet(it.text, tokens, 118) + '</span>' +
    '</button>';
  }

  function groupHtml(engine, g, tokens) {
    var idx = engine.idx;
    var html = '<div class="sm-g" data-g="' + esc(g.type) + '">' +
      '<div class="sm-g__h">' +
        '<span class="sm-g__ico" aria-hidden="true">' + esc(g.icon) + '</span>' +
        '<span class="sm-g__t">' + esc(g.label) + '</span>' +
        '<span class="sm-g__c">' + ar(g.count) + '</span>' +
      '</div>';
    var show = Math.min(TOP, g.hits.length), i;
    for (i = 0; i < show; i++) { html += rowHtml(idx.docs[g.hits[i].i], tokens); }
    if (g.hits.length > TOP) {
      html += '<button class="sm-more" type="button" data-g="' + esc(g.type) + '">' +
        '\u0634\u0648\u0641 \u0627\u0644\u0643\u0644 (' + ar(g.hits.length) + (g.hits.length >= MAX_PER_GROUP ? '+' : '') + ')' +
      '</button>';
    }
    return html + '</div>';
  }

  function mount(el, opts) {
    if (!el) { throw new Error('SM.Search.mount: محتاج عنصر'); }
    opts = opts || {};
    var sources = opts.sources || [];

    var engine = {
      idx: opts.index || buildIndex(sources),
      opts: opts,
      expanded: Object.create(null),
      last: null,
      timer: 0,
      buildMs: 0
    };
    engine.buildMs = engine.idx.buildMs || 0;

    el.classList.add('sm-search');
    el.setAttribute('dir', 'rtl');
    if (opts.resultsHeight) { el.style.setProperty('--sm-list-h', opts.resultsHeight + 'px'); }
    if (opts.theme) { el.setAttribute('data-sm-theme', opts.theme); }

    el.innerHTML =
      '<div class="sm-bar">' +
        '<span class="sm-bar__ico" aria-hidden="true"><i class="sm-mag"></i></span>' +
        '<input class="sm-inp" type="search" inputmode="search" autocomplete="off" ' +
          'spellcheck="false" enterkeyhint="search" aria-label="بحث" ' +
          'placeholder="' + esc(opts.placeholder || 'دوّر\u2026 آية، ترنيمة، صلاة، حكاية') + '">' +
        '<button class="sm-clr" type="button" aria-label="امسح البحث">\u2715</button>' +
      '</div>' +
      '<div class="sm-meta" role="status" aria-live="polite"><span class="sm-meta__t"></span></div>' +
      '<div class="sm-list" role="list">' + IDLE_HTML + '</div>';

    var inp = el.querySelector('.sm-inp');
    var clr = el.querySelector('.sm-clr');
    var meta = el.querySelector('.sm-meta__t');
    var list = el.querySelector('.sm-list');

    function setMeta(txt) {
      if (meta.textContent !== txt) { meta.textContent = txt; }
    }
    function setClear(visible) {
      clr.classList.toggle('is-on', !!visible);
    }
    function render(res) {
      engine.expanded = Object.create(null);
      engine.last = res;
      if (res.empty) {
        list.innerHTML = IDLE_HTML;
        setMeta('');
        return;
      }
      if (!res.total) {
        list.innerHTML =
          '<div class="sm-idle">' +
            '<div class="sm-idle__ico sm-idle__ico--q" aria-hidden="true">\u061F</div>' +
            '<p class="sm-idle__t">مفيش حاجة بالكلمة دي. جرّب كلمة أقصر أو أبسط.</p>' +
          '</div>';
        setMeta('\u0660 نتيجة \u00b7 ' + arMs(res.ms) + ' م.ث');
        return;
      }
      var html = '', i;
      for (i = 0; i < res.groups.length; i++) {
        html += groupHtml(engine, res.groups[i], res.tokens);
      }
      list.innerHTML = html;
      list.scrollTop = 0;
      setMeta(ar(res.total) + ' نتيجة في ' +
        (res.groups.length === 1 ? 'نوع واحد' : ar(res.groups.length) + ' أنواع') +
        ' \u00b7 ' + arMs(res.ms) + ' م.ث');
    }
    function run() {
      if (engine.timer) { clearTimeout(engine.timer); engine.timer = 0; }
      var res = runSearch(engine, inp.value);
      render(res);
      if (typeof opts.onStats === 'function') {
        opts.onStats({
          query: res.raw, total: res.total, ms: res.ms, groups: res.groups.length,
          height: el.offsetHeight
        });
      }
    }

    inp.addEventListener('input', function () {
      setClear(!!inp.value);
      if (engine.timer) { clearTimeout(engine.timer); }
      engine.timer = setTimeout(function () { engine.timer = 0; run(); }, DEBOUNCE_MS);
    });

    inp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); run(); }
      if (e.key === 'Escape') { inp.value = ''; setClear(false); run(); }
    });

    clr.addEventListener('click', function () {
      inp.value = ''; setClear(false); run(); inp.focus();
    });

    // تفويض واحد للضغط على النتائج (بدون أي مستمع لكل صف)
    list.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t !== list && !t.classList.contains('sm-r') && !t.classList.contains('sm-more')) {
        t = t.parentNode;
      }
      if (!t || t === list) { return; }

      if (t.classList.contains('sm-more')) {
        var type = t.getAttribute('data-g');
        var group = list.querySelector('[data-g="' + type + '"]');
        var btn = group.querySelector('.sm-more');
        var g = null, i;
        for (i = 0; i < engine.last.groups.length; i++) {
          if (engine.last.groups[i].type === type) { g = engine.last.groups[i]; break; }
        }
        if (!g) { return; }
        if (engine.expanded[type]) {
          // اقفل: شيل الزيادة بس
          var extra = group.querySelectorAll('.sm-r[data-extra="1"]');
          for (i = extra.length - 1; i >= 0; i--) { extra[i].parentNode.removeChild(extra[i]); }
          engine.expanded[type] = false;
          btn.textContent = '\u0634\u0648\u0641 \u0627\u0644\u0643\u0644 (' + ar(g.hits.length) + ')';
          btn.classList.remove('is-open');
        } else {
          // افتح: زوّد الصفوف الزيادة قبل الزرار — اللي فوق الزرار مبيتحركش
          var frag = doc.createDocumentFragment();
          for (i = TOP; i < g.hits.length; i++) {
            var tmp = doc.createElement('div');
            tmp.innerHTML = rowHtml(engine.idx.docs[g.hits[i].i], engine.last.tokens);
            var row = tmp.firstChild;
            row.setAttribute('data-extra', '1');
            frag.appendChild(row);
          }
          group.insertBefore(frag, btn);
          engine.expanded[type] = true;
          btn.textContent = 'اقفل';
          btn.classList.add('is-open');
        }
        return;
      }

      var id = +t.getAttribute('data-i');
      var d = engine.idx.docs[id];
      if (!d) { return; }
      if (typeof opts.onOpen === 'function') {
        opts.onOpen(d.it, engine.idx.sources[d.s]);
      }
    });

    var api = {
      el: el,
      search: function (q) { inp.value = q || ''; setClear(!!q); run(); return engine.last; },
      clear: function () { inp.value = ''; setClear(false); render({ empty: true, groups: [], total: 0, ms: 0 }); },
      focus: function () { inp.focus(); },
      stats: function () {
        return {
          version: VERSION,
          items: engine.idx.docs.length,
          types: engine.idx.sources.length,
          tokens: engine.idx.vocab.length,
          buildMs: engine.buildMs,
          lastMs: engine.last ? engine.last.ms : 0,
          lastTotal: engine.last ? engine.last.total : 0,
          height: el.offsetHeight
        };
      },
      destroy: function () {
        if (engine.timer) { clearTimeout(engine.timer); engine.timer = 0; }
        el.innerHTML = '';
        el.classList.remove('sm-search');
      }
    };

    return api;
  }

  SM.Search = {
    __v: VERSION,
    version: VERSION,
    mount: mount,
    buildIndex: buildIndex,
    normalize: normalize,
    normalizeWithMap: normMap,
    highlight: highlight
  };
}(window, document));
