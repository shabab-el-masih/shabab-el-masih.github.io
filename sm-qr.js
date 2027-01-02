/* ===== v1064: مولّد QR صغير (بايت مود، تصحيح M، إصدارات ١–١٠) =====
   الاستخدام: SMQR.matrix(text) -> {size, m:[[0|1]]}
   مبني من المعيار، ومتحقق منه بمقارنة مصفوفته بمكتبة qrcode بايثون. */
(function (global) {
  'use strict';
  if (global.SMQR) return;

  /* --- GF(256) --- */
  var EXP = new Array(512), LOG = new Array(256);
  (function () {
    var x = 1;
    for (var i = 0; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
    for (var j = 255; j < 512; j++) EXP[j] = EXP[j - 255];
  })();
  function gmul(a, b) { if (a === 0 || b === 0) return 0; return EXP[LOG[a] + LOG[b]]; }
  function rsGen(n) {
    var g = [1];
    for (var i = 0; i < n; i++) {
      var ng = new Array(g.length + 1); for (var k = 0; k < ng.length; k++) ng[k] = 0;
      for (var j = 0; j < g.length; j++) { ng[j] ^= g[j]; ng[j + 1] ^= gmul(g[j], EXP[i]); }
      g = ng;
    }
    return g;
  }
  function rsEncode(data, ecLen) {
    var gen = rsGen(ecLen), res = new Array(ecLen);
    for (var i = 0; i < ecLen; i++) res[i] = 0;
    for (var d = 0; d < data.length; d++) {
      var factor = data[d] ^ res[0];
      res.shift(); res.push(0);
      if (factor !== 0) for (var j = 0; j < ecLen; j++) res[j] ^= gmul(gen[j + 1], factor);
    }
    return res;
  }

  /* --- جداول الإصدارات (ECL M): [ecPerBlock, [[blocks, dataPerBlock], ...]] --- */
  var V = {
    1:  [10, [[1, 16]]],
    2:  [16, [[1, 28]]],
    3:  [26, [[1, 44]]],
    4:  [18, [[2, 32]]],
    5:  [24, [[2, 43]]],
    6:  [16, [[4, 27]]],
    7:  [18, [[4, 31]]],
    8:  [22, [[2, 38], [2, 39]]],
    9:  [22, [[3, 36], [2, 37]]],
    10: [26, [[4, 43], [1, 44]]]
  };
  var ALIGN = {
    1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30],
    6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46], 10: [6, 28, 50]
  };

  function dataCapacity(v) {
    var t = V[v], n = 0;
    for (var i = 0; i < t[1].length; i++) n += t[1][i][0] * t[1][i][1];
    return n;
  }
  function bitLen(v) { return v < 10 ? 8 : 16; }

  function utf8bytes(str) {
    var out = [];
    for (var i = 0; i < str.length; i++) {
      var c = str.charCodeAt(i);
      if (c < 0x80) out.push(c);
      else if (c < 0x800) { out.push(0xc0 | (c >> 6), 0x80 | (c & 63)); }
      else if (c >= 0xd800 && c < 0xdc00) {
        var c2 = str.charCodeAt(++i);
        var cp = 0x10000 + ((c - 0xd800) << 10) + (c2 - 0xdc00);
        out.push(0xf0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63));
      } else { out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63)); }
    }
    return out;
  }

  function buildData(bytes, v) {
    var bits = [];
    function push(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); }
    push(4, 4);                       /* byte mode */
    push(bytes.length, bitLen(v));
    for (var i = 0; i < bytes.length; i++) push(bytes[i], 8);
    var cap = dataCapacity(v) * 8;
    var term = Math.min(4, cap - bits.length);
    for (var t = 0; t < term; t++) bits.push(0);
    while (bits.length % 8) bits.push(0);
    var words = [];
    for (var b = 0; b < bits.length; b += 8) {
      var w = 0; for (var k = 0; k < 8; k++) w = (w << 1) | bits[b + k];
      words.push(w);
    }
    var pad = [0xec, 0x11], pi = 0;
    while (words.length < dataCapacity(v)) { words.push(pad[pi % 2]); pi++; }
    return words;
  }

  function interleave(words, v) {
    var t = V[v], ecLen = t[0], blocks = [], pos = 0, i, j;
    for (i = 0; i < t[1].length; i++) {
      for (j = 0; j < t[1][i][0]; j++) {
        var d = words.slice(pos, pos + t[1][i][1]); pos += t[1][i][1];
        blocks.push({ d: d, e: rsEncode(d, ecLen) });
      }
    }
    var out = [], maxD = 0;
    for (i = 0; i < blocks.length; i++) maxD = Math.max(maxD, blocks[i].d.length);
    for (i = 0; i < maxD; i++) for (j = 0; j < blocks.length; j++) if (i < blocks[j].d.length) out.push(blocks[j].d[i]);
    for (i = 0; i < ecLen; i++) for (j = 0; j < blocks.length; j++) out.push(blocks[j].e[i]);
    return out;
  }

  function matrixOf(v) {
    var size = v * 4 + 17, m = [], reserved = [], i, j;
    for (i = 0; i < size; i++) { m.push(new Array(size).fill(0)); reserved.push(new Array(size).fill(0)); }
    function set(x, y, val) { m[y][x] = val ? 1 : 0; reserved[y][x] = 1; }
    /* finder + separators */
    function finder(cx, cy) {
      for (var dy = -1; dy <= 7; dy++) for (var dx = -1; dx <= 7; dx++) {
        var x = cx + dx, y = cy + dy;
        if (x < 0 || y < 0 || x >= size || y >= size) continue;
        var on = (dx >= 0 && dx <= 6 && (dy === 0 || dy === 6)) || (dy >= 0 && dy <= 6 && (dx === 0 || dx === 6)) ||
                 (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
        set(x, y, on);
      }
    }
    finder(0, 0); finder(size - 7, 0); finder(0, size - 7);
    /* timing */
    for (i = 8; i < size - 8; i++) { set(i, 6, i % 2 === 0); set(6, i, i % 2 === 0); }
    /* alignment */
    var al = ALIGN[v];
    for (i = 0; i < al.length; i++) for (j = 0; j < al.length; j++) {
      var ax = al[j], ay = al[i];
      if ((ax === 6 && ay === 6) || (ax === 6 && ay === size - 7) || (ax === size - 7 && ay === 6)) continue;
      for (var dy2 = -2; dy2 <= 2; dy2++) for (var dx2 = -2; dx2 <= 2; dx2++) {
        var on2 = Math.max(Math.abs(dx2), Math.abs(dy2)) !== 1;
        set(ax + dx2, ay + dy2, on2);
      }
    }
    /* reserve format/version areas */
    for (i = 0; i < 9; i++) { if (!reserved[8][i]) { m[8][i] = 0; reserved[8][i] = 1; } if (!reserved[i][8]) { m[i][8] = 0; reserved[i][8] = 1; } }
    for (i = 0; i < 8; i++) { reserved[8][size - 1 - i] = 1; reserved[size - 1 - i][8] = 1; }
    m[size - 8][8] = 1; reserved[size - 8][8] = 1;   /* dark module */
    if (v >= 7) {
      for (i = 0; i < 6; i++) for (j = 0; j < 3; j++) {
        reserved[size - 11 + j][i] = 1; reserved[i][size - 11 + j] = 1;
      }
    }
    return { size: size, m: m, reserved: reserved };
  }

  function placeData(M, bits) {
    var size = M.size, m = M.m, res = M.reserved, idx = 0, up = true;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < size; vert++) {
        var y = up ? size - 1 - vert : vert;
        for (var k = 0; k < 2; k++) {
          var x = right - k;
          if (res[y][x]) continue;
          var bit = idx < bits.length ? bits[idx] : 0;
          m[y][x] = bit; idx++;
        }
      }
      up = !up;
    }
  }

  var MASKS = [
    function (y, x) { return (x + y) % 2 === 0; },
    function (y, x) { return y % 2 === 0; },
    function (y, x) { return x % 3 === 0; },
    function (y, x) { return (x + y) % 3 === 0; },
    function (y, x) { return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0; },
    function (y, x) { return ((x * y) % 2) + ((x * y) % 3) === 0; },
    function (y, x) { return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0; },
    function (y, x) { return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0; }
  ];

  function applyMask(M, maskId, dataOnly) {
    var size = M.size, out = [], y, x;
    for (y = 0; y < size; y++) out.push(M.m[y].slice());
    for (y = 0; y < size; y++) for (x = 0; x < size; x++) {
      if (dataOnly && M.reserved[y][x]) continue;
      if (MASKS[maskId](y, x)) out[y][x] ^= 1;
    }
    return out;
  }

  function fmtBits(maskId) {
    var data = (0 << 3) | maskId;              /* ECL M = 00 */
    var rem = data << 10;
    for (var i = 14; i >= 10; i--) if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
    return ((data << 10) | rem) ^ 0x5412;
  }

  function putFormat(m, size, maskId) {
    var bits = fmtBits(maskId), i;
    function bit(n) { return (bits >> n) & 1; }
    /* الإحداثيات (x,y) زي المعيار: العمود الأول ثم الصف */
    for (i = 0; i <= 5; i++) m[i][8] = bit(i);
    m[7][8] = bit(6); m[8][8] = bit(7); m[8][7] = bit(8);
    for (i = 9; i <= 14; i++) m[8][14 - i] = bit(i);
    for (i = 0; i <= 7; i++) m[8][size - 1 - i] = bit(i);
    for (i = 8; i <= 14; i++) m[size - 15 + i][8] = bit(i);
    m[size - 8][8] = 1;
  }

  function putVersion(m, size, v) {
    if (v < 7) return;
    var rem = v << 12;
    for (var i = 17; i >= 12; i--) if ((rem >> i) & 1) rem ^= 0x1f25 << (i - 12);
    var bits = (v << 12) | rem;
    for (var j = 0; j < 18; j++) {
      var b = (bits >> j) & 1;
      var a = Math.floor(j / 3), c = j % 3;
      m[size - 11 + c][a] = b;
      m[a][size - 11 + c] = b;
    }
  }

  function penalty(m, size) {
    var score = 0, x, y, run, i;
    for (y = 0; y < size; y++) {
      run = 1;
      for (x = 1; x < size; x++) {
        if (m[y][x] === m[y][x - 1]) { run++; if (run === 5) score += 3; else if (run > 5) score++; }
        else run = 1;
      }
    }
    for (x = 0; x < size; x++) {
      run = 1;
      for (y = 1; y < size; y++) {
        if (m[y][x] === m[y - 1][x]) { run++; if (run === 5) score += 3; else if (run > 5) score++; }
        else run = 1;
      }
    }
    for (y = 0; y < size - 1; y++) for (x = 0; x < size - 1; x++) {
      var c = m[y][x];
      if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) score += 3;
    }
    var pat1 = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], pat2 = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
    function match(get, len) {
      for (var s = 0; s + 11 <= len; s++) {
        var ok1 = true, ok2 = true;
        for (i = 0; i < 11; i++) { if (get(s + i) !== pat1[i]) ok1 = false; if (get(s + i) !== pat2[i]) ok2 = false; }
        if (ok1) score += 40; if (ok2) score += 40;
      }
    }
    for (y = 0; y < size; y++) (function (yy) { match(function (i) { return m[yy][i]; }, size); })(y);
    for (x = 0; x < size; x++) (function (xx) { match(function (i) { return m[i][xx]; }, size); })(x);
    var dark = 0;
    for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (m[y][x]) dark++;
    var pct = dark * 100 / (size * size);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function matrix(text, opts) {
    opts = opts || {};
    var bytes = utf8bytes(String(text));
    var v = opts.version || 0;
    if (!v) {
      for (var t = 1; t <= 10; t++) {
        var need = 4 + bitLen(t) + bytes.length * 8;
        if (need <= dataCapacity(t) * 8) { v = t; break; }
      }
    }
    if (!v) throw new Error('SMQR: النص أطول من الإصدار ١٠');
    var words = buildData(bytes, v);
    var all = interleave(words, v);
    var bits = [];
    for (var i = 0; i < all.length; i++) for (var b = 7; b >= 0; b--) bits.push((all[i] >> b) & 1);
    var M = matrixOf(v);
    placeData(M, bits);
    var best = null, bestScore = Infinity, bestMask = 0;
    for (var k = 0; k < 8; k++) {
      if (opts.mask != null && opts.mask !== k) continue;
      var cand = applyMask(M, k, true);
      putFormat(cand, M.size, k);
      putVersion(cand, M.size, v);
      var sc = penalty(cand, M.size);
      if (sc < bestScore) { bestScore = sc; best = cand; bestMask = k; }
    }
    return { size: M.size, version: v, mask: bestMask, m: best };
  }

  global.SMQR = { matrix: matrix };
})(typeof window !== 'undefined' ? window : this);
