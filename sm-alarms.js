/* ============================================================
   SM Alarms — تبويب المنبهات (موديول مستقل لبرنامج شباب المسيح)
   نسخة 1.0.0 · namespace واحد: window.SMAlarms
   صفر مكتبات · صفر شبكة · صفر مؤقتات · صفر مراقبة DOM · صفر سكرول تلقائي
   كل الأبعاد محجوزة في CSS، والـrender بيحصل مرة واحدة لكل تغيير.
   ============================================================ */
(function (window, document) {
  'use strict';

  var VERSION = '1.0.0';
  var KEY = 'sm.alarms.v1';
  var DAYS = ['الأحد', 'الاتنين', 'التلات', 'الأربع', 'الخميس', 'الجمعة', 'السبت'];
  var DAYS_SHORT = ['حد', 'تن', 'تل', 'رب', 'خم', 'جم', 'سب'];
  var ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
  /* عنوان الإشعار اللي عماد اختاره (من مواصفات البرنامج، ٢٧ نوفمبر) */
  var NOTIFY_TITLE = 'خمس دقايق مش كتير على ربنا ❤️';

  var memStore = null;          /* بديل لو localStorage مقفول */
  var bridge = null;            /* هوك التنفيذ: الباني بيركّبه */
  var listeners = [];

  /* ---------------- أدوات ---------------- */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /* أرقام عربية-هندية للعرض بس — التخزين والـinput بيفضلوا إنجليزي */
  var AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';
  function arNum(s) {
    return String(s).replace(/[0-9]/g, function (d) { return AR_DIGITS.charAt(parseInt(d, 10)); });
  }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function uid() {
    return 'a' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }
  function clampTitle(t) {
    t = String(t == null ? '' : t).replace(/\s+/g, ' ').trim();
    return t.slice(0, 40);
  }
  function validTime(t) {
    return typeof t === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(t);
  }
  /* 19:05 -> {h12:'7:05', ampm:'م'} */
  function split12(hhmm) {
    var p = hhmm.split(':');
    var h = parseInt(p[0], 10), m = p[1];
    var ampm = h < 12 ? 'ص' : 'م';
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return { h12: h12, mm: m, ampm: ampm };
  }
  function fmt12(hhmm) {
    var s = split12(hhmm);
    return arNum(s.h12 + ':' + s.mm) + ' ' + s.ampm;
  }
  function fmt12Html(hhmm) {
    var s = split12(hhmm);
    return arNum(s.h12 + ':' + s.mm) + '<span class="sma-ampm">' + s.ampm + '</span>';
  }

  /* ---------------- التخزين ---------------- */
  function defaults() {
    return { windowStart: '12:00', windowEnd: '20:00', defaultRepeat: 0, repeatLimit: 6 };
  }
  function normAlarm(a) {
    if (!a || typeof a !== 'object') return null;
    if (!validTime(a.time)) return null;
    var days = Array.isArray(a.days) ? a.days.filter(function (d) {
      return typeof d === 'number' && d >= 0 && d <= 6;
    }) : [];
    days = days.filter(function (d, i) { return days.indexOf(d) === i; }).sort();
    var rep = [0, 5, 10, 15].indexOf(a.repeat) >= 0 ? a.repeat : 0;
    return {
      id: typeof a.id === 'string' && a.id ? a.id : uid(),
      time: a.time,
      title: clampTitle(a.title) || 'منبه',
      days: days.length === 7 ? [] : days,   /* [] = كل يوم */
      enabled: a.enabled !== false,
      repeat: rep,
      repeatLimit: rep ? (a.repeatLimit === 3 ? 3 : 6) : 0,
      sound: a.sound !== false,
      createdAt: a.createdAt || Date.now()
    };
  }
  function readStore() {
    var d = null;
    if (memStore) return memStore;
    try {
      var raw = window.localStorage.getItem(KEY);
      if (raw) d = JSON.parse(raw);
    } catch (e) { d = null; }
    if (!d || typeof d !== 'object') d = { v: 1, alarms: [], settings: defaults() };
    var alarms = Array.isArray(d.alarms) ? d.alarms.map(normAlarm).filter(Boolean) : [];
    var st = defaults();
    if (d.settings && typeof d.settings === 'object') {
      if (validTime(d.settings.windowStart)) st.windowStart = d.settings.windowStart;
      if (validTime(d.settings.windowEnd)) st.windowEnd = d.settings.windowEnd;
      if ([0, 5, 10, 15].indexOf(d.settings.defaultRepeat) >= 0) st.defaultRepeat = d.settings.defaultRepeat;
      if (d.settings.repeatLimit === 3 || d.settings.repeatLimit === 6) st.repeatLimit = d.settings.repeatLimit;
    }
    return { v: 1, alarms: alarms, settings: st };
  }
  function writeStore(d) {
    memStore = null;
    try { window.localStorage.setItem(KEY, JSON.stringify(d)); }
    catch (e) { memStore = d; }
    fireChange(d);
    syncBridge(d);
  }
  function fireChange(d) {
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](d.alarms.slice(), d.settings); } catch (e) {}
    }
  }
  function syncBridge(d) {
    if (bridge && typeof bridge.sync === 'function') {
      try { bridge.sync(d.alarms.slice(), d.settings); } catch (e) {}
    }
  }

  /* ---------------- حساب المواعيد (بدون مؤقتات) ---------------- */
  function daysOf(a) { return (a.days && a.days.length) ? a.days : ALL_DAYS; }
  function nextAt(a, now) {
    if (!a || !a.enabled) return null;
    var p = a.time.split(':'), h = parseInt(p[0], 10), m = parseInt(p[1], 10);
    var ds = daysOf(a);
    for (var i = 0; i < 8; i++) {
      var d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i, h, m, 0, 0);
      if (d.getTime() <= now.getTime()) continue;
      if (ds.indexOf(d.getDay()) < 0) continue;
      return d;
    }
    return null;
  }
  function nextAlarm(now) {
    now = now || new Date();
    var best = null;
    var alarms = readStore().alarms;
    for (var i = 0; i < alarms.length; i++) {
      var at = nextAt(alarms[i], now);
      if (!at) continue;
      if (!best || at.getTime() < best.at.getTime()) best = { alarm: alarms[i], at: at };
    }
    return best;
  }
  function dayLabel(date, now) {
    now = now || new Date();
    var d0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var diff = Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()) - d0) / 86400000);
    if (diff === 0) return 'النهاردة';
    if (diff === 1) return 'بكرة';
    return DAYS[date.getDay()];
  }
  /* المنبهات اللي وقتها دلوقتي بالظبط — الباني بينادي عليها من المؤقت بتاعه */
  function dueNow(now) {
    now = now || new Date();
    var hhmm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    var out = [];
    readStore().alarms.forEach(function (a) {
      if (!a.enabled || a.time !== hhmm) return;
      if (daysOf(a).indexOf(now.getDay()) < 0) return;
      out.push(payload(a));
    });
    return out;
  }
  function payload(a) {
    return {
      id: a.id, time: a.time, title: a.title, days: a.days.slice(),
      repeat: a.repeat, repeatLimit: a.repeatLimit, sound: a.sound,
      notifyTitle: NOTIFY_TITLE,
      /* نص جاهز للباني: كام مرة هيكرر وامتى يقف */
      repeatNote: a.repeat
        ? ('كل ' + a.repeat + ' دقايق، وبعد ' + a.repeatLimit + ' مرات يقف لوحده')
        : 'مرة واحدة وبس'
    };
  }

  /* نص سطر الحالة تحت الكارت — قصير عشان ما يتقطعش على ٣٢٠ بكسل */
  function footText(a) {
    if (!a.enabled) return 'مقفول';
    return a.repeat ? ('متكرر كل ' + arNum(a.repeat) + ' د') : 'مرة واحدة';
  }

  /* ---------------- الواجهة ---------------- */
  function Alarms(root, opts) {
    if (!(this instanceof Alarms)) return new Alarms(root, opts);
    opts = opts || {};
    this.root = root;
    this.opts = opts;
    this.prayerTimes = Array.isArray(opts.prayerTimes) ? opts.prayerTimes.slice() : [];
    this.editing = null;      /* id وقت التعديل */
    this.draft = null;        /* مسودة الشيت */
    this.mounted = false;
  }

  Alarms.prototype.mount = function () {
    var self = this;
    this.root.classList.add('sma');
    this.root.setAttribute('dir', 'rtl');
    this.root.setAttribute('lang', 'ar');
    if (this.opts.night != null) this.setNight(!!this.opts.night);
    this.root.innerHTML =
      '<div class="sma-wrap">' +
        '<div class="sma-top">' +
          '<h2 class="sma-h1">المنبهات</h2>' +
          '<span class="sma-count" data-sma="count" style="display:none">0</span>' +
          '<button type="button" class="sma-add" data-sma="add">+ منبه جديد</button>' +
        '</div>' +
        '<p class="sma-next" data-sma="next"></p>' +
        '<div class="sma-grid" data-sma="grid"></div>' +
        '<div class="sma-sec">أوقات الصلوات</div>' +
        '<div class="sma-grid" data-sma="pt"></div>' +
        '<div class="sma-sec">ميعاد التنبيه</div>' +
        '<div class="sma-win">' +
          '<div class="sma-win-row">' +
            '<span class="sma-win-txt">التنبيه بيشتغل من</span>' +
            '<div class="sma-twrap sma-twrap-win"><span class="sma-tdisp" data-sma="ws-disp"></span>' +
              '<input type="time" data-sma="ws" aria-label="من"></div>' +
            '<span class="sma-win-txt">لـ</span>' +
            '<div class="sma-twrap sma-twrap-win"><span class="sma-tdisp" data-sma="we-disp"></span>' +
              '<input type="time" data-sma="we" aria-label="لـ"></div>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<div data-sma="sheet-host"></div>';

    this.el = {
      grid: this.root.querySelector('[data-sma="grid"]'),
      pt: this.root.querySelector('[data-sma="pt"]'),
      count: this.root.querySelector('[data-sma="count"]'),
      next: this.root.querySelector('[data-sma="next"]'),
      ws: this.root.querySelector('[data-sma="ws"]'),
      we: this.root.querySelector('[data-sma="we"]'),
      wsDisp: this.root.querySelector('[data-sma="ws-disp"]'),
      weDisp: this.root.querySelector('[data-sma="we-disp"]'),
      sheetHost: this.root.querySelector('[data-sma="sheet-host"]')
    };

    /* v1064: التفويض على document — لأن الشاشة بتترسم تاني فالجذر القديم بيتفصل */
    if(!window.__smaWired){
      window.__smaWired=1;
      /* v1066: أي لمسة جوه الشيت تتعالج هنا وتوقف عندها — ما توصلش لأي هاندلر برّه يقفل الشيت */
      document.addEventListener('click', function (ev) {
        var t=ev.target;
        if(!t||!t.closest||!t.closest('.sma-sheet-in'))return;
        ev.stopPropagation();
        var inst=window.__smaInst; if(inst&&inst.onClick)inst.onClick(ev);
      }, true);
      document.addEventListener('click', function (ev) {
        try{
          var t=ev.target;
          if(!t||!t.closest)return;
          if(!t.closest('.sma'))return;
          var inst=window.__smaInst; if(inst&&inst.onClick)inst.onClick(ev);
        }catch(e){}
      }, false);
      document.addEventListener('change', function (ev) {
        try{
          var t=ev.target;
          if(!t||!t.closest)return;
          if(!t.closest('.sma'))return;
          var inst=window.__smaInst; if(inst&&inst.onChange)inst.onChange(ev);
        }catch(e){}
      }, false);
    }
    window.__smaInst=this;
    this.root.addEventListener('input', function (ev) { self.onInput(ev); }, false);
    this.mounted = true;
    this.render();
    return this;
  };

  Alarms.prototype.setNight = function (on) {
    this.root.classList.toggle('sma-night', !!on);
    this.root.setAttribute('data-sma-night', on ? '1' : '0');
  };

  Alarms.prototype.render = function () {
    var d = readStore();
    var self = this;
    /* العدّاد */
    var on = d.alarms.filter(function (a) { return a.enabled; }).length;
    this.el.count.textContent = arNum(on);
    this.el.count.style.display = on ? '' : 'none';
    /* السطر الجاي */
    var nx = nextAlarm();
    if (nx) {
      this.el.next.textContent = 'المنبه الجاي: ' + dayLabel(nx.at) + ' ' + fmt12(nx.alarm.time) + ' · ' + nx.alarm.title;
    } else {
      this.el.next.textContent = d.alarms.length ? 'كل المنبهات مقفولة دلوقتي' : 'لسه مفيش منبه — اعمل أول واحد';
    }
    /* الكروت */
    if (!d.alarms.length) {
      this.el.grid.innerHTML =
        '<div class="sma-empty"><div><b>مفيش منبهات لسه</b>' +
        '<span>دوس «+ منبه جديد» فوق واختار وقت وعنوان، والبرنامج هيفكرك في معاده.</span></div></div>';
    } else {
      var html = '';
      d.alarms.sort(function (a, b) { return a.time < b.time ? -1 : (a.time > b.time ? 1 : 0); });
      d.alarms.forEach(function (a) { html += self.cardHtml(a); });
      this.el.grid.innerHTML = html;
    }
    /* أوقات الصلوات */
    this.renderPrayerTimes();
    /* ميعاد التنبيه */
    this.el.ws.value = d.settings.windowStart;
    this.el.we.value = d.settings.windowEnd;
    this.el.wsDisp.innerHTML = fmt12Html(d.settings.windowStart);
    this.el.weDisp.innerHTML = fmt12Html(d.settings.windowEnd);
    this.root.setAttribute('data-sma-ready', '1');
  };

  Alarms.prototype.cardHtml = function (a) {
    var daysTxt = (a.days && a.days.length)
      ? a.days.map(function (d) { return DAYS[d]; }).join(' · ')
      : 'كل يوم';
    var foot = footText(a);
    return '<div class="sma-card' + (a.enabled ? '' : ' is-off') + '" data-sma="card" data-id="' + a.id + '" role="group" aria-label="' + esc(a.title + ' ' + fmt12(a.time)) + '">' +
      '<div class="sma-c1">' +
        '<span class="sma-time">' + fmt12Html(a.time) + '</span>' +
        '<button type="button" class="sma-sw" role="switch" aria-checked="' + (a.enabled ? 'true' : 'false') + '" aria-label="تشغيل ' + esc(a.title) + '" data-sma="toggle" data-id="' + a.id + '"><span class="sma-knob"></span></button>' +
      '</div>' +
      '<div class="sma-c2">' + esc(a.title) + '</div>' +
      '<div class="sma-c3">' + esc(daysTxt) + '</div>' +
      '<div class="sma-c4" data-sma="foot">' + (a.enabled ? '<span class="sma-dot">●</span> ' : '') + esc(foot) + '</div>' +
    '</div>';
  };

  Alarms.prototype.renderPrayerTimes = function () {
    var list = this.prayerTimes.filter(function (p) {
      return p && validTime(p.time) && p.name;
    });
    if (!list.length) {
      this.el.pt.innerHTML =
        '<div class="sma-pt-note">أوقات الصلوات هتظهر هنا أول ما تتوصل بالأجبية جوه البرنامج</div>';
      return;
    }
    var html = '';
    list.forEach(function (p) {
      html += '<div class="sma-pt">' +
        '<span class="sma-pt-name">' + esc(p.name) + '</span>' +
        '<span class="sma-pt-time">' + fmt12(p.time) + '</span>' +
        '<button type="button" class="sma-pt-bell" data-sma="pt-bell" data-time="' + p.time + '" data-title="' + esc(p.name) + '" aria-label="نبهني ' + esc(p.name) + '">🔔</button>' +
      '</div>';
    });
    this.el.pt.innerHTML = html;
  };

  /* ---------------- أحداث ---------------- */
  Alarms.prototype.onClick = function (ev) {
    var t = ev.target.closest ? ev.target.closest('[data-sma]') : null;
    if (!t) return;
    var act = t.getAttribute('data-sma');
    var self = this;

    if (act === 'toggle') {
      ev.stopPropagation();
      this.toggle(t.getAttribute('data-id'));
      return;
    }
    if (act === 'add') { this.openSheet(null); return; }
    if (act === 'card') { this.openSheet(t.getAttribute('data-id')); return; }
    if (act === 'pt-bell') {
      this.openSheet(null, { time: t.getAttribute('data-time'), title: t.getAttribute('data-title') });
      return;
    }
    if (act === 'close') { this.closeSheet(); return; }
    if (act === 'quick') { this.setDraft('time', t.getAttribute('data-time')); return; }
    if (act === 'sugg') { this.setDraft('title', t.getAttribute('data-title')); return; }
    if (act === 'day') { this.toggleDay(parseInt(t.getAttribute('data-day'), 10)); return; }
    if (act === 'alldays') { this.draft.days = []; this.paintSheet(); return; }
    if (act === 'rep') { this.draft.repeat = parseInt(t.getAttribute('data-rep'), 10); this.paintSheet(); return; }
    if (act === 'save') { this.save(); return; }
    if (act === 'del') { this.remove(this.editing); this.closeSheet(); return; }
  };

  Alarms.prototype.onChange = function (ev) {
    var t = ev.target;
    if (!t || !t.getAttribute) return;
    var act = t.getAttribute('data-sma');
    if (act === 'ws' || act === 'we') {
      var v = t.value;
      if (!validTime(v)) { this.render(); return; }
      var d = readStore();
      if (act === 'ws') d.settings.windowStart = v; else d.settings.windowEnd = v;
      writeStore(d);
      (act === 'ws' ? this.el.wsDisp : this.el.weDisp).innerHTML = fmt12Html(v);
      this.toast('اتحفظ الميعاد');
      return;
    }
    if (act === 'time-in' && validTime(t.value)) { this.draft.time = t.value; this.paintSheet(); return; }
    if (act === 'title-in') { this.draft.title = clampTitle(t.value); return; }
  };

  Alarms.prototype.onInput = function (ev) {
    var t = ev.target;
    if (!t || !t.getAttribute) return;
    var act = t.getAttribute('data-sma');
    if (act === 'title-in') this.draft.title = clampTitle(t.value);
    if (act === 'time-in' && validTime(t.value)) this.draft.time = t.value;
  };

  Alarms.prototype.toggle = function (id) {
    var d = readStore();
    for (var i = 0; i < d.alarms.length; i++) {
      if (d.alarms[i].id === id) {
        d.alarms[i].enabled = !d.alarms[i].enabled;
        writeStore(d);
        /* تحديث في مكانه: أقل تعديل DOM ممكن، والأبعاد ثابتة */
        var card = this.root.querySelector('.sma-card[data-id="' + id + '"]');
        var sw = this.root.querySelector('.sma-sw[data-id="' + id + '"]');
        if (card && sw) {
          card.classList.toggle('is-off', !d.alarms[i].enabled);
          sw.setAttribute('aria-checked', d.alarms[i].enabled ? 'true' : 'false');
          var foot = card.querySelector('[data-sma="foot"]');
          if (foot) {
            foot.innerHTML = d.alarms[i].enabled
              ? '<span class="sma-dot">●</span> ' + esc(footText(d.alarms[i]))
              : 'مقفول — دوس على المفتاح';
          }
          var _on=d.alarms.filter(function (a) { return a.enabled; }).length;
          this.el.count.textContent = arNum(_on);
          this.el.count.style.display = _on ? '' : 'none';
          var nx = nextAlarm();
          this.el.next.textContent = nx
            ? 'المنبه الجاي: ' + dayLabel(nx.at) + ' ' + fmt12(nx.alarm.time) + ' · ' + nx.alarm.title
            : (d.alarms.length ? 'كل المنبهات مقفولة دلوقتي' : 'لسه مفيش منبه — اعمل أول واحد');
        }
        return;
      }
    }
  };

  /* ---------------- الشيت ---------------- */
  Alarms.prototype.openSheet = function (id, pre) {
    var d = readStore();
    var a = null;
    if (id) {
      for (var i = 0; i < d.alarms.length; i++) if (d.alarms[i].id === id) a = d.alarms[i];
    }
    this.editing = a ? a.id : null;
    this.draft = a ? {
      time: a.time, title: a.title, days: a.days.slice(),
      repeat: a.repeat, repeatLimit: a.repeatLimit || d.settings.repeatLimit
    } : {
      time: (pre && pre.time) || '19:00',
      title: (pre && pre.title) || '',
      days: [],
      repeat: d.settings.defaultRepeat || 0,
      repeatLimit: d.settings.repeatLimit
    };
    this.el.sheetHost.innerHTML =
      '<div class="sma-sheet" role="dialog" aria-modal="true" aria-label="' + (a ? 'تعديل منبه' : 'منبه جديد') + '">' +
        '<div class="sma-sheet-bd" data-sma="close"></div>' +
        '<div class="sma-sheet-in">' +
          '<div class="sma-sheet-hd"><b>' + (a ? 'تعديل المنبه' : 'منبه جديد') + '</b>' +
            '<button type="button" class="sma-x" data-sma="close" aria-label="اقفل">✕</button></div>' +
          '<div class="sma-fld"><label class="sma-lbl">الوقت</label>' +
            '<div class="sma-twrap"><span class="sma-tdisp" data-sma="tdisp">' + fmt12Html(this.draft.time) + '</span>' +
            '<input type="time" data-sma="time-in" value="' + this.draft.time + '" aria-label="وقت المنبه"></div>' +
            '<div class="sma-quick">' +
              '<button type="button" class="sma-chip" data-sma="quick" data-time="06:00">٦ ص</button>' +
              '<button type="button" class="sma-chip" data-sma="quick" data-time="12:00">١٢ ظ</button>' +
              '<button type="button" class="sma-chip" data-sma="quick" data-time="15:00">٣ ع</button>' +
              '<button type="button" class="sma-chip" data-sma="quick" data-time="18:00">٦ م</button>' +
              '<button type="button" class="sma-chip" data-sma="quick" data-time="21:00">٩ م</button>' +
            '</div>' +
          '</div>' +
          '<div class="sma-fld"><label class="sma-lbl">العنوان</label>' +
            '<input type="text" class="sma-txt" data-sma="title-in" maxlength="40" placeholder="مثلاً: صلاة يسوع" value="' + esc(this.draft.title) + '">' +
            '<div class="sma-sugg">' +
              '<button type="button" class="sma-chip" data-sma="sugg" data-title="صلاة يسوع">صلاة يسوع</button>' +
              '<button type="button" class="sma-chip" data-sma="sugg" data-title="آية اليوم">آية اليوم</button>' +
              '<button type="button" class="sma-chip" data-sma="sugg" data-title="كلمة أب">كلمة أب</button>' +
              '<button type="button" class="sma-chip" data-sma="sugg" data-title="صلاة الساعة">صلاة الساعة</button>' +
            '</div>' +
          '</div>' +
          '<div class="sma-fld"><label class="sma-lbl">الأيام</label>' +
            '<div class="sma-days" data-sma="days">' + this.daysHtml() + '</div>' +
          '</div>' +
          '<div class="sma-fld"><label class="sma-lbl">التكرار</label>' +
            '<div class="sma-seg">' + this.repHtml() + '</div>' +
            '<div class="sma-hint" data-sma="hint">' + esc(this.hintText()) + '</div>' +
          '</div>' +
          '<div class="sma-actions">' +
            '<button type="button" class="sma-btn sma-btn-primary" data-sma="save">احفظ المنبه</button>' +
            '<button type="button" class="sma-btn" data-sma="close">إلغاء</button>' +
          '</div>' +
          (a ? '<button type="button" class="sma-del" data-sma="del">امسح المنبه</button>' : '') +
        '</div>' +
      '</div>';
    this.sheet = this.el.sheetHost.firstChild;
  };

  Alarms.prototype.daysHtml = function () {
    var self = this, html = '';
    var all = this.draft.days.length === 0;
    html += '<button type="button" class="sma-day sma-day-all' + (all ? ' is-on' : '') + '" data-sma="alldays">كل يوم</button>';
    DAYS.forEach(function (n, i) {
      var on = self.draft.days.indexOf(i) >= 0;
      html += '<button type="button" class="sma-day' + (on ? ' is-on' : '') + '" data-sma="day" data-day="' + i + '">' + DAYS_SHORT[i] + '</button>';
    });
    return html;
  };
  Alarms.prototype.repHtml = function () {
    var self = this;
    var opts = [[0, 'مرة واحدة'], [5, 'كل ٥ د'], [10, 'كل ١٠ د'], [15, 'كل ١٥ د']];
    return opts.map(function (o) {
      return '<button type="button" class="' + (self.draft.repeat === o[0] ? 'is-on' : '') + '" data-sma="rep" data-rep="' + o[0] + '">' + o[1] + '</button>';
    }).join('');
  };
  Alarms.prototype.hintText = function () {
    if (!this.draft.repeat) return 'هيرن مرة واحدة وبس، ومش هيفصل لوحده.';
    return 'هيرن كل ' + arNum(this.draft.repeat) + ' دقايق لحد ما تقفله بنفسك، وبعد ' + arNum(this.draft.repeatLimit) + ' مرات يقف لوحده ومش هيرن تاني.';
  };
  Alarms.prototype.paintSheet = function () {
    if (!this.sheet) return;
    var days = this.sheet.querySelector('[data-sma="days"]');
    if (days) days.innerHTML = this.daysHtml();
    var seg = this.sheet.querySelector('.sma-seg');
    if (seg) seg.innerHTML = this.repHtml();
    var hint = this.sheet.querySelector('[data-sma="hint"]');
    if (hint) hint.textContent = this.hintText();
    var ti = this.sheet.querySelector('[data-sma="time-in"]');
    if (ti && ti.value !== this.draft.time) ti.value = this.draft.time;
    var td = this.sheet.querySelector('[data-sma="tdisp"]');
    if (td) td.innerHTML = fmt12Html(this.draft.time);
    var tt = this.sheet.querySelector('[data-sma="title-in"]');
    if (tt && tt.value !== this.draft.title) tt.value = this.draft.title;
  };
  Alarms.prototype.setDraft = function (k, v) {
    if (k === 'time' && validTime(v)) this.draft.time = v;
    if (k === 'title') this.draft.title = clampTitle(v);
    this.paintSheet();
  };
  Alarms.prototype.toggleDay = function (i) {
    if (isNaN(i)) return;
    var idx = this.draft.days.indexOf(i);
    if (idx >= 0) this.draft.days.splice(idx, 1);
    else { this.draft.days.push(i); this.draft.days.sort(); }
    this.paintSheet();
  };
  Alarms.prototype.closeSheet = function () {
    this.el.sheetHost.innerHTML = '';
    this.sheet = null;
    this.editing = null;
    this.draft = null;
  };

  /* ---------------- عمليات ---------------- */
  Alarms.prototype.save = function () {
    if (!this.draft) return;
    if (!validTime(this.draft.time)) { this.toast('اختار وقت صح'); return; }
    var title = clampTitle(this.draft.title) || 'منبه';
    var d = readStore();
    if (this.editing) {
      for (var i = 0; i < d.alarms.length; i++) {
        if (d.alarms[i].id === this.editing) {
          d.alarms[i].time = this.draft.time;
          d.alarms[i].title = title;
          d.alarms[i].days = this.draft.days.slice();
          d.alarms[i].repeat = this.draft.repeat;
          d.alarms[i].repeatLimit = this.draft.repeat ? this.draft.repeatLimit : 0;
        }
      }
      this.toast('اتعدّل المنبه');
    } else {
      var a = normAlarm({
        time: this.draft.time, title: title, days: this.draft.days.slice(),
        repeat: this.draft.repeat, repeatLimit: this.draft.repeatLimit,
        enabled: true, sound: true
      });
      if (a) d.alarms.push(a);
      this.toast('اتضاف المنبه');
    }
    writeStore(d);
    this.closeSheet();
    this.render();
  };
  Alarms.prototype.remove = function (id) {
    if (!id) return;
    var d = readStore();
    d.alarms = d.alarms.filter(function (a) { return a.id !== id; });
    writeStore(d);
    this.toast('اتمسح المنبه');
    this.render();
  };
  /* توست بدون أي مؤقت: عنصر واحد ثابت، بيتغيّر نصه وبيختفي بالـCSS animation */
  Alarms.prototype.toast = function (msg) {
    var el = this.root.querySelector('.sma-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'sma-toast';
      el.innerHTML = '<span></span>';
      this.root.appendChild(el);
    }
    el.firstChild.textContent = msg;
    el.classList.remove('is-show');
    /* إعادة تشغيل الأنيميشن بدون قراءة layout إجباري: تغيير كلاس فقط */
    void el.offsetWidth;
    el.classList.add('is-show');
  };

  /* ---------------- الواجهة العامة ---------------- */
  function mount(root, opts) {
    if (typeof root === 'string') root = document.querySelector(root);
    if (!root) throw new Error('SMAlarms: root مش موجود');
    var inst = new Alarms(root, opts || {});
    return inst.mount();
  }

  var API = {
    version: VERSION,
    storageKey: KEY,
    DAYS: DAYS.slice(),
    notifyTitle: NOTIFY_TITLE,
    mount: mount,
    create: mount,
    /* قراءة/كتابة بدون واجهة */
    list: function () { return readStore().alarms; },
    settings: function () { return readStore().settings; },
    add: function (a) {
      var d = readStore(); var n = normAlarm(a);
      if (!n) return null;
      d.alarms.push(n); writeStore(d); return n;
    },
    update: function (id, patch) {
      var d = readStore();
      for (var i = 0; i < d.alarms.length; i++) {
        if (d.alarms[i].id === id) {
          var merged = normAlarm(Object.assign({}, d.alarms[i], patch || {}, { id: id }));
          if (merged) d.alarms[i] = merged;
          writeStore(d); return d.alarms[i];
        }
      }
      return null;
    },
    remove: function (id) {
      var d = readStore();
      var before = d.alarms.length;
      d.alarms = d.alarms.filter(function (a) { return a.id !== id; });
      writeStore(d);
      return d.alarms.length !== before;
    },
    setEnabled: function (id, on) {
      return API.update(id, { enabled: !!on });
    },
    /* الحسابات — الباني بيستخدمها من المؤقت بتاعه */
    next: function (now) { return nextAlarm(now); },
    nextAt: function (alarm, now) { return nextAt(normAlarm(alarm) || alarm, now || new Date()); },
    due: function (now) { return dueNow(now); },
    payload: function (a) { return payload(a); },
    /* الهوك: الباني بيركّب فيه جدولة الإشعارات بتاعته */
    setBridge: function (b) {
      bridge = (b && typeof b === 'object') ? b : null;
      if (bridge) syncBridge(readStore());
    },
    getBridge: function () { return bridge; },
    onChange: function (fn) {
      if (typeof fn === 'function') listeners.push(fn);
    },
    reset: function () {
      var d = { v: 1, alarms: [], settings: defaults() };
      writeStore(d);
    }
  };

  window.SMAlarms = API;
})(window, document);
