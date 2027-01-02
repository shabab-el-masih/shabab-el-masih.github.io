/* online-room-ui.js — واجهة الغرف الأونلاين | v1110
   بتشتغل بس لما اللاعب يفتح «أونلاين». بتستخدم window.SMOnline.
   الشاشة بتترسم من حالة الغرفة الجاية من الوركر — مفيش حالة محلية موازية. */
(function (w) {
  "use strict";
  var host = null, busy = false, myTeam = "a", myName = "", lastRoom = null;

  function esc(t) {
    return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function ar(n) { return String(n); }
  function pick() { return document.getElementById("oronHost") || document.getElementById("oronSlot"); }

  function shell(inner) {
    var h = '<div class="cd" style="border-color:#0b1f4d">' +
      '<h3>🌐 لعبة جماعية أونلاين</h3>' +
      '<div class="sm">كل واحد على موبايله. الهوست يفتح غرفة ويبعت الكود، والباقي ينضم.</div></div>' + inner;
    var slot = pick();
    if (slot) slot.innerHTML = h;
    return slot;
  }

  function err(msg) {
    var e = document.getElementById("oronErr");
    if (e) { e.textContent = msg || ""; e.style.display = msg ? "block" : "none"; }
  }

  function lobby() {
    shell(
      '<div class="cd"><h3>افتح غرفة</h3>' +
      '<div class="sm">انت اللي هتبدأ الأسئلة وتنقل بين الجولات.</div>' +
      '<button class="bt pri" type="button" data-oron="create" style="width:100%;margin-top:8px">افتح غرفة جديدة</button></div>' +
      '<div class="cd"><h3>انضم بكود</h3>' +
      '<div style="margin-top:6px"><input id="oronCode" type="text" inputmode="text" autocapitalize="characters" placeholder="كود الغرفة (٤ حروف/أرقام)" style="width:100%;font:inherit;font-size:16px;padding:10px;border:2px solid #d4a017;border-radius:10px;text-align:center"></div>' +
      '<div style="margin-top:6px"><input id="oronName" type="text" placeholder="اسمك" style="width:100%;font:inherit;font-size:16px;padding:10px;border:2px solid #d4a017;border-radius:10px"></div>' +
      '<div class="setrow" style="gap:6px;margin-top:8px">' +
      '<button class="bt setb" type="button" data-oron="team" data-team="a" id="oronTa" style="flex:1 1 0;width:auto">فريق أ</button>' +
      '<button class="bt setb" type="button" data-oron="team" data-team="b" id="oronTb" style="flex:1 1 0;width:auto">فريق ب</button></div>' +
      '<button class="bt pri" type="button" data-oron="join" style="width:100%;margin-top:8px">انضم</button></div>' +
      '<div class="cd"><div class="sm" id="oronErr" style="display:none;color:#b00020;font-weight:800"></div></div>' +
      '<div class="cd"><button class="bt" type="button" data-oron="exit">رجوع</button></div>'
    );
    paintTeam();
  }

  function paintTeam() {
    var a = document.getElementById("oronTa"), b = document.getElementById("oronTb");
    if (a) a.style.background = myTeam === "a" ? "#0b1f4d" : "";
    if (a) a.style.color = myTeam === "a" ? "#f2c94c" : "";
    if (b) b.style.background = myTeam === "b" ? "#0b1f4d" : "";
    if (b) b.style.color = myTeam === "b" ? "#f2c94c" : "";
  }

  function teamLine(t, room) {
    var tm = (room.teams && room.teams[t]) || {};
    var ps = (room.players || []).filter(function (p) { return p.team === t; });
    return '<div class="cd"><h3>' + esc(tm.name || (t === "a" ? "فريق أ" : "فريق ب")) +
      ' — ' + ar(tm.score || 0) + ' نقطة</h3>' +
      '<div class="sm">' + (ps.length ? ps.map(function (p) { return esc(p.name) + (p.online ? "" : " (خرج)"); }).join(" · ") : "مفيش لاعبين لسه") + '</div></div>';
  }

  function roomView(room) {
    if (!room) return;
    lastRoom = room;
    var isHost = w.SMOnline && w.SMOnline.isHost;
    var code = w.SMOnline ? w.SMOnline.code : "";
    var q = room.question;
    var h = '<div class="cd" style="text-align:center"><h3>كود الغرفة: ' + esc(code) + '</h3>' +
      '<div class="sm">الجولة ' + ar((room.round >= 0 ? room.round : 0) + 1) + ' من ' + ar(room.rounds || 0) + ' · ' + esc(room.phase) + '</div></div>';
    h += teamLine("a", room) + teamLine("b", room);
    if (room.phase === "lobby") {
      h += '<div class="cd">' + (isHost
        ? '<button class="bt pri" type="button" data-oron="start" style="width:100%">ابدأ اللعبة</button>'
        : '<div class="sm">مستنيين الهوست يبدأ…</div>') + '</div>';
    } else if (q) {
      h += '<div class="cd"><h3>' + esc(q.prompt || "") + '</h3>';
      if (q.options && q.options.length) {
        if (isHost) {
          h += '<div class="sm" style="margin-top:8px;font-weight:800">انت الهوست — بتنقل الجولات. اللاعبين بيجاوبوا من موبايلاتهم.</div>';
        } else {
        h += '<div style="margin-top:8px">';
        q.options.forEach(function (o, i) {
          h += '<button class="bt" type="button" data-oron="ans" data-i="' + i + '" style="width:100%;margin-top:6px">' + esc(o) + '</button>';
        });
        h += '</div>';
        }
      }
      if (room.phase === "reveal") {
        h += '<div class="sm" style="margin-top:10px;font-weight:800">الإجابة: ' + esc(q.answerText || "") + '</div>';
        if (q.src) h += '<div class="sm">' + esc(q.src) + '</div>';
      }
      h += '</div>';
      if (isHost && room.phase === "reveal") h += '<div class="cd"><button class="bt pri" type="button" data-oron="next" style="width:100%">الجولة اللي بعدها</button></div>';
    } else if (room.phase === "end") {
      h += '<div class="cd"><h3>خلصت اللعبة</h3></div>';
    }
    h += '<div class="cd"><button class="bt" type="button" data-oron="exit">اخرج من الغرفة</button></div>';
    shell(h);
  }

  function act(kind, data) {
    if (busy) return;
    if (kind === "create") {
      busy = true; err("");
      w.SMOnline.create({ teamA: "فريق أ", teamB: "فريق ب" }).then(function (r) {
        busy = false;
        myTeam = "a"; myName = "الهوست";
        roomView(w.SMOnline.state || { phase: "lobby", players: [], teams: {}, round: -1, rounds: 0 });
      }).catch(function (e) { busy = false; err("مش قادر أفتح الغرفة — اتأكد من النت."); });
      return;
    }
    if (kind === "join") {
      var c = (document.getElementById("oronCode") || {}).value || "";
      var n = (document.getElementById("oronName") || {}).value || "";
      c = String(c).toUpperCase().replace(/[^A-Z0-9]/g, "");
      if (c.length < 3) { err("اكتب كود الغرفة."); return; }
      if (!n.trim()) { err("اكتب اسمك."); return; }
      busy = true; err(""); myName = n.trim();
      w.SMOnline.join(c, myName, myTeam).then(function () { busy = false; roomView(w.SMOnline.state); })
        .catch(function () { busy = false; err("الكود غلط أو الغرفة قفلت."); });
      return;
    }
    if (kind === "team") { myTeam = data; paintTeam(); return; }
    if (kind === "start") { w.SMOnline.start(); return; }
    if (kind === "ans") { w.SMOnline.answer(+data); return; }
    if (kind === "next") { w.SMOnline.next(); return; }
    if (kind === "exit") { w.SMOnline.leave(); host = null; var slot = pick(); if (slot) slot.innerHTML = ""; try { if (w.__oronBack) w.__oronBack(); } catch (e) {} return; }
  }

  function onClick(e) {
    var b = e.target && e.target.closest ? e.target.closest("[data-oron]") : null;
    if (!b) return;
    e.preventDefault();
    var k = b.getAttribute("data-oron");
    if (k === "team") return act("team", b.getAttribute("data-team"));
    if (k === "ans") return act("ans", b.getAttribute("data-i"));
    act(k);
  }

  var UI = {
    open: function (opts) {
      opts = opts || {};
      host = document.createElement("div");
      host.id = "oronHost";
      var target = opts.mount || document.getElementById("scr");
      if (target) target.appendChild(host);
      document.addEventListener("click", onClick, true);
      try { w.SMOnline.onState(function (room) { roomView(room); }); } catch (e) {}
      lobby();
      return UI;
    },
    close: function () {
      document.removeEventListener("click", onClick, true);
      try { w.SMOnline.leave(); } catch (e) {}
      var h = document.getElementById("oronHost");
      if (h && h.parentNode) h.parentNode.removeChild(h);
    },
    state: function () { return lastRoom; }
  };
  w.SMOnlineUI = UI;
})(window);
