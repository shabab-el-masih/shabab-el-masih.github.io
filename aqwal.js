/* ==========================================================================
   الأقوال اليومية — المنطق
   Namespace: window.SM_AQWAL  (مفيش أي متغير عام تاني)

   قواعد ثابتة في الموديول ده:
   - صفر timers: مفيش setTimeout / setInterval / requestAnimationFrame.
   - صفر observers: مفيش MutationObserver / ResizeObserver / IntersectionObserver.
   - صفر scroll برمجي: مفيش scrollTo / scrollIntoView / scrollTop = ... .
   - التحديث كله بيغيّر نصوص جوه حاويات ارتفاعها محجوز → صفر layout shift.
   - مفيش مكتبات خارجية ومفيش خطوط ويب.
   ========================================================================== */
(function (window, document) {
  'use strict';

  var DATA = window.SM_AQWAL_DATA || null;
  var VERSION = 'aq-1.0.0';

  var AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];

  function ar(n) {
    var s = String(n), out = '', i;
    for (i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      out += (c >= '0' && c <= '9') ? AR_DIGITS[+c] : c;
    }
    return out;
  }

  function daysInYear(y) {
    return ((y % 4 === 0 && y % 100 !== 0) || y % 400 === 0) ? 366 : 365;
  }

  function todayDayNumber() {
    var now = new Date();
    var start = new Date(now.getFullYear(), 0, 1);
    var diff = Math.floor((now - start) / 86400000);
    var d = diff + 1;
    if (d > 366) { d = 366; }
    if (d < 1) { d = 1; }
    return d;
  }

  function total() { return (DATA && DATA.total) || 366; }

  function entryFor(day) {
    if (!DATA || !DATA.days) { return null; }
    var e = DATA.days[day - 1];
    return e || null;
  }

  var state = { day: 1, mounted: false };
  var el = {};
  var chipFor = {};

  function setText(node, txt) {
    if (node && node.textContent !== txt) { node.textContent = txt; }
  }

  /* سطر المصدر: نص عادي، أو لينك لصفحة المصدر لو الداتا فيها لينكات. */
  function setSrc(txt, url) {
    var node = el.srcText;
    if (!node) { return; }
    if (node.getAttribute('data-url') === (url || '')) {
      if (node.textContent !== txt) { node.textContent = txt; }
      return;
    }
    node.setAttribute('data-url', url || '');
    node.textContent = '';
    if (url) {
      var a = document.createElement('a');
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.textContent = txt;
      a.title = 'افتح صفحة المصدر';
      node.appendChild(a);
      var mark = document.createElement('span');
      mark.className = 'sm-aq-srcMark';
      mark.setAttribute('aria-hidden', 'true');
      mark.textContent = ' ↗';
      node.appendChild(mark);
    } else {
      node.textContent = txt;
    }
  }

  var lastMarked = 0;

  function markChip(day) {
    if (lastMarked && chipFor[lastMarked]) {
      chipFor[lastMarked].setAttribute('aria-current', 'false');
    }
    if (chipFor[day]) { chipFor[day].setAttribute('aria-current', 'true'); }
    lastMarked = day;
  }

  /* العنصر بيتستبدل بدل ما نغيّر نصه: كده أي نص طويل يبدأ من أول سطر
     لوحده، من غير أي scroll برمجي (مفيش scrollTop / scrollTo خالص). */
  function swapQuote(text, empty) {
    var node = make('blockquote', 'sm-aq-quote', text);
    if (!empty) { node.setAttribute('cite', el.citeValue || ''); }
    el.quoteWrap.replaceChild(node, el.quote);
    el.quote = node;
  }

  function render() {
    if (!state.mounted) { return; }
    var day = state.day;
    var e = entryFor(day);
    var empty = !e;

    el.card.setAttribute('data-empty', empty ? '1' : '0');
    setText(el.dayPill, 'اليوم ' + ar(day));
    setText(el.dayOf, ar(day) + ' / ' + ar(total()));

    if (empty) {
      el.citeValue = '';
      swapQuote('اليوم ده لسه من غير قول موثّق', true);
      setText(el.by, '— مش هنألّف كلام');
      setSrc('المصدر: لسه مفيش', null);
      setText(el.collLabel, '');
      setText(el.collText, 'عايزين قول من كتاب أو من أب من الآباء، وبعدها ننزّله هنا.');
    } else {
      el.citeValue = e.s;
      swapQuote(e.q, false);
      setText(el.by, '— ' + e.f);
      setSrc('المصدر: ' + (e.s || 'صفحة المصدر'), e.u);
      setText(el.collLabel, 'بالمصري: ');
      setText(el.collText, e.c);
    }

    markChip(day);
    el.card.setAttribute('aria-label',
      'قول اليوم ' + ar(day) + ' من ' + ar(total()) +
      (empty ? ' — اليوم ده لسه من غير قول موثّق' : ' — ' + e.f));
  }

  function go(day) {
    var t = total();
    var d = Math.round(Number(day));
    if (!isFinite(d)) { return state.day; }
    while (d < 1) { d += t; }
    while (d > t) { d -= t; }
    if (d === state.day && state.mounted) { return d; }
    state.day = d;
    render();
    return d;
  }

  function next() { return go(state.day + 1); }
  function prev() { return go(state.day - 1); }
  function today() { return go(todayDayNumber()); }

  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) { n.className = cls; }
    if (text != null) { n.textContent = text; }
    return n;
  }

  function build(container) {
    container.textContent = '';
    container.className = container.className.indexOf('sm-aq') >= 0
      ? container.className : (container.className + ' sm-aq').trim();

    /* الهيدر */
    var head = make('div', 'sm-aq-head');
    head.appendChild(make('h1', 'sm-aq-h1', 'أقوال اليوم'));
    head.appendChild(make('p', 'sm-aq-sub', 'قول واحد كل يوم من كتب وآباء الكنيسة'));
    container.appendChild(head);

    /* الكارت */
    var card = make('section', 'sm-aq-card');
    card.setAttribute('role', 'region');
    card.setAttribute('aria-live', 'polite');
    card.setAttribute('data-empty', '0');

    var top = make('div', 'sm-aq-cardTop');
    var pill = make('span', 'sm-aq-dayPill', 'اليوم ١');
    var dayOf = make('span', 'sm-aq-dayOf', '١ / ٣٦٦');
    dayOf.setAttribute('dir','ltr');
    top.appendChild(pill);
    top.appendChild(dayOf);

    var quoteWrap = make('div', 'sm-aq-quoteWrap');
    var quote = make('blockquote', 'sm-aq-quote', '');
    quoteWrap.appendChild(quote);
    var by = make('div', 'sm-aq-by', '');
    var src = make('div', 'sm-aq-src');
    var srcText = make('div', 'sm-aq-srcText', '');
    src.appendChild(srcText);

    var coll = make('div', 'sm-aq-coll');
    var collText = make('div', 'sm-aq-collText');
    var collLabel = make('b', '', '');
    var collBody = make('span', '', '');
    collText.appendChild(collLabel);
    collText.appendChild(collBody);
    coll.appendChild(collText);

    card.appendChild(top);
    card.appendChild(quoteWrap);
    card.appendChild(by);
    card.appendChild(src);
    card.appendChild(coll);
    container.appendChild(card);

    /* الناف */
    var nav = make('nav', 'sm-aq-nav');
    nav.setAttribute('aria-label', 'التنقّل بين أيام السنة');
    var bPrev = make('button', 'sm-aq-btn', 'اللي فات');
    bPrev.type = 'button';
    bPrev.setAttribute('aria-label', 'اليوم اللي فات');
    var bToday = make('button', 'sm-aq-btn sm-aq-btn--today', 'النهاردة');
    bToday.type = 'button';
    var bNext = make('button', 'sm-aq-btn', 'اللي جاي');
    bNext.type = 'button';
    bNext.setAttribute('aria-label', 'اليوم اللي جاي');
    nav.appendChild(bPrev);
    nav.appendChild(bToday);
    nav.appendChild(bNext);
    container.appendChild(nav);

    /* الأرشيف */
    var arch = make('section', 'sm-aq-arch');
    var archHead = make('div', 'sm-aq-archHead');
    var archTitle = make('b', '', 'الأرشيف — ' + ar(total()) + ' يوم');
    var archCount = make('span', '', '');
    archHead.appendChild(archTitle);
    archHead.appendChild(archCount);
    arch.appendChild(archHead);

    var grid = make('div', 'sm-aq-grid');
    grid.setAttribute('role', 'group');
    grid.setAttribute('aria-label', 'أيام السنة');
    var frag = document.createDocumentFragment();
    var filled = 0;
    for (var d = 1; d <= total(); d++) {
      var has = !!entryFor(d);
      if (has) { filled++; }
      var chip = make('button', 'sm-aq-chip', ar(d));
      chip.type = 'button';
      chip.setAttribute('data-day', String(d));
      chip.setAttribute('data-empty', has ? '0' : '1');
      chip.setAttribute('aria-current', 'false');
      chip.setAttribute('aria-label', 'يوم ' + ar(d) + (has ? ' — فيه قول' : ' — لسه من غير قول'));
      chipFor[d] = chip;
      frag.appendChild(chip);
    }
    grid.appendChild(frag);
    arch.appendChild(grid);
    container.appendChild(arch);

    /* سطر التنبيه */
    var missing = total() - filled;
    var noteText;
    if (missing > 0) {
      noteText = ar(filled) + ' قول موثّق جاهز، و' + ar(missing) + ' يوم لسه من غير قول. ' +
        'مفيش كلام متألّف: كل قول لازم يبقى له كتاب أو أب أو آية.';
      setText(archCount, ar(filled) + ' فيهم قول · ' + ar(missing) + ' فاضي');
    } else {
      noteText = ar(filled) + ' يوم كلهم فيهم قول موثّق من ' + ar(DATA.fathers) + ' أب. ' +
        'مفيش كلام متألّف — كل قول له مصدره، و' + ar(DATA.withUrl || 0) + ' قول معاهم لينك صفحة المصدر.';
      setText(archCount, ar(filled) + ' يوم · كلهم فيهم قول');
    }
    var note = make('p', 'sm-aq-note', noteText);
    container.appendChild(note);

    el = {
      root: container, card: card, quoteWrap: quoteWrap, quote: quote,
      by: by, src: src, srcText: srcText, coll: coll, collLabel: collLabel, collText: collBody,
      dayPill: pill, dayOf: dayOf, grid: grid, archCount: archCount,
      citeValue: ''
    };

    /* الأحداث — مستمعين ثابتين، مفيش timers */
    bPrev.addEventListener('click', function () { prev(); });
    bNext.addEventListener('click', function () { next(); });
    bToday.addEventListener('click', function () { today(); });

    grid.addEventListener('click', function (ev) {
      var t = ev.target;
      while (t && t !== grid && !t.getAttribute('data-day')) { t = t.parentNode; }
      if (t && t !== grid) { go(+t.getAttribute('data-day')); }
    });

    container.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowLeft') { next(); ev.preventDefault(); }
      else if (ev.key === 'ArrowRight') { prev(); ev.preventDefault(); }
      else if (ev.key === 'Home') { go(1); ev.preventDefault(); }
      else if (ev.key === 'End') { go(total()); ev.preventDefault(); }
    });

    state.mounted = true;
    state.day = todayDayNumber();
    render();
  }

  function mount(container) {
    var root = container || document.getElementById('sm-aq');
    if (!root) { return null; }
    if (!DATA) {
      root.textContent = 'داتا الأقوال مش محمّلة (aqwal-data.js).';
      return null;
    }
    build(root);
    return api;
  }

  var api = {
    version: VERSION,
    mount: mount,
    go: go,
    next: next,
    prev: prev,
    today: today,
    getDay: function () { return state.day; },
    stats: function () {
      return DATA
        ? { total: DATA.total, filled: DATA.filled, missing: DATA.missing,
            fathers: DATA.fathers, sources: DATA.sources, version: DATA.v }
        : null;
    }
  };

  window.SM_AQWAL = api;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { mount(); }, { once: true });
  } else {
    mount();
  }
})(window, document);
