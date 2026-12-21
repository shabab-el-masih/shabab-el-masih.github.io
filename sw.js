/* شباب المسيح، service worker v371: الصفحة تشتغل من غير نت بعد أول فتح */
var C = 'shabab-offline-v799b';
var PFX = 'shabab-offline-';
var DOC = './app.html';
var MIN_DOC = 2500000;
var PRE = ['./manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './a/kd/pgs.js', './a/yb/ybs.js', './aud.json', './d/agz.b64', './d/bibz.b64', './d/jrz.b64', './d/katz.b64', './d/khz.b64', './d/synz.b64', './a/narr/exp-ag.ogg', './a/narr/exp-alm.ogg', './a/narr/exp-arnote.ogg', './a/narr/exp-bb.ogg', './a/narr/exp-bet.ogg', './a/narr/exp-bk.ogg', './a/narr/exp-bkp.ogg', './a/narr/exp-bo.ogg', './a/narr/exp-cf.ogg', './a/narr/exp-ch.ogg', './a/narr/exp-chn.ogg', './a/narr/exp-enc.ogg', './a/narr/exp-fe.ogg', './a/narr/exp-feel.ogg', './a/narr/exp-fv.ogg', './a/narr/exp-gm.ogg', './a/narr/exp-hbt.ogg', './a/narr/exp-hy.ogg', './a/narr/exp-jr0.ogg', './a/narr/exp-jr1.ogg', './a/narr/exp-kat.ogg', './a/narr/exp-kd.ogg', './a/narr/exp-kh.ogg', './a/narr/exp-kids.ogg', './a/narr/exp-lb.ogg', './a/narr/exp-md.ogg', './a/narr/exp-meal.ogg', './a/narr/exp-mf.ogg', './a/narr/exp-p.ogg', './a/narr/exp-past.ogg', './a/narr/exp-pj.ogg', './a/narr/exp-pry.ogg', './a/narr/exp-pt.ogg', './a/narr/exp-qa.ogg', './a/narr/exp-qd.ogg', './a/narr/exp-rec.ogg', './a/narr/exp-sar.ogg', './a/narr/exp-sc.ogg', './a/narr/exp-smk.ogg', './a/narr/exp-swm.ogg', './a/narr/exp-sx.ogg', './a/narr/exp-tl.ogg', './a/narr/exp-voice.ogg', './a/narr/exp-vr.ogg', './a/narr/exp-yb.ogg', './a/narr/exp-ywm.ogg', './a/narr/intro-1.ogg', './a/narr/intro-10.ogg', './a/narr/intro-11.ogg', './a/narr/intro-12.ogg', './a/narr/intro-13.ogg', './a/narr/intro-14.ogg', './a/narr/intro-15.ogg', './a/narr/intro-16.ogg', './a/narr/intro-17.ogg', './a/narr/intro-2.ogg', './a/narr/intro-3.ogg', './a/narr/intro-4.ogg', './a/narr/intro-5.ogg', './a/narr/intro-6.ogg', './a/narr/intro-7.ogg', './a/narr/intro-8.ogg', './a/narr/intro-9.ogg', './a/narr/narr-exp-font.ogg', './a/narr/narr-exp-gm.ogg', './a/narr/narr-exp-home.ogg', './a/narr/narr-exp-hy.ogg', './a/narr/narr-exp-install.ogg', './a/narr/narr-exp-me.ogg', './a/narr/narr-exp-night.ogg', './a/narr/narr-exp-prayers.ogg', './a/narr/narr-exp-rec.ogg', './a/narr/narr-exp-update.ogg'];

async function killIfOff() {
  try {
    var r = await fetch('./sw-off.json', { cache: 'no-store' });
    if (!r || !r.ok) return false;
    var j = await r.json();
    if (j && j.off === true) {
      var ks = await caches.keys();
      for (var i = 0; i < ks.length; i++) { if (ks[i].indexOf(PFX) === 0) { try { await caches.delete(ks[i]); } catch (_) {} } }
      try { await self.registration.unregister(); } catch (_) {}
      return true;
    }
  } catch (_) {}
  return false;
}

self.addEventListener('install', function (e) {
  e.waitUntil((async function () {
    try {
      var c = await caches.open(C);
      try {
        var r = await fetch(new Request(DOC, { cache: 'reload' }));
        if (r && r.ok) { var b = await r.clone().blob(); if (b.size >= MIN_DOC) await c.put(DOC, r); }
      } catch (_) {}
      for (var i = 0; i < PRE.length; i++) {
        try { var x = await fetch(new Request(PRE[i], { cache: 'reload' })); if (x && x.ok) await c.put(PRE[i], x); } catch (_) {}
      }
    } catch (_) {}
    try { self.skipWaiting(); } catch (_) {}
  })());
});

self.addEventListener('activate', function (e) {
  e.waitUntil((async function () {
    try {
      var ks = await caches.keys();
      for (var i = 0; i < ks.length; i++) {
        if (ks[i].indexOf(PFX) === 0 && ks[i] !== C) { try { await caches.delete(ks[i]); } catch (_) {} }
      }
    } catch (_) {}
    var off = await killIfOff();
    if (!off) { try { await self.clients.claim(); } catch (_) {} }
  })());
});

function timeoutFetch(req, ms) {
  return new Promise(function (res, rej) {
    var done = false;
    var t = setTimeout(function () { if (!done) { done = true; rej(new Error('timeout')); } }, ms);
    fetch(req).then(function (r) { if (!done) { done = true; clearTimeout(t); res(r); } }, function (er) { if (!done) { done = true; clearTimeout(t); rej(er); } });
  });
}


/* v612b: تسجيل الكلمة يتخزن عند الطلب، وبيتخدم منه طلبات Range عشان الـseek يشتغل أوفلاين */
var RECBG = {};
async function rangeFromCache(req, cached) {
  var buf = await cached.clone().arrayBuffer();
  var size = buf.byteLength;
  var m = /bytes=(\d*)-(\d*)/.exec(req.headers.get('range') || '');
  var start = (m && m[1]) ? parseInt(m[1], 10) : 0;
  var end = (m && m[2]) ? parseInt(m[2], 10) : size - 1;
  if (end >= size) end = size - 1;
  if (start > end) start = 0;
  var chunk = buf.slice(start, end + 1);
  var h = new Headers();
  h.set('Content-Type', cached.headers.get('Content-Type') || 'video/mpeg');
  h.set('Content-Range', 'bytes ' + start + '-' + end + '/' + size);
  h.set('Content-Length', String(chunk.byteLength));
  h.set('Accept-Ranges', 'bytes');
  return new Response(chunk, { status: 206, statusText: 'Partial Content', headers: h });
}
function recBg(url) {
  if (RECBG[url]) return;
  RECBG[url] = 1;
  try {
    fetch(new Request(url, { cache: 'reload' })).then(function (r) {
      if (r && r.ok && r.status === 200) {
        return caches.open(C).then(function (c) { return c.put(url, r); });
      }
    }).catch(function () { RECBG[url] = 0; });
  } catch (_) { RECBG[url] = 0; }
}

self.addEventListener('message', function (e) {
  try {
    var d = e.data || {};
    if (!d.dl) return;
    var u2 = new URL(d.dl, self.location.origin);
    if (u2.origin !== self.location.origin) return;
    if (!/^\/a\/rec\//.test(u2.pathname)) return;
    recBg(u2.origin + u2.pathname);
  } catch (_) {}
});

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u;
  try { u = new URL(r.url); } catch (_) { return; }
  if (u.origin !== self.location.origin) return;
  var p = u.pathname;
  if (/\/(version|sw-off)\.json$/.test(p)) return;
  if (/^\/a\/(q|s|v)\//.test(p) || /^\/_vercel\//.test(p) || /\/sw\.js$/.test(p)) return;
  if (/^\/a\/rec\//.test(p)) {
    e.respondWith((async function () {
      var key = u.origin + u.pathname;
      var cc = null;
      try { cc = await caches.open(C); } catch (_) {}
      var hit = null;
      try { if (cc) hit = await cc.match(key, { ignoreSearch: true }); } catch (_) {}
      var wantsRange = !!r.headers.get('range');
      if (wantsRange) {
        try {
          var rs = await fetch(r);
          if (rs && (rs.status === 200 || rs.status === 206)) { return rs; }
        } catch (_) {}
        if (hit) { try { return await rangeFromCache(r, hit); } catch (_) {} }
        return new Response('', { status: 504, statusText: 'offline' });
      }
      if (hit) return hit;
      try {
        var r2 = await fetch(r);
        if (r2 && r2.ok) {
          if (r2.status === 200 && cc) { try { await cc.put(key, r2.clone()); } catch (_) {} }
          return r2;
        }
      } catch (_) {}
      return new Response('', { status: 504, statusText: 'offline' });
    })());
    return;
  }
  var isStatic = /\.(png|jpg|jpeg|webp|gif|svg|ico|woff2?|ttf|mp3|ogg|mp4|webm|css)$/.test(p) || (/^\/a\//.test(p) && !/\.js$/.test(p) && !/^\/a\/(kd|yb)\//.test(p));
  if (isStatic) {
    e.respondWith((async function () {
      var cc = null;
      try { cc = await caches.open(C); var hit = await cc.match(r, { ignoreSearch: true }); if (hit) return hit; } catch (_) {}
      try {
        var rs = await fetch(r);
        if (rs && rs.ok && rs.status === 200) { try { if (!cc) cc = await caches.open(C); await cc.put(r, rs.clone()); } catch (_) {} }
        return rs;
      } catch (_) {
        return new Response('', { status: 504, statusText: 'offline' });
      }
    })());
    return;
  }

  if (/^\/a\/au\//.test(p)) {
    e.respondWith((async function () {
      try { var c0 = await caches.open(C); var h0 = await c0.match(r, { ignoreSearch: true }); if (h0) return h0; } catch (_) {}
      try {
        var rs = await fetch(r);
        if (rs && rs.ok && rs.status === 200) { try { var c1 = await caches.open(C); c1.put(r, rs.clone()); } catch (_) {} }
        return rs;
      } catch (_) {
        try { var c2 = await caches.open(C); var h2 = await c2.match(r, { ignoreSearch: true }); if (h2) return h2; } catch (_) {}
        return new Response('', { status: 504, statusText: 'offline' });
      }
    })());
    return;
  }

  var isDoc = (r.mode === 'navigate') || /\/(app|index)\.html$/.test(p);
  if (isDoc) {
    e.respondWith((async function () {
      try {
        var resp = await timeoutFetch(new Request(r.url, { cache: 'no-cache', credentials: r.credentials, redirect: 'follow' }), 8000);
        if (resp && resp.ok) {
          try { var cl = resp.clone(); var b = await cl.clone().blob(); if (b.size >= MIN_DOC) { var c = await caches.open(C); await c.put(DOC, resp.clone()); } } catch (_) {}
          e.waitUntil(killIfOff());
          return resp;
        }
        if (resp && resp.status < 500) return resp;
      } catch (_) {}
      try {
        var c2 = await caches.open(C);
        var hit = await c2.match(DOC);
        if (hit) return hit;
      } catch (_) {}
      try { return await fetch(r); } catch (_) {}
      return new Response('<!doctype html><meta charset="utf-8"><title>محتاج نت</title><body style="font-family:sans-serif;text-align:center;padding:44px 22px;direction:rtl;color:#0b1f4d"><h2>محتاج نت أول مرة</h2><p>افتح البرنامج مرة واحدة والنت شغال، وبعدها هيشتغل من غير نت.</p></body>', { status: 200, headers: { 'content-type': 'text/html; charset=utf-8' } });
    })());
    return;
  }

  e.respondWith((async function () {
    try {
      var resp = await fetch(r);
      if (resp && resp.ok && resp.status === 200) {
        try { var c = await caches.open(C); await c.put(r, resp.clone()); } catch (_) {}
      }
      return resp;
    } catch (_) {
      try {
        var c3 = await caches.open(C);
        var h = await c3.match(r, { ignoreSearch: true });
        if (h) return h;
      } catch (_) {}
      return new Response('', { status: 504, statusText: 'offline' });
    }
  })());
});
