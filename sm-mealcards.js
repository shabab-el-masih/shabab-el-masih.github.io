/* ===== v1064: كروت الوجبة من ملف الوجبة النهائي =====
   SMMealCards.load()      → يحمّل data/meal-final.json (مرة واحدة)
   SMMealCards.today()     → سجلّ النهارده
   SMMealCards.specs(rec)  → مصفوفة كروت العناصر (نفس ترتيب كارت الوجبة)
   SMMealCards.canvas(kind, rec) → canvas جاهز
   SMMealCards.png(kind, rec)    → dataURL
   المصدر الوحيد للبيانات: الملف، ومفيش أي نص بيتألف هنا. */
(function (global) {
  'use strict';
  if (global.SMMealCards) return;

  var URL = 'data/meal-final.json';
  var URL2 = 'data/afham-domagak.json';
  var DATA = null, MIND = null, P = null;
  var APP = 'https://shabab-masih-app.pages.dev/app';

  function load() {
    if (P) return P;
    P = Promise.all([
      fetch(URL, { cache: 'force-cache' }).then(function (r) { return r.json(); }).catch(function () { return null; }),
      fetch(URL2 + '?v=3', { cache: 'force-cache' }).then(function (r) { return r.json(); }).catch(function () { return null; })
    ]).then(function (res) {
      DATA = res[0]; MIND = res[1];
      return DATA;
    }).catch(function () { P = null; return null; });
    return P;
  }

  function g(rec, k) { return (rec && rec[k] != null) ? String(rec[k]) : ''; }

  /* «افهم دماغك» — ملف تاني بنفس ترقيم اليوم */
  function mind(day) {
    if (!MIND) return null;
    for (var i = 0; i < MIND.length; i++) if (String(MIND[i].day) === String(day)) return MIND[i];
    return null;
  }

  /* الملف دورة سنوية: الربط بشهر-يوم ميلادي (١ يناير = يوم ١، ٣١ ديسمبر = يوم ٣٦٥) */
  function today() {
    if (!DATA) return null;
    var d = new Date();
    var md = ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    for (var i = 0; i < DATA.length; i++) {
      var iso = g(DATA[i], 'التاريخ الميلادي');
      if (iso.slice(5, 10) === md) return DATA[i];
    }
    /* ٢٩ فبراير في سنة كبيسة: نرجع ٢٨ فبراير */
    if (md === '02-29') {
      for (var j = 0; j < DATA.length; j++) if (g(DATA[j], 'التاريخ الميلادي').slice(5, 10) === '02-28') return DATA[j];
    }
    return DATA[0] || null;
  }
  function byDay(n) {
    if (!DATA) return null;
    for (var i = 0; i < DATA.length; i++) if (String(DATA[i]['اليوم']) === String(n)) return DATA[i];
    return null;
  }

  /* مقارنة نصّين بعد شيل التشكيل والعلامات */
  function sameTxt(a, b) {
    function n(x) { return String(x || '').replace(/[\u064B-\u0652\u0670]/g, '').replace(/[\s«»"'،.:؛,()\-]/g, ''); }
    var x = n(a), y = n(b);
    return x.length > 0 && x === y;
  }

  /* النص الأصلي للقول بدون اسم الأب في أوله */
  function origOf(rec) {
    var t = g(rec, 'نص القول الأصلي').trim();
    if (!t) return '';
    var nm = g(rec, 'اسم الأب').trim();
    if (nm) {
      if (t.indexOf(nm + ':') === 0) t = t.slice(nm.length + 1).trim();
      else if (t.indexOf(nm + ' :') === 0) t = t.slice(nm.length + 2).trim();
      else if (t.indexOf(nm) === 0 && t.length > nm.length + 2) t = t.slice(nm.length).replace(/^[:\s]+/, '').trim();
    }
    return t;
  }

  function metania(rec, allow) {
    return (allow && g(rec, 'مطانية') === 'نعم') ? 'مطانية 🙏' : null;
  }

  function specs(rec) {
    if (!rec) return [];
    var day = g(rec, 'اليوم'), cop = g(rec, 'التاريخ القبطي');
    var url = APP + '?d=' + day;
    var base = { day: day, date: cop, url: url };
    function mk(o) { return Object.assign({}, base, o); }
    return [
      mk({ kind: 'pray', kicker: 'الصلاة السهمية', emoji: '🙏', note: metania(rec, true),
        blocks: [{ label: 'صلاة', text: g(rec, 'الصلاة السهمية'), hl: 'يا ربي يسوع المسيح', weight: 1 },
                 { label: 'عنوان اليوم', text: g(rec, 'عنوان اليوم'), weight: .55 }] }),
      mk({ kind: 'verse', kicker: 'آية اليوم', emoji: '📖', note: null,
        blocks: [{ label: 'الآية', text: g(rec, 'أقرب آية'), ref: g(rec, 'المرجع'), weight: 1 },
                 { label: 'عنوان اليوم', text: g(rec, 'عنوان اليوم'), weight: .5 }] }),
      mk({ kind: 'synx', kicker: 'السنكسار', emoji: '🕊️', note: null,
        blocks: [{ label: 'سنكسار النهارده', text: g(rec, 'السنكسار (سطر قصير)'), weight: 1 }] }),
      mk({ kind: 'father', kicker: 'قول أب', emoji: '💬', note: null,
        blocks: [{ label: 'قول ' + g(rec, 'اسم الأب'), text: g(rec, 'قول الأب (بالعامية)'), weight: 1 },
                 { label: 'النص الأصلي (فصحى)', text: sameTxt(origOf(rec), g(rec, 'قول الأب (بالعامية)')) ? '' : origOf(rec), weight: .42 }]
          .filter(function (b) { return String(b.text || '').trim(); }) }),
      mk({ kind: 'ask', kicker: 'سؤال في دماغك', emoji: '💭', note: null,
        blocks: [{ label: 'السؤال', text: g(rec, 'السؤال'), weight: 1 },
                 { label: 'الإجابة', text: g(rec, 'الإجابة'), weight: 1 },
                 { label: 'آية الإجابة', text: g(rec, 'آية الإجابة'), ref: g(rec, 'مرجع آية الإجابة'), weight: .8 }] }),
      mk({ kind: 'train', kicker: 'تدريب روحي', emoji: '🏋️', note: metania(rec, true),
        blocks: [{ label: 'تدريب النهارده', text: g(rec, 'التدريب الروحي'), weight: 1 },
                 { label: 'آية تعتمد عليها', text: g(rec, 'أقرب آية'), ref: g(rec, 'المرجع'), weight: .8 }] }),
      mk({ kind: 'mind', kicker: 'افهم دماغك', emoji: '🧠', note: null,
        blocks: [{ label: 'افهم دماغك', text: (mind(day) || {}).text || '', weight: 1 }] })
    ];
  }

  function theme() {
    var pref = 'auto'; try { pref = localStorage.getItem('sm.cardbg') || 'auto'; } catch (e) {}
    if (pref === 'light') return 'beige';
    if (pref === 'dark') return 'dark';
    if (pref === 'photo') return 'photo';
    try { return document.documentElement.classList.contains('night') ? 'night' : 'day'; } catch (e) { return 'day'; }
  }

  function specOf(kind, rec) {
    var all = specs(rec || today() || {});
    for (var i = 0; i < all.length; i++) if (all[i].kind === kind) return all[i];
    return all[0] || null;
  }

  function canvas(kind, rec) {
    var sp = specOf(kind, rec);
    if (!sp || !global.SMCard) return null;
    sp.theme = theme();
    var c = document.createElement('canvas');
    global.SMCard.draw(c, sp);
    return c;
  }

  function png(kind, rec) {
    var c = canvas(kind, rec);
    return c ? c.toDataURL('image/png') : null;
  }

  /* شير الصورة: ملف حقيقي لو المتصفح بيسمح، وإلا تحميل */
  function send(c, name) {
    return new Promise(function (res) {
      c.toBlob(function (blob) {
        if (!blob) return res(false);
        var file = null;
        try { file = new File([blob], name, { type: 'image/png' }); } catch (e) { file = null; }
        if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({ files: [file], title: 'شباب المسيح' }).then(function () { res(true); }, function () { res(false); });
          return;
        }
        try {
          var a = document.createElement('a');
          a.href = window.URL.createObjectURL(blob); a.download = name;
          document.body.appendChild(a); a.click();
          setTimeout(function () { window.URL.revokeObjectURL(a.href); a.remove(); }, 1500);
          res(true);
        } catch (e) { res(false); }
      }, 'image/png');
    });
  }

  function share(kind, rec) {
    var c = canvas(kind, rec);
    if (!c) return Promise.resolve(false);
    return send(c, 'shabab-masih-' + kind + '-' + (g(rec || today() || {}, 'اليوم') || '') + '.png');
  }

  /* جملة عشوائية من الـ٣٦٦ — من غير تكرار ورا بعض */
  function randomMind() {
    if (!MIND || !MIND.length) return null;
    var last = -1;
    try { last = parseInt(localStorage.getItem('sm.mindLast'), 10); } catch (e) {}
    var i = Math.floor(Math.random() * MIND.length);
    if (MIND.length > 1 && i === last) i = (i + 1 + Math.floor(Math.random() * (MIND.length - 1))) % MIND.length;
    try { localStorage.setItem('sm.mindLast', String(i)); } catch (e) {}
    return MIND[i];
  }

  /* كارت «افهم دماغك» ليوم معيّن (مش بالضرورة النهارده) */
  function mindSpec(day) {
    var rec = byDay(day) || today() || {};
    var all = specs(rec), sp = null, i;
    for (i = 0; i < all.length; i++) if (all[i].kind === 'mind') sp = all[i];
    if (!sp) return null;
    sp.blocks = [{ label: 'افهم دماغك', text: (mind(day) || {}).text || '', weight: 1 }];
    sp.day = g(rec, 'اليوم') || String(day);
    sp.date = g(rec, 'التاريخ القبطي');
    sp.url = APP + '?d=' + sp.day;
    return sp;
  }

  function shareMind(day) {
    var sp = mindSpec(day);
    if (!sp || !global.SMCard) return Promise.resolve(false);
    sp.theme = theme();
    var c = document.createElement('canvas');
    global.SMCard.draw(c, sp);
    return send(c, 'shabab-masih-mind-' + (sp.day || '') + '.png');
  }

  /* ===== شيت «كروت الوجبة»: زرار شير لكل عنصر ===== */
  var TITLES = { pray: 'الصلاة السهمية', verse: 'آية اليوم', synx: 'السنكسار', father: 'قول أب', ask: 'سؤال في دماغك', train: 'تدريب روحي', mind: 'افهم دماغك' };
  var ICONS = { pray: '🙏', verse: '📖', synx: '🕊️', father: '💬', ask: '💭', train: '🏋️', mind: '🧠' };
  var CSS = '.mc-fab{position:fixed;left:12px;bottom:96px;z-index:60;border:0;border-radius:999px;background:#09204A;color:#FFE9A8;font:inherit;font-weight:900;font-size:13px;padding:11px 14px;box-shadow:0 6px 18px rgba(9,32,74,.35);display:none}' +
    'html.night .mc-fab{background:#F0CE72;color:#0B1730}' +
    '.mc-sh{position:fixed;inset:0;z-index:80;background:rgba(6,14,32,.55);display:none}' +
    '.mc-sh.on{display:block}' +
    '.mc-sh-bd{position:absolute;inset:0}' +
    '.mc-sh-in{position:absolute;left:0;right:0;bottom:0;background:#FFF8DE;border-radius:18px 18px 0 0;padding:14px 14px 20px;max-height:78vh;overflow:auto;box-shadow:0 -8px 30px rgba(0,0,0,.3)}' +
    'html.night .mc-sh-in{background:#0B1730;color:#F4EFE0}' +
    '.mc-sh-hd{display:flex;align-items:center;justify-content:space-between;font-weight:900;color:#09204A;margin-bottom:8px}' +
    'html.night .mc-sh-hd{color:#F0CE72}' +
    '.mc-sh-x{border:0;background:transparent;font-size:20px;font-weight:900;color:inherit;cursor:pointer}' +
    '.mc-row{display:flex;align-items:center;gap:8px;padding:9px 0;border-top:1px solid rgba(201,166,72,.45)}' +
    '.mc-row .nm{flex:1;font-weight:800;font-size:14px;color:#1B2436}' +
    'html.night .mc-row .nm{color:#F4EFE0}' +
    '.mc-row button{border:2px solid #C9A648;background:#fff;color:#09204A;font:inherit;font-weight:900;font-size:13px;padding:9px 12px;border-radius:12px;min-height:40px}' +
    'html.night .mc-row button{background:#132348;color:#FFE9A8;border-color:#F0CE72}' +
    '.mc-toast{position:fixed;left:50%;transform:translateX(-50%);bottom:150px;background:#09204A;color:#FFE9A8;padding:10px 16px;border-radius:12px;font-weight:800;z-index:90;display:none}';

  function ensureUI() {
    if (document.getElementById('mcFab')) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var fab = document.createElement('button');
    fab.id = 'mcFab'; fab.className = 'mc-fab'; fab.type = 'button';
    fab.textContent = '📷 كروت الوجبة';
    fab.onclick = openSheet;
    document.body.appendChild(fab);
    var sh = document.createElement('div');
    sh.id = 'mcSh'; sh.className = 'mc-sh';
    sh.innerHTML = '<div class="mc-sh-bd"></div><div class="mc-sh-in"><div class="mc-sh-hd"><span>كروت الوجبة</span>' +
      '<button type="button" class="mc-sh-x" aria-label="اقفل">✕</button></div><div id="mcRows"></div></div>';
    document.body.appendChild(sh);
    sh.querySelector('.mc-sh-bd').onclick = closeSheet;
    sh.querySelector('.mc-sh-x').onclick = closeSheet;
    var t = document.createElement('div'); t.id = 'mcToast'; t.className = 'mc-toast'; document.body.appendChild(t);
    setInterval(function () {
      try { fab.style.display = (typeof CUR !== 'undefined' && CUR === 'meal') ? 'block' : 'none'; } catch (e) {}
    }, 600);
  }

  function toast(msg) {
    var t = document.getElementById('mcToast'); if (!t) return;
    t.textContent = msg; t.style.display = 'block';
    clearTimeout(t._h); t._h = setTimeout(function () { t.style.display = 'none'; }, 2200);
  }

  function closeSheet() { var sh = document.getElementById('mcSh'); if (sh) sh.classList.remove('on'); }

  function openSheet() {
    ensureUI();
    var sh = document.getElementById('mcSh'), rows = document.getElementById('mcRows');
    if (!sh || !rows) return;
    sh.classList.add('on');
    rows.innerHTML = '<div class="mc-row" style="border:0"><span class="nm">بيتحمّل…</span></div>';
    load().then(function () {
      var rec = today();
      var list = specs(rec);
      rows.innerHTML = list.map(function (sp) {
        var miss = !String((sp.blocks && sp.blocks[0] && sp.blocks[0].text) || '').trim();
        return '<div class="mc-row" data-k="' + sp.kind + '"><span class="nm">' + (ICONS[sp.kind] || '') + ' ' + (TITLES[sp.kind] || sp.kind) + '</span>' +
          (miss ? '<span style="font-weight:800;font-size:12.5px;color:#8a6d00">مش موجود النهارده</span>'
                : '<button type="button" data-sh="' + sp.kind + '">شير</button>' +
                  '<button type="button" data-sv="' + sp.kind + '">حفظ</button>') + '</div>';
      }).join('');
    });
  }

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;
    var b = t.closest('#mcRows [data-sh], #mcRows [data-sv]');
    if (!b) return;
    var kind = b.getAttribute('data-sh') || b.getAttribute('data-sv');
    var save = !!b.getAttribute('data-sv');
    b.disabled = true;
    var done = function (ok) { b.disabled = false; toast(ok ? 'تم' : 'مش قادر أعملها دلوقتي — جرّب تاني'); };
    load().then(function () {
      var rec = today();
      var sp = specOf(kind, rec);
      if (!sp || !String((sp.blocks && sp.blocks[0] && sp.blocks[0].text) || '').trim()) {
        b.disabled = false; toast('مش موجود النهارده'); return;
      }
      if (save) {
        var c = canvas(kind, rec);
        if (!c) return done(false);
        c.toBlob(function (blob) {
          if (!blob) return done(false);
          var a = document.createElement('a');
          a.href = window.URL.createObjectURL(blob);
          a.download = 'shabab-masih-' + kind + '-' + (g(rec, 'اليوم') || '') + '.png';
          document.body.appendChild(a); a.click();
          setTimeout(function () { window.URL.revokeObjectURL(a.href); a.remove(); }, 1500);
          done(true);
        }, 'image/png');
        return;
      }
      share(kind, rec).then(done);
    });
  }, false);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ensureUI);
  else ensureUI();

  global.SMMealCards = { load: load, today: today, byDay: byDay, mind: mind, openSheet: openSheet, closeSheet: closeSheet,
    randomMind: randomMind, mindSpec: mindSpec, shareMind: shareMind, origOf: origOf, sameTxt: sameTxt, allMind: function () { return MIND || []; }, specs: specs, specOf: specOf, canvas: canvas, png: png, share: share, APP: APP };
})(typeof window !== 'undefined' ? window : this);
