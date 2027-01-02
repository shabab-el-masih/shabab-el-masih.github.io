/*!
 * AskAI — شات معرفة موثّق لبرنامج شباب المسيح
 * module: ask-ai-module.js · v1.0.0
 * بيشتغل أوفلاين بالكامل: مفيش fetch، مفيش مفتاح، مفيش تخزين خارجي.
 * العقد: AskAI.init({mount, docs}) -> { render, ask, buildIndex, cleanup, version }
 */
(function (root) {
  'use strict';

  /* ============================================================
   * 0) ثوابت النص العربي
   * ============================================================ */
  var DIAC = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;

  var STOP = {};
  ('من في على عن الى مع هذا هذه ذلك تلك التي الذي اللي ما لا هو هي ان كان كانت يكون تكون الي انا انت انتم هم هن كل بعض بعد قبل بين حتى عند عندي عايز عاوز عايزه ازاي ليه لماذا ايه فيه فيها بيه هل ممكن يا يبقي بقى كده كدا ازاى يقول قال بتاع حاجه حاجة اي ده دي او و ثم لكن بس زي بيقول بتقول بتتكلم بيتكلم بيحكي نفسي اقدر ينفع نعمل اعمل خلي خد شوف اعرف اقول تكلم كلام حكي عاوزين عايزين').split(' ').forEach(function (w) { if (w) STOP[w] = 1; });

  var SYN = { 'صلو': 'صلاه', 'صلاه': 'صلاه', 'صلوات': 'صلاه', 'ترانيم': 'ترنيمه', 'الحان': 'لحن', 'اقوال': 'قول', 'مغفره': 'غفران', 'شهوات': 'شهوه', 'خطايا': 'خطيه', 'اناجيل': 'انجيل', 'مزامير': 'مزمور', 'اسفار': 'سفر' };

  /* كلمات طلب/توجيه: بتدخل في الترتيب بس مش في شرط القبول */
  var META = {};
  ('ملخص تلخيص كتاب حكايه قصه قصة شرح اكتب عايز عاوز اقوال قول كلام معنى يعني قطمارس خولاجي اجبيه سنكسار الحان ترانيم لحن').split(' ').forEach(function (w) { if (w) META[w] = 1; });

  var ARD = '٠١٢٣٤٥٦٧٨٩';
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return ARD[+d]; }); }
  function nz(s) {
    s = String(s == null ? '' : s).replace(DIAC, '');
    s = s.replace(/[\u0623\u0625\u0622\u0671]/g, '\u0627').replace(/\u0649/g, '\u064A')
         .replace(/\u0629/g, '\u0647').replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A').replace(/\u0621/g, '');
    s = s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); });
    s = s.replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
    return s.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  }
  function stem(w) {
    if (w.length <= 3) return SYN[w] || w;
    var p = w.replace(/^(وال|بال|كال|فال|ال)/, '');
    if (p.length < 3) p = w;
    var q = p.replace(/(ها|هما|هم|هن|كما|كم|كن|نا|ني|ات|ان|ون|ين|يه|ية|ه|ي)$/, '');
    if (q.length < 4) q = p;
    return SYN[q] || q;
  }
  function toks(s) {
    var n = nz(s), out = [], parts = n.split(' ');
    for (var i = 0; i < parts.length; i++) {
      var w = parts[i];
      if (!w || w.length < 2 || STOP[w]) continue;
      var st = stem(w);
      if (!st || st.length < 2 || STOP[st]) continue;
      out.push(st);
    }
    return out;
  }

  /* ============================================================
   * 1) أنواع المصادر (شارة + اسم + وصف)
   * ============================================================ */
  var KINDS = {
    b: { ic: 'ك', name: 'الكتاب المقدس', long: 'الكتاب المقدس — ترجمة فان دايك' },
    f: { ic: 'أ', name: 'أقوال الآباء', long: 'أقوال الآباء — النص الأصلي + الشرح بالعامية' },
    q: { ic: 'س', name: 'أسئلة وأجوبة', long: 'أسئلة الشباب وأجوبتها' },
    t: { ic: 'ق', name: 'القطمارس', long: 'القطمارس — قراءات الأيام والآحاد والأعياد' },
    h: { ic: 'ل', name: 'ألحان', long: 'الألحان الطقسية — موقع الأنبا تكلا' },
    a: { ic: 'ج', name: 'الأجبية', long: 'الأجبية — صلوات الساعات' },
    l: { ic: 'خ', name: 'الخولاجي', long: 'الخولاجي ورفع البخور' },
    p: { ic: 'ص', name: 'صلوات', long: 'صلوات سهمية وصلوات مختارة' },
    m: { ic: 'و', name: 'وجبة النهارده', long: 'وجبة النهارده — تأمل يومي' },
    x: { ic: 'ت', name: 'كنوز قبطية', long: 'تلخيصات كتب من مشروع الكنوز القبطية' },
    g: { ic: 'د', name: 'دليل الخدام', long: 'دليل الخدام' },
    k: { ic: 'ح', name: 'حكايات للصغار', long: 'حكايات الكتاب للصغار' }
  };

  /* ============================================================
   * 2) المحرك: فهرس مقلوب + BM25 + حكم تغطية
   * ============================================================ */
  function Engine(docs) {
    this.docs = docs || [];
    this.post = new Map();
    this.dl = null;
    this.avgdl = 0;
    this.books = [];
    this.built = false;
    this.buildMs = 0;
  }

  Engine.prototype.build = function () {
    if (this.built) return this;
    var t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    var N = this.docs.length, post = new Map(), dl = new Int32Array(N), total = 0;
    for (var d = 0; d < N; d++) {
      var doc = this.docs[d];
      var ws = toks(doc[2] + ' ' + doc[1]);
      dl[d] = ws.length; total += ws.length;
      var seen = Object.create(null);
      for (var i = 0; i < ws.length; i++) {
        var w = ws[i];
        if (seen[w]) { seen[w]++; continue; }
        seen[w] = 1;
        var arr = post.get(w);
        if (!arr) { arr = []; post.set(w, arr); }
        arr.push(d);
      }
      for (var w2 in seen) { var a = post.get(w2); if (a) a.push(seen[w2]); }
    }
    this.post = post; this.dl = dl; this.avgdl = total / (N || 1); this.N = N;
    this.buildMs = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    // أسماء أسفار الكتاب للبحث بالمرجع
    var seen2 = Object.create(null), list = [];
    for (var j = 0; j < N; j++) {
      if (this.docs[j][0] !== 'b') continue;
      var bn = this.docs[j][1].replace(/\s*[٠-٩0-9]+:[٠-٩0-9]+$/, '').trim();
      if (!seen2[bn]) { seen2[bn] = 1; list.push(bn); }
    }
    list.sort(function (a, b) { return b.length - a.length; });
    this.books = list;
    this.built = true;
    return this;
  };

  Engine.prototype.bm25 = function (terms, limit) {
    var N = this.N, dl = this.dl, post = this.post, avg = this.avgdl || 1;
    var scores = new Map();
    for (var i = 0; i < terms.length; i++) {
      var a = post.get(terms[i]); if (!a) continue;
      var df = a.length / 2;
      var idf = Math.log(1 + (N - df + 0.5) / (df + 0.5));
      for (var j = 0; j < a.length; j += 2) {
        var doc = a[j], tf = a[j + 1];
        var s = scores.get(doc) || 0;
        s += idf * ((tf * 2.2) / (tf + 1.2 * (0.25 + 0.75 * dl[doc] / avg)));
        scores.set(doc, s);
      }
    }
    var out = [];
    scores.forEach(function (s, doc) { out.push([doc, s]); });
    out.sort(function (x, y) { return y[1] - x[1]; });
    return out;
  };

  var ALIAS = {
    'مز': 'مزمور', 'مزمور': 'مزمور', 'مزامير': 'مزمور', 'مت': 'متى', 'متى': 'متى', 'مر': 'مرقس', 'مرقس': 'مرقس',
    'لو': 'لوقا', 'لوقا': 'لوقا', 'يو': 'يوحنا', 'يوحنا': 'يوحنا', 'اع': 'أعمال الرسل', 'أع': 'أعمال الرسل',
    'اعمال': 'أعمال الرسل', 'رو': 'رومية', 'روميه': 'رومية', 'رومية': 'رومية', 'تك': 'التكوين', 'تكوين': 'التكوين',
    'خر': 'الخروج', 'خروج': 'الخروج', 'لا': 'اللاويين', 'عد': 'العدد', 'تث': 'التثنية', 'يش': 'يشوع',
    'قض': 'القضاة', 'را': 'راعوث', 'اي': 'أيوب', 'ام': 'الأمثال', 'جا': 'الجامعة', 'نش': 'نشيد الأنشاد',
    'اش': 'إشعياء', 'ار': 'إرميا', 'حز': 'حزقيال', 'دا': 'دانيال', 'هو': 'هوشع', 'عا': 'عاموس',
    'يون': 'يونان', 'مي': 'ميخا', 'نا': 'ناحوم', 'حب': 'حبقوق', 'صف': 'صفنيا', 'حج': 'حجي',
    'زك': 'زكريا', 'ملا': 'ملاخي', 'عب': 'العبرانيين', 'يع': 'يعقوب', 'بط': 'بطرس', 'رؤ': 'رؤيا يوحنا',
    'سير': 'يشوع بن سيراخ', 'حك': 'الحكمة', 'طو': 'طوبيا', 'يهو': 'يهوديت'
  };

  Engine.prototype.findRef = function (q) {
    var n = nz(q), m, bookRaw = null, ch = null, vs = null;
    m = n.match(/([^\s]+(?:\s+[^\s]+)?)\s+(\d{1,3})\s*[:：]\s*(\d{1,3})/);
    if (m) { bookRaw = m[1]; ch = +m[2]; vs = +m[3]; }
    else {
      m = n.match(/([^\s]+(?:\s+[^\s]+)?)\s+(\d{1,3})\s*$/);
      if (m) { bookRaw = m[1]; ch = +m[2]; }
    }
    if (!bookRaw) return null;
    var bn = bookRaw.trim().replace(/^(سفر|انجيل|إنجيل|رساله|رسالة)\s+/, '');
    var cands = [], k;
    for (k in ALIAS) { if (bn === k || bn.indexOf(k) === 0 || k.indexOf(bn) === 0) cands.push(ALIAS[k]); }
    for (var i = 0; i < this.books.length; i++) {
      var nm = nz(this.books[i]);
      if (nm === bn || nm.indexOf(bn) === 0 || bn.indexOf(nm) === 0) cands.push(this.books[i]);
    }
    if (!cands.length) return null;
    var target = nz(cands[0]), hits = [], d = this.docs;
    for (var j = 0; j < d.length; j++) {
      if (d[j][0] !== 'b') continue;
      var r = d[j][1];
      if (nz(r).indexOf(target) !== 0) continue;
      var mm = r.match(/([٠-٩]+):([٠-٩]+)$/); if (!mm) continue;
      var c = +mm[1].replace(/[٠-٩]/g, function (x) { return ARD.indexOf(x); });
      var v = +mm[2].replace(/[٠-٩]/g, function (x) { return ARD.indexOf(x); });
      if (c !== ch) continue;
      if (vs && v !== vs) continue;
      hits.push(j);
      if (hits.length >= (vs ? 1 : 12)) break;
    }
    return hits.length ? { book: cands[0], ch: ch, vs: vs, hits: hits } : null;
  };

  Engine.prototype.tokset = function (doc) {
    var w = toks(doc[2] + ' ' + doc[1]), o = Object.create(null);
    for (var i = 0; i < w.length; i++) o[w[i]] = 1;
    return o;
  };

  /* حكم: هل السؤال مغطّى فعلاً بنص عندنا؟ */
  Engine.prototype.analyze = function (q, WMIN, GMIN) {
    WMIN = (WMIN === undefined) ? 0.60 : WMIN;
    GMIN = (GMIN === undefined) ? 2 : GMIN;
    var qs = toks(q);
    if (!qs.length) return { ok: false, score: 0, wcov: 0, res: [] };
    var uniq = Object.create(null), terms = [];
    for (var i = 0; i < qs.length; i++) { if (!uniq[qs[i]]) { uniq[qs[i]] = 1; terms.push(qs[i]); } }
    var res = this.bm25(qs, 80);
    if (!res.length) return { ok: false, score: 0, wcov: 0, res: [] };
    var idf = {}, sumAll = 0, rarest = null, rarestIdf = -1, gating = [], t;
    for (var a = 0; a < terms.length; a++) {
      t = terms[a];
      var arr = this.post.get(t), df = arr ? arr.length / 2 : 0;
      var v = Math.log(1 + (this.N - df + 0.5) / (df + 0.5));
      idf[t] = v;
      if (META[t]) continue;
      if (t.length < 3) continue;
      gating.push(t); sumAll += v;
      if (v > rarestIdf) { rarestIdf = v; rarest = t; }
    }
    if (!gating.length) { gating = terms.slice(0, 2); for (var b = 0; b < gating.length; b++) sumAll += idf[gating[b]]; if (!rarest) rarest = gating[0]; }
    var phrase = gating.join(' ');
    var anchor = null, shown = [];
    for (var k = 0; k < Math.min(res.length, 30); k++) {
      var d = res[k][0], set = this.tokset(this.docs[d]);
      var found = 0, cnt = 0;
      for (var g = 0; g < gating.length; g++) { if (set[gating[g]]) { found += idf[gating[g]]; cnt++; } }
      var wcov = sumAll > 0 ? found / sumAll : 0;
      var rareOK = !!set[rarest];
      var gateOK = (gating.length >= 2) ? (cnt >= GMIN) : true;
      var ph = nz(this.docs[d][2] + ' ' + this.docs[d][1]).indexOf(phrase) >= 0;
      if (!anchor && ((wcov >= WMIN && rareOK && gateOK) || ph)) anchor = { doc: d, score: res[k][1], wcov: wcov, ph: ph };
      if (wcov >= 0.30 || ph) shown.push([d, res[k][1], wcov]);
      if (shown.length >= 14) break;
    }
    return { ok: !!anchor, anchor: anchor, score: anchor ? anchor.score : (res[0] ? res[0][1] : 0), wcov: anchor ? anchor.wcov : 0, res: shown.length ? shown : res.slice(0, 3) };
  };

  Engine.prototype.orderKinds = function (q) {
    var n = nz(q);
    if (/كتاب|مزمور|انجيل|سفر|ايه|اصحاح|رساله/.test(n) && !/انبا|قديس/.test(n)) return ['b', 'f', 'q', 't', 'x', 'p', 'm', 'h', 'a', 'l', 'g', 'k'];
    if (/انبا|قديس|اقوال|قول /.test(n)) return ['f', 'b', 'q', 'x', 't', 'p', 'm', 'h', 'a', 'l', 'g', 'k'];
    return ['q', 'b', 'f', 'x', 't', 'p', 'm', 'h', 'a', 'l', 'g', 'k'];
  };

  /* نتيجة موحّدة: {type:'answer'|'noanswer', items:[{k,ref,text,src}], ms, score} */
  Engine.prototype.ask = function (q) {
    this.build();
    var t0 = (typeof performance !== 'undefined' ? performance.now() : Date.now());
    q = String(q || '').trim();
    if (!q) return { type: 'empty', items: [], ms: 0 };
    var ref = this.findRef(q);
    if (ref) {
      var items = [];
      for (var i = 0; i < ref.hits.length; i++) {
        var d = this.docs[ref.hits[i]];
        items.push({ k: 'b', ref: d[1], text: d[2], src: d[3] });
      }
      return { type: 'answer', kind: 'ref', items: items, ms: (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0 };
    }
    var A = this.analyze(q);
    var ms = (typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0;
    if (!A.ok || !A.res.length) {
      var close = [];
      for (var c = 0; c < Math.min(2, A.res.length); c++) {
        var dc = this.docs[A.res[c][0]];
        close.push({ k: dc[0], ref: dc[1], text: dc[2], src: dc[3] });
      }
      return { type: 'noanswer', items: close, ms: ms };
    }
    var byKind = {}, order = [], maxPer = { b: 3, f: 2, q: 2, h: 1, t: 1, a: 1, l: 1, p: 2, m: 1, x: 2, g: 1, k: 1 };
    for (var r = 0; r < A.res.length; r++) {
      var doc = this.docs[A.res[r][0]], kk = doc[0];
      if (!maxPer[kk]) continue;
      byKind[kk] = byKind[kk] || [];
      if (byKind[kk].length < maxPer[kk]) { byKind[kk].push(doc); if (order.indexOf(kk) < 0) order.push(kk); }
    }
    var pri = this.orderKinds(q);
    order.sort(function (x, y) { return (pri.indexOf(x) < 0 ? 99 : pri.indexOf(x)) - (pri.indexOf(y) < 0 ? 99 : pri.indexOf(y)); });
    var out = [];
    for (var oi = 0; oi < order.length; oi++) {
      var k2 = order[oi];
      for (var j = 0; j < byKind[k2].length; j++) {
        var dd = byKind[k2][j];
        out.push({ k: dd[0], ref: dd[1], text: dd[2], src: dd[3] });
      }
    }
    return { type: 'answer', kind: 'topical', items: out, ms: ms, score: A.score, wcov: A.wcov };
  };

  /* ============================================================
   * 3) محوّلات بيانات البرنامج -> صيغة موحّدة [k, ref, text, src]
   * ============================================================ */
  var ARD2 = '٠١٢٣٤٥٦٧٨٩';
  function toAr(n) { return String(n).replace(/[0-9]/g, function (d) { return ARD2[+d]; }); }

  function buildDocs(src) {
    src = src || {};
    var out = [];
    function push(k, ref, text, s) {
      text = (text == null ? '' : String(text)).trim();
      if (!text) return;
      out.push([k, ref == null ? '' : String(ref), text, s || (KINDS[k] ? KINDS[k].name : '')]);
    }
    // الكتاب المقدس: [[code, name, chapters[[verses]]], ...]
    if (src.bible) {
      for (var i = 0; i < src.bible.length; i++) {
        var bk = src.bible[i]; if (!bk || !bk[2]) continue;
        for (var c = 0; c < bk[2].length; c++) {
          var ch = bk[2][c]; if (!ch) continue;
          for (var v = 0; v < ch.length; v++) {
            if (!ch[v]) continue;
            push('b', bk[1] + ' ' + toAr(c + 1) + ':' + toAr(v + 1), ch[v], 'الكتاب المقدس (فان دايك)');
          }
        }
      }
    }
    // أقوال الآباء: [[id, saint, colloquial, original], ...]
    if (src.fathers) {
      for (var f = 0; f < src.fathers.length; f++) {
        var r = src.fathers[f];
        push('f', r[1], (r[2] || '') + (r[3] ? '\n' + r[3] : ''), 'أقوال الآباء');
      }
    }
    // أسئلة وأجوبة: [{q,a,vt,refs}]
    if (src.qa) {
      for (var q = 0; q < src.qa.length; q++) {
        var it = src.qa[q];
        push('q', it.q, (it.a || '') + (it.vt ? '\n' + it.vt : ''), 'أسئلة وأجوبة');
      }
    }
    // أي مصدر عام: [{kind, ref, text, src}]
    if (src.items) {
      for (var n = 0; n < src.items.length; n++) {
        var o = src.items[n];
        push(o.kind || o.k || 'p', o.ref, o.text, o.src);
      }
    }
    return out;
  }

  /* ============================================================
   * 4) الواجهة — كل حاجة جوّه mount، مفيش fixed، مفيش animation
   * ============================================================ */
  var CSS = [
    '.askai-root{--n:#0b1f4d;--g:#f2c94c;--bg:#f3f5f9;--ln:#e3e8f2;--mut:#7c88a0;',
    'display:flex;flex-direction:column;background:#fff;border:1px solid var(--ln);border-radius:14px;overflow:hidden;',
    'font-family:"Segoe UI",Tahoma,Arial,sans-serif;color:#12203a;direction:rtl;text-align:right;',
    'contain:layout size style;transition:none!important;animation:none!important}',
    '.askai-root *{box-sizing:border-box;transition:none!important;animation:none!important}',
    '.askai-top{flex:none;display:flex;align-items:center;gap:8px;padding:9px 11px;background:var(--n);color:#fff}',
    '.askai-ttl{flex:1;font-weight:700;font-size:14.5px;color:var(--g)}',
    '.askai-ttl small{display:block;font-weight:400;font-size:10.5px;color:#c7d3ea;margin-top:2px}',
    '.askai-btn{background:#12295f;border:1px solid #2b4a8f;color:#e8eefb;border-radius:9px;padding:6px 10px;',
    'font-size:11.5px;font-family:inherit;cursor:pointer}',
    '.askai-out{flex:1;overflow-y:auto;overflow-x:hidden;padding:10px;background:var(--bg);overscroll-behavior:contain}',
    '.askai-card{background:#fff;border:1px solid var(--ln);border-radius:12px;padding:10px 11px;margin-bottom:9px}',
    '.askai-card h4{margin:0 0 7px;font-size:13px;color:var(--n);display:flex;align-items:center;gap:6px}',
    '.askai-n{background:#eef2fb;color:#33518f;border-radius:20px;font-size:10.5px;padding:1px 7px;font-weight:600}',
    '.askai-hit{border-top:1px dashed #e2e7f1;padding:8px 0 2px}',
    '.askai-hit:first-of-type{border-top:0;padding-top:0}',
    '.askai-tx{font-size:14px;line-height:1.8;color:#1a2740}',
    '.askai-tx.v{font-family:"Noto Naskh Arabic","Traditional Arabic",serif;font-size:15.5px;line-height:1.95}',
    '.askai-src{display:inline-flex;align-items:center;gap:5px;margin-top:6px;background:#f4f7fe;border:1px solid #d9e2f5;',
    'color:#2c4680;border-radius:8px;padding:3px 7px;font-size:11px;font-weight:600}',
    '.askai-src .r{color:#6b7b9b;font-weight:500}',
    '.askai-bdg{display:inline-flex;align-items:center;justify-content:center;width:15px;height:15px;border-radius:4px;',
    'background:var(--n);color:var(--g);font-size:10px;font-weight:700;line-height:1;flex:none}',
    '.askai-no{background:#fff6f0;border-color:#f6d9c4}',
    '.askai-no h4{color:#a34a12}',
    '.askai-no p{margin:0 0 6px;font-size:13.5px;color:#5a3a24;line-height:1.7}',
    '.askai-why{font-size:11.5px;color:#8a6a52}',
    '.askai-meta{font-size:10.5px;color:var(--mut);margin-top:6px}',
    '.askai-in{flex:none;display:flex;gap:7px;align-items:center;padding:8px 10px;background:#fff;border-top:1px solid var(--ln)}',
    '.askai-q{flex:1;min-width:0;border:1px solid #d7deec;background:#f7f9fd;border-radius:20px;padding:10px 13px;',
    'font-size:14px;font-family:inherit;color:#12203a;outline:none}',
    '.askai-q:focus{border-color:#9fb4dd;background:#fff}',
    '.askai-go{background:var(--n);color:var(--g);border:0;border-radius:20px;min-width:52px;height:40px;',
    'font-size:12.5px;font-weight:700;font-family:inherit;cursor:pointer;flex:none}',
    '.askai-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}',
    '.askai-chip{background:#eef2fb;border:1px solid #d7e0f2;color:#2b4a8f;border-radius:20px;padding:4px 9px;',
    'font-size:11px;cursor:pointer;font-family:inherit}',
    '.askai-row{display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid #eef1f7;padding:7px 0;font-size:12.5px}',
    '.askai-row b{font-weight:600;color:#22314f}',
    '.askai-row span{color:#33518f;font-weight:700;white-space:nowrap}',
    '.askai-row i{display:block;font-style:normal;font-size:10.5px;color:var(--mut);margin-top:2px;font-weight:400}',
    '.askai-row .askai-bdg{display:inline-flex;margin-top:0}'
  ].join('');

  function ensureCss(doc) {
    if (doc.getElementById('askai-css')) return;
    var st = doc.createElement('style');
    st.id = 'askai-css';
    st.textContent = CSS;
    (doc.head || doc.documentElement).appendChild(st);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function chipHtml(it) {
    var k = KINDS[it.k] || { ic: '•', name: 'مصدر' };
    return '<span class="askai-src"><i class="askai-bdg">' + k.ic + '</i> ' + esc(k.name) +
      '<span class="r">· ' + esc(it.ref) + '</span></span>';
  }

  /* ============================================================
   * 5) init / render / cleanup
   * ============================================================ */
  function init(opts) {
    opts = opts || {};
    var mount = opts.mount;
    if (!mount) throw new Error('AskAI.init: mount مطلوب');
    var doc = mount.ownerDocument || document;
    var win = doc.defaultView || window;

    var docs = opts.docs || [];
    var engine = new Engine(docs);
    var height = opts.height || 520;          /* الارتفاع المحجوز مقدمًا */
    var storageKey = opts.storageKey || null;
    var onEvent = typeof opts.onEvent === 'function' ? opts.onEvent : null;

    var rootEl = null, outEl = null, inputEl = null, goEl = null, srcBtn = null;
    var prevMin = null;
    /* ارتفاع محجوز على الحاوية قبل أي رسم: مفيش إزاحة للصفحة */
    try { prevMin = mount.style.minHeight; mount.style.minHeight = height + 'px'; } catch (e) {}
    var entries = [];       /* الأحدث في الأول */
    var rendered = false;
    var history = [];

    function emit(ev) { if (onEvent) { try { onEvent(ev); } catch (e) {} } }

    /* --- الرسم: بيحصل مرة واحدة. بعدها كل التغييرات جوّه outEl بس --- */
    function render() {
      if (rendered) return handle;
      ensureCss(doc);
      mount.innerHTML = '';
      rootEl = doc.createElement('div');
      rootEl.className = 'askai-root';
      rootEl.setAttribute('data-askai', '1');
      rootEl.style.height = height + 'px';        /* محجوز قبل الرسم */
      rootEl.style.minHeight = height + 'px';
      rootEl.innerHTML =
        '<div class="askai-top">' +
          '<div class="askai-ttl">اسأل<small>إجابات من قاعدة معرفة موثقة · من غير نت</small></div>' +
          '<button type="button" class="askai-btn" data-act="sources">المصادر</button>' +
        '</div>' +
        '<div class="askai-out" role="log" aria-live="polite"></div>' +
        '<div class="askai-in">' +
          '<input class="askai-q" type="text" autocomplete="off" placeholder="اكتب سؤالك… أو آية (يوحنا ٣:١٦)">' +
          '<button type="button" class="askai-go" data-act="ask">اسأل</button>' +
        '</div>';
      mount.appendChild(rootEl);
      outEl = rootEl.querySelector('.askai-out');
      inputEl = rootEl.querySelector('.askai-q');
      goEl = rootEl.querySelector('[data-act="ask"]');
      srcBtn = rootEl.querySelector('[data-act="sources"]');
      rootEl.addEventListener('click', onClick);
      inputEl.addEventListener('keydown', onKey);
      renderWelcome();
      rendered = true;
      emit({ type: 'render', docs: docs.length, height: height });
      return handle;
    }

    function onKey(e) { if (e.key === 'Enter') { e.preventDefault(); doAsk(inputEl.value); inputEl.value = ''; } }

    function onClick(e) {
      var t = e.target;
      var chip = t.closest ? t.closest('[data-ask]') : null;
      if (chip) { doAsk(chip.getAttribute('data-ask')); return; }
      var act = t.getAttribute && t.getAttribute('data-act');
      if (act === 'ask') { doAsk(inputEl.value); inputEl.value = ''; return; }
      if (act === 'sources') { renderSources(); return; }
    }

    /* --- كروت --- */
    function welcomeHtml() {
      var sug = ['إيه اللي الكتاب بيقوله عن الخوف؟', 'الأنبا أنطونيوس قال إيه عن الصلاة؟', 'مزمور ٢٣', 'قراءات الأحد الأول من توت', 'إزاي أبدأ من جديد؟'];
      var h = '<div class="askai-card"><h4>أهلاً</h4>' +
        '<div class="askai-tx" style="font-size:13.5px">اسألني أي حاجة من اللي عندنا: آية، قول أب، قراءة اليوم، لحن، صلاة، أو سؤال من أسئلة الشباب. كل إجابة بتيجي بنصها ومصدرها.<br>' +
        '<b style="color:#a34a12">ولو السؤال مش في القاعدة، هقولك «مش لاقي ده في المصادر — سيبها سؤال لخادم أو للاجتماع»، ومش هخترع.</b></div>' +
        '<div class="askai-chips">';
      for (var i = 0; i < sug.length; i++) h += '<button type="button" class="askai-chip" data-ask="' + esc(sug[i]) + '">' + esc(sug[i]) + '</button>';
      return h + '</div></div>';
    }
    function renderWelcome() { outEl.innerHTML = welcomeHtml(); }

    function answerHtml(res, q) {
      if (res.type === 'noanswer') {
        var h = '<div class="askai-card askai-no"><h4>مش لاقي ده في المصادر — سيبها سؤال لخادم أو للاجتماع</h4>' +
          '<p>السؤال ده مش موجود في قاعدة المعرفة اللي عندنا، فمش هخترع إجابة.</p>' +
          '<div class="askai-why">اللي عندنا: الكتاب المقدس، أقوال الآباء، القطمارس، الأجبية، الألحان، تلخيصات كتب الكنوز القبطية، أسئلة وأجوبة الشباب، ووجبة النهارده.</div>';
        if (res.items && res.items.length) {
          h += '<div class="askai-why" style="margin-top:7px">أقرب حاجة عندنا (مش إجابة على سؤالك):</div>';
          for (var i = 0; i < res.items.length; i++) {
            var it = res.items[i];
            h += '<div class="askai-hit" style="opacity:.75"><div class="askai-tx" style="font-size:12.5px">' +
              esc(it.text.slice(0, 170)) + (it.text.length > 170 ? '…' : '') + '</div>' + chipHtml(it) + '</div>';
          }
        }
        return h + '<div class="askai-meta">' + arNum(Math.round(res.ms || 0)) + ' مللي ثانية · مفيش أي توليد نص</div></div>';
      }
      var head = res.kind === 'ref' ? 'الآية زي ما هي في الكتاب' : 'لقيت في قاعدة المعرفة';
      var out = '<div class="askai-card"><h4>' + head + ' <span class="askai-n">' + arNum(res.items.length) + '</span></h4>' +
        '<div class="askai-tx" style="font-size:11.5px;color:#7c88a0;margin-bottom:6px">السؤال: ' + esc(q) + '</div>';
      for (var j = 0; j < res.items.length; j++) {
        var d = res.items[j];
        out += '<div class="askai-hit"><div class="askai-tx' + (d.k === 'b' ? ' v' : '') + '">' +
          esc(d.text).replace(/\n/g, '<br>') + '</div>' + chipHtml(d) + '</div>';
      }
      return out + '<div class="askai-meta">' + arNum(Math.round(res.ms || 0)) + ' مللي ثانية · مفيش أي توليد نص</div></div>';
    }

    function sourcesHtml() {
      var cnt = {};
      for (var i = 0; i < docs.length; i++) cnt[docs[i][0]] = (cnt[docs[i][0]] || 0) + 1;
      var keys = Object.keys(cnt).sort(function (a, b) { return cnt[b] - cnt[a]; });
      var h = '<div class="askai-card"><h4>المصادر</h4>' +
        '<div class="askai-meta" style="margin:0 0 6px">' + arNum(docs.length) + ' نص · الفهرس اتبنى في ' +
        arNum((engine.buildMs / 1000).toFixed(1)) + ' ثانية · مفيش أي اتصال بالنت</div>';
      for (var k = 0; k < keys.length; k++) {
        var kk = KINDS[keys[k]] || { ic: '•', name: keys[k], long: '' };
        h += '<div class="askai-row"><b><i class="askai-bdg" style="margin-left:6px">' + kk.ic + '</i>' + esc(kk.name) +
          '<i>' + esc(kk.long) + '</i></b><span>' + arNum(cnt[keys[k]]) + '</span></div>';
      }
      return h + '</div>';
    }

    function renderSources() {
      outEl.innerHTML = sourcesHtml();
      emit({ type: 'sources', docs: docs.length });
    }

    /* --- السؤال --- */
    function doAsk(q) {
      q = String(q || '').trim();
      if (!q) return;
      var res = engine.ask(q);
      entries.unshift({ q: q, res: res });
      history.push(q);
      if (history.length > 30) history.shift();
      var html = answerHtml(res, q);
      /* الأحدث فوق: مفيش scroll برمجي، والعين تلاقي الإجابة في أول المساحة */
      outEl.innerHTML = html + outEl.innerHTML.replace(/^<div class="askai-card"/, '<div class="askai-card" style="opacity:.85"');
      emit({ type: res.type, q: q, items: res.items.length, ms: res.ms });
      return res;
    }

    /* --- التنظيف الكامل --- */
    function cleanup() {
      try { if (rootEl) rootEl.removeEventListener('click', onClick); } catch (e) {}
      try { if (inputEl) inputEl.removeEventListener('keydown', onKey); } catch (e) {}
      try { if (mount) { mount.innerHTML = ''; mount.style.minHeight = prevMin || ''; } } catch (e) {}
      rootEl = outEl = inputEl = goEl = srcBtn = null;
      entries = []; history = [];
      engine = new Engine([]);
      rendered = false;
      emit({ type: 'cleanup' });
    }

    var handle = {
      render: render,
      ask: function (q) { if (!rendered) render(); return doAsk(q); },
      showSources: function () { if (!rendered) render(); renderSources(); },
      buildIndex: function () { engine.build(); return engine.buildMs; },
      setDocs: function (d) { engine = new Engine(d || []); docs = d || []; if (rendered) renderWelcome(); },
      stats: function () { return { docs: docs.length, terms: engine.post ? engine.post.size : 0, buildMs: engine.buildMs, height: height }; },
      cleanup: cleanup,
      destroy: cleanup,
      version: '1.0.0'
    };
    return handle;
  }

  root.AskAI = { init: init, buildDocs: buildDocs, KINDS: KINDS, version: '1.0.0' };
})(typeof window !== 'undefined' ? window : this);
