/* =====================================================================
   ask-online.js — الواجهة الذكية: أونلاين لو ينفع، وأوف لاين لو أي حاجة فشلت
   مفيش رسالة خطأ للشاب في أي حالة.
   ===================================================================== */
(function (root) {
  'use strict';

  var NOT_FOUND = 'مش لاقي ده في المصادر — سيبها سؤال لخادم أو للاجتماع.';
  var BLOCKED = 'الكلام ده مش مكانه هنا. اسألني أي حاجة تانية وأنا معاك.';
  var SAFETY = 'كلامك مهم، ومتسيبش اللي جواك لوحدك. اتكلم مع خادمك أو حد كبير قريب منك النهاردة. ولو في خطر على نفسك، اطلب مساعدة على طول.';

  var DISTRESS = [/بكره\s*نفسي/, /كاره\s*نفسي/, /عايز\s*اموت/, /عاوز\s*اموت/, /هقتل\s*نفسي/,
    /اذي\s*نفسي/, /أذي\s*نفسي/, /مفيش\s*امل/, /مش\s*شايف\s*امل/, /مش\s*عايز\s*عيش/];

  function norm(s) {
    return String(s || '')
      .replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
      .replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u0622\u0623\u0625\u0671]/g, 'ا').replace(/\u0649/g, 'ي').replace(/\u0629/g, 'ه')
      .replace(/[^\u0621-\u064Aa-zA-Z0-9:]/g, ' ').replace(/\s+/g, ' ').trim();
  }

  /* نفس فحص السيرفر، دفاع تاني على الجهاز */
  function verify(text, passages) {
    var t = String(text || '').trim();
    if (!t) return false;
    if (norm(t).indexOf(norm(NOT_FOUND)) >= 0) return true;
    var pool = norm(passages.map(function (p) { return (p.text || '') + ' ' + (p.ref || ''); }).join(' '));
    var refNums = {};
    passages.forEach(function (p) {
      (String(p.ref || '').match(/\d+:\d+(-\d+)?/g) || []).forEach(function (m) { refNums[m] = 1; });
    });
    var quotes = (t.match(/[«"]([^»"]{12,})[»"]/g) || []).map(function (q) { return q.slice(1, -1); });
    var grounded = 0;
    quotes.forEach(function (q) {
      var parts = q.split(/…|\.\.\./).map(norm).filter(function (x) { return x.length >= 12; });
      var ok = parts.length && parts.every(function (part) {
        return pool.indexOf(part.slice(0, Math.min(40, part.length))) >= 0;
      });
      if (ok) grounded++;
    });
    if (!quotes.length) return false;                 // مفيش نص منقول = مرفوض
    if (!grounded) return false;
    var nums = t.match(/\d+:\d+(-\d+)?/g) || [];
    if (!nums.length) {
      // مقاطع مرجعها عنوان (كتاب/قصة): نقبل عنوان من اللي بعتناه
      var nt = norm(t), titled = passages.filter(function (p) { return p.ref && !/\d+:\d+/.test(p.ref); });
      for (var j = 0; j < titled.length; j++) {
        var nr = norm(titled[j].ref);
        if (nr.length >= 6 && nt.indexOf(nr.slice(0, Math.min(24, nr.length))) >= 0) return true;
      }
      return false;                                   // قول من غير مرجع = مرفوض
    }
    for (var i = 0; i < nums.length; i++) if (!refNums[nums[i]]) return false;
    return true;
  }

  function todayKey() {
    var d = new Date();
    return 'ask.online.' + d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function create(engine, opts) {
    opts = opts || {};
    var endpoint = opts.endpoint || '';
    var cap = opts.dailyCap || 20;
    var timeoutMs = opts.timeoutMs || 12000;

    function usedToday() {
      try { return parseInt(localStorage.getItem(todayKey()) || '0', 10) || 0; } catch (e) { return 0; }
    }
    function bump() {
      try { localStorage.setItem(todayKey(), String(usedToday() + 1)); } catch (e) {}
    }

    function offline(question) {
      var r = engine.ask(question);
      r.source = 'offline';
      return r;
    }

    function ask(question) {
      var q = String(question || '');

      // ١) الشتيمة بتتقفل قبل أي حاجة، ومن غير نت
      if (engine.isInsult && engine.isInsult(q)) {
        return Promise.resolve({ answer: BLOCKED, sources: [], confidence: 0, blocked: true, source: 'offline' });
      }
      // ٢) أذى النفس: رد الأمان من غير نت
      for (var i = 0; i < DISTRESS.length; i++) {
        if (DISTRESS[i].test(norm(q))) {
          var d = offline(q);
          d.safety = true;
          return Promise.resolve(d);
        }
      }

      var local = offline(q);

      // ٢.٥) موضوع حسّاس أو طوارئ: رد محلي مقفول، مفيش نت خالص
      if (local.sensitive || local.safety) return Promise.resolve(local);

      // ٣) لو المحرك المحلي واثق، منصرفش حصة
      if (local.confidence >= 0.7 || !endpoint) return Promise.resolve(local);
      // ٤) مفيش نت أو خلصت الحصة => محلي، وبدون أي رسالة خطأ
      if (typeof navigator !== 'undefined' && navigator.onLine === false) return Promise.resolve(local);
      if (usedToday() >= cap) return Promise.resolve(local);

      var passages = [];
      try{
        if(typeof engine.search==='function'){
          passages = (engine.search(q, 5) || []).map(function (p) {
            return { ref: p.ref, text: (p.text || '').slice(0, 1400) };
          });
        } else if(local && local.sources && local.sources.length){
          passages = local.sources.slice(0, 5).map(function (p) {
            return { ref: p.ref, text: (p.text || '').slice(0, 1400) };
          });
        }
      }catch(e){ passages = []; }
      if (!passages.length) return Promise.resolve(local);

      var ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
      var timer = setTimeout(function () { if (ctrl) ctrl.abort(); }, timeoutMs);

      return fetch(endpoint, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question: q, passages: passages }),
        signal: ctrl ? ctrl.signal : undefined
      }).then(function (r) { return r.ok ? r.json() : null; })
        .then(function (data) {
          clearTimeout(timer);
          if (!data || !data.ok || !data.text) return local;
          if (!verify(data.text, passages)) return local;
          bump();
          return { answer: data.text, sources: passages.map(function (p) { return { ref: p.ref, text: p.text }; }),
                   confidence: Math.max(local.confidence, 0.8), source: 'online' };
        })
        .catch(function () { clearTimeout(timer); return local; });
    }

    return {
      ask: ask,
      usedToday: usedToday,
      remainingToday: function () { return Math.max(0, cap - usedToday()); },
      cap: cap,
      verify: verify
    };
  }

  root.AskOnline = { create: create, verify: verify, BLOCKED: BLOCKED, NOT_FOUND: NOT_FOUND, SAFETY: SAFETY };
})(typeof self !== 'undefined' ? self : this);
