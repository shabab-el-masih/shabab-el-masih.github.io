/* ============================================================
   online-room.js — العميل بتاع الغرف الأونلاين (بيتحمّل عند الطلب بس)
   الاستخدام في البرنامج:
     <script src="online-room.js"></script>   // مش قبل ما اللاعب يدوس «أونلاين»
   واجهة واحدة: window.SMOnline
     SMOnline.create({teamA:'أحمر', teamB:'أزرق'})  → {code, hostToken}
     SMOnline.join(code, 'اسمي', 'a')               → وعد
     SMOnline.start() / SMOnline.answer(i) / SMOnline.next()
     SMOnline.onState(fn)                            ← أي تغيير في الغرفة
     SMOnline.leave()
   مفيش أي اتصال بالنت لو المستخدم مش فاتح الأونلاين.
   ============================================================ */
(function (w) {
  "use strict";
  var BASE = "https://shabab-rooms.shababelmasih.workers.dev"; // اتحدد بعد النشر — حساب Shababelmasih
  var st = { ws: null, room: null, token: null, host: false, code: null, cb: null, connected: false, hb: null };

  function emit() { try { st.cb && st.cb(st.room, st); } catch (e) {} }
  function api(path, body) {
    return fetch(BASE + path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body || {})
    }).then(function (r) { return r.json(); });
  }

  function connect(code, token) {
    return new Promise(function (resolve, reject) {
      var url = BASE.replace("https://", "wss://") + "/room?code=" + encodeURIComponent(code) +
        (token ? "&token=" + encodeURIComponent(token) : "");
      var ws = new WebSocket(url);
      st.ws = ws;
      ws.onopen = function () {
        st.connected = true;
        // الهوست يبعت نبضة كل ١٠ ثواني عشان الغرفة متتقفلش وهو موجود
        if (st.host) {
          var ping = function () {
            try { if (ws.readyState === 1) ws.send(JSON.stringify({ t: "host_here" })); } catch (e) {}
          };
          ping();
          if (st.hb) clearInterval(st.hb);
          st.hb = setInterval(ping, 10000);
        }
        resolve(true);
      };
      ws.onerror = function () { reject(new Error("ws_error")); };
      ws.onclose = function () { st.connected = false; if (st.hb) { clearInterval(st.hb); st.hb = null; } };
      ws.onmessage = function (ev) {
        var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
        if (m.t === "state" || m.t === "hello") { st.room = m.room; emit(); }
        else if (m.t === "joined") { st.token = m.token; st.room = m.room; try { localStorage.setItem("sm.room", JSON.stringify({ code: st.code, token: m.token })); } catch (e) {} emit(); }
        else if (m.t === "error") { emit({ error: m.code }); }
      };
    });
  }

  w.SMOnline = {
    get state() { return st.room; },
    get code() { return st.code; },
    get isHost() { return st.host; },
    onState: function (fn) { st.cb = fn; return this; },

    create: function (opts) {
      opts = opts || {};
      return api("/new", { teamA: opts.teamA, teamB: opts.teamB }).then(function (r) {
        if (!r || !r.code) throw new Error((r && r.error) || "create_failed");
        st.code = r.code; st.host = true; st.token = r.hostToken;
        try { localStorage.setItem("sm.room", JSON.stringify({ code: r.code, token: r.hostToken, host: true })); } catch (e) {}
        return connect(r.code, r.hostToken).then(function () { return r; });
      });
    },

    join: function (code, name, team) {
      code = String(code || "").toUpperCase().trim();
      st.code = code;
      return connect(code, null).then(function () {
        return new Promise(function (resolve, reject) {
          var done = false;
          var prev = st.cb;
          st.cb = function (room, s) {
            if (!done && s.token) { done = true; st.cb = prev; resolve(room); }
            if (prev) prev(room, s);
          };
          st.ws.send(JSON.stringify({ t: "join", name: name, team: team === "b" ? "b" : "a" }));
          setTimeout(function () { if (!done) { done = true; reject(new Error("join_timeout")); } }, 8000);
        });
      });
    },

    /* رجوع بعد انقطاع: بنفس الكود والتوكن */
    resume: function () {
      var saved = null;
      try { saved = JSON.parse(localStorage.getItem("sm.room") || "null"); } catch (e) {}
      if (!saved || !saved.code) return Promise.reject(new Error("nothing"));
      st.code = saved.code; st.token = saved.token; st.host = !!saved.host;
      return connect(saved.code, saved.token);
    },

    start: function () { if (st.ws) st.ws.send(JSON.stringify({ t: "start" })); },
    answer: function (i) { if (st.ws) st.ws.send(JSON.stringify({ t: "answer", choice: i })); },
    next: function () { if (st.ws) st.ws.send(JSON.stringify({ t: "next" })); },
    leave: function () {
      if (st.hb) { clearInterval(st.hb); st.hb = null; }
      try { if (st.ws) st.ws.close(); } catch (e) {}
      st.ws = null; st.room = null; st.token = null; st.host = false;
      try { localStorage.removeItem("sm.room"); } catch (e) {}
    }
  };
})(window);
