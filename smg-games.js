/* ===== تبويب الألعاب — وحدة مستقلة لبرنامج شباب المسيح =====
   namespace: window.SMGames (الاسم الوحيد اللي بيتسجل على window)
   بدون مكتبات. بدون MutationObserver / setInterval / setTimeout / scrollTo.
   الجواب محفوظ في closure — مفيش أي أثر ليه في الـDOM قبل ما اليوزر يجاوب.
   الواجهة: SMGames.mount(el, opts) · SMGames.setBank(arr) · SMGames.setHooks(obj)
            SMGames.unmount() · SMGames.getState() · SMGames.getProgress() */
(function (global) {
  'use strict';
  if (global.SMGames) return;

  var VERSION = '2.0.0';
  var AR = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  function n(x) { return String(x).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* ---------- الحالة (closure) ---------- */
  var bankRaw = null;          // البنك الخام زي ما الباني بعته
  var games = [];              // بنك مُطبَّع
  var dropped = 0;
  var hostEl = null, root = null, refs = {};
  var hooks = {};
  var opts = { title: '', slots: 0, showHead: true };
  var cur = null;              // {game, qi, chosen, answered, scores[], total}
  var progress = {};           // gameId -> {best, total}
  try{ var __pj=JSON.parse(localStorage.getItem('rn.games')||'null'); if(__pj&&typeof __pj==='object')progress=__pj }catch(e){}
  function saveProgress(){ try{ localStorage.setItem('rn.games',JSON.stringify(progress)) }catch(e){} }
  var mounted = false;

  /* ---------- تطبيع البنك ---------- */
  function normalize(bank, o) {
    var out = [], lost = 0, qCount = 0;
    if (!Array.isArray(bank)) return { list: [], dropped: 0, questions: 0 };
    var looksLikeGames = bank.some(function (x) {
      return x && typeof x === 'object' && (Array.isArray(x.questions) || Array.isArray(x.sets) || Array.isArray(x.pairs) || (x.levels && typeof x.levels === 'object'));
    });
    var list = looksLikeGames ? bank : [{
      id: 'main',
      name: (o && o.defaultName) || 'لعبة',
      desc: (o && o.defaultDesc) || 'أسئلة من بنك البرنامج',
      emoji: '🎯',
      questions: bank
    }];
    list.forEach(function (g, gi) {
      if (!g || typeof g !== 'object') { lost++; return; }
      var id = String(g.id || ('g' + gi));
      var name = String(g.name || ('لعبة ' + n(gi + 1))).trim();
      var desc = String(g.desc || '').trim();
      var emoji = String(g.emoji || '🎯');
      var players = parseInt(g.players, 10);
      players = (players >= 2 && players <= 4) ? players : 1;
      var timer = (typeof g.timer === 'number' && g.timer > 0) ? g.timer : 0;

      /* لعبة بثلاث مستويات: {levels:{easy:{questions|sets|pairs}, medium:..., hard:...}} */
      if (g.levels && typeof g.levels === 'object') {
        var subs = [], LVN = { easy: 'سهل', medium: 'متوسط', hard: 'صعب' }, LVL = ['easy', 'medium', 'hard'];
        LVL.forEach(function (lk) {
          var lg = g.levels[lk]; if (!lg || typeof lg !== 'object') return;
          var one = normalize([{ id: id + '-' + lk, name: name + ' — ' + LVN[lk], desc: desc, emoji: emoji, players: g.players, timer: g.timer, questions: lg.questions, sets: lg.sets, pairs: lg.pairs }], o);
          if (one.list && one.list.length) { one.list[0].level = lk; one.list[0].levelName = LVN[lk]; subs.push(one.list[0]); }
        });
        if (!subs.length) { lost++; return; }
        out.push({ id: id, name: name, desc: desc, emoji: emoji, players: players, kind: 'levels', levels: subs, slots: 0, questions: [], timer: 0 });
        qCount += subs.reduce(function (a, x) { return a + (x.questions ? x.questions.length : (x.sets ? x.sets.length : (x.pairs ? x.pairs.length : 0))); }, 0);
        return;
      }

      /* توصيل بمجموعات: {sets:[{pairs:[[شمال,يمين],...]}, ...]} */
      if (Array.isArray(g.sets) && !Array.isArray(g.questions)) {
        var sets = [];
        g.sets.forEach(function (st) {
          if (!st || !Array.isArray(st.pairs)) return;
          var ps = st.pairs.filter(function (x) { return Array.isArray(x) && x.length === 2 && String(x[0] || '').trim() && String(x[1] || '').trim(); })
                           .map(function (x) { return [String(x[0]).trim(), String(x[1]).trim()]; });
          if (ps.length >= 2) sets.push({ pairs: ps });
        });
        if (!sets.length) { lost++; return; }
        out.push({ id: id, name: name, desc: desc, emoji: emoji, players: players, kind: 'match', sets: sets, slots: 0, questions: [], timer: 0 });
        qCount += sets.length;
        return;
      }
      /* ذاكرة بأزواج: {pairs:[[وجه,ظهر], ...]} */
      if (Array.isArray(g.pairs) && !Array.isArray(g.questions)) {
        var prs = g.pairs.filter(function (x) { return Array.isArray(x) && x.length === 2 && String(x[0] || '').trim() && String(x[1] || '').trim(); })
                         .map(function (x) { return [String(x[0]).trim(), String(x[1]).trim()]; });
        if (prs.length < 3) { lost++; return; }
        out.push({ id: id, name: name, desc: desc, emoji: emoji, players: players, kind: 'memory', pairs: prs, slots: 0, questions: [], timer: 0 });
        qCount += prs.length;
        return;
      }
      if (!Array.isArray(g.questions)) { lost++; return; }
      var qs = [];
      g.questions.forEach(function (q) {
        if (!q || typeof q !== 'object') { lost++; return; }
        var text = typeof q.q === 'string' ? q.q.trim() : '';
        if (!text && typeof q.question === 'string') text = q.question.trim();
        if (!text) { lost++; return; }
        var src = typeof q.src === 'string' ? q.src.trim() : '';
        var type = typeof q.type === 'string' ? q.type : '';
        /* ترتيب: {type:'order', steps:[...]} */
        if (type === 'order' || (Array.isArray(q.steps) && q.steps.length >= 2)) {
          var steps = (q.steps || []).map(function (x) { return String(x).trim(); }).filter(Boolean);
          if (steps.length < 2) { lost++; return; }
          qs.push({ q: text, type: 'order', steps: steps, src: src });
          return;
        }
        /* توصيل داخل سؤال: {type:'match', pairs:[[...],...]} */
        if (type === 'match' || (Array.isArray(q.pairs) && q.pairs.length >= 2)) {
          var prs2 = (q.pairs || []).filter(function (x) { return Array.isArray(x) && x.length === 2 && String(x[0] || '').trim() && String(x[1] || '').trim(); })
                                   .map(function (x) { return [String(x[0]).trim(), String(x[1]).trim()]; });
          if (prs2.length < 2) { lost++; return; }
          qs.push({ q: text, type: 'match', pairs: prs2, src: src });
          return;
        }
        /* مفتوح: {type:'open', model:'...'} */
        if (type === 'open' || (!Array.isArray(q.options) && typeof q.model === 'string')) {
          qs.push({ q: text, type: 'open', model: typeof q.model === 'string' ? q.model.trim() : '', src: src });
          return;
        }
        var optsArr = null;
        if (Array.isArray(q.options)) {
          optsArr = q.options.filter(function (x) { return typeof x === 'string' && x.trim(); })
                             .map(function (x) { return x.trim(); });
        } else if (Array.isArray(q.answers)) {
          optsArr = q.answers.filter(function (x) { return typeof x === 'string' && x.trim(); })
                             .map(function (x) { return x.trim(); });
        }
        if (!optsArr || optsArr.length < 2) { lost++; return; }
        optsArr = optsArr.slice(0, 6);
        var a = -1;
        if (typeof q.a === 'number') a = q.a;
        else if (typeof q.correct === 'number') a = q.correct;
        else if (typeof q.answer === 'number') a = q.answer;
        else if (typeof q.answer === 'string') a = optsArr.indexOf(q.answer.trim());
        if (!(a >= 0 && a < optsArr.length)) { lost++; return; }
        qs.push({
          q: text, options: optsArr, a: a, src: src,
          type: type || ((optsArr.length === 2 && optsArr[0] === 'صح') ? 'tf' : 'mcq')
        });
      });
      if (!qs.length) { lost++; return; }
      var slots = 0;
      qs.forEach(function (x) { if (x.options && x.options.length > slots) slots = x.options.length; });
      out.push({
        id: id, name: name, desc: desc, emoji: emoji, players: players,
        kind: 'quiz', slots: slots, questions: qs, timer: timer
      });
      qCount += qs.length;
    });
    return { list: out, dropped: lost, questions: qCount };
  }

  /* ---------- بناء الهيكل مرة واحدة ---------- */
  function build() {
    refs = {};
    root = el('div', 'smg-root');
    root.setAttribute('dir', 'rtl');
    root.setAttribute('data-view', 'grid');

    /* شبكة */
    var gw = el('div', 'smg-gridwrap');
    var head = el('div', 'smg-head');
    refs.headTitle = el('span', 'smg-head-title', opts.title || 'الألعاب');
    refs.headCount = el('span', 'smg-head-count', '');
    head.appendChild(refs.headTitle); head.appendChild(refs.headCount);
    if (!opts.showHead) head.hidden = true;
    refs.grid = el('div', 'smg-grid');
    refs.empty = el('div', 'smg-empty', 'بنك الأسئلة لسه مجاش.');
    refs.empty.hidden = true;
    gw.appendChild(head); gw.appendChild(refs.grid); gw.appendChild(refs.empty);

    /* لعب */
    var pw = el('div', 'smg-playwrap'); pw.hidden = true;
    var panel = el('div', 'smg-panel');
    var top = el('div', 'smg-top');
    refs.x = el('button', 'smg-x', '✕'); refs.x.type = 'button'; refs.x.setAttribute('data-act', 'exit');
    refs.x.setAttribute('aria-label', 'رجوع');
    refs.gname = el('div', 'smg-gname', '');
    refs.prog = el('div', 'smg-prog', '');
    top.appendChild(refs.x); top.appendChild(refs.gname); top.appendChild(refs.prog);

    var body = el('div', 'smg-body');
    /* كويز */
    refs.quiz = el('div', 'smg-quiz');
    var qw = el('div', 'smg-qwrap');
    refs.q = el('p', 'smg-q', '');
    qw.appendChild(refs.q);
    refs.opts = el('div', 'smg-opts');
    refs.quiz.appendChild(qw); refs.quiz.appendChild(refs.opts);
    /* نتيجة */
    refs.res = el('div', 'smg-res'); refs.res.hidden = true;
    refs.ring = el('div', 'smg-ring');
    refs.ringIn = el('div', 'smg-ring-in');
    refs.resScore = el('div', 'smg-res-score', '');
    refs.resOf = el('div', 'smg-res-of', 'صح');
    refs.ringIn.appendChild(refs.resScore); refs.ringIn.appendChild(refs.resOf);
    refs.ring.appendChild(refs.ringIn);
    refs.resLabel = el('div', 'smg-res-label', '');
    refs.dots = el('div', 'smg-dots');
    refs.resList = el('div', 'smg-res-list');
    refs.resBest = el('div', 'smg-res-best', '');
    refs.res.appendChild(refs.ring); refs.res.appendChild(refs.resLabel);
    refs.res.appendChild(refs.dots); refs.res.appendChild(refs.resList);
    refs.res.appendChild(refs.resBest);
    body.appendChild(refs.quiz); body.appendChild(refs.res);

    refs.fb = el('div', 'smg-fb', '');
    var btns = el('div', 'smg-btns');
    refs.next = el('button', 'smg-btn', 'التالي'); refs.next.type = 'button';
    refs.next.setAttribute('data-act', 'next'); refs.next.disabled = true;
    refs.replay = el('button', 'smg-btn', 'إعادة'); refs.replay.type = 'button';
    refs.replay.setAttribute('data-act', 'replay'); refs.replay.classList.add('is-off');
    refs.share = el('button', 'smg-btn smg-ghost', 'شير'); refs.share.type = 'button';
    refs.share.setAttribute('data-act', 'share'); refs.share.classList.add('is-off');
    refs.exit = el('button', 'smg-btn smg-ghost', 'لعبة تانية'); refs.exit.type = 'button';
    refs.exit.setAttribute('data-act', 'exit');
    btns.appendChild(refs.next); btns.appendChild(refs.replay);
    btns.appendChild(refs.share); btns.appendChild(refs.exit);

    panel.appendChild(top); panel.appendChild(body);
    panel.appendChild(refs.fb); panel.appendChild(btns);
    refs.panel = panel;
    pw.appendChild(panel);

    root.appendChild(gw); root.appendChild(pw);
    refs.gridwrap = gw; refs.playwrap = pw;
    root.addEventListener('click', onClick);
    hostEl.appendChild(root);
    mounted = true;
  }

  /* ---------- رسم الشبكة ---------- */
  function renderGrid() {
    refs.grid.textContent = '';
    refs.grid.hidden = !games.length;
    refs.empty.hidden = !!games.length;
    refs.headCount.textContent = games.length ? (n(games.length) + ' ألعاب') : '';
    games.forEach(function (g, i) {
      var c = el('button', 'smg-card');
      c.type = 'button';
      c.setAttribute('data-act', 'game');
      c.setAttribute('data-i', String(i));
      var pg = progress[g.id];
      var full = pg && pg.best >= pg.total;
      c.appendChild(el('span', 'smg-card-emoji', full ? '✅' : g.emoji));
      c.appendChild(el('span', 'smg-card-title', g.name));
      c.appendChild(el('span', 'smg-card-desc', g.desc || (n(g.questions.length) + ' سؤال')));
      var b = el('span', 'smg-card-badge', pg ? ('أحسن نتيجة ' + n(pg.best) + '/' + n(pg.total)) : '');
      c.appendChild(b);
      refs.grid.appendChild(c);
    });
  }

  /* ---------- أدوات ---------- */
  function playerName(i) { return 'لاعب ' + n(i + 1); }

  function fire(name, detail) {
    try {
      root.dispatchEvent(new CustomEvent('smg:' + name, { detail: detail, bubbles: true }));
    } catch (e) {}
    var h = hooks['on' + name.charAt(0).toUpperCase() + name.slice(1)];
    if (typeof h === 'function') { try { h(detail); } catch (e2) {} }
  }

  function setMode(m) {
    refs.next.classList.toggle('is-off', m !== 'question');
    refs.exit.classList.toggle('is-off', m !== 'question');
    refs.replay.classList.toggle('is-off', m !== 'result');
    refs.share.classList.toggle('is-off', m !== 'result');
  }

  function view(v) {
    root.setAttribute('data-view', v);
    refs.gridwrap.hidden = (v !== 'grid');
    refs.playwrap.hidden = (v === 'grid');
    refs.quiz.hidden = (v !== 'play');
    refs.res.hidden = (v !== 'result');
    if (v !== 'grid') setMode(v === 'play' ? 'question' : 'result');
  }

  function applySlots(game) {
    var s = (opts.slots >= 2) ? opts.slots : game.slots;
    s = Math.max(2, Math.min(6, s));
    /* ارتفاع خانة الإجابة بيتقلّم لو الخانات كتير — الصندوق لازم يفضل جوه المساحة */
    var slot = (s >= 6) ? 42 : 50;
    var bodyH = Math.max(264, 84 + 8 + (s * slot + (s - 1) * 8));
    refs.panel.style.setProperty('--smg-slots', String(s));
    refs.panel.style.setProperty('--smg-slot', slot + 'px');
    refs.panel.style.setProperty('--smg-body-h', bodyH + 'px');
    return s;
  }

  /* ---------- اللعب ---------- */
  /* v1064: خلط الاختيارات كل مرة — الإجابة الصح مكانها ميتوقعش */
  function shuffleQ(q) {
    if (q.type === 'order' || q.type === 'match' || q.type === 'open') return q; /* الترتيب/التوصيل بيتعرضوا مبعترين وقت اللعب */
    var opts = (q.options || []).slice();
    var idx = opts.map(function (_, i) { return i; });
    for (var i = idx.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = idx[i]; idx[i] = idx[j]; idx[j] = t;
    }
    return {
      q: q.q,
      options: idx.map(function (i) { return opts[i]; }),
      a: idx.indexOf(q.a),
      src: q.src,
      type: q.type
    };
  }
  function startGame(i) {
    var g0 = games[i];
    if (!g0) return;
    if (g0.kind === 'levels') { renderLevelPicker(g0, i); return; }
    startGameObj(g0, i);
  }

  function renderLevelPicker(g0, i) {
    cur = { game: g0, gi: i, qi: 0, chosen: -1, answered: false, slots: 3, total: 0, scores: [0], marks: [] };
    view('play');
    refs.gname.textContent = g0.name;
    refs.prog.textContent = '';
    refs.q.textContent = 'اختار المستوى';
    refs.q.className = 'smg-q';
    refs.opts.textContent = '';
    refs.quiz.classList.remove('is-locked');
    refs.fb.className = 'smg-fb'; refs.fb.textContent = '';
    refs.next.disabled = true; refs.next.textContent = 'التالي';
    setMode('question');
    g0.levels.forEach(function (sub) {
      var b = el('button', 'smg-opt smg-level', (sub.levelName || sub.name) + ' — ' + n((sub.questions && sub.questions.length) ? sub.questions.length : ((sub.sets && sub.sets.length) ? sub.sets.length : ((sub.pairs && sub.pairs.length) ? sub.pairs.length : 0))));
      b.type = 'button';
      b.onclick = function () { startGameObj(sub, i); };
      refs.opts.appendChild(b);
    });
  }

  function startGameObj(g0, i) {
    var g = {
      id: g0.id, name: g0.name, desc: g0.desc, emoji: g0.emoji, players: g0.players,
      kind: g0.kind || 'quiz', slots: g0.slots || 0,
      sets: g0.sets || null, pairs: g0.pairs || null, timer: g0.timer || 0,
      questions: (g0.questions || []).map(shuffleQ).slice(0, 10)
    };
    var _total = (g.kind === 'match') ? ((g.sets || []).length || 1)
               : (g.kind === 'memory') ? ((g.pairs || []).length || 1)
               : g.questions.length;
    var slots = applySlots(g);
    cur = {
      game: g, gi: i, qi: 0, chosen: -1, answered: false, slots: slots,
      total: _total, scores: [], marks: []
    };
    for (var k = 0; k < g.players; k++) cur.scores.push(0);
    view('play');
    if (g.kind === 'match') { renderMatchSet(g); return; }
    if (g.kind === 'memory') { renderMemory(g); return; }
    if (g.timer) { renderSpeed(g); return; }
    renderQuestion();
    fire('start', { gameId: g.id, name: g.name, total: cur.total, players: g.players });
  }


  function fitQuestion() {
    try {
      var qw = refs.q && refs.q.parentElement;
      var panel = refs.panel;
      var tab = document.getElementById('tab-games');
      if (!qw || !panel || !tab) return;
      qw.style.removeProperty('max-height'); qw.style.removeProperty('overflow-y');
      refs.q.style.removeProperty('font-size'); refs.q.style.removeProperty('line-height');
      var cap = tab.clientHeight - 8;
      if (!(cap > 0)) return;
      var fs = 15, lh = 20, guard = 0;
      while (panel.offsetHeight > cap + 1 && fs > 14 && guard++ < 8) {
        fs -= 0.5; lh = Math.max(17, Math.round(fs * 1.32));
        refs.q.style.setProperty('font-size', fs + 'px', 'important');
        refs.q.style.setProperty('line-height', lh + 'px', 'important');
      }
      if (panel.offsetHeight > cap + 1) {
        var fixed = panel.offsetHeight - qw.offsetHeight;
        var avail = Math.max(46, cap - fixed);
        qw.style.setProperty('max-height', avail + 'px', 'important');
        qw.style.setProperty('overflow-y', 'auto', 'important');
        qw.style.setProperty('-webkit-overflow-scrolling', 'touch', 'important');
      }
    } catch (e) {}
  }

  function renderQuestion() {
    var g = cur.game, q = g.questions[cur.qi];
    cur.chosen = -1; cur.answered = false;
    refs.gname.textContent = g.name;
    refs.prog.textContent = n(cur.qi + 1) + '/' + n(cur.total);
    refs.prog.setAttribute('dir','ltr');
    refs.q.textContent = q.q;
    var qlen = String(q.q || '').length;
    var longq = qlen > 200, midq = qlen > 140;
    refs.q.className = 'smg-q' + (longq ? ' is-xlong' : (midq ? ' is-long' : ''));
    if (refs.quiz) refs.quiz.className = 'smg-quiz' + (longq ? ' is-longq' : '');
    refs.quiz.classList.remove('is-locked');
    refs.fb.className = 'smg-fb';
    refs.fb.textContent = '';
    refs.next.disabled = true;
    refs.next.textContent = (cur.qi + 1 >= cur.total) ? 'النتيجة' : 'التالي';
    setMode('question');
    if (q.type === 'order') { renderOrder(q); fitQuestion(); return; }
    if (q.type === 'match') { renderMatchQ(q); fitQuestion(); return; }
    if (q.type === 'open')  { renderOpen(q);  fitQuestion(); return; }
    refs.opts.textContent = '';
    for (var i = 0; i < cur.slots; i++) {
      var o = el('button', 'smg-opt');
      o.type = 'button';
      if (i < q.options.length) {
        o.setAttribute('data-act', 'opt');
        o.setAttribute('data-i', String(i));
        o.appendChild(el('span', 'smg-opt-i', n(i + 1)));
        o.appendChild(el('span', 'smg-opt-t', q.options[i]));
      } else {
        o.classList.add('is-off');
        o.tabIndex = -1;
      }
      refs.opts.appendChild(o);
    }
    refs.quiz.classList.remove('is-locked');
    refs.fb.className = 'smg-fb';
    refs.fb.textContent = (cur.scores.length > 1) ? ('دور ' + playerName(cur.qi % cur.scores.length)) : '';
    refs.next.disabled = true;
    refs.next.textContent = (cur.qi + 1 >= cur.total) ? 'النتيجة' : 'التالي';
    setMode('question');
    fitQuestion();
    if (window.requestAnimationFrame) window.requestAnimationFrame(function(){ fitQuestion(); });
  }

  /* ---------- v2: الأنواع الجديدة ---------- */
  function markAnswer(ok, msg) {
    if (!cur || cur.answered) return;
    cur.answered = true;
    var p = cur.qi % cur.scores.length;
    cur.marks.push(ok);
    if (ok) cur.scores[p]++;
    refs.quiz.classList.add('is-locked');
    refs.fb.className = 'smg-fb ' + (ok ? 'is-right' : 'is-wrong');
    refs.fb.textContent = msg || (ok ? 'صح ✔' : 'غلط ✘');
    refs.next.disabled = false;
    fire('answer', { ok: ok, i: -1, correct: -1, qi: cur.qi, total: cur.total });
    if (ok) fire('correct', { gameId: cur.game.id, qi: cur.qi, ok: ok });
    else fire('wrong', { gameId: cur.game.id, qi: cur.qi, ok: ok });
  }

  function renderOrder(q) {
    refs.opts.textContent = '';
    var order = shuffleQ({ options: q.steps }).options;
    var picked = [];
    var wrap = el('div', 'smg-order');
    order.forEach(function (txt) {
      var b = el('button', 'smg-opt smg-step', txt);
      b.type = 'button';
      b.onclick = function () {
        if (b.disabled || cur.answered) return;
        b.disabled = true; b.classList.add('is-picked');
        picked.push(txt);
        if (picked.length === order.length) {
          var hit = picked.filter(function (x, i) { return x === q.steps[i]; }).length;
          var ok = hit === q.steps.length;
          markAnswer(ok, (ok ? 'الترتيب صح ✔' : 'الترتيب فيه ' + n(hit) + ' من ' + n(q.steps.length) + ' صح ✘') + (q.src ? ' · ' + q.src : ''));
        }
      };
      wrap.appendChild(b);
    });
    refs.opts.appendChild(wrap);
  }

  function renderMatchQ(q) {
    refs.opts.textContent = '';
    var left = q.pairs.map(function (p) { return p[0]; });
    var right = shuffleQ({ options: q.pairs.map(function (p) { return p[1]; }) }).options;
    var selL = -1, done = 0, wrong = 0, total = q.pairs.length;
    var wrap = el('div', 'smg-match'), colL = el('div', 'smg-col'), colR = el('div', 'smg-col');
    left.forEach(function (txt, i) {
      var b = el('button', 'smg-opt smg-pair', txt);
      b.type = 'button';
      b.onclick = function () {
        if (b.disabled || cur.answered) return;
        [].slice.call(colL.children).forEach(function (x) { x.classList.remove('is-picked'); });
        b.classList.add('is-picked'); selL = i;
      };
      colL.appendChild(b);
    });
    right.forEach(function (txt) {
      var b = el('button', 'smg-opt smg-pair', txt);
      b.type = 'button';
      b.onclick = function () {
        if (b.disabled || cur.answered || selL < 0) return;
        var ok = q.pairs[selL][1] === txt;
        if (ok) {
          b.disabled = true; b.classList.add('is-right');
          var lb = colL.children[selL];
          if (lb) { lb.disabled = true; lb.classList.add('is-right'); }
          done++;
          if (done === total) {
            var allOk = wrong === 0;
            markAnswer(allOk, (allOk ? 'التوصيل صح ✔' : 'التوصيل فيه ' + n(wrong) + ' غلطة ✘') + (q.src ? ' · ' + q.src : ''));
          }
        } else {
          wrong++;
          b.classList.add('is-wrong');
          setTimeout(function () { b.classList.remove('is-wrong'); }, 500);
        }
        selL = -1;
      };
      colR.appendChild(b);
    });
    wrap.appendChild(colL); wrap.appendChild(colR);
    refs.opts.appendChild(wrap);
  }

  function renderOpen(q) {
    refs.opts.textContent = '';
    var box = el('div', 'smg-open');
    var show = el('button', 'smg-btn', 'اعرض الإجابة النموذجية');
    show.type = 'button';
    show.onclick = function () {
      if (show.disabled) return;
      show.disabled = true;
      box.appendChild(el('div', 'smg-model', q.model || ''));
      var yes = el('button', 'smg-btn', 'إجابتي صح ✔');
      var no = el('button', 'smg-btn smg-ghost', 'إجابتي غلط ✘');
      yes.type = 'button'; no.type = 'button';
      yes.onclick = function () { markAnswer(true, 'صح ✔' + (q.src ? ' · ' + q.src : '')); };
      no.onclick = function () { markAnswer(false, 'غلط ✘' + (q.src ? ' · ' + q.src : '')); };
      box.appendChild(yes); box.appendChild(no);
    };
    box.appendChild(show);
    refs.opts.appendChild(box);
  }

  /* لعبة توصيل بمجموعات: كل مجموعة ٥ أزواج، النقاط = الأزواج الصح من غير غلطة */
  function renderMatchSet(g) {
    var set = g.sets[Math.floor(Math.random() * g.sets.length)];
    var total = set.pairs.length;
    cur.total = total; cur.qi = 0; cur.marks = [];
    refs.gname.textContent = g.name;
    refs.prog.textContent = n(total) + ' أزواج';
    refs.q.textContent = 'وصّل كل عنصر باللي يطابقه';
    refs.fb.className = 'smg-fb'; refs.fb.textContent = '';
    refs.next.disabled = true; refs.next.textContent = 'النتيجة';
    setMode('question');
    refs.opts.textContent = '';
    var left = set.pairs.map(function (p) { return p[0]; });
    var right = shuffleQ({ options: set.pairs.map(function (p) { return p[1]; }) }).options;
    var selL = -1, done = 0, wrong = 0;
    var wrap = el('div', 'smg-match'), colL = el('div', 'smg-col'), colR = el('div', 'smg-col');
    left.forEach(function (txt, i) {
      var b = el('button', 'smg-opt smg-pair', txt);
      b.type = 'button';
      b.onclick = function () {
        if (b.disabled) return;
        [].slice.call(colL.children).forEach(function (x) { x.classList.remove('is-picked'); });
        b.classList.add('is-picked'); selL = i;
      };
      colL.appendChild(b);
    });
    right.forEach(function (txt) {
      var b = el('button', 'smg-opt smg-pair', txt);
      b.type = 'button';
      b.onclick = function () {
        if (b.disabled || selL < 0) return;
        if (set.pairs[selL][1] === txt) {
          b.disabled = true; b.classList.add('is-right');
          var lb = colL.children[selL];
          if (lb) { lb.disabled = true; lb.classList.add('is-right'); }
          done++;
          if (done === total) finishMatchSet(total, wrong);
        } else {
          wrong++; b.classList.add('is-wrong');
          setTimeout(function () { b.classList.remove('is-wrong'); }, 500);
        }
        selL = -1;
      };
      colR.appendChild(b);
    });
    wrap.appendChild(colL); wrap.appendChild(colR);
    refs.opts.appendChild(wrap);
  }
  function finishMatchSet(total, wrong) {
    var pts = Math.max(0, total - wrong);
    cur.scores = [pts];
    cur.marks = [];
    for (var i = 0; i < total; i++) cur.marks.push(i < pts);
    showResult();
  }

  /* لعبة كروت الذاكرة: ٦ أزواج = ١٢ كارت، النقاط = ١٢ ناقص عدد المحاولات */
  function renderMemory(g) {
    var idxs = shuffleQ({ options: g.pairs.map(function (_, i) { return i; }) }).options.slice(0, 6);
    var cards = [];
    idxs.forEach(function (i) {
      cards.push({ pair: i, txt: g.pairs[i][0], kind: 'q' });
      cards.push({ pair: i, txt: g.pairs[i][1], kind: 'a' });
    });
    cards = shuffleQ({ options: cards }).options;
    var total = cards.length;
    cur.total = total; cur.qi = 0; cur.marks = [];
    refs.gname.textContent = g.name;
    refs.prog.textContent = n(total) + ' كارت';
    refs.q.textContent = 'اقلب كارتين — لو الآية ومرجعها ببعض يفضلوا مفتوحين';
    refs.fb.className = 'smg-fb'; refs.fb.textContent = '';
    refs.next.disabled = true; refs.next.textContent = 'النتيجة';
    setMode('question');
    refs.opts.textContent = '';
    var board = el('div', 'smg-mem');
    var open = [], matched = 0, moves = 0;
    cards.forEach(function (c) {
      var b = el('button', 'smg-memcard', '؟');
      b.type = 'button';
      b.onclick = function () {
        if (b.disabled || open.length === 2 || b.classList.contains('is-open')) return;
        b.textContent = c.txt; b.classList.add('is-open'); open.push({ b: b, c: c });
        if (open.length === 2) {
          moves++;
          var x = open[0], y = open[1];
          if (x.c.pair === y.c.pair && x.c.kind !== y.c.kind) {
            x.b.classList.add('is-right'); y.b.classList.add('is-right');
            x.b.disabled = true; y.b.disabled = true;
            matched++; open = [];
            fire('answer', { ok: true, i: -1, correct: -1, qi: matched, total: total / 2 });
            if (matched === total / 2) finishMemory(total, moves);
          } else {
            fire('answer', { ok: false, i: -1, correct: -1, qi: matched, total: total / 2 });
            setTimeout(function () {
              x.b.textContent = '؟'; y.b.textContent = '؟';
              x.b.classList.remove('is-open'); y.b.classList.remove('is-open');
              open = [];
            }, 700);
          }
        }
      };
      board.appendChild(b);
    });
    refs.opts.appendChild(board);
  }
  function finishMemory(total, moves) {
    var pts = Math.max(1, total - moves);
    cur.scores = [pts];
    cur.marks = [];
    for (var i = 0; i < total; i++) cur.marks.push(i < pts);
    showResult();
  }

  /* تحدي السرعة: صح/غلط في ٦٠ ثانية، كل صح +١ والغلط مابينقصش */
  function renderSpeed(g) {
    var pool = g.questions.slice();
    var left = g.timer || 60, t0 = Date.now(), i = 0, right = 0, wrong = 0, done = false;
    cur.total = pool.length; cur.qi = 0; cur.marks = [];
    refs.gname.textContent = g.name;
    refs.prog.textContent = n(left) + ' ثانية';
    refs.fb.className = 'smg-fb'; refs.fb.textContent = '';
    refs.next.disabled = true; refs.next.textContent = 'النتيجة';
    setMode('question');
    refs.opts.textContent = '';
    var bar = el('div', 'smg-timer', n(left));
    var qbox = el('div', 'smg-speedq');
    refs.opts.appendChild(bar); refs.opts.appendChild(qbox);
    var tid = { stop: false };
    cur._speed = tid;
    function tick() {
      if (tid.stop || !cur || cur._speed !== tid) return;
      var rem = Math.max(0, (g.timer || 60) - Math.floor((Date.now() - t0) / 1000));
      bar.textContent = n(rem);
      if (rem <= 0) { endSpeed(); return; }
      if (window.requestAnimationFrame) window.requestAnimationFrame(tick);
    }
    function ask() {
      var q = pool[i % pool.length];
      qbox.textContent = q.q;
      var btns = qbox.querySelectorAll('.smg-opt');
      for (var k = 0; k < btns.length; k++) btns[k].parentNode.removeChild(btns[k]);
      q.options.forEach(function (txt, k) {
        var b = el('button', 'smg-opt smg-speedopt', txt);
        b.type = 'button';
        b.onclick = function () {
          if (done) return;
          if (k === q.a) { right++; cur.marks.push(true); fire('answer', { ok: true, i: k, correct: q.a, qi: i, total: pool.length }); }
          else { wrong++; cur.marks.push(false); fire('answer', { ok: false, i: k, correct: q.a, qi: i, total: pool.length }); }
          i++;
          if (i >= pool.length) endSpeed(); else ask();
        };
        qbox.appendChild(b);
      });
    }
    function endSpeed() {
      if (done) return;
      done = true; tid.stop = true;
      cur.total = Math.max(1, i);
      cur.scores = [right];
      showResult();
    }
    ask();
    tick();
  }

  function answer(i) {
    if (!cur || cur.answered) return;
    var q = cur.game.questions[cur.qi];
    if (!(i >= 0 && i < q.options.length)) return;
    cur.answered = true; cur.chosen = i;
    var ok = (i === q.a);
    fire('answer', { ok: ok, i: i, correct: q.a, qi: cur.qi, total: cur.total });
    var p = cur.qi % cur.scores.length;
    cur.marks.push(ok);
    if (ok) cur.scores[p]++;
    var btns = refs.opts.children;
    if (btns[i]) btns[i].classList.add(ok ? 'is-right' : 'is-wrong');
    if (!ok && btns[q.a]) btns[q.a].classList.add('is-right');
    refs.quiz.classList.add('is-locked');
    refs.fb.className = 'smg-fb ' + (ok ? 'is-right' : 'is-wrong');
    refs.fb.textContent = (ok ? 'صح ✔' : 'غلط ✘') + (q.src ? (' · ' + q.src) : '');
    refs.next.disabled = false;
    fire(ok ? 'correct' : 'wrong', { gameId: cur.game.id, qi: cur.qi, ok: ok, chosen: i });
  }

  function next() {
    if (!cur || !cur.answered) return;
    if (cur.qi + 1 >= cur.total) { showResult(); return; }
    cur.qi++;
    cur.answered = false;
    if (cur.game && cur.game.kind === 'match') { renderMatchSet(cur.game); return; }
    if (cur.game && cur.game.kind === 'memory') { renderMemory(cur.game); return; }
    if (cur.game && cur.game.timer) { renderSpeed(cur.game); return; }
    renderQuestion();
  }

  function showResult() {
    var g = cur.game, sc = cur.scores;
    var best = Math.max.apply(null, sc);
    var prev = progress[g.id];
    var bestBefore = prev ? prev.best : 0;
    var rec = { best: Math.max(bestBefore, best), total: cur.total };
    progress[g.id] = rec; saveProgress();
    var multi = sc.length > 1;
    var bodyH = parseFloat(refs.panel.style.getPropertyValue('--smg-body-h')) || 316;
    var listH = multi ? (sc.length * 24 + (sc.length - 1) * 4) : 0;
    var fixedH = multi ? (18 + 24 + 16 + 32 + listH) : (18 + 24 + 16 + 24);
    var ring = Math.max(64, Math.min(multi ? 110 : 176, bodyH - fixedH - 8));
    refs.res.style.setProperty('--smg-ring', ring + 'px');
    refs.resList.style.flexBasis = listH + 'px';
    refs.res.style.setProperty('--smg-pct', String(Math.round((rec.best / rec.total) * 100)));
    refs.resScore.textContent = n(rec.best) + '/' + n(rec.total);
    refs.resOf.textContent = multi ? 'أعلى' : 'صح';
    refs.resLabel.textContent = multi ? ('أعلى نتيجة من ' + n(rec.total)) : ('إجابات صح من ' + n(rec.total));
    refs.dots.textContent = '';
    for (var k = 0; k < rec.total; k++) {
      refs.dots.appendChild(el('span', 'smg-dot' + (cur.marks[k] ? '' : ' no')));
    }
    refs.resList.textContent = '';
    if (multi) {
      sc.forEach(function (s, i) {
        var row = el('div', 'smg-res-row' + (s === best ? ' is-win' : ''));
        row.appendChild(el('span', 'smg-res-n', (s === best ? '🏆 ' : '') + playerName(i)));
        row.appendChild(el('span', 'smg-res-s', n(s)));
        refs.resList.appendChild(row);
      });
    }
    refs.resBest.textContent = (bestBefore > 0)
      ? ('أحسن نتيجة لحد دلوقتي ' + n(rec.best) + '/' + n(rec.total))
      : '';
    refs.fb.className = 'smg-fb';
    refs.fb.textContent = '';
    view('result');
    var payload = {
      gameId: g.id, gameName: g.name, total: cur.total, best: best,
      players: sc.map(function (s, i) {
        return { name: playerName(i), score: s, winner: s === best };
      })
    };
    fire('finish', payload);
  }

  function share() {
    if (!cur) return;
    var g = cur.game, sc = cur.scores, best = Math.max.apply(null, sc);
    fire('share', {
      gameId: g.id, gameName: g.name, total: cur.total, best: best,
      players: sc.map(function (s, i) {
        return { name: playerName(i), score: s, winner: s === best };
      })
    });
  }

  function toGrid() {
    cur = null;
    view('grid');
    renderGrid();
  }

  function onClick(e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-act]') : null;
    if (!t || !root.contains(t)) return;
    var act = t.getAttribute('data-act');
    if (act === 'game') startGame(parseInt(t.getAttribute('data-i'), 10));
    else if (act === 'opt') answer(parseInt(t.getAttribute('data-i'), 10));
    else if (act === 'next') next();
    else if (act === 'replay') { if (cur) startGame(cur.gi); }
    else if (act === 'share') share();
    else if (act === 'exit') toGrid();
  }

  /* ---------- الواجهة ---------- */
  var api = {
    version: VERSION,
    mount: function (container, o) {
      if (!container || !container.nodeType) throw new Error('SMGames.mount: محتاج حاوية');
      api.unmount();
      o = o || {};
      opts = {
        title: (typeof o.title === 'string') ? o.title : '',
        slots: (parseInt(o.slots, 10) >= 2) ? parseInt(o.slots, 10) : 0,
        defaultName: o.defaultName || '',
        defaultDesc: o.defaultDesc || '',
        showHead: o.title !== false
      };
      hooks = o.hooks || hooks || {};
      hostEl = container;
      build();
      if (bankRaw) {
        var r = normalize(bankRaw, opts);
        games = r.list; dropped = r.dropped;
      }
      renderGrid();
      return api;
    },
    unmount: function () {
      if (root && root.parentNode) root.parentNode.removeChild(root);
      root = null; hostEl = null; refs = {}; cur = null; mounted = false;
      return api;
    },
    setBank: function (arr) {
      bankRaw = arr;
      var r = normalize(bankRaw, opts);
      games = r.list; dropped = r.dropped;
      if (mounted) renderGrid();
      return { games: games.length, questions: r.questions, dropped: r.dropped };
    },
    setHooks: function (h) { hooks = h || {}; return api; },
    getState: function () {
      return {
        mounted: mounted,
        view: root ? root.getAttribute('data-view') : null,
        gameId: cur ? cur.game.id : null,
        qi: cur ? cur.qi : -1,
        answered: cur ? cur.answered : false,
        chosen: cur ? cur.chosen : -1
      };
    },
    getProgress: function () { return JSON.parse(JSON.stringify(progress)); }
  };

  global.SMGames = api;
})(window);
