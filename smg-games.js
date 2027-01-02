/* ===== تبويب الألعاب — وحدة مستقلة لبرنامج شباب المسيح =====
   namespace: window.SMGames (الاسم الوحيد اللي بيتسجل على window)
   بدون مكتبات. بدون MutationObserver / setInterval / setTimeout / scrollTo.
   الجواب محفوظ في closure — مفيش أي أثر ليه في الـDOM قبل ما اليوزر يجاوب.
   الواجهة: SMGames.mount(el, opts) · SMGames.setBank(arr) · SMGames.setHooks(obj)
            SMGames.unmount() · SMGames.getState() · SMGames.getProgress() */
(function (global) {
  'use strict';
  if (global.SMGames) return;

  var VERSION = '1.0.0';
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
      return x && typeof x === 'object' && Array.isArray(x.questions);
    });
    var list = looksLikeGames ? bank : [{
      id: 'main',
      name: (o && o.defaultName) || 'لعبة',
      desc: (o && o.defaultDesc) || 'أسئلة من بنك البرنامج',
      emoji: '🎯',
      questions: bank
    }];
    list.forEach(function (g, gi) {
      if (!g || typeof g !== 'object' || !Array.isArray(g.questions)) { lost++; return; }
      var qs = [];
      g.questions.forEach(function (q) {
        if (!q || typeof q !== 'object') { lost++; return; }
        var text = typeof q.q === 'string' ? q.q.trim() : '';
        if (!text && typeof q.question === 'string') text = q.question.trim();
        var optsArr = null;
        if (Array.isArray(q.options)) {
          optsArr = q.options.filter(function (x) { return typeof x === 'string' && x.trim(); })
                             .map(function (x) { return x.trim(); });
        } else if (Array.isArray(q.answers)) {
          optsArr = q.answers.filter(function (x) { return typeof x === 'string' && x.trim(); })
                             .map(function (x) { return x.trim(); });
        }
        if (!text || !optsArr || optsArr.length < 2) { lost++; return; }
        optsArr = optsArr.slice(0, 6);
        var a = -1;
        if (typeof q.a === 'number') a = q.a;
        else if (typeof q.correct === 'number') a = q.correct;
        else if (typeof q.answer === 'number') a = q.answer;
        else if (typeof q.answer === 'string') a = optsArr.indexOf(q.answer.trim());
        if (!(a >= 0 && a < optsArr.length)) { lost++; return; }
        qs.push({ q: text, options: optsArr, a: a, src: typeof q.src === 'string' ? q.src.trim() : '' });
      });
      if (!qs.length) { lost++; return; }
      var players = parseInt(g.players, 10);
      players = (players >= 2 && players <= 4) ? players : 1;
      var slots = 0;
      qs.forEach(function (x) { if (x.options.length > slots) slots = x.options.length; });
      out.push({
        id: String(g.id || ('g' + gi)),
        name: String(g.name || ('لعبة ' + n(gi + 1))).trim(),
        desc: String(g.desc || '').trim(),
        emoji: String(g.emoji || '🎯'),
        players: players,
        slots: slots,
        questions: qs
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
      src: q.src
    };
  }
  function startGame(i) {
    var g0 = games[i];
    if (!g0) return;
    var g = {
      id: g0.id, name: g0.name, desc: g0.desc, emoji: g0.emoji, players: g0.players,
      slots: g0.slots,
      questions: (g0.questions || []).map(shuffleQ).slice(0, 15)
    };
    var slots = applySlots(g);
    cur = {
      game: g, gi: i, qi: 0, chosen: -1, answered: false, slots: slots,
      total: g.questions.length, scores: [], marks: []
    };
    for (var k = 0; k < g.players; k++) cur.scores.push(0);
    view('play');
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
    renderQuestion();
  }

  function showResult() {
    var g = cur.game, sc = cur.scores;
    var best = Math.max.apply(null, sc);
    var prev = progress[g.id];
    var bestBefore = prev ? prev.best : 0;
    progress[g.id] = { best: Math.max(bestBefore, best), total: cur.total }; saveProgress();
    var multi = sc.length > 1;
    var bodyH = parseFloat(refs.panel.style.getPropertyValue('--smg-body-h')) || 316;
    var listH = multi ? (sc.length * 24 + (sc.length - 1) * 4) : 0;
    var fixedH = multi ? (18 + 24 + 16 + 32 + listH) : (18 + 24 + 16 + 24);
    var ring = Math.max(64, Math.min(multi ? 110 : 176, bodyH - fixedH - 8));
    refs.res.style.setProperty('--smg-ring', ring + 'px');
    refs.resList.style.flexBasis = listH + 'px';
    refs.res.style.setProperty('--smg-pct', String(Math.round((best / cur.total) * 100)));
    refs.resScore.textContent = n(best) + '/' + n(cur.total);
    refs.resOf.textContent = multi ? 'أعلى' : 'صح';
    refs.resLabel.textContent = multi ? ('أعلى نتيجة من ' + n(cur.total)) : ('إجابات صح من ' + n(cur.total));
    refs.dots.textContent = '';
    var shown = Math.min(cur.marks.length, 14);
    for (var k = 0; k < shown; k++) {
      refs.dots.appendChild(el('span', 'smg-dot' + (cur.marks[k] ? '' : ' no')));
    }
    if (cur.marks.length > shown) refs.dots.appendChild(el('span', 'smg-dot-more', '+' + n(cur.marks.length - shown)));
    refs.resList.textContent = '';
    if (multi) {
      sc.forEach(function (s, i) {
        var row = el('div', 'smg-res-row' + (s === best ? ' is-win' : ''));
        row.appendChild(el('span', 'smg-res-n', (s === best ? '🏆 ' : '') + playerName(i)));
        row.appendChild(el('span', 'smg-res-s', n(s)));
        refs.resList.appendChild(row);
      });
    }
    var after = progress[g.id].best;
    refs.resBest.textContent = (bestBefore > 0)
      ? ('أحسن نتيجة لحد دلوقتي ' + n(after) + '/' + n(cur.total))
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
