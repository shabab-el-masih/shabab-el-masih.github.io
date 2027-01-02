/* ============================================================
   stories.js — تبويب «حكايات القديسين»  |  window.SMStory
   ------------------------------------------------------------
   مفيش مكتبات خارجية. مفيش MutationObserver. مفيش setInterval.
   مفيش setTimeout. مفيش scrollTo / scrollIntoView / auto-scroll.
   مفيش أي مؤقت ولا مراقب — كل حاجة بتحصل برد فعل على كليك بس.
   ------------------------------------------------------------
   الاستخدام من البرنامج الكبير:

     <link rel="stylesheet" href="stories.css">
     <script src="stories-data.js"></script>
     <script src="stories.js"></script>

     SMStory.mount('#storyHost', { title: 'حكايات القديسين' });
     SMStory.unmount();
     SMStory.open('george');       // فتح حكاية بالكود
     SMStory.list();               // رجوع للقائمة
     SMStory.addStories([...]);    // إضافة حكايات بعد التحميل
     SMStory.all();                // مصفوفة الحكايات الحالية

   الارتفاع بيتظبط من برّه بمتغير CSS واحد:
     #storyHost { --smst-h: calc(100vh - 120px); }
   ============================================================ */
(function (w, d) {
  'use strict';

  var VERSION = '1.0.0';
  if (w.SMStory && w.SMStory.version === VERSION) { return; }

  var AR = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  var st = { host: null, refs: null, filter: 'all', view: 'list', open: null, opts: {} };

  function arNum(n) {
    var s = String(n), out = '', i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      out += (c >= '0' && c <= '9') ? AR[+c] : c;
    }
    return out;
  }

  function el(tag, cls, txt) {
    var n = d.createElement(tag);
    if (cls) { n.className = cls; }
    if (txt != null) { n.textContent = txt; }
    return n;
  }

  function data() {
    return w.SMStoryData || { stories: [], categories: [] };
  }
  function allStories() { return data().stories || []; }
  function allCats() { return data().categories || []; }

  function findById(id) {
    var a = allStories(), i;
    for (i = 0; i < a.length; i++) { if (a[i].id === id) { return a[i]; } }
    return null;
  }
  function catLabel(id) {
    var a = allCats(), i;
    for (i = 0; i < a.length; i++) { if (a[i].id === id) { return a[i].label; } }
    return '';
  }

  function makeChip(id, label) {
    var b = el('button', 'smst-chip', label);
    b.type = 'button';
    b.setAttribute('data-act', 'filter');
    b.setAttribute('data-filter', id);
    b.setAttribute('aria-pressed', 'false');
    return b;
  }

  function syncChips() {
    var refs = st.refs, i, b;
    if (!refs) { return; }
    var chips = refs.filters.querySelectorAll('.smst-chip');
    for (i = 0; i < chips.length; i++) {
      b = chips[i];
      var on = b.getAttribute('data-filter') === st.filter;
      if (on) { b.classList.add('is-on'); } else { b.classList.remove('is-on'); }
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function makeCard(s) {
    var b = el('button', 'smst-card');
    b.type = 'button';
    b.setAttribute('data-act', 'open');
    b.setAttribute('data-id', s.id);
    b.appendChild(el('span', 'smst-tag smst-tag--' + s.cat, catLabel(s.cat)));
    b.appendChild(el('span', 'smst-name', s.name));
    b.appendChild(el('span', 'smst-era', s.era || ''));
    b.appendChild(el('span', 'smst-line', s.line || ''));
    b.appendChild(el('span', 'smst-more', 'افتح الحكاية'));
    return b;
  }

  function renderList() {
    var refs = st.refs;
    if (!refs) { return; }
    var a = allStories(), shown = 0, i, s;
    refs.grid.textContent = '';
    for (i = 0; i < a.length; i++) {
      s = a[i];
      if (st.filter !== 'all' && s.cat !== st.filter) { continue; }
      refs.grid.appendChild(makeCard(s));
      shown++;
    }
    if (!shown) {
      refs.grid.appendChild(el('p', 'smst-empty', 'مفيش حكايات في التصنيف ده لسه.'));
    }
    refs.count.textContent = arNum(shown);
    syncChips();
  }

  function openStory(id) {
    var s = findById(id), refs = st.refs, i;
    if (!s || !refs) { return false; }

    st.view = 'story';
    st.open = id;

    var wrap = refs.story;
    wrap.textContent = '';

    var head = el('div', 'smst-shead');
    var back = el('button', 'smst-back', '→ رجوع');
    back.type = 'button';
    back.setAttribute('data-act', 'back');
    head.appendChild(back);
    head.appendChild(el('span', 'smst-sname', s.name));
    wrap.appendChild(head);

    var body = el('div', 'smst-sbody');
    var meta = el('div', 'smst-smeta');
    meta.appendChild(el('span', 'smst-tag smst-tag--' + s.cat, catLabel(s.cat)));
    if (s.era) { meta.appendChild(el('span', 'smst-sera', s.era)); }
    body.appendChild(meta);

    var ps = s.body || [];
    for (i = 0; i < ps.length; i++) {
      body.appendChild(el('p', 'smst-p', ps[i]));
    }

    if (s.source && s.source.url) {
      var box = el('div', 'smst-src');
      box.appendChild(el('span', 'smst-src-lbl', 'المصدر: ' + (s.source.label || '')));
      var a = el('a', 'smst-src-a', s.source.url);
      a.href = s.source.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      box.appendChild(a);
      body.appendChild(box);
    }

    wrap.appendChild(body);
    refs.list.hidden = true;
    wrap.hidden = false;
    return true;
  }

  function showList() {
    var refs = st.refs;
    if (!refs) { return; }
    st.view = 'list';
    st.open = null;
    refs.story.textContent = '';
    refs.story.hidden = true;
    refs.list.hidden = false;
  }

  function setFilter(id) {
    if (st.filter === id) {
      if (st.view === 'story') { showList(); }
      return;
    }
    st.filter = id;
    renderList();
    if (st.view === 'story') { showList(); }
  }

  function onClick(e) {
    var t = e.target;
    while (t && t !== st.host && !(t.getAttribute && t.getAttribute('data-act'))) {
      t = t.parentNode;
    }
    if (!t || t === st.host || !t.getAttribute) { return; }
    var act = t.getAttribute('data-act');
    if (act === 'open') {
      openStory(t.getAttribute('data-id'));
    } else if (act === 'back') {
      showList();
    } else if (act === 'filter') {
      setFilter(t.getAttribute('data-filter'));
    }
  }

  function mount(host, opts) {
    var node = (typeof host === 'string') ? d.querySelector(host) : host;
    if (!node) { return false; }
    unmount();

    st.opts = opts || {};
    st.host = node;
    st.filter = st.opts.initialFilter || 'all';
    st.view = 'list';
    st.open = null;

    node.classList.add('smst-root');
    if (st.opts.night) { node.classList.add('smst-night'); }
    node.setAttribute('dir', 'rtl');
    node.textContent = '';

    var head = el('div', 'smst-head');
    var htxt = el('div', 'smst-head-txt');
    htxt.appendChild(el('span', 'smst-title', st.opts.title || 'حكايات القديسين'));
    htxt.appendChild(el('span', 'smst-sub', 'سير مختصرة، وكل حكاية بمصدرها'));
    head.appendChild(htxt);
    var count = el('span', 'smst-count', '٠');
    head.appendChild(count);
    node.appendChild(head);

    var filters = el('div', 'smst-filters');
    filters.appendChild(makeChip('all', 'الكل'));
    var cs = allCats(), i;
    for (i = 0; i < cs.length; i++) { filters.appendChild(makeChip(cs[i].id, cs[i].label)); }
    node.appendChild(filters);

    var stage = el('div', 'smst-stage');
    var list = el('div', 'smst-list');
    var grid = el('div', 'smst-grid');
    list.appendChild(grid);
    var story = el('div', 'smst-story');
    story.hidden = true;
    stage.appendChild(list);
    stage.appendChild(story);
    node.appendChild(stage);

    st.refs = { list: list, grid: grid, story: story, stage: stage, filters: filters, count: count, head: head };

    renderList();
    node.addEventListener('click', onClick, false);

    if (st.opts.initialStory && findById(st.opts.initialStory)) {
      openStory(st.opts.initialStory);
    }
    return true;
  }

  function unmount() {
    var host = st.host;
    if (!host) { return; }
    host.removeEventListener('click', onClick, false);
    host.classList.remove('smst-root', 'smst-night');
    host.removeAttribute('dir');
    host.textContent = '';
    st.host = null;
    st.refs = null;
    st.view = 'list';
    st.open = null;
  }

  function addStories(arr) {
    if (!arr || !arr.length) { return allStories().length; }
    var d0 = data();
    if (!d0.stories) { d0.stories = []; }
    var i;
    for (i = 0; i < arr.length; i++) { d0.stories.push(arr[i]); }
    if (st.refs) { renderList(); }
    return d0.stories.length;
  }

  function setNight(on) {
    if (!st.host) { return; }
    if (on) { st.host.classList.add('smst-night'); } else { st.host.classList.remove('smst-night'); }
  }

  w.SMStory = {
    version: VERSION,
    mount: mount,
    unmount: unmount,
    open: openStory,
    list: showList,
    addStories: addStories,
    setNight: setNight,
    all: allStories,
    get state() { return { view: st.view, open: st.open, filter: st.filter }; }
  };
})(window, document);
