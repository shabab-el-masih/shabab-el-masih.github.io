/* =====================================================================
   ask-offline.js — محرك «اسألني» الأوفلاين لبرنامج شباب المسيح
   بحث عربي على فهرس جاهز (ask-index.data.js) + طبقة أسئلة شائعة
   (ask-faq.data.js). مفيش نت، مفيش مكتبة خارجية، مفيش إجابة متألّفة:
   كل كلام بيرجع للمستخدم منقول حرفيًا من محتوى البرنامج مع مرجعه.

   الاستخدام:
     AskOffline.init({bible: BIBX}).then(function(eng){
       eng.ask('مين هو مارمينا؟') -> {answer, sources, confidence, kind}
     });

   أو كبديل مباشر للمحرك القديم:
     window.AskEngine = window.AskOffline;
     var eng = AskEngine.create(askData());   // نفس الـAPI: ask / search / isInsult
   ===================================================================== */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.AskOffline = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSION = '1.0.0';
  var G = (typeof self !== 'undefined' ? self : (typeof global !== 'undefined' ? global : this));

  /* ================= 1) تطبيع عربي ================= */
  var TASH = /[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g;
  function norm(s) {
    s = String(s == null ? '' : s).replace(TASH, '');
    s = s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
         .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
         .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
         .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
         .replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A');
    s = s.replace(/[^\u0621-\u064Aa-zA-Z0-9\s]/g, ' ');
    return s.replace(/\s+/g, ' ').trim().toLowerCase();
  }
  /* تطبيع بيسيب «:» و«-» و«,» عشان نقدر نقرا المرجع (إصحاح:آية) */
  function normRef(s) {
    s = String(s == null ? '' : s).replace(TASH, '');
    s = s.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
         .replace(/[\u06F0-\u06F9]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); })
         .replace(/[\u0622\u0623\u0625\u0671]/g, '\u0627')
         .replace(/\u0649/g, '\u064A').replace(/\u0629/g, '\u0647')
         .replace(/\u0624/g, '\u0648').replace(/\u0626/g, '\u064A');
    s = s.replace(/[^\u0621-\u064Aa-zA-Z0-9:\-,\s]/g, ' ');
    return s.replace(/\s+/g, ' ').trim().toLowerCase();
  }

  var STOP = {};
  ('من في على عن الي الى مع هذا هذه ذلك تلك التي الذي اللي ما لا هو هي ان كان كانت يكون تكون انا انت انتم هم هن كل بعض بعد قبل بين حتي حتى عند عندي عايز عاوز عايزه ازاي ليه لماذا ايه فيه فيها بيه هل ممكن يا يبقي بقى كده كدا ازاى يقول قال بتاع حاجه حاجة اي ده دي او و ثم لكن بس زي فين بيقولو بيقولوه بقولو بحس حاسس بفكر بقي خلاص حد حاجات ناس مين امتي كام كيف ايش ليش شو بيقول بتقول بتتكلم بيتكلم بيحكي نفسي اقدر ينفع نعمل اعمل خلي خد شوف اعرف اقول تكلم كلام حكي عاوزين عايزين مش مو مب يعني كمان برضو تاني عشان علشان لان لانه كتير قوي اوي جدا ايوه ايوة طيب').split(' ').forEach(function (w) { if (w) STOP[w] = 1; });

  var VAR = {
    'اصلي': 'صلاة', 'نصلي': 'صلاة', 'يصلي': 'صلاة', 'تصلي': 'صلاة', 'بيصلي': 'صلاة', 'بتصلي': 'صلاة',
    'صلاة': 'صلاة', 'صلوات': 'صلاة', 'صلاتي': 'صلاة', 'صلاتك': 'صلاة', 'صلاتنا': 'صلاة',
    'صوم': 'صوم', 'يصوم': 'صوم', 'صيام': 'صوم', 'صايم': 'صوم', 'صايمه': 'صوم', 'بصوم': 'صوم', 'نصوم': 'صوم', 'بتصوم': 'صوم', 'صومي': 'صوم',
    'خطيه': 'خطيه', 'خطايا': 'خطيه', 'خطاياي': 'خطيه',
    'ذنب': 'ذنب', 'ذنوب': 'ذنب',
    'محبه': 'محبه', 'محبتي': 'محبه', 'محبته': 'محبه', 'محبتنا': 'محبه',
    'غفران': 'غفران', 'مغفره': 'غفران', 'يغفر': 'غفران', 'غفر': 'غفران',
    'توبه': 'توبه', 'يتوب': 'توبه', 'تبت': 'توبه', 'اتوب': 'توبه', 'نرجع': 'توبه',
    'اعتراف': 'اعتراف', 'يعترف': 'اعتراف', 'اعترف': 'اعتراف', 'بتعترف': 'اعتراف', 'نعترف': 'اعتراف',
    'تناول': 'تناول', 'يتناول': 'تناول',
    'قديس': 'قديس', 'قديسين': 'قديس', 'قديسه': 'قديس',
    'شهيد': 'شهيد', 'شهداء': 'شهيد', 'استشهاد': 'شهيد', 'استشهد': 'شهيد',
    'سيرة': 'سيرة', 'سيرته': 'سيرة',
    'معجزه': 'معجزه', 'معجزات': 'معجزه',
    'عدرا': 'عذراء', 'عذراء': 'عذراء',
    'سنكسار': 'سنكسار', 'اجبيه': 'اجبيه', 'خولاجي': 'خولاجي', 'قطمارس': 'قطمارس',
    'ترنيمه': 'ترنيمه', 'ترانيم': 'ترنيمه', 'الحان': 'لحن', 'لحن': 'لحن',
    'اقوال': 'قول', 'قول': 'قول', 'انجيل': 'انجيل', 'اناجيل': 'انجيل',
    'مزمور': 'مزمور', 'مزامير': 'مزمور', 'سفر': 'سفر', 'اسفار': 'سفر',
    'الرب': 'رب', 'المسيح': 'مسيح', 'مسيح': 'مسيح', 'العذراء': 'عذراء'
  };
  /* كلمات عامة مالهاش قيمة في الترتيب */
  var GENERIC = {};
  ('الله رب ربنا يسوع مسيح انسان ناس شخص حاجه حياة كلام وقت يوم ايام كل شويه حب خير'.split(' ')).forEach(function (w) { GENERIC[w] = 1; });

  function stem(w) {
    var o = w;
    if (w.length > 4 && w.slice(0, 2) === 'ال') w = w.slice(2);
    if (w.length > 5 && /^[وفبكل]/.test(w)) w = w.slice(1);
    if (w.length >= 5) w = w.replace(/(هما|هم|هن|كم|كن|نا|ها|ون|ين|ات|يه|ه|ي|ك)$/, '');
    if (w.length < 3) return o;
    return w;
  }
  function canon(w) {
    w = norm(w);
    if (!w || w.length < 2 || STOP[w]) return '';
    if (VAR[w]) return VAR[w];
    var s = stem(w);
    return VAR[s] || s;
  }
  function tokens(text) {
    var out = [], parts = norm(text).split(' ');
    for (var i = 0; i < parts.length; i++) {
      var c = canon(parts[i]);
      if (c && c.length >= 2) out.push(c);
    }
    return out;
  }

  /* ================= 2) أسماء المصادر ================= */
  var SRC = ['sx', 'aq', 'ql', 'sq', 'meal', 'pray', 'ag', 'kh', 'kat', 'alh', 'story', 'mb', 'qbx'];
  var COP_MONTH = ['', 'توت', 'بابه', 'هاتور', 'كيهك', 'طوبه', 'أمشير', 'برمهات', 'برموده', 'بشنس', 'بؤونه', 'أبيب', 'مسرى', 'نسيء'];
  function refOf(src, raw) {
    var p = String(raw || '').split('|');
    switch (src) {
      case 'sx': return 'السنكسار — ' + p[0] + (p[1] ? ' (يوم ' + p[1] + ' ' + (COP_MONTH[+p[2]] || '') + ')' : '');
      case 'aq': return 'أقوال الآباء' + (p[0] ? ' — ' + p[0] : '');
      case 'ql': return 'أقوال الآباء' + (p[0] ? ' — ' + p[0] : '');
      case 'sq': return 'سؤال وجواب في البرنامج';
      case 'meal': return 'وجبة النهارده — يوم ' + p[0] + (p[1] ? ': ' + p[1] : '');
      case 'pray': return 'صلوات البرنامج';
      case 'ag': return 'الأجبية — ' + p[0] + (p[1] ? ' — ' + p[1] : '');
      case 'kh': return 'الخولاجي — ' + p[0] + (p[1] ? ' — ' + p[1] : '');
      case 'kat': return 'القطمارس — ' + p[0];
      case 'alh': return 'الألحان — ' + p[0];
      case 'story': return 'سير القديسين — ' + p[0];
      case 'mb': return 'ملخص كتاب — ' + p[0];
      case 'qbx': return 'بنك الأسئلة' + (p[0] ? ' — ' + p[0] : '');
      default: return raw;
    }
  }
  var SRC_TITLE = {
    sx: 'السنكسار', aq: 'أقوال الآباء', ql: 'أقوال الآباء', sq: 'سؤال وجواب', meal: 'وجبة النهارده',
    pray: 'صلوات البرنامج', ag: 'الأجبية', kh: 'الخولاجي', kat: 'القطمارس', alh: 'الألحان',
    story: 'سير القديسين', mb: 'ملخص كتاب', qbx: 'بنك الأسئلة', bib: 'الكتاب المقدس'
  };

  /* ================= 3) فك الضغط ================= */
  function b64ToU8(b64) {
    if (typeof atob === 'function') {
      var bin = atob(b64), u8 = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      return u8;
    }
    var B = (typeof Buffer !== 'undefined') ? Buffer.from(b64, 'base64') : null;
    return new Uint8Array(B);
  }
  function gunzip(u8) {
    if (G && typeof G.__gzS === 'function') return G.__gzS(u8);
    if (typeof DecompressionStream !== 'function') return Promise.reject(new Error('no DecompressionStream'));
    var st = new Blob([u8]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(st).text();
  }
  function inflateB64(b64) {
    if (G && typeof G.__gzS === 'function') return G.__gzS(b64ToU8(b64));
    return gunzip(b64ToU8(b64));
  }

  /* ================= 4) المحرك ================= */
  function Engine(payload, faq, bible) {
    this.p = payload;
    this.faq = faq || [];
    this.bible = bible || null;
    this.nn = payload.nn; this.nc = payload.nc; this.N = payload.nn + payload.nc;
    this.lens = payload.l;
    this.post = payload.p;
    this._cache = {};
    this._df = {};
    this._vcache = {};       // code|ch -> [{v, toks}]
    var tot = 0;
    for (var i = 0; i < this.N; i++) tot += this.lens[i] || 1;
    this.avgLen = tot / Math.max(1, this.N);
    /* فهرس الإصحاحات: code|ch -> رقم الوثيقة */
    this.chIdx = {};
    for (var c = 0; c < payload.bc.length; c++) this.chIdx[payload.bc[c][0] + '|' + payload.bc[c][1]] = this.nn + c;
    this.bookNames = {};
    if (bible) for (var b = 0; b < bible.length; b++) this.bookNames[bible[b][0]] = shortBook(bible[b][0], bible[b][1]);
  }

  function shortBook(code, name) {
    var M = {
      GEN: 'تكوين', EXO: 'خروج', LEV: 'لاويين', NUM: 'عدد', DEU: 'تثنية', JOS: 'يشوع', JDG: 'قضاة', RUT: 'راعوث',
      '1SA': '١ صموئيل', '2SA': '٢ صموئيل', '1KI': '١ ملوك', '2KI': '٢ ملوك', '1CH': '١ أخبار', '2CH': '٢ أخبار',
      EZR: 'عزرا', NEH: 'نحميا', EST: 'أستير', JOB: 'أيوب', PSA: 'مزامير', PRO: 'أمثال', ECC: 'جامعة', SNG: 'نشيد الأنشاد',
      ISA: 'إشعياء', JER: 'إرميا', LAM: 'مراثي إرميا', EZK: 'حزقيال', DAN: 'دانيال', HOS: 'هوشع', JOL: 'يوئيل', AMO: 'عاموس',
      OBA: 'عوبديا', JON: 'يونان', MIC: 'ميخا', NAM: 'ناحوم', HAB: 'حبقوق', ZEP: 'صفنيا', HAG: 'حجي', ZEC: 'زكريا', MAL: 'ملاخي',
      MAT: 'متى', MRK: 'مرقس', LUK: 'لوقا', JHN: 'يوحنا', ACT: 'أعمال الرسل', ROM: 'رومية', '1CO': '١ كورنثوس', '2CO': '٢ كورنثوس',
      GAL: 'غلاطية', EPH: 'أفسس', PHP: 'فيلبي', COL: 'كولوسي', '1TH': '١ تسالونيكي', '2TH': '٢ تسالونيكي',
      '1TI': '١ تيموثاوس', '2TI': '٢ تيموثاوس', TIT: 'تيطس', PHM: 'فليمون', HEB: 'عبرانيين', JAS: 'يعقوب',
      '1PE': '١ بطرس', '2PE': '٢ بطرس', '1JN': '١ يوحنا', '2JN': '٢ يوحنا', '3JN': '٣ يوحنا', JUD: 'يهوذا', REV: 'رؤيا',
      TOB: 'طوبيت', JDT: 'يهوديت', ESG: 'تتمة أستير', WIS: 'الحكمة', SIR: 'يشوع بن سيراخ', BAR: 'باروخ', DAG: 'تتمة دانيال',
      PS2: 'مزمور ١٥١', '1MA': '١ مكابيين', '2MA': '٢ مكابيين'
    };
    return M[code] || String(name || '').replace(TASH, '');
  }

  Engine.prototype.list = function (term) {
    if (this._cache[term]) return this._cache[term];
    var s = this.post[term];
    if (!s) { this._cache[term] = []; this._df[term] = 0; return []; }
    var out = [], prev = 0, parts = s.split(',');
    for (var i = 0; i < parts.length; i++) {
      var t = parts[i], tf = 1, star = t.indexOf('*');
      if (star > 0) { tf = parseInt(t.slice(star + 1), 36) || 1; t = t.slice(0, star); }
      prev += parseInt(t, 36);
      out.push([prev, tf]);
    }
    this._cache[term] = out; this._df[term] = out.length;
    return out;
  };
  Engine.prototype.idf = function (term) {
    var df = this._df[term];
    if (df == null) { this.list(term); df = this._df[term] || 0; }
    return Math.log(1 + (this.N - df + 0.5) / (df + 0.5));
  };

  /* ---- آيات الكتاب ---- */
  Engine.prototype.chapterVerses = function (code, ch) {
    var key = code + '|' + ch;
    if (this._vcache[key]) return this._vcache[key];
    var arr = [];
    if (this.bible) {
      for (var i = 0; i < this.bible.length; i++) {
        if (this.bible[i][0] !== code) continue;
        var vs = this.bible[i][2][ch - 1] || [];
        for (var v = 0; v < vs.length; v++) arr.push({ v: v + 1, text: vs[v], toks: tokens(vs[v]) });
        break;
      }
    }
    this._vcache[key] = arr;
    return arr;
  };

  /* ---- بحث ---- */
  var META = {};
  ('ايه آية آيه معنى معنى يعني عايز عاوزه عاوز اعرف حكايه حكاية سيرة سيرة فين مكتوب موجود ذكر مذكور شاهد كلام قول قوللي احكيلي عن حاجه حاجة موضوع').split(' ').forEach(function (w) { var c = canon(w); if (c) META[c] = 1; });

  Engine.prototype.analyze = function (q) {
    var toks = tokens(q), seen = {}, main = [], core = [];
    for (var i = 0; i < toks.length; i++) {
      if (seen[toks[i]]) continue;
      seen[toks[i]] = 1; main.push(toks[i]);
    }
    for (var j = 0; j < main.length; j++) if (!META[main[j]]) core.push(main[j]);
    if (!core.length) core = main.slice(0);
    var rawWords = [], parts = norm(q).split(' ');
    for (var k = 0; k < parts.length; k++) {
      var w = parts[k];
      if (!w || w.length < 4 || STOP[w]) continue;
      if (rawWords.indexOf(w) < 0) rawWords.push(w);
    }
    return { main: main, core: core, rawWords: rawWords, raw: norm(q) };
  };

  Engine.prototype.intent = function (q) {
    var n = norm(q), boost = {};
    function add(k, v) { boost[k] = (boost[k] || 1) * v; }
    if (/مين|مين هو|مين هي|سيرة|سيرة|حكايه|حكاية|قصة|قصه|معجزه|معجزة/.test(n)) { add('sx', 1.5); add('story', 1.6); add('qbx', 1.3); }
    if (/ايه معنى|معنى|يعني ايه|معناها|ايه هو|ايه هي|اشرح|شرح/.test(n)) { add('ag', 1.3); add('kh', 1.2); add('mb', 1.3); }
    if (/فين مكتوب|ايه الايه|ايه الاية|ايه اللي مكتوب|مكتوب في|ايه الشاهد|شاهد|ايه عن|آية عن|آية عن|ايه ايه عن|ايه قوله|كلام الكتاب/.test(n)) { add('bib', 2.0); add('qbx', 1.2); }
    if (/ازاي|إزاي|طريقه|طريقة|خطوات|اعمل ايه|أعمل ايه|اقرا|أقرا/.test(n)) { add('ag', 1.25); add('sq', 1.2); add('pray', 1.2); }
    if (/عيد|اعياد|أعياد|صوم|اصوم|يصوم|قراءات|قطمارس/.test(n)) { add('sx', 1.35); add('kat', 1.5); }
    if (/لحن|الحان|ألحان|ترنيمه|ترنيمة|ترانيم/.test(n)) { add('alh', 1.8); }
    if (/قول|اقوال|أقوال|قال|اب|أب|شيخ/.test(n)) { add('aq', 1.4); add('ql', 1.4); }
    if (/وجبه|وجبة|تامل|تأمل|سؤال النهارده/.test(n)) { add('meal', 1.3); }
    return boost;
  };

  Engine.prototype.search = function (q, limit) {
    limit = limit || 8;
    var A = this.analyze(q);
    if (!A.main.length) return [];
    var Q = A.core;
    var boost = this.intent(q), self = this;
    var scores = {}, matched = {}, N = this.N, k1 = 1.2, b = 0.75;
    var totalIdf = 0, used = 0, strange = 0;
    for (var t = 0; t < Q.length; t++) {
      var term = Q[t], list = this.list(term);
      if (!list.length) continue;
      var idf = this.idf(term);
      totalIdf += idf; used++;
      for (var i = 0; i < list.length; i++) {
        var id = list[i][0], tf = list[i][1], len = this.lens[id] || 1;
        var s = idf * (tf * (k1 + 1)) / (tf + k1 * (1 - b + b * (len / this.avgLen)));
        scores[id] = (scores[id] || 0) + s;
        matched[id] = (matched[id] || 0) + idf;
      }
    }
    /* كلمة طويلة (٤ حروف وأكتر) في السؤال مش موجودة في المصادر خالص => السؤال مش من هنا */
    var rws = A.rawWords || [];
    for (var rw = 0; rw < rws.length; rw++) {
      if (!this.list(canon(rws[rw])).length) strange++;
    }
    this._strange = strange;
    var hits = [];
    for (var id2 in scores) {
      var cov = totalIdf ? matched[id2] / totalIdf : 0;
      var sc = scores[id2] * (0.3 + 0.7 * cov);
      var doc = +id2;
      var src = doc < this.nn ? SRC[this.p.s[doc]] : 'bib';
      if (boost[src]) sc *= boost[src];
      if (doc >= this.nn) sc *= 0.95;                 // الإصحاحات بتتصفّى بعد كده على مستوى الآية
      hits.push({ id: doc, score: sc, cov: cov, src: src });
    }
    hits.sort(function (x, y) { return y.score - x.score; });

    /* توسيع الإصحاحات لآيات فعلية */
    var out = [];
    for (var h = 0; h < hits.length && out.length < limit * 3; h++) {
      var hit = hits[h];
      if (hit.src !== 'bib') { out.push(this.mkDoc(hit)); continue; }
      var code = this.p.bc[hit.id - this.nn][0], ch = this.p.bc[hit.id - this.nn][1];
      var verses = this.chapterVerses(code, ch);
      if (!verses.length) { out.push(this.mkDoc(hit)); continue; }
      var best = [], bestScore = 0;
      for (var vi = 0; vi < verses.length; vi++) {
        var vs = 0, vc = 0, cnt = 0;
        for (var ti = 0; ti < Q.length; ti++) {
          var tm = Q[ti];
          if (verses[vi].toks.indexOf(tm) >= 0) { vs += this.idf(tm); vc += this.idf(tm); cnt++; }
        }
        if (!cnt) continue;
        var covv = totalIdf ? vc / totalIdf : 0;
        var scv = vs * (0.4 + 0.6 * covv);
        if (scv > bestScore) { bestScore = scv; best = [{ v: verses[vi].v, text: verses[vi].text }]; }
      }
      if (!best.length) continue;
      /* آية تالية متجاورة لو بتكمّل المعنى */
      var bv = best[0].v;
      for (var nx = 0; nx < verses.length; nx++) {
        if (verses[nx].v !== bv + 1) continue;
        var extra = 0;
        for (var tj = 0; tj < Q.length; tj++) if (verses[nx].toks.indexOf(Q[tj]) >= 0) extra++;
        if (extra > 0) best.push({ v: verses[nx].v, text: verses[nx].text });
        break;
      }
      var covBest = Math.min(1, hit.cov + 0.1);
      out.push({
        src: 'bib', score: hit.score * (0.85 + 0.35 * covBest), cov: covBest,
        ref: (this.bookNames[code] || code) + ' ' + ch + ':' + (best.length > 1 ? best[0].v + '-' + best[best.length - 1].v : best[0].v),
        text: best.map(function (x) { return x.text; }).join(' '),
        book: this.bookNames[code] || code, ch: ch, verses: best
      });
      if (out.length >= limit * 3) break;
    }
    out.sort(function (x, y) { return y.score - x.score; });
    return out.slice(0, limit);
  };

  Engine.prototype.mkDoc = function (hit) {
    var d = hit.id;
    return {
      src: hit.src, score: hit.score, cov: hit.cov,
      ref: refOf(SRC[this.p.s[d]], this.p.r[d]),
      text: this.p.t[d] || ''
    };
  };

  /* ---- آية بمرجع صريح: «يوحنا 3:16» ---- */
  /* أسماء الأسفار: الاسم الشائع + الاختصارات (بتتطبّع بنفس دالة norm) */
  var BOOK_ALIAS = [
    ['GEN', ['تكوين', 'التكوين', 'تك']],
    ['EXO', ['خروج', 'الخروج', 'خر']],
    ['LEV', ['لاويين', 'اللاويين']],
    ['NUM', ['عدد', 'العدد']],
    ['DEU', ['تثنية', 'التثنية', 'تثنيه', 'تث']],
    ['JOS', ['يشوع', 'يش']],
    ['JDG', ['قضاة', 'القضاة', 'قضاه', 'قض']],
    ['RUT', ['راعوث']],
    ['1SA', ['1 صموئيل', '١ صموئيل', '1صموئيل', 'صموئيل الأول', 'صموئيل الاول', 'صموئيل الأولى', 'صموئيل الاولى', 'أول صموئيل']],
    ['2SA', ['2 صموئيل', '٢ صموئيل', '2صموئيل', 'صموئيل الثاني', 'صموئيل الثانى', 'صموئيل الثانية', 'تاني صموئيل']],
    ['1KI', ['1 ملوك', '١ ملوك', '1ملوك', 'ملوك الأول', 'ملوك الاول', 'الملوك الأول']],
    ['2KI', ['2 ملوك', '٢ ملوك', '2ملوك', 'ملوك الثاني', 'ملوك الثانى']],
    ['1CH', ['1 أخبار', '١ أخبار', '1اخبار', 'أخبار الأيام الأول', 'اخبار الايام الاول', 'أخبار أول']],
    ['2CH', ['2 أخبار', '٢ أخبار', '2اخبار', 'أخبار الأيام الثاني', 'اخبار الايام الثاني']],
    ['EZR', ['عزرا']],
    ['NEH', ['نحميا']],
    ['EST', ['أستير', 'استير']],
    ['JOB', ['أيوب', 'ايوب']],
    ['PSA', ['مزامير', 'المزامير', 'مزمور', 'المزمور', 'مز']],
    ['PRO', ['أمثال', 'الامثال', 'امثال', 'أمثال سليمان', 'امثال سليمان', 'أم']],
    ['ECC', ['جامعة', 'الجامعة', 'جامعه', 'جا']],
    ['SNG', ['نشيد الأنشاد', 'نشيد الانشاد', 'النشيد', 'نش']],
    ['ISA', ['إشعياء', 'إشعياء', 'الإشعياء', 'إش', 'اش']],
    ['JER', ['إرميا', 'ارميا', 'إر', 'ار']],
    ['LAM', ['مراثي إرميا', 'مراثي ارميا', 'مراثي', 'مرا']],
    ['EZK', ['حزقيال', 'حز']],
    ['DAN', ['دانيال']],
    ['HOS', ['هوشع']],
    ['JOL', ['يوئيل']],
    ['AMO', ['عاموس']],
    ['OBA', ['عوبديا']],
    ['JON', ['يونان']],
    ['MIC', ['ميخا', 'مي']],
    ['NAM', ['ناحوم', 'نا']],
    ['HAB', ['حبقوق', 'حب']],
    ['ZEP', ['صفنيا', 'صف']],
    ['HAG', ['حجي', 'حج']],
    ['ZEC', ['زكريا', 'زك']],
    ['MAL', ['ملاخي', 'ملا']],
    ['MAT', ['متى', 'متي', 'إنجيل متى', 'انجيل متى', 'الإنجيل بحسب متى', 'مت']],
    ['MRK', ['مرقس', 'إنجيل مرقس', 'انجيل مرقس', 'مر']],
    ['LUK', ['لوقا', 'إنجيل لوقا', 'انجيل لوقا']],
    ['JHN', ['يوحنا', 'إنجيل يوحنا', 'انجيل يوحنا', 'البشارة بحسب يوحنا', 'يو']],
    ['ACT', ['أعمال', 'أعمال', 'أعمال الرسل', 'أعمال الرسل', 'سفر الأعمال']],
    ['ROM', ['رومية', 'روميه', 'روم', 'رو']],
    ['1CO', ['1 كورنثوس', '١ كورنثوس', '1كورنثوس', '1كو', '١كو', 'كورنثوس الأولى', 'كورنثوس الاولى', 'كورنثوس الاول']],
    ['2CO', ['2 كورنثوس', '٢ كورنثوس', '2كورنثوس', '2كو', '٢كو', 'كورنثوس الثانية', 'كورنثوس الثانيه']],
    ['GAL', ['غلاطية', 'غلاطيه', 'غلا']],
    ['EPH', ['أفسس', 'أفسس']],
    ['PHP', ['فيلبي', 'فيلبى']],
    ['COL', ['كولوسي', 'كولوسى']],
    ['1TH', ['1 تسالونيكي', '١ تسالونيكي', '1تسالونيكي', '1تس', 'تسالونيكي الأولى', 'تسالونيكي الاولى']],
    ['2TH', ['2 تسالونيكي', '٢ تسالونيكي', '2تسالونيكي', '2تس', 'تسالونيكي الثانية', 'تسالونيكي الثانيه']],
    ['1TI', ['1 تيموثاوس', '١ تيموثاوس', '1تيموثاوس', '1تي', 'تيموثاوس الأولى', 'تيموثاوس الاولى']],
    ['2TI', ['2 تيموثاوس', '٢ تيموثاوس', '2تيموثاوس', '2تي', 'تيموثاوس الثانية', 'تيموثاوس الثانيه']],
    ['TIT', ['تيطس']],
    ['PHM', ['فليمون']],
    ['HEB', ['عبرانيين', 'العبرانيين', 'عب']],
    ['JAS', ['يعقوب', 'يع']],
    ['1PE', ['1 بطرس', '١ بطرس', '1بطرس', '1بط', 'بطرس الأولى', 'بطرس الاولى']],
    ['2PE', ['2 بطرس', '٢ بطرس', '2بطرس', '2بط', 'بطرس الثانية', 'بطرس الثانيه']],
    ['1JN', ['1 يوحنا', '١ يوحنا', '1يوحنا', '1يو', 'يوحنا الأولى', 'يوحنا الاولى']],
    ['2JN', ['2 يوحنا', '٢ يوحنا', '2يوحنا', '2يو', 'يوحنا الثانية', 'يوحنا الثانيه']],
    ['3JN', ['3 يوحنا', '٣ يوحنا', '3يوحنا', '3يو', 'يوحنا الثالثة', 'يوحنا الثالثه']],
    ['JUD', ['يهوذا', 'يهوذا الرسول']],
    ['REV', ['رؤيا', 'الرؤيا', 'رؤيا يوحنا', 'سفر الرؤيا', 'رويا', 'رؤ', 'رو']],
    ['TOB', ['طوبيت']],
    ['JDT', ['يهوديت']],
    ['ESG', ['تتمة أستير', 'تتمة استير']],
    ['WIS', ['الحكمة', 'حكمة سليمان']],
    ['SIR', ['سيراخ', 'يشوع بن سيراخ']],
    ['BAR', ['باروخ']],
    ['DAG', ['تتمة دانيال']],
    ['1MA', ['1 مكابيين', '١ مكابيين', 'مكابيين الأول', 'مكابيين الاول']],
    ['2MA', ['2 مكابيين', '٢ مكابيين', 'مكابيين الثاني']]
  ];

  Engine.prototype.buildRefTable = function () {
    var map = {}, order = [];
    for (var i = 0; i < BOOK_ALIAS.length; i++) {
      var code = BOOK_ALIAS[i][0], list = BOOK_ALIAS[i][1];
      for (var j = 0; j < list.length; j++) {
        var n = norm(list[j]);
        if (!n) continue;
        if (!map[n]) { map[n] = []; order.push(n); }
        if (map[n].indexOf(code) < 0) map[n].push(code);
      }
    }
    this.refAlias = order.map(function (a) { return { a: a, codes: map[a] }; });
    this.refAlias.sort(function (x, y) { return y.a.length - x.a.length; });
  };

  /* آية بمرجع صريح: «متى 5:4» / «١ كورنثوس 13:4» / «مزمور 23» */
  Engine.prototype.directRef = function (q) {
    if (!this.refAlias) this.buildRefTable();
    var n = normRef(q);
    if (!/\d/.test(n)) return null;
    for (var i = 0; i < this.refAlias.length; i++) {
      var al = this.refAlias[i];
      var idx = n.indexOf(al.a);
      if (idx < 0) continue;
      if (idx > 0 && n.charAt(idx - 1) !== ' ') continue;
      var after = n.slice(idx + al.a.length);
      var m = after.match(/^\s*(?:الاصحاح|اصحاح|الفصل|الايه|الاية|ايه)?\s*(\d{1,3})(?:\s*[:\-,\u060C]\s*(\d{1,3}))?/);
      if (!m) continue;
      var ch = parseInt(m[1], 10), v = m[2] ? parseInt(m[2], 10) : 0;
      var missRef = null;
      /* لو الاختصار ممكن يروح لأكتر من سفر: نختار اللي الإصحاح/الآية موجودين فيه فعلًا */
      for (var c = 0; c < al.codes.length; c++) {
        var code = al.codes[c], book = null;
        for (var b = 0; b < (this.bible || []).length; b++) if (this.bible[b][0] === code) { book = this.bible[b]; break; }
        if (!book) continue;
        var chapters = book[2] || [];
        var name = this.bookNames[code] || code;
        if (!ch || ch < 1 || ch > chapters.length) {
          if (!missRef) missRef = { missing: true, ref: name + ' ' + m[1] + (m[2] ? ':' + m[2] : '') };
          continue;
        }
        var verses = chapters[ch - 1] || [];
        if (v && (v < 1 || v > verses.length)) {
          if (!missRef) missRef = { missing: true, ref: name + ' ' + ch + ':' + m[2] };
          continue;
        }
        if (v) {
          var pick = [];
          for (var k = v - 1; k < Math.min(verses.length, v + 2); k++) pick.push({ v: k + 1, text: verses[k] });
          return {
            src: 'bib', score: 99, cov: 1, exact: true, chapterOnly: false,
            ref: name + ' ' + ch + ':' + (pick.length > 1 ? pick[0].v + '-' + pick[pick.length - 1].v : pick[0].v),
            text: pick.map(function (x) { return x.text; }).join(' '),
            verses: pick
          };
        }
        var head = verses.slice(0, 3);
        if (!head.length) { if (!missRef) missRef = { missing: true, ref: name + ' ' + ch }; continue; }
        return {
          src: 'bib', score: 99, cov: 1, exact: true, chapterOnly: true,
          ref: name + ' ' + ch + ':1-' + head.length,
          text: head.join(' '),
          verses: head.map(function (t, ix) { return { v: ix + 1, text: t }; })
        };
      }
      if (missRef) return missRef;
    }
    return null;
  };

  /* ---- أسئلة شائعة ---- */
  Engine.prototype.faqMatch = function (q) {
    if (!this.faq.length) return null;
    var nq = norm(q).replace(/[?؟]/g, '').trim();
    var qtAll = tokens(q), qt = [];
    for (var i = 0; i < qtAll.length; i++) if (!META[qtAll[i]]) qt.push(qtAll[i]);
    if (!qt.length) qt = qtAll.slice(0);
    var best = null, bestSc = 0;
    for (var k = 0; k < this.faq.length; k++) {
      var f = this.faq[k];
      for (var v = 0; v < f.v.length; v++) {
        if (nq === f.v[v]) return { item: f, score: 1 };
        var vt = f.vt[v];
        if (!vt.length) continue;
        var hit = 0;
        for (var j = 0; j < qt.length; j++) if (vt.indexOf(qt[j]) >= 0) hit++;
        if (!hit) continue;
        var covered = hit / qt.length;
        var prec = hit / vt.length;
        var sc = covered * 0.65 + prec * 0.35;
        if (covered === 1 && prec >= 0.5) sc = Math.max(sc, 0.85);
        if (prec === 1) sc = Math.max(sc, 0.82);
        if (vt.length <= 2 && covered < 1) {
          /* كلمة قصيرة واحدة: نسمح بيها بس لو باقي كلام السؤال كلمات شايعة */
          var rareExtra = 0;
          for (var j2 = 0; j2 < qt.length; j2++) {
            if (vt.indexOf(qt[j2]) >= 0) continue;
            if (this.list(qt[j2]).length < 150) rareExtra++;
          }
          if (rareExtra) sc *= 0.55;
        }
        if (sc > bestSc) { bestSc = sc; best = f; }
      }
    }
    if (best && bestSc >= 0.75) return { item: best, score: bestSc };
    return null;
  };

  /* ---- صياغة الإجابة ---- */
  var MSG_NOTFOUND = 'مش لاقي ده في المصادر اللي جوه البرنامج. سيبها سؤال لخادمك أو للاجتماع.';
  var MSG_EMPTY = 'اكتب سؤالك بطريقتك وأنا أدور لك في المصادر.';
  var MSG_FOOTER = 'الإجابة منقولة من مصادر البرنامج نفسه — مش مكتوبة من عندي.';
  var MSG_NEAR = 'مفيش نص مباشر على السؤال ده، بس ده أقرب اللي عندنا:';

  function clipText(t, n) {
    t = String(t || '').replace(/\s+/g, ' ').trim();
    if (t.length <= n) return t;
    var cut = t.slice(0, n), m = cut.match(/[.!؟?؛:]\s[^.!؟?؛:]*$/);
    if (m && m.index > n * 0.5) cut = cut.slice(0, m.index + 1);
    return cut.trim() + ' …';
  }

  Engine.prototype.compose = function (q, hits) {
    var lines = [], sources = [], seen = {};
    for (var i = 0; i < hits.length && lines.length < 3; i++) {
      var h = hits[i];
      if (seen[h.ref]) continue;
      seen[h.ref] = 1;
      var txt = clipText(h.text, 300);
      if (txt.length < 25) continue;
      lines.push('«' + txt + '» — ' + h.ref);
      sources.push({ title: SRC_TITLE[h.src] || h.src, ref: h.ref, text: txt });
    }
    return { lines: lines, sources: sources };
  };

  var DISTRESS = /(عايز اموت|عاوز اموت|هأذي نفسي|هاذي نفسي|أذي نفسي|اذي نفسي|بكره نفسي|كاره نفسي|مش عايز اعيش|مش عايزة اعيش|هقتل نفسي|انتحار|مفيش امل|مش شايف امل)/;
  /* v1106: نص أمان واحد (نفس نص ask-smart المعتمد) — بدل نصين ورا بعض */
  var SAFETY = 'اللي بتقوله تقيل، ومش لازم تعدّي بيه لوحدك.\nاتكلم دلوقتي مع حد تثق فيه — أب اعترافك، كاهن، أو حد من أهلك. لو حسّيت إنك في خطر دلوقتي، اتصل بالطوارئ فورًا (١٢٣ في مصر).\nانت مش لوحدك، وحياتك غالية.';

  Engine.prototype.safety = function () {
    var lines = [SAFETY], sources = [];
    var refs = [['PSA', 34, 18], ['PSA', 9, 9], ['MAT', 11, 28]];
    for (var i = 0; i < refs.length; i++) {
      var vs = this.chapterVerses(refs[i][0], refs[i][1]);
      var v = null;
      for (var k = 0; k < vs.length; k++) if (vs[k].v === refs[i][2]) v = vs[k];
      if (!v) continue;
      var ref = (this.bookNames[refs[i][0]] || refs[i][0]) + ' ' + refs[i][1] + ':' + refs[i][2];
      lines.push('«' + clipText(v.text, 220) + '» — ' + ref);
      sources.push({ title: 'الكتاب المقدس', ref: ref, text: v.text });
    }
    return { answer: lines.join('\n'), sources: sources, confidence: 1, kind: 'safety', safety: true };
  };

  /* ================= مواضيع حساسة: سطر إنساني واحد + آيات من المصادر ================= */
  var SENSITIVE = [
    { key: 'فقد', re: /(مات|ماتت|وفاة|توفى|توفيت|ميت|فقيد|جنازه|جنازة|دفن|فقدت|خسرت حد|رحل|راح مني|مش قادر اكمل بعد)/,
      say: 'فقد حد غالي من أصعب الحاجات اللي بنعدي بيها، وحزنك مش ضعف.',
      refs: [['PSA', 34, 18], ['PSA', 147, 3], ['MAT', 5, 4]] },
    { key: 'مرض', re: /(مريض|مريضه|مرض|تعبان|تعبانه|وجع|عمليه|عمليه جراحيه|مستشفي|مستشفى|شفا|شفاء|ورم|سرطان)/,
      say: 'المرض بيتعب، ومش مطلوب منك تكون قوي طول الوقت.',
      refs: [['PSA', 41, 3], ['JAS', 5, 15]] },
    { key: 'ذنب', re: /(ذنب|ذنوب|غلطت|غلط|خطيه|خطية|خطايا|ندمان|مش هيتغفر|بعار|العار|عار عليا|مكسوف من نفسي)/,
      say: 'إحساسك بالذنب تقيل، ومش مطلوب منك تفضل تعاقب نفسك.',
      refs: [['EZK', 18, 20], ['1JN', 1, 9], ['PSA', 103, 12], ['ROM', 8, 1]] },   /* v1106: حزقيال ١٨:٢٠ كدليل نصي */
    { key: 'علاقات', re: /(ارتباط|مرتبط|بنت بحبها|ولد بحبه|بحب بنت|بحب ولد|حب من طرف|علاقه عاطفيه|علاقة عاطفية|جوز|جواز|اتجوز|انفصال|فصلت|خطوبه|خطوبة|خطيبتي|خطيبي|مخطوب)/,
      say: 'الكلام عن العلاقات بيربك، ومحتاج تاخد وقتك فيه من غير ضغط من حد.',
      refs: [['PRO', 4, 23], ['PSA', 37, 4], ['PRO', 3, 5]] },
    { key: 'شهوة', re: /(شهوه|شهوة|الشهوه|الشهوة|اباحيه|إباحية|افلام اباحيه|محتوي وحش|محتوى وحش|علاقه محرمه|علاقة محرمة|حرام)/,
      say: 'اللي بتحاربه ده تقيل، وإنك تتكلم عنه خطوة كبيرة.',
      refs: [['PSA', 119, 9], ['1CO', 10, 13]] },
    { key: 'وحدة', re: /(وحيد|وحيده|وحده|لوحدي|مفيش حد معايا|محدش بيفهمني|محدش بيحبني|مش متشاف)/,
      say: 'الوحدة بتحسّس الواحد إنه مش متشاف، وده مش عدل عليك.',
      refs: [['PSA', 68, 6], ['ISA', 41, 10]] },
    { key: 'فشل', re: /(فاشل|فشل|بفشل|مش نافع|مفيش مني فايده|مش قد المسؤوليه|مش قد المسؤولية|تايه)/,
      say: 'إحساسك إنك فشلت مش هو الحقيقة عنك.',
      refs: [['PSA', 37, 24], ['MIC', 7, 8], ['2CO', 12, 9]] },
    { key: 'خوف', re: /(خايف|خايفه|خوف|بخاف|رعب|قلقان|قلق)/,
      say: 'الخوف طبيعي، ومش عيب إنك تقوله.',
      refs: [['ISA', 41, 10], ['PSA', 56, 3]] }
  ];

  Engine.prototype.sensitiveAnswer = function (S) {
    var lines = [S.say], sources = [];
    for (var i = 0; i < S.refs.length; i++) {
      var code = S.refs[i][0], ch = S.refs[i][1], vn = S.refs[i][2];
      var vs = this.chapterVerses(code, ch), v = null;
      for (var k = 0; k < vs.length; k++) if (vs[k].v === vn) v = vs[k];
      if (!v) continue;
      var ref = (this.bookNames[code] || code) + ' ' + ch + ':' + vn;
      lines.push('«' + clipText(v.text, 240) + '» — ' + ref);
      sources.push({ title: 'الكتاب المقدس', ref: ref, text: v.text });
    }
    return { answer: lines.join('\n'), sources: sources, confidence: 0.95, kind: 'sensitive', sensitive: S.key };
  };

  Engine.prototype.sensitiveIntent = function (q) {
    /* v1104n: المطابقة على حدود الكلمة — «الشفاعة» مش «شفا» و«ماتش» مش «مات» */
    var n = ' ' + norm(q).replace(/\s+/g, ' ') + ' ';
    /* v1104p: سؤال عقيدي مش سؤال شخصي — «ليه المسيح مات» مش حزن شخصي */
    var doctrinal = /(المسيح|مسيح|يسوع|الرب|ربنا|الله|الاله|الابن|الروح القدس)/.test(n) &&
                    /(مات|ماتت|صلب|صلبوه|الموت|القيمه|القيامه)/.test(n) &&
                    /(ليه|لماذا|هل|ازاي|ايه|معنى|يعني)/.test(n);
    if (doctrinal) return null;
    /* ولو السؤال فيه إشارة شخصية صريحة، الحزن بيفضل حزن */
    var personal = /(انا|اني|بحس|حاسس|حاسه|عندي|عندى|فقدت|ابويا|ابوي|ابي|امي|امى|اخويا|اختي|صاحبي|صحبي|جدي|جدتي|ابني|بنتي|مراتي|جوزي)/.test(n);
    if (!personal && /(مات|ماتت|توفى|توفيت|فقيد|جنازه|جنازة)/.test(n) && /(ليه|لماذا|هل)/.test(n)) return null;
    for (var i = 0; i < SENSITIVE.length; i++) {
      var it = SENSITIVE[i];
      if (!it._bnd) { try { it._bnd = new RegExp('(?:^| )(?:' + it.re.source + ')(?: |$)'); } catch (e) { it._bnd = it.re; } }
      if (it._bnd.test(n)) return it;
    }
    return null;
  };

  /* v1104n: قواعد موضوعية مباشرة — بتجاوب من نص الكتاب نفسه، مش بتخمين */
  Engine.prototype.topicRule = function (nq) {
    var self = this;
    function block(code, ch, from, to) {
      var vs = self.chapterVerses(code, ch), out = [];
      for (var i = 0; i < vs.length; i++) if (vs[i].v >= from && vs[i].v <= to && vs[i].text) out.push(vs[i]);
      return out;
    }
    function build(title, parts) {
      var lines = [title], srcs = [], got = 0;
      for (var i = 0; i < parts.length; i++) {
        var code = parts[i][0], ch = parts[i][1], from = parts[i][2], to = parts[i][3];
        var vs = block(code, ch, from, to);
        if (!vs.length) continue;
        got++;
        var ref = (shortBook(code) || code) + ' ' + ar2(ch) + ': ' + ar2(from) + (to > from ? '-' + ar2(to) : '');
        var txt = vs.map(function (x) { return x.text; }).join(' ');
        lines.push('«' + clipText(txt, 420) + '» — ' + ref);
        srcs.push({ title: 'الكتاب المقدس', ref: ref, text: txt });
      }
      if (!got) return null;
      return { answer: lines.join('\n'), sources: srcs, confidence: 1, kind: 'rule' };
    }
    /* v1104o: قواعد موضوعية — كل واحدة بترجع آيات من نص الكتاب نفسه */
    var RULES = [
      { re: /(فقرا|فقراء|فقير|معوزين)/, need: /(تعب|بتتعب|بيتعبوا|ظلم|ليه)/, t: 'الفقر والتعب — من نص الكتاب:',
        r: [['JAS', 2, 5, 6], ['MAT', 25, 40, 40], ['PSA', 73, 12, 14]] },
      { re: /(الروح القدس)/, need: /(اله|إله|هل|معنى|يعني|ايه)/, t: 'الروح القدس هو الله — من نص الكتاب:',
        r: [['ACT', 5, 3, 4], ['1CO', 3, 16, 16], ['1CO', 6, 19, 19]] },
      { re: /(ام الله|أم الله|والده الاله|والدة الإله)/, need: /(هل|ليه|ازاي|معنى|يعني)/, t: 'أم الله — من نص الكتاب:',
        r: [['LUK', 1, 43, 43], ['MAT', 1, 23, 23]] },
      { re: /(اعترف|أعترف|اعتراف)/, need: /(خادم|اب|أب|ربنا|لربنا|لخادم)/, t: 'الاعتراف — من نص الكتاب:',
        r: [['1JN', 1, 9, 9], ['JAS', 5, 16, 16]] },
      { re: /(ابن الله|ابن الرب)/, need: /(يعني|هل|معنى|ليه)/, t: 'ابن الله — من نص الكتاب:',
        r: [['JHN', 3, 16, 16], ['HEB', 1, 2, 2], ['JHN', 1, 14, 14]] },
      { re: /(كام يوم|كم يوم)/, need: /(خلق|الكون|الخليقه)/, t: 'أيام الخلق — من نص الكتاب:',
        r: [['GEN', 1, 31, 31], ['GEN', 2, 2, 2], ['EXO', 20, 11, 11]] },
      { re: /(الطوفان|طوفان)/, need: /(قصه|قصة|ايه|إيه|نوح)/, t: 'قصة الطوفان — من نص الكتاب:',
        r: [['GEN', 6, 13, 14], ['GEN', 7, 17, 20], ['GEN', 9, 13, 15]] },
      { re: /(جهنم|الجحيم|جحيم)/, need: /(معنى|يعني|ايه|إيه|الكتاب)/, t: 'الجحيم — من نص الكتاب:',
        r: [['MAT', 25, 41, 41], ['MAT', 25, 46, 46], ['MRK', 9, 43, 44]] },
      { re: /(غضبي|الغضب|بعصب|عصبيه|اتعصب)/, need: /(ازاي|إزاي|اتحكم|اتخلص|اعمل)/, t: 'الغضب — من نص الكتاب:',
        r: [['EPH', 4, 26, 27], ['JAS', 1, 19, 20]] },
      { re: /(قلق|مقلق|خايف من المستقبل|المستقبل)/, need: /(ازاي|إزاي|ابطل|اتخلص)/, t: 'القلق — من نص الكتاب:',
        r: [['MAT', 6, 25, 27], ['PHP', 4, 6, 7]] },
      { re: /(ذنب|ذمب|بحس بالذنب)/, need: /(كل مره|كل مرة|اعمل|ازاي|إزاي|بعد ما)/, t: 'الذنب بعد الغلط — من نص الكتاب:',
        r: [['1JN', 1, 9, 9], ['PSA', 103, 12, 12], ['ROM', 8, 1, 1]] },
      { re: /(عاده وحشه|عاده|عادة)/, need: /(اتخلص|ابطل|ازاي|إزاي)/, t: 'التخلص من عادة — من نص الكتاب:',
        r: [['1CO', 10, 13, 13], ['ROM', 12, 2, 2]] },
      { re: /(بيسيبني|بيسيبتي|اتعب|بتعب)/, need: /(ليه|لماذا|ربنا)/, t: 'لماذا أتعب — من نص الكتاب:',
        r: [['HEB', 12, 5, 7], ['JAS', 1, 2, 4]] },
      { re: /(اخدم|خدمه|خدمة|مسؤوليه|مسؤولية)/, need: /(ازاي|إزاي|مش قد|اقدر)/, t: 'الخدمة — من نص الكتاب:',
        r: [['1PE', 4, 10, 11], ['1CO', 12, 4, 7]] },
      { re: /(وقتي|الوقت)/, need: /(ازاي|إزاي|استخدم|انظم)/, t: 'الوقت — من نص الكتاب:',
        r: [['EPH', 5, 15, 16], ['PSA', 90, 12, 12]] },
      { re: /(بيسمح بالشر|الشر|شرير)/, need: /(ليه|لماذا|ربنا|الصالح)/, t: 'الشر — من نص الكتاب:',
        r: [['GEN', 50, 20, 20], ['ROM', 8, 28, 28]] },
      { re: /(المسيح|يسوع)/, need: /(اله|إله|انسان|إنسان)/, t: 'المسيح إله وإنسان — من نص الكتاب:',
        r: [['JHN', 1, 1, 1], ['JHN', 1, 14, 14], ['COL', 2, 9, 9]] },
      { re: /(تلاته|ثلاثه|تلات|ثلاث)/, need: /(واحد|اقانيم|ازاي|إزاي|هل)/, t: 'واحد في ثلاثة — من نص الكتاب:',
        r: [['MAT', 28, 19, 19], ['2CO', 13, 14, 14], ['JHN', 10, 30, 30]] },
      { re: /(قام|القيامه|القيامة)/, need: /(تالت|ثالث|اليوم التالت|ليه)/, t: 'قيامة المسيح في اليوم الثالث — من نص الكتاب:',
        r: [['1CO', 15, 3, 4], ['MAT', 28, 5, 6]] },
      { re: /(فداء|الفداء|فدانا|افتدانا)/, need: /(معنى|يعني|ايه|إيه|هل|ليه)/, t: 'الفداء — من نص الكتاب:',
        r: [['ROM', 3, 24, 25], ['1PE', 1, 18, 19], ['EPH', 1, 7, 7]] },
      { re: /(ثالوث|ثلاثه اقانيم|اقانيم)/, need: /(ايه|معنى|يعني|هل|ليه|ازاي)/, t: 'الثالوث — من نص الكتاب:',
        r: [['MAT', 28, 19, 19], ['2CO', 13, 14, 14], ['JHN', 10, 30, 30]] },
      { re: /(القيامه|قيامه|القيمه)/, need: /(عامه|معنى|ايه|هل|الاموات)/, t: 'القيامة — من نص الكتاب:',
        r: [['1CO', 15, 20, 22], ['JHN', 5, 28, 29]] },
      { re: /(الخطيه الاصليه|خطيه اصليه|خطية ادم)/, need: /(ايه|معنى|يعني|هل)/, t: 'الخطية الأصلية — من نص الكتاب:',
        r: [['ROM', 5, 12, 19]] },
      { re: /(أول واحد اتخلق|أول انسان|ادم)/, need: /(مين|أول|خلق)/, t: 'أول إنسان — من نص الكتاب:',
        r: [['GEN', 1, 26, 27], ['GEN', 2, 7, 7]] },
      { re: /(ليي|ليئ|لياه|ليا)/, need: /(مين|هي|قصه|قصة)/, t: 'ليئة — من نص الكتاب:',
        r: [['GEN', 29, 16, 17], ['GEN', 29, 31, 32]] },
      { re: /(اتجسد|التجسد|تجسد)/, need: /(ليه|لماذا|اسباب|سبب|اصلا|معنى|يعني|ايه)/, t: 'سبب التجسد — من نص الكتاب:',
        r: [['PHP', 2, 5, 8], ['JHN', 1, 14, 14], ['HEB', 2, 14, 15]] },
      { re: /(سر التناول|التناول|خبز|خمر)/, need: /(ايه|معنى|يعني|هل|جسد|دم|بيتحول|يتحول)/, t: 'سر التناول — من نص الكتاب:',
        r: [['1CO', 11, 23, 29], ['MAT', 26, 26, 28], ['JHN', 6, 53, 56]] },
      { re: /(جليات)/, need: /(داوود|داود|قتل)/, t: 'داود وجليات — من نص الكتاب:',
        r: [['1SA', 17, 45, 47], ['1SA', 17, 49, 50]] },
      { re: /(يونان)/, need: /(حوت|قصه|قصة|ابتلع)/, t: 'يونان والحوت — من نص الكتاب:',
        r: [['JON', 1, 15, 17], ['JON', 2, 1, 10]] },
      { re: /(اهل|اسره|اسرة|عيله)/, need: /(مش بيحبوا|الكنيسه|الكنيسة|ضد)/, t: 'أهل مش بيحبوا الكنيسة — من نص الكتاب:',
        r: [['MAT', 10, 34, 37], ['MAT', 10, 21, 22]] },
      { re: /(اطفال|طفال)/, need: /(بتموت|بيموتوا|ليه)/, t: 'أطفال بتموت — من نص الكتاب:',
        r: [['MAT', 2, 16, 18], ['JER', 31, 15, 17]] },
      { re: /(حروب|حرب)/, need: /(ليه|لماذا|ربنا|لو)/, t: 'الحروب — من نص الكتاب:',
        r: [['JAS', 4, 1, 2], ['MAT', 24, 6, 7]] },
      { re: /(اسامح|سامح|مسامحه|مسامحة|غفر|اغفر)/, need: /(ظلم|جرح|حد|ناس|ليه|ازاي)/, t: 'المسامحة — من نص الكتاب:',
        r: [['MAT', 18, 21, 22], ['EPH', 4, 31, 32], ['COL', 3, 13, 13]] },
      { re: /(ابرياء|بريء|برئ)/, need: /(تعب|بيتعبوا|ليه|ظلم)/, t: 'الأبرياء والتعب — من نص الكتاب:',
        r: [['PSA', 73, 12, 14], ['PSA', 34, 19, 19], ['JOB', 19, 25, 27]] },
      { re: /(عادل|عدل)/, need: /(ناس|مش سامعين|مش عارفين|ليه)/, t: 'عدل الله — من نص الكتاب:',
        r: [['ROM', 1, 18, 20], ['ROM', 2, 11, 11]] },
      { re: /(ادم)/, need: /(ليه|خلق|غلط|عصى)/, t: 'آدم وحرية الإرادة — من نص الكتاب:',
        r: [['GEN', 2, 16, 17], ['ROM', 5, 12, 12]] }
    ];
    for (var ri = 0; ri < RULES.length; ri++) {
      var R = RULES[ri];
      if (!R.re.test(nq)) continue;
      if (R.need && !R.need.test(nq)) continue;
      var got0 = build(R.t, R.r);
      if (got0) return got0;
    }
    /* الصوم الكبير — النص من مصدره: آيات + شرح الأنبا تكلا الحرفي */
    if (/(صوم|نصوم|الصوم)/.test(nq) && /(٥٥|55|خمسه وخمسين|خمسة وخمسين|الكبير)/.test(nq)) {
      var b1 = build('الصوم الكبير — من نص الكتاب:', [['MAT', 6, 16, 18]]);
      if (b1) {
        b1.answer += '\n' + '«الصوم الكبير ٥٥ يوم، وموعده بيتغير حسب عيد القيامة.» — موقع الأنبا تكلا: أصوام الدرجة الأولى والثانية';
        b1.sources.push({ title: 'موقع الأنبا تكلا', ref: 'أصوام الدرجة الأولى والثانية', text: 'الصوم الكبير ٥٥ يوم، وموعده بيتغير حسب عيد القيامة.' });
        return b1;
      }
    }
    /* الميلاد من عذراء */
    if (/(عذر|بتول)/.test(nq) && /(اتولد|مولد|الميلاد|تجسد|مسيح|يسوع|رب)/.test(nq)) {
      return build('الميلاد من عذراء — من نص الكتاب:', [['MAT', 1, 18, 23], ['LUK', 1, 26, 35], ['ISA', 7, 14]]);
    }
    return null;
  };
  function ar2(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.charAt(+d); }); }

  Engine.prototype.ask = function (question) {
    question = String(question || '');
    if (isInsult(question)) return { answer: 'الكلام ده مش مكانه هنا. اسألني أي حاجة تانية وأنا معاك.', sources: [], confidence: 0, blocked: true };
    if (DISTRESS.test(norm(question))) return this.safety();

    if (norm(question).length < 3) return { answer: MSG_EMPTY, sources: [], confidence: 0 };

    /* ١) آية بمرجع صريح — الأولوية القصوى، ولو مش موجودة بنقول مش موجودة */
    /* v1104r: لو الكتاب لسه ما وصلش، مفيش إجابة بآية — «مش لاقي» أهون من آية غلط */
    if (!this.bible || !this.bible.length) {
      var _nq0 = norm(question);
      if (/[0-9\u0660-\u0669]/.test(_nq0) && /(مزمور|مزامير|مز|سفر|اصحاح|انجيل|متى|مرقس|لوقا|يوحنا|أعمال|روميه|كورنثوس|غلاطيه|أفسس|فيلبي|عبرانيين|يعقوب|بطرس|رؤيا|تكوين|خروج|لاويين|عدد|تثنيه|يشوع|قضاه|صموئيل|ملوك|اخبار|عزرا|نحميا|ايوب|امثال|جامعه|نشيد|إشعياء|ارميا|مراثي|حزقيال|دانيال|هوشع|يوئيل|عاموس|عوبديا|يونان|ميخا|ناحوم|حبقوق|صفنيا|حجي|زكريا|ملاخي)/.test(_nq0)) {
        return { answer: 'مش لاقي الآية دلوقتي — جرّب تسأل تاني بعد لحظة.', sources: [], confidence: 0, kind: 'none', missing: true };
      }
    }

    var ref = this.directRef(question);
    if (ref && ref.missing) {
      return {
        answer: 'الآية دي مش موجودة في المصادر: ' + ref.ref + '.\nاتأكد من اسم السفر ورقم الإصحاح ورقم الآية.',
        sources: [], confidence: 0, kind: 'none', missing: true
      };
    }
    if (ref) {
      return {
        answer: (ref.chapterOnly ? 'أول آيات الإصحاح:\n' : 'الآية اللي طلبتها:\n') +
                '«' + clipText(ref.text, 600) + '» — ' + ref.ref,
        sources: [{ title: 'الكتاب المقدس', ref: ref.ref, text: ref.text }],
        confidence: 1, kind: 'ref'
      };
    }

    /* v1104n: قاعدة موضوعية مباشرة قبل أي مطابقة ضعيفة */
    var _rule = this.topicRule(norm(question));
    if (_rule) return _rule;

    /* موضوع حساس: سطر واحد + آيات، وبعدين ما نروحش لأي حاجة تانية */
    var Sens = this.sensitiveIntent(question);
    if (Sens && !/(فين مكتوب|ايه الايه|آية عن|ايه عن|ايه معنى|معنى|يعني ايه)/.test(norm(question))) return this.sensitiveAnswer(Sens);

    /* ٢) سؤال شائع مربوط بمحتوى البرنامج */
    var fm = this.faqMatch(question);
    var wantsVerse = /(فين مكتوب|آية عن|آية عن|ايه الايه|ايه الاية|ايه الشاهد|شاهد|آية في|آية في|مكتوب في)/.test(norm(question));
    if (fm && wantsVerse && fm.score < 1) fm = null;
    if (fm) {
      return { answer: fm.item.a, sources: fm.item.s, confidence: 1, kind: 'faq', faq: fm.item.id };
    }

    /* ٣) بحث في كل المصادر */
    var hits = this.search(question, 8);

    /* v1104q: أسئلة عقيدية/كتابية/روحية — المصادر السردية (وجبة · سنكسار · مديح · خولاجي · أجبية · حكايات · قطمارس)
       مايصحّش تبقى إجابة عليها. */
    var nq2 = norm(question);
    var doctrinalQ = /(المسيح|مسيح|يسوع|الرب|ربنا|الله|الاله|الثالوث|التجسد|الفداء|القيامه|القيامة|الخطيه|الخطية|الايمان|الإيمان|الكتاب|الانجيل|الإنجيل|شفاعه|شفاعة|معموديه|معمودية|تناول|قديسين)/.test(nq2)
      || /(ليه|لماذا|هل|ايه معنى|إيه معنى|يعني ايه|ازاي|إزاي)/.test(nq2);
    var spiritualQ = /(بحس|حاسس|حاسه|عندي|مش قادر|قلق|خوف|خايف|غضب|عصبيه|ذنب|ذمب|وحده|وحيد|تعب|زهق|خدمه|خدمة|وقتي|مستقبل)/.test(nq2) && !doctrinalQ;
    if (doctrinalQ) {
      var NARR = { meal: 1, sx: 1, alh: 1, kh: 1, pray: 1, ag: 1, story: 1, kat: 1 };
      /* سؤال تفسيري (ليه/لماذا/إزاي) مايتجاوبش بسؤال مسابقة ولا بملخص كتاب */
      if (/(ليه|لماذا|ازاي|إزاي|كيف)/.test(nq2)) { NARR.qbx = 1; NARR.mb = 1; }
      /* سؤال مسابقة مش إجابة على سؤال عقيدي — في كل الحالات */
      NARR.qbx = 1;
      var _s2 = this;
      hits = hits.filter(function (h) { try { return !NARR[h.src]; } catch (e) { return true; } });
    }
    /* v1104o: قايمة حظر — صفحات جدل طائفي مايصحّش تبقى إجابة على سؤال رعوي */
    var BANSRC = /(طوائف|منشقه|منشقة|منشقين|استقطاب)/;
    var _self = this;
    hits = hits.filter(function (h) {
      try { return !BANSRC.test((h.ref || '') + ' ' + (h.src || '')); } catch (e) { return true; }
    });
    if (!hits.length) return { answer: MSG_NOTFOUND, sources: [], confidence: 0, kind: 'none' };
    /* سؤال فيه كلمة مالهاش أي وجود في المصادر => منجاوبش بالتخمين */
    if (this._strange) return { answer: MSG_NOTFOUND, sources: [], confidence: 0.1, kind: 'none' };
    var A = this.analyze(question);
    var best = hits[0];
    var conf = Math.min(1, best.cov * 0.75 + Math.min(1, best.score / 14) * 0.25);
    /* v1104n: حد أدنى أعلى للصلة — الفشل الصامت أهون من جواب مالوش علاقة */
    var _minCov = spiritualQ ? 0.50 : 0.62, _minConf = spiritualQ ? 0.34 : 0.42;
    if (best.cov < _minCov || conf < _minConf) return { answer: MSG_NOTFOUND, sources: [], confidence: Math.round(conf * 100) / 100, kind: 'none' };

    var top = hits.filter(function (h) { return h.score >= best.score * 0.5; }).slice(0, 5);
    var comp = this.compose(question, top);
    if (!comp.lines.length) return { answer: MSG_NOTFOUND, sources: [], confidence: Math.round(conf * 100) / 100, kind: 'none' };
    var opener = conf >= 0.62 ? 'ده اللي في المصادر:' : MSG_NEAR;
    var ans = opener + '\n' + comp.lines.join('\n');
    return { answer: ans, sources: comp.sources, confidence: Math.round(conf * 100) / 100, kind: 'search' };
  };

  /* ---- أدوات مساعدة ---- */
  var INSULT = /(كسم|شرموط|عرص|متناك|زبي|طيز|لبوه|قحبه|يلعن|تتناك)/;
  function isInsult(q) { return INSULT.test(norm(q).replace(/\s+/g, ' ')); }

  Engine.prototype.suggest = function (q) {
    var out = [], A = this.analyze(q);
    for (var i = 0; i < this.faq.length && out.length < 3; i++) {
      var f = this.faq[i];
      for (var j = 0; j < A.main.length; j++) {
        if (f.vt[0].indexOf(A.main[j]) >= 0) { out.push(f.v[0]); break; }
      }
    }
    return out;
  };

  /* ================= 5) التهيئة ================= */
  var _engine = null, _initPromise = null;

  function init(opts) {
    if (_initPromise) return _initPromise;
    opts = opts || {};
    var faq = opts.faq || (G && G.SM_ASKFAQ) || [];
    var bible = toBibX(opts.bible) || null;
    var t0 = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    /* v1104s: الفهرس ممكن ما يكونش اتلى لسه — نستنى بدل ما نرفض */
    var pIdx = (function () {
      var b64 = opts.index || (G && G.SM_ASKIDX);
      if (b64) return Promise.resolve(b64);
      return new Promise(function (res) {
        var t = Date.now();
        (function tick() {
          var v = (G && G.SM_ASKIDX) || (typeof window !== 'undefined' ? window.SM_ASKIDX : null);
          if (v) return res(v);
          if (Date.now() - t > 12000) return res(null);
          setTimeout(tick, 120);
        })();
      });
    })();
    _initPromise = pIdx.then(function (b64) {
      if (!b64) throw new Error('مفيش فهرس: حمّل ask-index.data.js قبل ask-offline.js');
      return Promise.resolve(inflateB64(b64)).then(function (json) {
        var payload = typeof json === 'string' ? JSON.parse(json) : json;
        _engine = new Engine(payload, faq, bible);
        _engine.buildMs = ((typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now()) - t0;
        /* v1104r: نستنى الكتاب بحد أقصى ٤ ثواني — عشان مفيش إجابة بآية غلط في أول لحظة */
        var _w = selfBible();
        var _cap = new Promise(function (res) { setTimeout(res, 4000); });
        return Promise.race([_w, _cap]).then(function () { return _engine; }, function () { return _engine; });
      });
    });
    /* v1104s: فشل مايتخزّنش — النداء الجاي بيحاول تاني */
    _initPromise = _initPromise['catch'](function (e) { _initPromise = null; throw e; });
    return _initPromise;
  }

  function toBibX(b) {
    if (!b || !b.length) return null;
    if (Array.isArray(b[0])) return b;
    if (b[0] && b[0].c) return b.map(function (x) { return [x.c, x.n, x.ch]; });
    return null;
  }

  var _pendingBible = null;
  function attachBible(BIBX) {
    if (BIBX) _pendingBible = BIBX;
    BIBX = toBibX(BIBX);
    if (_engine) { _engine.bible = BIBX; _engine.bookNames = {}; for (var b = 0; b < BIBX.length; b++) _engine.bookNames[BIBX[b][0]] = shortBook(BIBX[b][0], BIBX[b][1]); }
    else if (_initPromise) _initPromise.then(function (e) { attachBible(BIBX); });
    return _engine;
  }

  /* v1104p: المحرك بيحمّل الكتاب بنفسه — عشان يشتغل من غير أي تعديل في app.html */
  /* v1104r: بيرجع promise — init بيستناه (بحد أقصى) عشان مايتجاوبش بآية قبل ما الكتاب يوصل */
  var _bibPromise = null;
  function selfBible() {
    if (_bibPromise) return _bibPromise;
    _bibPromise = new Promise(function (resolve, reject) {
      if (_engine && _engine.bible && _engine.bible.length) return resolve(_engine);
      function parse() {
        try {
          Promise.resolve(inflateB64(window.__D_bibz)).then(function (txt) {
            try {
              if (_engine && _engine.bible && _engine.bible.length) return resolve(_engine);
              var B = typeof txt === 'string' ? JSON.parse(txt) : txt;
              if (B && B.length) attachBible(B);
              resolve(_engine);
            } catch (e) { reject(e); }
          })['catch'](reject);
        } catch (e) { reject(e); }
      }
      if (typeof window !== 'undefined' && window.__D_bibz) return parse();
      try {
        var sc = document.createElement('script');
        var _base = String((typeof document !== 'undefined' && document.baseURI) || (typeof location !== 'undefined' ? location.href : '')).replace(/[^/]*$/, '');
        sc.src = _base + 'data/bibz.js';
        sc.onload = parse;
        sc.onerror = function () { reject(new Error('bib load')); };
        (document.head || document.documentElement).appendChild(sc);
      } catch (e) { reject(e); }
    });
    return _bibPromise;
  }

  function engine() { return _engine; }

  /* توافق مع AskEngine القديم: create(data) */
  function create(data) {
    data = data || {};
    var pending = init({ bible: toBibX(data.bible) || null });
    var api = {
      ready: pending,
      ask: function (q) {
        if (_engine) return _engine.ask(q);
        return init().then(function () {
          return _engine ? _engine.ask(q) : { answer: 'مش لاقي دلوقتي — جرّب تسأل تاني بعد لحظة.', sources: [], confidence: 0, kind: 'none' };
        })['catch'](function () {
          return { answer: 'مش لاقي دلوقتي — جرّب تسأل تاني بعد لحظة.', sources: [], confidence: 0, kind: 'none' };
        });
      },
      search: function (q, n) { return _engine ? _engine.search(q, n) : []; },
      suggest: function (q) { return _engine ? _engine.suggest(q) : []; },
      isInsult: isInsult,
      stats: function () { return _engine ? { docs: _engine.N, terms: Object.keys(_engine.post).length, buildMs: _engine.buildMs, version: VERSION } : null; }
    };
    return api;
  }

  var API = {
    version: VERSION,
    init: init,
    engine: engine,
    create: create,
    attachBible: attachBible,
    ask: function (q) {
      if (_engine) return _engine.ask(q);
      /* v1105: لو المحرك لسه بيتجهز، نستناه بدل ما نرجّع «استنى» */
      return init().then(function () {
        return _engine ? _engine.ask(q) : { answer: 'مش لاقي دلوقتي — جرّب تسأل تاني بعد لحظة.', sources: [], confidence: 0, kind: 'none' };
      })['catch'](function () {
        return { answer: 'مش لاقي دلوقتي — جرّب تسأل تاني بعد لحظة.', sources: [], confidence: 0, kind: 'none' };
      });
    },
    search: function (q, n) { return _engine ? _engine.search(q, n) : []; },
    suggest: function (q) { return _engine ? _engine.suggest(q) : []; },
    isInsult: isInsult,
    norm: norm,
    tokens: tokens,
    stats: function () { return _engine ? { docs: _engine.N, terms: Object.keys(_engine.post).length, buildMs: _engine.buildMs, version: VERSION } : null; }
  };

  /* توافق كامل: لو ask-engine.js القديم مش محمّل، بناخد مكانه بنفس الاسم */
  if (G && !G.AskEngine) G.AskEngine = { create: create, version: VERSION };

  return API;
});
