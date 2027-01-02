/* ===== v1064: كارت الوجبة كصورة (Canvas) + QR جوه كل كارت =====
   SMCard.ready() → يحمّل اللوجوهات وصورة الخلفية (مرة واحدة)
   SMCard.draw(canvas, spec)
   spec = {
     day, date, kicker, emoji, theme: 'beige' | 'dark' | 'photo',
     blocks:[{label, text, ref, hl, weight}], note, url
   }
   الثوابت: لوجو يمين + لوجو شمال فوق، وQR مع كل لوجو تحت. الكارت ١٠٨٠×١٣٥٠. */
(function (global) {
  'use strict';
  if (global.SMCard) return;

  var W = 1080, H = 1350, PAD = 60;
  var NAVY = '#09204A', CREAM = '#FFF8DE', INK = '#1B2436', MUT = '#5A6478';
  var GOLD_DAY = '#8A6516', GOLD_NIGHT = '#F0CE72';

  var IMG = { right: 'img/hdr-0.webp', left: 'img/hdr-1.webp', photo: 'img/hero.webp' };
  var CACHE = {}, READY = null;

  function loadImg(src) {
    return new Promise(function (res) {
      if (CACHE[src]) return res(CACHE[src]);
      var im = new Image();
      im.onload = function () { CACHE[src] = im; res(im); };
      im.onerror = function () { res(null); };
      im.src = src;
    });
  }
  function ready() {
    if (!READY) READY = Promise.all([loadImg(IMG.right), loadImg(IMG.left), loadImg(IMG.photo)]);
    return READY;
  }

  function ar(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function arDigits(t) { return ar(t); }
  function font(size, bold, serif) {
    return (bold ? 'bold ' : '') + size + 'px ' + (serif ? '"Naskh594", "TajawalX", serif' : '"TajawalX", system-ui, sans-serif');
  }
  function wrap(ctx, text, maxW) {
    var words = arDigits(text).replace(/\s+/g, ' ').trim().split(' '), lines = [], cur = '';
    for (var i = 0; i < words.length; i++) {
      var t = cur ? cur + ' ' + words[i] : words[i];
      if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = words[i]; }
      else cur = t;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawQr(ctx, text, x, y, size) {
    var q;
    try { q = global.SMQR.matrix(text); } catch (e) { return false; }
    var n = q.size, cell = Math.floor(size / (n + 2)), pad = Math.floor((size - cell * n) / 2);
    ctx.save();
    ctx.fillStyle = '#fff'; ctx.fillRect(x, y, size, size);
    ctx.fillStyle = '#000';
    for (var r = 0; r < n; r++) for (var c = 0; c < n; c++) if (q.m[r][c]) ctx.fillRect(x + pad + c * cell, y + pad + r * cell, cell, cell);
    ctx.restore();
    return true;
  }

  function drawLogo(ctx, im, x, y, size, ring) {
    ctx.save();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, size, size, 14); ctx.fill(); } else ctx.fillRect(x, y, size, size);
    if (im) {
      try { ctx.drawImage(im, x + 3, y + 3, size - 6, size - 6); } catch (e) {}
    }
    if (ring) { ctx.strokeStyle = ring; ctx.lineWidth = 3; ctx.strokeRect(x, y, size, size); }
    ctx.restore();
  }

  /* ---- البلوكات ---- */
  function measureBlock(ctx, b, maxH, width) {
    var labelH = b.label ? 46 : 0, refH = b.ref ? 54 : 0;
    var avail = maxH - labelH - refH;
    var size = 150, lines = [];
    for (; size >= 26; size -= 2) {
      ctx.font = font(size, false, true);
      lines = wrap(ctx, b.text, width);
      if (lines.length * size * 1.42 <= avail) break;
    }
    if (size < 26) size = 26;
    return labelH + lines.length * size * 1.42 + (b.ref ? refH : 0);
  }

  function drawBlock(ctx, b, top, maxH, width, right) {
    var cx = right - width / 2;
    var labelH = b.label ? 46 : 0, refH = b.ref ? 54 : 0;
    var avail = maxH - labelH - refH;
    var y = top;
    if (b.label) {
      ctx.textAlign = 'center'; ctx.font = font(32, true);
      ctx.fillStyle = b._gold; ctx.fillText(arDigits(b.label), cx, y + 30);
      y += labelH;
    }
    var size = 150, lines = [];
    for (; size >= 26; size -= 2) {
      ctx.font = font(size, false, true);
      lines = wrap(ctx, b.text, width);
      if (lines.length * size * 1.42 <= avail) break;
    }
    if (size < 26) size = 26;
    var lhMax = lines.length > 1 ? Math.max(size * 1.1, (avail - size * 1.15) / (lines.length - 1)) : size * 1.42;
    var lh = Math.min(size * 2.2, Math.max(size * 1.42, lhMax));
    lh = Math.min(lh, avail / Math.max(1, lines.length));
    var blockH = lines.length * lh;
    var pad = Math.max(0, (avail - blockH) / 2);
    ctx.font = font(size, false, true);
    for (var i = 0; i < lines.length; i++) {
      var baseY = y + pad + size + i * lh;
      if (i === 0 && b.hl && lines[0].indexOf(arDigits(b.hl)) === 0) {
        var hlTxt = arDigits(b.hl);
        var rest = lines[0].slice(hlTxt.length).replace(/^\s+/, '');
        var fullW = ctx.measureText(lines[0]).width;
        var x0 = cx + fullW / 2;
        ctx.textAlign = 'right';
        ctx.fillStyle = b._gold; ctx.fillText(hlTxt, x0, baseY);
        var pw = ctx.measureText(hlTxt + ' ').width;
        if (rest) { ctx.fillStyle = b._fg; ctx.fillText(rest, x0 - pw, baseY); }
      } else {
        ctx.textAlign = 'center'; ctx.fillStyle = b._fg; ctx.fillText(lines[i], cx, baseY);
      }
    }
    y += pad + blockH;
    if (b.ref) {
      y += 16;
      ctx.textAlign = 'center'; ctx.font = font(36, true); ctx.fillStyle = b._gold;
      ctx.fillText(arDigits(b.ref), cx, y + 30);
      y += refH - 24;
    }
    return y - top;
  }

  function paintPhoto(ctx, w, h) {
    var im = CACHE[IMG.photo];
    if (!im) return;
    ctx.save();
    try { ctx.filter = 'blur(13px)'; } catch (e) {}
    var s = Math.max(w / im.width, h / im.height) * 1.14;
    var dw = im.width * s, dh = im.height * s;
    try { ctx.drawImage(im, (w - dw) / 2, (h - dh) / 2, dw, dh); } catch (e) {}
    try { ctx.filter = 'none'; } catch (e) {}
    ctx.restore();
  }

  function paintBackground(ctx, w, h, theme) {
    var t = theme || 'beige';
    if (t === 'photo' || t === 'day') paintPhoto(ctx, w, h);
    if (t === 'photo') {
      var g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, 'rgba(5,14,36,0.68)');
      g.addColorStop(0.35, 'rgba(5,14,36,0.60)');
      g.addColorStop(0.62, 'rgba(5,14,36,0.62)');
      g.addColorStop(1, 'rgba(5,14,36,0.76)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      return { fg: '#FFFDF4', gold: GOLD_NIGHT, panel: 'rgba(9,32,74,0.55)', ink: '#FFFDF4' };
    }
    if (t === 'dark' || t === 'night') {
      var gg = ctx.createLinearGradient(0, 0, 0, h);
      gg.addColorStop(0, 'rgba(11,23,48,0.90)'); gg.addColorStop(1, 'rgba(19,35,72,0.88)');
      ctx.fillStyle = gg; ctx.fillRect(0, 0, w, h);
      return { fg: '#F4EFE0', gold: GOLD_NIGHT, panel: 'rgba(9,32,74,0.55)', ink: '#F4EFE0' };
    }
    var gb = ctx.createLinearGradient(0, 0, 0, h);
    gb.addColorStop(0, 'rgba(255,248,222,0.72)'); gb.addColorStop(1, 'rgba(247,237,206,0.72)');
    ctx.fillStyle = gb; ctx.fillRect(0, 0, w, h);
    return { fg: INK, gold: GOLD_DAY, panel: 'rgba(9,32,74,0.06)', ink: INK };
  }

  function draw(canvas, spec) {
    spec = spec || {};
    var w = spec.w || W, h = spec.h || H;
    canvas.width = w; canvas.height = h;
    var ctx = canvas.getContext('2d');
    ctx.direction = 'rtl'; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';

    if (!CACHE[IMG.right] || !CACHE[IMG.left] || !CACHE[IMG.photo]) {
      ready().then(function () {
        if (canvas && !canvas.__smRedrawn) { canvas.__smRedrawn = 1; try { draw(canvas, spec); } catch (e) {} }
      });
    }
    var pal = paintBackground(ctx, w, h, spec.theme);
    var gold = pal.gold, fg = pal.fg;

    /* إطار */
    ctx.strokeStyle = gold; ctx.lineWidth = 8; ctx.strokeRect(12, 12, w - 24, h - 24);

    /* الترويسة: لوجو يمين + لوجو شمال */
    var hdrH = 226, logo = 132;
    ctx.fillStyle = 'rgba(9,32,74,0.92)';
    ctx.fillRect(24, 24, w - 48, hdrH);
    drawLogo(ctx, CACHE[IMG.right], w - PAD - logo, 24 + (hdrH - logo) / 2, logo, gold);
    drawLogo(ctx, CACHE[IMG.left], PAD, 24 + (hdrH - logo) / 2, logo, gold);
    ctx.textAlign = 'center';
    ctx.fillStyle = gold; ctx.font = font(34, true);
    ctx.fillText('شباب المسيح', w / 2, 92);
    ctx.fillStyle = '#FFE9A8'; ctx.font = font(28, true);
    ctx.fillText('وجبة اليوم ' + ar(spec.day || '') + (spec.date ? ' · ' + arDigits(spec.date) : ''), w / 2, 138);
    ctx.fillStyle = '#FFFFFF'; ctx.font = font(38, true);
    ctx.fillText((spec.emoji ? spec.emoji + ' ' : '') + arDigits(spec.kicker || ''), w / 2, 190);

    /* التذييل: QR يمين مع اللوجو اليمين، وQR شمال مع اللوجو الشمال */
    var footTop = h - 352, qs = 168, qy = footTop + 12;
    ctx.strokeStyle = gold; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(PAD, footTop); ctx.lineTo(w - PAD, footTop); ctx.stroke();
    drawQr(ctx, spec.url || 'https://shabab-masih-app.pages.dev/app', (w - qs) / 2, qy, qs);
    ctx.textAlign = 'center';
    ctx.fillStyle = fg; ctx.font = font(31, true);
    ctx.fillText('امسح الكود تفتح كارت النهارده', w / 2, qy + qs + 42);
    var beige = !(spec.theme === 'night' || spec.theme === 'dark' || spec.theme === 'photo');
    ctx.fillStyle = beige ? '#4A4132' : '#DCE3F0';
    ctx.font = font(27, false);
    ctx.fillText('شباب المسيح · كنيسة الشهداء بأسيوط', w / 2, qy + qs + 80);
    ctx.fillStyle = beige ? '#7A5B10' : '#F0CE72';
    ctx.font = font(24, true);
    ctx.fillText('البرنامج: shabab-masih-app.pages.dev', w / 2, qy + qs + 116);

    /* المحتوى */
    var top = 24 + hdrH + 26, availH = footTop - 46 - top - (spec.note ? 58 : 0), width = w - PAD * 2;
    var blocks = (spec.blocks && spec.blocks.length) ? spec.blocks : [{ label: '', text: spec.body || '', ref: spec.ref, weight: 1 }];
    var totalW = 0, i;
    for (i = 0; i < blocks.length; i++) {
      blocks[i].weight = blocks[i].weight || 1;
      blocks[i]._gold = gold; blocks[i]._fg = fg;
      totalW += blocks[i].weight;
    }
    var used = [];
    for (i = 0; i < blocks.length; i++) used.push(measureBlock(ctx, blocks[i], availH, width) * blocks[i].weight);
    var sum = 0; for (i = 0; i < used.length; i++) sum += used[i];
    var gap = Math.max(10, Math.min(46, availH * 0.03));
    var usable = availH - gap * blocks.length;
    var hs = [];
    for (i = 0; i < used.length; i++) hs.push(sum > 0 ? usable * used[i] / sum : usable / blocks.length);
    var y = top;
    for (i = 0; i < blocks.length; i++) { drawBlock(ctx, blocks[i], y, hs[i], width, w - PAD); y += hs[i] + gap; }
    if (spec.note) {
      ctx.textAlign = 'center'; ctx.fillStyle = gold; ctx.font = font(34, true);
      ctx.fillText(spec.note, w / 2, footTop - 22);
    }
    return canvas;
  }

  function png(spec) {
    var c = document.createElement('canvas');
    draw(c, spec);
    return c.toDataURL('image/png');
  }

  try { ready(); } catch (e) {}
  global.SMCard = { draw: draw, png: png, ready: ready, W: W, H: H, ar: ar, themes: ['beige', 'dark', 'photo'] };
})(typeof window !== 'undefined' ? window : this);
