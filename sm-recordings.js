/* ============================================================
   sm-recordings.js — تبويب «التسجيلات» (دروس صوتية)
   ------------------------------------------------------------
   بيعتمد على sm-audio.js (لازم يتحمّل قبله).
   الهوك: SMAudio.mount(el)  →  بتركّب التبويب جوه أي عنصر.
   البيانات: window.SM_RECORDINGS (شوف sm-recordings.data.js)
   مفيش MutationObserver، مفيش مؤقتات، مفيش scroll.
   ============================================================ */
(function (w, d) {
  "use strict";

  var SMAudio = w.SMAudio;
  if (!SMAudio) {
    if (w.console && console.error) {
      console.error("[SMRecordings] sm-audio.js لازم يتحمّل قبل sm-recordings.js");
    }
    return;
  }
  if (typeof SMAudio.mount === "function") return; // اتركّب قبل كده

  var fmt = SMAudio.fmtTime;

  function el(tag, cls, txt) {
    var n = d.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }
  function setText(node, v) {
    if (node && node.textContent !== v) node.textContent = v;
  }
  function setFill(node, ratio) {
    if (!node) return;
    var p = ratio > 0 ? (ratio > 1 ? 1 : ratio) : 0;
    node.style.transform = "scaleX(" + p.toFixed(4) + ")";
  }
  function str(v) {
    return typeof v === "string" ? v.trim() : "";
  }

  /* ---------- تنظيف البيانات ---------- */
  function normalize(raw) {
    var out = [];
    if (!raw || typeof raw.length !== "number") return out;
    for (var i = 0; i < raw.length; i++) {
      var it = raw[i] || {};
      var src = str(it.src);
      var title = str(it.title);
      if (!src || !title) continue; // أي عنصر ناقص بياناته بيتشال، مش بيتخترع
      var dur = Number(it.duration);
      out.push({
        id: str(it.id) || "rec-" + i,
        title: title,
        speaker: str(it.speaker),
        date: str(it.date),
        src: src,
        duration: isFinite(dur) && dur > 0 ? dur : 0
      });
    }
    return out;
  }

  function readData() {
    return normalize(w.SM_RECORDINGS);
  }

  /* ---------- بناء الواجهة ---------- */
  function buildCard(item, index) {
    var card = el("div", "sm-a-card");
    card.setAttribute("role", "listitem");
    card.setAttribute("data-sm-idx", String(index));
    card.setAttribute("data-active", "0");
    card.setAttribute("data-state", "idle");

    var btn = el("button", "sm-a-play");
    btn.type = "button";
    btn.setAttribute("data-sm-act", "toggle");
    btn.setAttribute("aria-label", "شغّل: " + item.title);
    btn.appendChild(el("span", "sm-a-ico-play"));
    btn.appendChild(el("span", "sm-a-ico-pause"));

    var titleEl = el("div", "sm-a-title", item.title);

    var metaParts = [];
    if (item.speaker) metaParts.push(item.speaker);
    if (item.date) metaParts.push(item.date);
    var metaEl = el("div", "sm-a-meta", metaParts.join(" • "));

    var prog = el("div", "sm-a-prog");
    var nowEl = el("span", "sm-a-t-now", "0:00");
    var hit = el("div", "sm-a-hit");
    hit.setAttribute("role", "slider");
    hit.setAttribute("tabindex", "0");
    hit.setAttribute("aria-label", "التقدّم في " + item.title);
    hit.setAttribute("aria-valuemin", "0");
    hit.setAttribute("aria-valuemax", String(Math.round(item.duration || 0)));
    hit.setAttribute("aria-valuenow", "0");
    var track = el("div", "sm-a-track");
    var fill = el("div", "sm-a-fill");
    track.appendChild(fill);
    hit.appendChild(track);
    var endEl = el("span", "sm-a-t-end", item.duration ? fmt(item.duration) : "--:--");
    prog.appendChild(nowEl);
    prog.appendChild(hit);
    prog.appendChild(endEl);

    card.appendChild(btn);
    card.appendChild(titleEl);
    card.appendChild(metaEl);
    card.appendChild(prog);

    return {
      root: card,
      btn: btn,
      title: titleEl,
      meta: metaEl,
      now: nowEl,
      end: endEl,
      hit: hit,
      fill: fill,
      item: item
    };
  }

  function mount(target, opts) {
    if (typeof target === "string") target = d.querySelector(target);
    if (!target) throw new Error("SMAudio.mount: مفيش عنصر بالاسم ده");
    if (target.__smAudioMount) return target.__smAudioMount.api;

    opts = opts || {};
    var root = el("div", "sm-a");
    root.dir = "rtl";
    root.setAttribute("role", "region");
    root.setAttribute("aria-label", "التسجيلات");

    var head = el("div", "sm-a-head");
    var h2 = el("h2", "sm-a-h2", "التسجيلات");
    var countEl = el("span", "sm-a-count", "0");
    head.appendChild(h2);
    head.appendChild(countEl);

    var list = el("div", "sm-a-list");
    list.setAttribute("role", "list");

    var empty = el("div", "sm-a-empty");
    var eico = el("div", "sm-a-empty-ico");
    for (var b = 0; b < 5; b++) eico.appendChild(el("i"));
    var et = el("div", "sm-a-empty-t", "لسه مفيش تسجيلات");
    var es = el(
      "div",
      "sm-a-empty-s",
      "التسجيلات الصوتية هتظهر هنا أول ما تتحط في البرنامج"
    );
    empty.appendChild(eico);
    empty.appendChild(et);
    empty.appendChild(es);

    root.appendChild(head);
    root.appendChild(list);
    root.appendChild(empty);
    target.appendChild(root);

    var items = opts.items ? normalize(opts.items) : readData();
    var cards = [];
    var api = { el: root, destroy: destroy, refresh: refresh, items: items };

    function renderList() {
      while (list.firstChild) list.removeChild(list.firstChild);
      cards = [];
      for (var i = 0; i < items.length; i++) {
        var c = buildCard(items[i], i);
        cards.push(c);
        list.appendChild(c.root);
      }
      setText(countEl, String(items.length));
      var hasItems = items.length > 0;
      list.hidden = !hasItems;
      empty.hidden = hasItems;
    }

    function render(s) {
      for (var i = 0; i < cards.length; i++) {
        var c = cards[i];
        var active = !!s.has && s.id === c.item.id;
        c.root.setAttribute("data-active", active ? "1" : "0");
        c.root.setAttribute(
          "data-state",
          active ? (s.playing ? "playing" : s.busy ? "busy" : "paused") : "idle"
        );
        if (active) {
          setText(c.now, fmt(s.t));
          setText(c.end, s.dur ? fmt(s.dur) : "--:--");
          setFill(c.fill, s.dur ? s.t / s.dur : 0);
          c.hit.setAttribute("aria-valuenow", String(Math.round(s.t)));
          c.hit.setAttribute("aria-valuemax", String(Math.round(s.dur || 0)));
          c.btn.setAttribute("aria-label", (s.playing ? "وقّف: " : "شغّل: ") + c.item.title);
        } else {
          setText(c.now, "0:00");
          setText(c.end, c.item.duration ? fmt(c.item.duration) : "--:--");
          setFill(c.fill, 0);
          c.btn.setAttribute("aria-label", "شغّل: " + c.item.title);
        }
      }
    }

    function cardAt(node) {
      var card = node && node.closest ? node.closest("[data-sm-idx]") : null;
      if (!card) return null;
      var i = parseInt(card.getAttribute("data-sm-idx"), 10);
      return isFinite(i) && cards[i] ? cards[i] : null;
    }

    function onClick(e) {
      // السحب على شريط التقدّم مش تشغيل/إيقاف
      if (e.target.closest && e.target.closest(".sm-a-hit")) return;
      var card = cardAt(e.target);
      if (!card) return;
      var s = SMAudio.getState();
      if (s.has && s.id === card.item.id) {
        SMAudio.toggle();
      } else {
        SMAudio.play(card.item.src, card.item.title, metaOf(card.item), card.item.id);
      }
    }

    function metaOf(item) {
      var p = [];
      if (item.speaker) p.push(item.speaker);
      if (item.date) p.push(item.date);
      return p.join(" • ");
    }

    function onKey(e) {
      var hit = e.target.closest ? e.target.closest(".sm-a-hit") : null;
      if (!hit) return;
      var card = cardAt(hit);
      if (!card) return;
      var step = e.key === "ArrowRight" ? 5 : e.key === "ArrowLeft" ? -5 : 0;
      if (!step) return;
      e.preventDefault();
      var s = SMAudio.getState();
      if (!s.has || s.id !== card.item.id) {
        SMAudio.play(card.item.src, card.item.title, metaOf(card.item), card.item.id);
        return;
      }
      SMAudio.seek(s.t + step);
    }

    list.addEventListener("click", onClick);
    list.addEventListener("keydown", onKey);
    var unsub = SMAudio.subscribe(render);

    renderList();
    SMAudio.mountMini();
    render(SMAudio.getState());

    function refresh(nextItems) {
      items = nextItems ? normalize(nextItems) : readData();
      api.items = items;
      renderList();
      render(SMAudio.getState());
    }

    function destroy() {
      list.removeEventListener("click", onClick);
      list.removeEventListener("keydown", onKey);
      if (typeof unsub === "function") unsub();
      if (root.parentNode) root.parentNode.removeChild(root);
      delete target.__smAudioMount;
    }

    target.__smAudioMount = { api: api, destroy: destroy };
    return api;
  }

  SMAudio.mount = mount;
  SMAudio.Recordings = {
    mount: mount,
    normalize: normalize
  };
})(window, document);
