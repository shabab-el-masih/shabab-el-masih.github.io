/* ============================================================
   SMHymns — تبويب الترانيم (موديول مستقل)
   namespace واحد: window.SMHymns
   مفيش MutationObserver، مفيش setInterval، مفيش setTimeout،
   مفيش scrollTo ولا أي تمرير أوتوماتيك.
   ============================================================ */
(function (w, d) {
  'use strict';

  var NS = 'smh';
  var PAGE = 60;                 // كام كارت تتعرض في المرة
  var FAV_KEY = 'smh.favs.v1';
  var SRC_NAME = 'موقع الأنبا تكلا هيمانوت';
  var SRC_URL = 'https://st-takla.org/songs-lyrics';

  var state = {
    data: null,
    root: null,
    mode: 'all',        // all | fav
    q: '',
    shown: PAGE,
    favs: Object.create(null),
    view: 'list',
    openIdx: -1,
    nTitle: null,
    nFirst: null
  };

  var el = {};

  /* ---------- أدوات ---------- */
  function norm(s) {
    if (!s) return '';
    return s
      .replace(/[\u064B-\u0652\u0670\u0640]/g, '')   // تشكيل وتطويل
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ى/g, 'ي')
      .replace(/ؤ/g, 'و')
      .replace(/ئ/g, 'ي')
      .replace(/ة/g, 'ه')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  function loadFavs() {
    var raw = null;
    try { raw = w.localStorage.getItem(FAV_KEY); } catch (e) { raw = null; }
    var out = Object.create(null);
    if (!raw) return out;
    try {
      var arr = JSON.parse(raw);
      if (arr && arr.length) for (var i = 0; i < arr.length; i++) out[arr[i]] = 1;
    } catch (e) {}
    return out;
  }

  function saveFavs() {
    try {
      var arr = [];
      for (var k in state.favs) if (state.favs[k]) arr.push(k);
      w.localStorage.setItem(FAV_KEY, JSON.stringify(arr));
    } catch (e) {}
  }

  function favCount() {
    var n = 0;
    for (var k in state.favs) if (state.favs[k]) n++;
    return n;
  }

  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  function node(tag, cls, txt) {
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  function itemPath(it) { return state.data.prefixes[it[2]] + it[3]; }
  function itemId(it) { return itemPath(it); }       // مسار الترنيمة = معرّف ثابت
  function itemTitle(it) { return it[1]; }
  function itemNum(it) { return it[0]; }
  function itemLetter(it) {
    var L = (state.data.meta && state.data.meta.letters) || [];
    return L[it[4] - 1] || '';
  }
  function srcHref(it) { return 'https://st-takla.org' + itemPath(it); }

  function textOf(idx) {
    var t = state.data.texts;
    if (!t) return null;
    var v = t[idx];
    return (v && v.length) ? v : null;
  }

  function fullTextCount() {
    var n = 0, t = state.data.texts || {};
    for (var k in t) if (t[k] && t[k].length) n++;
    return n;
  }

  /* ---------- الهيدر ---------- */
  function buildListHead() {
    var head = node('div', NS + '-head');

    var top = node('div', NS + '-head-top');
    var title = node('div', NS + '-title', 'الترانيم');
    var count = node('div', NS + '-count');
    count.setAttribute('data-role', 'count');
    top.appendChild(title);
    top.appendChild(count);

    var search = node('div', NS + '-search');
    search.setAttribute('data-role', 'searchbox');
    var ico = node('span', NS + '-search-ico', '🔍');
    var input = d.createElement('input');
    input.type = 'text';
    input.setAttribute('role', 'searchbox');
    input.setAttribute('data-role', 'q');
    input.setAttribute('placeholder', 'دوّر باسم الترنيمة أو أول كلمة');
    input.setAttribute('aria-label', 'بحث في الترانيم');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('enterkeyhint', 'search');
    var clear = node('button', NS + '-clear', '✕');
    clear.type = 'button';
    clear.setAttribute('data-role', 'clear');
    clear.setAttribute('aria-label', 'مسح البحث');
    search.appendChild(ico);
    search.appendChild(input);
    search.appendChild(clear);

    var chips = node('div', NS + '-chips');
    var cAll = node('button', NS + '-chip', 'كل الترانيم');
    cAll.type = 'button';
    cAll.setAttribute('data-role', 'mode-all');
    var cFav = node('button', NS + '-chip');
    cFav.type = 'button';
    cFav.setAttribute('data-role', 'mode-fav');
    cFav.appendChild(d.createTextNode('المفضلة'));
    var cFavN = node('span', NS + '-chip-n', '');
    cFavN.setAttribute('data-role', 'favcount');
    cFav.appendChild(cFavN);
    chips.appendChild(cAll);
    chips.appendChild(cFav);

    head.appendChild(top);
    head.appendChild(search);
    head.appendChild(chips);

    input.addEventListener('input', function () {
      state.q = input.value;
      state.shown = PAGE;
      search.setAttribute('data-filled', input.value ? '1' : '0');
      renderGrid();
      renderCount();
    });
    clear.addEventListener('click', function () {
      input.value = '';
      state.q = '';
      state.shown = PAGE;
      search.setAttribute('data-filled', '0');
      renderGrid();
      renderCount();
      input.focus();
    });
    cAll.addEventListener('click', function () { setMode('all'); });
    cFav.addEventListener('click', function () { setMode('fav'); });

    el.input = input;
    el.search = search;
    return head;
  }

  function buildHymnHead() {
    var head = node('div', NS + '-hymn-head');
    var back = node('button', NS + '-back', '›');
    back.type = 'button';
    back.setAttribute('data-role', 'back');
    back.setAttribute('aria-label', 'رجوع لقايمة الترانيم');
    back.addEventListener('click', backToList);

    var titles = node('div', NS + '-hymn-titles');
    var t = node('div', NS + '-hymn-title');
    t.setAttribute('data-role', 'hymntitle');
    var sub = node('div', NS + '-hymn-sub');
    sub.setAttribute('data-role', 'hymnsub');
    titles.appendChild(t);
    titles.appendChild(sub);

    head.appendChild(back);
    head.appendChild(titles);
    el.hymnTitle = t;
    el.hymnSub = sub;
    return head;
  }

  /* ---------- القايمة ---------- */
  function matches(i) {
    var it = state.data.items[i];
    if (state.mode === 'fav' && !state.favs[itemId(it)]) return false;
    if (!state.q) return true;
    var q = state.nq;
    return state.nTitle[i].indexOf(q) !== -1;
  }

  function filtered() {
    var out = [];
    var n = state.data.items.length;
    state.nq = norm(state.q);
    for (var i = 0; i < n; i++) if (matches(i)) out.push(i);
    return out;
  }

  function card(i) {
    var it = state.data.items[i];
    var c = node('div', NS + '-card');
    c.setAttribute('data-open', '1');
    c.setAttribute('role', 'button');
    c.setAttribute('tabindex', '0');
    c.setAttribute('data-idx', String(i));

    var num = node('span', NS + '-card-num', '#' + itemNum(it));
    num.title = 'رقم الترانيمة في فهرس الأنبا تكلا';

    var t = node('div', NS + '-card-title', itemTitle(it));

    var foot = node('div', NS + '-card-foot');
    foot.appendChild(num);

    var fav = node('button', NS + '-fav', '♥');
    fav.type = 'button';
    fav.setAttribute('data-role', 'fav');
    fav.setAttribute('aria-label', 'ضيف للمفضلة');
    fav.setAttribute('aria-pressed', state.favs[itemId(it)] ? 'true' : 'false');
    fav.addEventListener('click', function (ev) {
      ev.stopPropagation();
      toggleFav(itemId(it), fav);
    });

    c.appendChild(fav);
    c.appendChild(t);
    c.appendChild(foot);

    c.addEventListener('click', function () { openHymn(i); });
    c.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); openHymn(i); }
    });
    return c;
  }

  function toggleFav(id, btn) {
    if (state.favs[id]) delete state.favs[id]; else state.favs[id] = 1;
    saveFavs();
    var on = state.favs[id] ? 'true' : 'false';
    btn.setAttribute('aria-pressed', on);
    renderFavCount();
    if (state.mode === 'fav') renderGrid();
  }

  function renderFavCount() {
    var n = favCount();
    var chip = el.root.querySelector('[data-role="favcount"]');
    if (chip) chip.textContent = n ? ' (' + n + ')' : '';
    var btns = el.root.querySelectorAll('[data-role="fav"]');
    for (var i = 0; i < btns.length; i++) {
      var cardEl = btns[i].parentNode;
      var idx = parseInt(cardEl.getAttribute('data-idx'), 10);
      var it = state.data.items[idx];
      if (it) btns[i].setAttribute('aria-pressed', state.favs[itemId(it)] ? 'true' : 'false');
    }
  }

  function renderCount() {
    var c = el.root.querySelector('[data-role="count"]');
    if (!c) return;
    var list = state.lastFiltered || [];
    if (state.mode === 'fav') {
      c.textContent = fmt(list.length) + ' في المفضلة';
    } else if (state.q) {
      c.textContent = fmt(list.length) + ' نتيجة';
    } else {
      c.textContent = fmt(state.data.items.length) + ' ترنيمة';
    }
    var a = el.root.querySelector('[data-role="mode-all"]');
    var f = el.root.querySelector('[data-role="mode-fav"]');
    if (a) a.setAttribute('aria-pressed', state.mode === 'all' ? 'true' : 'false');
    if (f) f.setAttribute('aria-pressed', state.mode === 'fav' ? 'true' : 'false');
  }

  function renderGrid() {
    var list = filtered();
    state.lastFiltered = list;

    var body = node('div', NS + '-body');
    body.setAttribute('data-role', 'body');

    if (!list.length) {
      var empty = node('div', NS + '-empty');
      var b = node('b', null, state.mode === 'fav' ? 'المفضلة لسه فاضية' : 'مفيش ترنيمة بالاسم ده');
      empty.appendChild(b);
      empty.appendChild(d.createTextNode(
        state.mode === 'fav'
          ? 'دوس على القلب ♥ في أي ترنيمة وهتلاقيها هنا.'
          : 'جرّب تكتب أول كلمة من الترنيمة، أو دوّر بحرف أقل.'
      ));
      body.appendChild(empty);
      swapBody(body);
      return;
    }

    var grid = node('div', NS + '-grid');
    var upto = Math.min(list.length, state.shown);
    var frag = d.createDocumentFragment();
    for (var i = 0; i < upto; i++) frag.appendChild(card(list[i]));
    grid.appendChild(frag);
    body.appendChild(grid);

    if (list.length > upto) {
      var more = node('button', NS + '-more', 'شوف كمان ' + Math.min(PAGE, list.length - upto));
      more.type = 'button';
      more.setAttribute('data-role', 'more');
      more.addEventListener('click', function () {
        state.shown += PAGE;
        renderGrid();
      });
      body.appendChild(more);
    }

    var note = node('div', NS + '-src-note');
    note.appendChild(d.createTextNode('الأسماء والنصوص من ' + SRC_NAME + '. '));
    var full = fullTextCount();
    note.appendChild(d.createTextNode('النص الكامل محفوظ لـ ' + fmt(full) + ' ترنيمة، والباقي بيوصلك لصفحة المصدر. '));
    var a = node('a', null, 'افتح فهرس المصدر');
    a.href = SRC_URL;
    a.target = '_blank';
    a.rel = 'noopener';
    note.appendChild(a);
    body.appendChild(note);

    swapBody(body);
  }

  function swapBody(newBody) {
    var old = el.root.querySelector('[data-role="body"]');
    if (old) el.root.replaceChild(newBody, old);
    else el.root.insertBefore(newBody, el.foot);
    el.body = newBody;
    renderCount();
  }

  function setMode(m) {
    state.mode = m;
    state.shown = PAGE;
    renderGrid();
  }

  /* ---------- صفحة الترنيمة ---------- */
  function openHymn(i) {
    var it = state.data.items[i];
    state.scrollPos = el.body ? el.body.scrollTop : 0;
    state.view = 'hymn';
    state.openIdx = i;

    el.listHead.classList.add(NS + '-hidden');
    el.hymnHead.classList.remove(NS + '-hidden');
    el.hymnTitle.textContent = itemTitle(it);
    var letter = itemLetter(it);
    el.hymnSub.textContent = (letter ? 'حرف ' + letter + ' · ' : '') + 'رقم ' + itemNum(it) + ' في فهرس الأنبا تكلا';

    var body = node('div', NS + '-body');
    body.setAttribute('data-role', 'body');

    var st = textOf(i);
    if (st) {
      var wrap = node('div', NS + '-text');
      for (var s = 0; s < st.length; s++) {
        var p = node('div', NS + '-stanza');
        for (var l = 0; l < st[s].length; l++) p.appendChild(node('div', NS + '-line', st[s][l]));
        wrap.appendChild(p);
      }
      body.appendChild(wrap);
      var srcNote = node('div', NS + '-src-note');
      srcNote.appendChild(d.createTextNode('المصدر: ' + SRC_NAME + ' — منقول حرفيًا من صفحة الترنيمة. '));
      var sl = node('a', null, 'صفحة المصدر');
      sl.href = srcHref(it); sl.target = '_blank'; sl.rel = 'noopener';
      srcNote.appendChild(sl);
      body.appendChild(srcNote);
    } else {
      var note = node('div', NS + '-note');
      note.appendChild(node('b', null, 'النص على موقع الأنبا تكلا'));
      note.appendChild(d.createTextNode('الترنيمة دي موجودة في الفهرس باسمها ورقمها، ونصها الكامل مش محفوظ في النسخة دي عشان الحجم. تقدر تفتح النص من موقع المصدر بالزرار اللي تحت.'));
      body.appendChild(note);
    }
    swapBody(body);

    renderFoot();
  }

  function renderFoot() {
    var foot = el.foot;
    foot.innerHTML = '';
    foot.classList.remove(NS + '-hidden');
    var i = state.openIdx;
    var it = state.data.items[i];

    var fav = node('button', NS + '-btn');
    fav.type = 'button';
    fav.setAttribute('data-role', 'fav');
    fav.setAttribute('aria-pressed', state.favs[itemId(it)] ? 'true' : 'false');
    fav.appendChild(d.createTextNode('♥ '));
    fav.appendChild(d.createTextNode(state.favs[itemId(it)] ? 'في المفضلة' : 'المفضلة'));
    fav.addEventListener('click', function () {
      if (state.favs[itemId(it)]) delete state.favs[itemId(it)]; else state.favs[itemId(it)] = 1;
      saveFavs();
      renderFavCount();
      renderFoot();
    });

    var src = node('a', NS + '-btn ' + NS + '-btn-primary', 'افتح النص من المصدر');
    src.href = srcHref(it);
    src.target = '_blank';
    src.rel = 'noopener';

    foot.appendChild(fav);
    foot.appendChild(src);
  }

  function backToList() {
    state.view = 'list';
    el.hymnHead.classList.add(NS + '-hidden');
    el.listHead.classList.remove(NS + '-hidden');
    el.foot.classList.add(NS + '-hidden');
    renderGrid();
    /* رجوع لمكان القايمة اللي كان المستخدم واقف عنده — مش تمرير أوتوماتيك */
    if (el.body && state.scrollPos) el.body.scrollTop = state.scrollPos;
  }

  /* ---------- التركيب ---------- */
  function mount(rootEl, opts) {
    opts = opts || {};
    var data = opts.data || w.SMH_DATA;
    if (!data || !data.items) throw new Error('SMHymns: مفيش بيانات');

    state.data = data;
    state.root = rootEl;
    state.mode = 'all';
    state.q = '';
    state.shown = PAGE;
    state.view = 'list';
    state.openIdx = -1;
    state.favs = loadFavs();

    var n = data.items.length;
    state.nTitle = new Array(n);
    for (var i = 0; i < n; i++) {
      state.nTitle[i] = norm(data.items[i][1]);
    }

    el.root = rootEl;
    rootEl.classList.add(NS);
    rootEl.innerHTML = '';

    el.listHead = buildListHead();
    el.hymnHead = buildHymnHead();
    el.hymnHead.classList.add(NS + '-hidden');
    el.foot = node('div', NS + '-foot');
    el.foot.classList.add(NS + '-hidden');

    rootEl.appendChild(el.listHead);
    rootEl.appendChild(el.hymnHead);
    rootEl.appendChild(el.foot);

    renderGrid();
    renderFavCount();
    setNight(!!opts.night);

    state.onKey = function (ev) {
      if (ev.key === 'Escape' && state.view === 'hymn') backToList();
    };
    d.addEventListener('keydown', state.onKey);
    return api;
  }

  function setNight(on) {
    if (on) d.documentElement.classList.add(NS + '-night');
    else d.documentElement.classList.remove(NS + '-night');
  }

  function destroy() {
    if (state.onKey) d.removeEventListener('keydown', state.onKey);
    if (el.root) { el.root.innerHTML = ''; el.root.classList.remove(NS); }
    state.data = null;
    el = {};
  }

  var api = {
    mount: mount,
    setNight: setNight,
    destroy: destroy,
    version: '1.0.0',
    _state: state
  };

  w.SMHymns = api;
})(window, document);
