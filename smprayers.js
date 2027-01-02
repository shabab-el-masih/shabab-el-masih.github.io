/* SMPrayers — شاشة الصلوات السهمية | namespace واحد | بدون مكتبات خارجية
   مفيش مراقب DOM، مفيش مؤقتات متكررة، مفيش سكرول برمجي. الانتقال بالتحويل (transform) بس.
   الهوكس: SMPrayers.setData(arr) · SMPrayers.setAudio(fn) */
(function (w) {
  'use strict';
  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n); }   // أرقام لاتينية: الصفر العربي بيتقري كنقطة
  var D = { prefix: 'يا ربي يسوع المسيح', repeat: 2, theme: 'day', key: 'smp.v1' };
  var S = { items: [], audio: null, repeat: D.repeat, index: 0, counts: [], theme: D.theme,
            el: null, ui: null, audioEl: null, playing: -1, run: 0, runs: {}, mounted: false };

  function load() { try { return JSON.parse(localStorage.getItem(D.key) || 'null'); } catch (e) { return null; } }
  function save() {
    try { localStorage.setItem(D.key, JSON.stringify({ counts: S.counts, repeat: S.repeat, theme: S.theme, index: S.index })); } catch (e) {}
  }
  function emit() {
    try { S.el.dispatchEvent(new CustomEvent('smp:change', { detail: SMPrayers.getState() })); } catch (e) {}
  }
  function said() { var n = 0; for (var i = 0; i < S.counts.length; i++) { if (S.counts[i] > 0) n++; } return n; }

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;   // نص الصلاة بيتحط كـtextContent، مش HTML
    return e;
  }

  function build(root) {
    root.className = 'smp-root';
    root.setAttribute('dir', 'rtl');
    root.setAttribute('data-theme', S.theme);

    var head = el('div', 'smp-head');
    var row = el('div', 'smp-head-row');
    var count = el('div', 'smp-count');
    var tools = el('div', 'smp-tools');
    var bRep = el('button', 'smp-btn', 'التكرار: ×' + ar(S.repeat));
    bRep.type = 'button'; bRep.setAttribute('data-rep', '1');
    var bTheme = el('button', 'smp-btn', S.theme === 'night' ? 'نهار' : 'ليل');
    bTheme.type = 'button'; bTheme.setAttribute('data-theme-btn', '1'); bTheme.title = 'الوضع الليلي';
    tools.appendChild(bRep); tools.appendChild(bTheme);
    row.appendChild(count); row.appendChild(tools);
    var bar = el('div', 'smp-bar'); var fill = el('i');
    bar.appendChild(fill); head.appendChild(row); head.appendChild(bar);

    var vp = el('div', 'smp-viewport');
    var strip = el('div', 'smp-strip');
    vp.appendChild(strip);

    var nav = el('div', 'smp-nav');
    var bPrev = el('button', 'smp-btn', '⟶ السابقة'); bPrev.type = 'button';
    var bNext = el('button', 'smp-btn', 'التالية ⟵'); bNext.type = 'button';
    nav.appendChild(bPrev); nav.appendChild(bNext);

    var note = el('div', 'smp-note', '');

    root.textContent = '';
    root.appendChild(head); root.appendChild(vp); root.appendChild(nav); root.appendChild(note);

    strip.addEventListener('click', onStripClick);
    w.addEventListener('resize', function () { fit(); measure(); });   // مش مراقب DOM ومش مؤقت: بيقيس عند تغيير المقاس بس
    S.ui = { count: count, fill: fill, rep: bRep, theme: bTheme, vp: vp, strip: strip, note: note,
             head: head, nav: nav };
    bRep.addEventListener('click', function () { SMPrayers.setRepeat(S.repeat === 2 ? 1 : 2); });
    bTheme.addEventListener('click', function () { SMPrayers.setTheme(S.theme === 'night' ? 'day' : 'night'); });
    bPrev.addEventListener('click', function () { SMPrayers.go(S.index - 1); });
    bNext.addEventListener('click', function () { SMPrayers.go(S.index + 1); });
  }

  function render() {
    var strip = S.ui.strip, i, c, row, num, tools, chip, spk, pre, txt;
    strip.textContent = '';
    for (i = 0; i < S.items.length; i++) {
      c = el('div', 'smp-card'); c.setAttribute('data-i', String(i));
      row = el('div', 'smp-card-row');
      num = el('span', 'smp-num', ar(i + 1));
      tools = el('div', 'smp-card-tools');
      chip = el('span', 'smp-chip', ar(S.counts[i] || 0));
      spk = el('button', 'smp-spk', '🔊'); spk.type = 'button';
      spk.setAttribute('aria-label', 'اسمع الصلاة ' + ar(i + 1));
      tools.appendChild(chip); tools.appendChild(spk);
      row.appendChild(num); row.appendChild(tools);
      txt = el('div', 'smp-text');
      txt.appendChild(el('span', 'smp-prefix', D.prefix + ' '));
      txt.appendChild(document.createTextNode(S.items[i]));
      c.appendChild(row); c.appendChild(txt);
      strip.appendChild(c);
    }
    S.counts = S.counts.slice(0, S.items.length);
    while (S.counts.length < S.items.length) S.counts.push(0);
    fit();
    measure();
    paint();
    layout(false);
  }

  // بيحسب كام كارت كامل بيدخل في المساحة، ويوزّع الطول عليهم بالتساوي — مفيش كارت مقطوع ولا مساحة ضايعة
  function fit() {
    if (!S.ui || !S.ui.strip.firstElementChild) return;
    var root = S.el, cs = getComputedStyle(root);
    var pad = (parseFloat(cs.paddingTop) || 0) + (parseFloat(cs.paddingBottom) || 0);
    var g = parseFloat(cs.rowGap) || 10;
    var headH = S.ui.head.offsetHeight, navH = S.ui.nav.offsetHeight, noteH = S.ui.note.offsetHeight;
    var H = root.clientHeight || w.innerHeight || 640;
    var avail = H - pad - headH - navH - noteH - g * 3;
    var ccs = getComputedStyle(S.ui.strip.firstElementChild);
    var gap = parseFloat(ccs.marginBottom) || 12;
    var n = Math.round((avail + gap) / (180 + gap));
    if (!isFinite(n) || n < 1) n = 1;
    if (n > 3) n = 3;
    if (S.items.length && n > S.items.length) n = S.items.length;
    var cardH = Math.floor((avail - (n - 1) * gap) / n);
    if (cardH > 210) cardH = 210;
    if (cardH < 150) cardH = 150;
    root.style.setProperty('--smp-visible', String(n));
    root.style.setProperty('--smp-card-h', cardH + 'px');
    S.ui.vp.style.flex = '0 0 ' + (n * cardH + (n - 1) * gap) + 'px';
  }

  function measure() {
    var cards = S.ui.strip.children, i, t;
    for (i = 0; i < cards.length; i++) {
      t = cards[i].querySelector('.smp-text');
      t.setAttribute('data-overflow', t.scrollHeight - t.clientHeight > 8 ? '1' : '0');
    }
  }

  function paint() {
    var cards = S.ui.strip.children, i, s = said(), n = S.items.length;
    for (i = 0; i < cards.length; i++) {
      cards[i].setAttribute('data-active', i === S.index ? '1' : '0');
      var chip = cards[i].querySelector('.smp-chip');
      chip.textContent = ar(S.counts[i] || 0);
      chip.setAttribute('data-done', S.counts[i] > 0 ? '1' : '0');
      cards[i].querySelector('.smp-spk').setAttribute('data-playing', S.playing === i ? '1' : '0');
    }
    S.ui.count.innerHTML = '';
    if (n && s >= n) {
      S.ui.count.appendChild(el('span', '', 'خلصت الـ' + ar(n) + ' كلهم ✅'));
    } else {
      S.ui.count.appendChild(el('span', '', 'اتقالت '));
      S.ui.count.appendChild(el('b', '', ar(s)));
      S.ui.count.appendChild(el('span', '', ' من ' + ar(n)));
    }
    S.ui.fill.style.width = (n ? Math.round(s / n * 100) : 0) + '%';
    S.ui.rep.textContent = 'التكرار: ×' + ar(S.repeat);
    S.ui.rep.setAttribute('aria-pressed', S.repeat === 2 ? 'true' : 'false');
    S.ui.theme.textContent = S.theme === 'night' ? 'نهار' : 'ليل';
    S.ui.theme.setAttribute('aria-pressed', S.theme === 'night' ? 'true' : 'false');
    S.el.setAttribute('data-theme', S.theme);
    emit();
  }

  function step() {
    var cs = getComputedStyle(S.ui.strip.firstElementChild || S.ui.strip);
    var h = parseFloat(cs.height) || 180;
    var mb = parseFloat(cs.marginBottom) || 12;
    return h + mb;
  }
  function layout(anim) {
    S.ui.strip.style.transition = anim ? '' : 'none';
    S.ui.strip.style.transform = 'translate3d(0,' + (-S.index * step()) + 'px,0)';
    if (!anim) { void S.ui.strip.offsetHeight; S.ui.strip.style.transition = ''; }
  }

  function onStripClick(e) {
    var spk = e.target.closest('.smp-spk');
    var card = e.target.closest('.smp-card');
    if (!card) return;
    var i = +card.getAttribute('data-i');
    if (spk) { SMPrayers.play(i); return; }
    SMPrayers.count(i);            // دوس على الصلاة نفسها = عدّ صامت
    if (i !== S.index) SMPrayers.go(i);
  }

  function stopAudio() {
    if (S.audioEl) { try { S.audioEl.onended = null; S.audioEl.pause(); S.audioEl.currentTime = 0; } catch (e) {} }
    S.audioEl = null; S.playing = -1;
  }

  function startPlay(i) {
    var token = ++S.run;
    var src = S.audio ? S.audio(S.items[i], i) : null;
    if (src && typeof src.then === 'function') {
      src.then(function (v) { if (token === S.run) run(v, i, token); });
      return;
    }
    run(src, i, token);
  }

  function run(src, i, token) {
    stopAudio();
    if (!src) { done(i, token); return; }           // مفيش صوت متاح: عدّ وانتقل
    var a = (typeof src === 'string') ? new Audio(src) : src;
    S.audioEl = a; S.playing = i;
    a.onended = function () { if (token === S.run) done(i, token); };
    a.onerror = function () { if (token === S.run) done(i, token); };
    paint();
    var p = a.play();
    if (p && typeof p.catch === 'function') { p.catch(function () { if (token === S.run) done(i, token); }); }
  }

  function done(i, token) {
    if (token !== S.run) return;
    S.runs[i] = (S.runs[i] || 0) + 1;          // تشغيل كامل = عدّة واحدة
    SMPrayers.count(i);
    if (S.runs[i] < S.repeat) { startPlay(i); return; }
    S.runs[i] = 0;
    S.playing = -1; paint();
    if (i < S.items.length - 1) SMPrayers.go(i + 1, true);
  }

  var API = {
    mount: function (target, opts) {
      var root = (typeof target === 'string') ? document.querySelector(target) : target;
      if (!root) return null;
      opts = opts || {};
      if (opts.prefix) D.prefix = opts.prefix;
      S.el = root;
      var st = load();
      if (st && opts.persist !== false) {
        S.counts = (st.counts || []).slice(); S.repeat = st.repeat === 1 ? 1 : 2;
        S.theme = st.theme === 'night' ? 'night' : 'day'; S.index = st.index || 0;
      }
      if (opts.theme) S.theme = opts.theme;
      if (opts.repeat) S.repeat = opts.repeat === 1 ? 1 : 2;
      if (opts.start != null) S.index = Math.max(0, parseInt(opts.start, 10) || 0);
      if (opts.persist === false) D.key = 'smp.nopersist';
      build(root);
      S.mounted = true;
      if (opts.data) API.setData(opts.data);
      if (opts.audio) API.setAudio(opts.audio);
      return API;
    },
    setData: function (arr) {
      S.items = (arr || []).map(function (x) { return (typeof x === 'string') ? x : (x && (x.text || x.tail)) || ''; });
      if (!S.mounted) return API;
      if (S.index > S.items.length - 1) S.index = Math.max(0, S.items.length - 1);
      S.counts = S.counts.slice(0, S.items.length);
      while (S.counts.length < S.items.length) S.counts.push(0);
      render();
      return API;
    },
    setAudio: function (fn) { S.audio = (typeof fn === 'function') ? fn : null; return API; },
    setRepeat: function (n) { S.repeat = (n === 1) ? 1 : 2; paint(); save(); return API; },
    setTheme: function (t) { S.theme = (t === 'night') ? 'night' : 'day'; paint(); save(); return API; },
    go: function (i, auto) {
      var n = S.items.length; if (!n) return API;
      S.index = Math.max(0, Math.min(n - 1, i));
      paint(); layout(true); save();
      if (auto && S.ui) S.ui.note.textContent = '';
      return API;
    },
    count: function (i) {
      if (!S.items[i]) return API;
      S.counts[i] = (S.counts[i] || 0) + 1;
      paint(); save();
      return API;
    },
    play: function (i) {
      if (!S.items[i]) return API;
      S.runs = S.runs || {};
      S.runs[i] = 0;
      startPlay(i);
      return API;
    },
    reset: function () {
      for (var i = 0; i < S.counts.length; i++) S.counts[i] = 0;
      S.index = 0; paint(); layout(true); save();
      return API;
    },
    getState: function () {
      return { count: said(), total: S.items.length, index: S.index, repeat: S.repeat,
               theme: S.theme, counts: S.counts.slice() };
    }
  };
  w.SMPrayers = API;
})(window);
