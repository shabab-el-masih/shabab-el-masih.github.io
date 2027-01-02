/* ============================================================
   sm-audio.js — SMAudio : المشغّل الصوتي الموحّد للبرنامج
   ------------------------------------------------------------
   • عنصر <audio> واحد بس على مستوى البرنامج، عايش بره الشاشات،
     فالصوت بيفضل شغّال وانت بتتنقل بين التابات.
   • مفيش MutationObserver، مفيش setInterval، مفيش setTimeout،
     مفيش scrollTo، مفيش auto-scroll.
   • التقدّم بيتحدّث على حدث timeupdate بتاع الصوت بس.
   • كل الأبعاد في CSS محجوزة، فمفيش أي layout shift.
   • مفيش أي مكتبة خارجية.
   الهوك: SMAudio.play(src, title)  +  SMAudio.mount(el) في sm-recordings.js
   ============================================================ */
(function (w, d) {
  "use strict";

  if (w.SMAudio && w.SMAudio.__smAudio === true) return;

  var RATES = [1, 1.15, 1.5];
  var LS_RATE = "sm.audio.rate";
  var MINI_ID = "sm-a-mini";

  /* ---------- أدوات ---------- */
  function safeGet(k) {
    try { return w.localStorage.getItem(k); } catch (e) { return null; }
  }
  function safeSet(k, v) {
    try { w.localStorage.setItem(k, v); } catch (e) {}
  }
  function fmt(sec) {
    var s = Math.max(0, Math.floor(Number(sec) || 0));
    var h = Math.floor(s / 3600);
    var m = Math.floor((s % 3600) / 60);
    var ss = s % 60;
    var mm = h ? (m < 10 ? "0" + m : "" + m) : "" + m;
    var sss = ss < 10 ? "0" + ss : "" + ss;
    return h ? h + ":" + mm + ":" + sss : mm + ":" + sss;
  }
  function el(tag, cls, txt) {
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function setText(node, value) {
    if (node && node.textContent !== value) node.textContent = value;
  }
  function setFill(node, ratio) {
    if (!node) return;
    var p = ratio > 0 ? (ratio > 1 ? 1 : ratio) : 0;
    node.style.transform = "scaleX(" + p.toFixed(4) + ")";
  }

  /* ---------- الحالة ---------- */
  var state = {
    src: "",
    title: "",
    sub: "",
    id: "",
    playing: false,
    busy: false,
    rate: 1,
    t: 0,
    dur: 0,
    err: ""
  };
  var pos = Object.create(null); // آخر موضع لكل ملف
  var pendingSeek = 0;
  var subs = [];
  var mini = null;
  var miniRefs = null;

  /* ---------- الصوت ---------- */
  var audio = new Audio();
  audio.preload = "metadata";
  audio.setAttribute("playsinline", "");
  audio.setAttribute("webkit-playsinline", "");

  var savedRate = parseFloat(safeGet(LS_RATE));
  if (RATES.indexOf(savedRate) !== -1) state.rate = savedRate;

  function snapshot() {
    return {
      src: state.src,
      title: state.title,
      sub: state.sub,
      id: state.id,
      playing: state.playing,
      busy: state.busy,
      rate: state.rate,
      t: state.t,
      dur: state.dur,
      err: state.err,
      has: !!state.src
    };
  }
  function emit() {
    var snap = snapshot();
    for (var i = 0; i < subs.length; i++) {
      try { subs[i](snap); } catch (e) {}
    }
  }

  function applyRate() {
    try { audio.playbackRate = state.rate; } catch (e) {}
    try { audio.defaultPlaybackRate = state.rate; } catch (e) {}
  }

  audio.addEventListener("loadedmetadata", function () {
    state.dur = isFinite(audio.duration) ? audio.duration : 0;
    if (pendingSeek > 0 && state.dur > 0 && pendingSeek < state.dur - 1) {
      try { audio.currentTime = pendingSeek; } catch (e) {}
    }
    pendingSeek = 0;
    emit();
  });

  audio.addEventListener("durationchange", function () {
    var dd = isFinite(audio.duration) ? audio.duration : 0;
    if (dd !== state.dur) { state.dur = dd; emit(); }
  });

  // التقدّم بيتحدّث هنا بس — مفيش أي مؤقت بيلف على الـDOM
  audio.addEventListener("timeupdate", function () {
    state.t = audio.currentTime || 0;
    if (state.src) pos[state.src] = state.t;
    emit();
  });

  audio.addEventListener("play", function () {
    state.playing = true; state.err = ""; emit();
  });
  audio.addEventListener("pause", function () {
    state.playing = false; emit();
  });
  audio.addEventListener("playing", function () {
    state.busy = false; state.playing = true; emit();
  });
  audio.addEventListener("waiting", function () {
    state.busy = true; emit();
  });
  audio.addEventListener("ratechange", function () {
    if (audio.playbackRate !== state.rate) {
      state.rate = audio.playbackRate; emit();
    }
  });
  audio.addEventListener("ended", function () {
    state.playing = false;
    state.t = state.dur || 0;
    if (state.src) delete pos[state.src];
    emit();
  });
  audio.addEventListener("error", function () {
    state.playing = false;
    state.busy = false;
    state.err = "الملف مش بيتحمّل";
    emit();
  });

  /* ---------- المشغّل المصغّر ---------- */
  function buildMini() {
    var root = el("div", "sm-a-mini");
    root.id = MINI_ID;
    root.dir = "rtl";
    root.setAttribute("role", "region");
    root.setAttribute("aria-label", "المشغّل الصوتي");
    root.setAttribute("data-sm-visible", "0");

    var seek = el("div", "sm-a-mini-seek");
    var track = el("div", "sm-a-track");
    var fill = el("div", "sm-a-fill");
    track.appendChild(fill);
    seek.appendChild(track);

    var row = el("div", "sm-a-mini-row");

    var btn = el("button", "sm-a-mini-play");
    btn.type = "button";
    btn.setAttribute("data-sm-act", "toggle");
    btn.setAttribute("aria-label", "تشغيل أو إيقاف");
    var ip = el("span", "sm-a-ico-play");
    var iz = el("span", "sm-a-ico-pause");
    btn.appendChild(ip);
    btn.appendChild(iz);

    var txt = el("div", "sm-a-mini-txt");
    var titleEl = el("div", "sm-a-mini-title", "");
    var subEl = el("div", "sm-a-mini-sub");
    var nowEl = el("span", "sm-a-mini-time", "0:00");
    var sep = el("span", "sm-a-mini-sep", "/");
    var totEl = el("span", "sm-a-mini-total", "--:--");
    var stateEl = el("span", "sm-a-mini-state", "بيحمّل…");
    subEl.appendChild(nowEl);
    subEl.appendChild(sep);
    subEl.appendChild(totEl);
    subEl.appendChild(stateEl);
    txt.appendChild(titleEl);
    txt.appendChild(subEl);

    var rateBtn = el("button", "sm-a-mini-rate", "1×");
    rateBtn.type = "button";
    rateBtn.setAttribute("data-sm-act", "rate");
    rateBtn.setAttribute("aria-label", "سرعة التشغيل");

    var closeBtn = el("button", "sm-a-mini-close", "×");
    closeBtn.type = "button";
    closeBtn.setAttribute("data-sm-act", "close");
    closeBtn.setAttribute("aria-label", "اقفل المشغّل");

    row.appendChild(btn);
    row.appendChild(txt);
    row.appendChild(rateBtn);
    row.appendChild(closeBtn);
    root.appendChild(seek);
    root.appendChild(row);

    miniRefs = {
      root: root,
      fill: fill,
      btn: btn,
      title: titleEl,
      now: nowEl,
      tot: totEl,
      rate: rateBtn,
      state: stateEl,
      seekTrack: track
    };
    return root;
  }

  function renderMini(s) {
    if (!miniRefs) return;
    setText(miniRefs.title, s.title || "");
    setText(miniRefs.now, fmt(s.t));
    setText(miniRefs.tot, s.dur ? fmt(s.dur) : "--:--");
    setText(miniRefs.rate, String(s.rate) + "×");
    setText(miniRefs.state, s.err || "بيحمّل…");
    setFill(miniRefs.fill, s.dur ? s.t / s.dur : 0);
    miniRefs.root.setAttribute("data-sm-visible", s.has ? "1" : "0");
    miniRefs.root.setAttribute("data-state", s.playing ? "playing" : "paused");
    miniRefs.root.setAttribute("data-busy", s.busy || s.err ? "1" : "0");
    miniRefs.root.setAttribute("data-err", s.err ? "1" : "0");
    miniRefs.btn.setAttribute("aria-label", s.playing ? "وقّف" : "شغّل");
  }

  function ensureMini() {
    if (mini && mini.isConnected) return mini;
    mini = d.getElementById(MINI_ID);
    if (!mini) {
      mini = buildMini();
      d.body.appendChild(mini);
    } else {
      // لو موجود من نسخة قديمة، نعيد ربط المراجع بالعناصر اللي جواه
      miniRefs = {
        root: mini,
        fill: mini.querySelector(".sm-a-fill"),
        btn: mini.querySelector(".sm-a-mini-play"),
        title: mini.querySelector(".sm-a-mini-title"),
        now: mini.querySelector(".sm-a-mini-time"),
        tot: mini.querySelector(".sm-a-mini-total"),
        rate: mini.querySelector(".sm-a-mini-rate"),
        state: mini.querySelector(".sm-a-mini-state"),
        seekTrack: mini.querySelector(".sm-a-mini-seek .sm-a-track")
      };
    }
    mini.addEventListener("click", onMiniClick);
    subs.push(renderMini);
    renderMini(snapshot());
    return mini;
  }

  function onMiniClick(e) {
    var t = e.target;
    var act = t && t.closest ? t.closest("[data-sm-act]") : null;
    if (!act) return;
    var a = act.getAttribute("data-sm-act");
    if (a === "toggle") { toggle(); }
    else if (a === "rate") { cycleRate(); }
    else if (a === "close") { close(); }
  }

  /* ---------- السحب على شريط التقدّم ---------- */
  var dragTrack = null;

  function ratioFromEvent(track, clientX) {
    var r = track.getBoundingClientRect();
    if (!r.width) return 0;
    var p = (clientX - r.left) / r.width;
    return p < 0 ? 0 : p > 1 ? 1 : p;
  }
  function seekTo(track, clientX) {
    if (!state.src || !state.dur) return;
    var p = ratioFromEvent(track, clientX);
    try { audio.currentTime = p * state.dur; } catch (e) {}
    state.t = p * state.dur;
    setFill(miniRefs && miniRefs.fill, p);
    emit();
  }
  function onSeekDown(e) {
    if (!e.target || !e.target.closest) return;
    // بس أشرطة التقدّم بتاعة الوحدة، مش أي شريط تاني في البرنامج
    if (!e.target.closest(".sm-a-hit, .sm-a-mini-seek")) return;
    var track = e.target.closest(".sm-a-track");
    if (!track) return;
    dragTrack = track;
    try { track.setPointerCapture(e.pointerId); } catch (err) {}
    seekTo(track, e.clientX);
    e.preventDefault();
  }
  function onSeekMove(e) {
    if (!dragTrack) return;
    seekTo(dragTrack, e.clientX);
  }
  function onSeekUp() {
    dragTrack = null;
  }
  d.addEventListener("pointerdown", onSeekDown);
  d.addEventListener("pointermove", onSeekMove, { passive: true });
  d.addEventListener("pointerup", onSeekUp, { passive: true });
  d.addEventListener("pointercancel", onSeekUp, { passive: true });

  /* ---------- شاشة القفل (لو المتصفح/الويب فيو بيدعمها) ---------- */
  function updateMediaSession() {
    try {
      if (!("mediaSession" in navigator)) return;
      if (!state.src) { navigator.mediaSession.metadata = null; return; }
      if (typeof w.MediaMetadata === "function") {
        navigator.mediaSession.metadata = new w.MediaMetadata({
          title: state.title || "",
          artist: state.sub || "",
          album: "برنامج شباب المسيح"
        });
      }
      if (!updateMediaSession.bound) {
        updateMediaSession.bound = true;
        navigator.mediaSession.setActionHandler("play", function () { if (state.src) play(state.src); });
        navigator.mediaSession.setActionHandler("pause", function () { pause(); });
        navigator.mediaSession.setActionHandler("seekbackward", function () { seek((audio.currentTime || 0) - 15); });
        navigator.mediaSession.setActionHandler("seekforward", function () { seek((audio.currentTime || 0) + 15); });
      }
    } catch (e) {}
  }

  /* ---------- الواجهة العامة ---------- */
  function play(src, title, sub, id) {
    if (!src) return Promise.resolve(false);
    try{ var __k='bb';
      if(/لعبة|العب|نقاط|تحدي/.test(String(title||'')))__k='gm';
      if(/بداية البرنامج|يا كنيسة الشهداء|افتتاح/.test(String(title||'')))__k='wel';
      if(/منبه|تنبيه/.test(String(title||'')))__k='alm';
      if(window.__sndOn&&!window.__sndOn(__k))return Promise.resolve(false);
    }catch(e){}
    src = String(src);
    var same = state.src === src;

    if (!same) {
      if (state.src) pos[state.src] = audio.currentTime || 0;
      state.src = src;
      state.title = title ? String(title) : "";
      state.sub = sub ? String(sub) : "";
      state.id = id ? String(id) : "";
      state.t = 0;
      state.dur = 0;
      state.err = "";
      state.busy = true;
      pendingSeek = pos[src] || 0;
      audio.src = src;
    } else {
      if (title) state.title = String(title);
      if (sub) state.sub = String(sub);
      if (id) state.id = String(id);
    }
    ensureMini();
    applyRate();
    updateMediaSession();
    if (same && (audio.ended || (state.dur > 0 && audio.currentTime >= state.dur - 0.2))) {
      try { audio.currentTime = 0; } catch (e) {}
      state.t = 0;
    }
    emit();

    var p;
    try { p = audio.play(); } catch (e) { p = null; }
    if (p && typeof p.then === "function") {
      p.then(function () { state.busy = false; emit(); }, function () {
        state.busy = false;
        state.playing = false;
        if (!state.err) state.err = "دوس تاني على التشغيل";
        emit();
      });
    }
    return p || Promise.resolve(true);
  }

  function pause() {
    try { audio.pause(); } catch (e) {}
    state.playing = false;
    emit();
  }

  function toggle() {
    if (!state.src) return false;
    if (audio.paused) { play(state.src); return true; }
    pause();
    return false;
  }

  function stop() {
    try { audio.pause(); } catch (e) {}
    try { audio.currentTime = 0; } catch (e) {}
    state.t = 0;
    state.playing = false;
    if (state.src) delete pos[state.src];
    emit();
  }

  function close() {
    try { audio.pause(); } catch (e) {}
    try { audio.removeAttribute("src"); audio.load(); } catch (e) {}
    if (state.src) delete pos[state.src];
    state.src = "";
    state.title = "";
    state.sub = "";
    state.id = "";
    state.t = 0;
    state.dur = 0;
    state.playing = false;
    state.busy = false;
    state.err = "";
    pendingSeek = 0;
    emit();
  }

  function seek(sec) {
    if (!state.src || !state.dur) return;
    var v = Math.max(0, Math.min(state.dur, Number(sec) || 0));
    try { audio.currentTime = v; } catch (e) {}
    state.t = v;
    emit();
  }

  function setRate(r) {
    var v = Number(r);
    if (RATES.indexOf(v) === -1) v = 1;
    state.rate = v;
    applyRate();
    safeSet(LS_RATE, String(v));
    emit();
    return v;
  }

  function cycleRate() {
    var i = RATES.indexOf(state.rate);
    return setRate(RATES[(i + 1) % RATES.length]);
  }

  function setTheme(mode) {
    var m = mode === "night" || mode === "day" ? mode : "";
    var roots = d.querySelectorAll(".sm-a, .sm-a-mini");
    for (var i = 0; i < roots.length; i++) {
      if (m) roots[i].setAttribute("data-sm-theme", m);
      else roots[i].removeAttribute("data-sm-theme");
    }
  }

  function subscribe(fn) {
    if (typeof fn !== "function") return function () {};
    subs.push(fn);
    fn(snapshot());
    return function () {
      var i = subs.indexOf(fn);
      if (i !== -1) subs.splice(i, 1);
    };
  }

  var api = {
    __smAudio: true,
    version: "1.0.0",
    rates: RATES.slice(),
    mountMini: ensureMini,
    play: play,
    pause: pause,
    toggle: toggle,
    stop: stop,
    close: close,
    seek: seek,
    seekRatio: function (p) { if (state.dur) seek(state.dur * p); },
    setRate: setRate,
    cycleRate: cycleRate,
    setTheme: setTheme,
    subscribe: subscribe,
    getState: snapshot,
    fmtTime: fmt,
    element: function () { return audio; }
  };

  w.SMAudio = api;
})(window, document);
