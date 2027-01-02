/* verse-share.js — وحدة «شارك آية كصورة» لبرنامج شباب المسيح
   namespace واحد: window.ShababVerseShare — مفيش أي مكتبة خارجية، كله canvas.
   مفيش MutationObserver، مفيش setInterval/setTimeout، مفيش scrollTo.
   كل الرسم بيتنادى مباشرة عند تصرف المستخدم، والأبعاد محجوزة في CSS. */
(function (ns) {
  'use strict';

  var VERSE_FONT = '"Noto Naskh Arabic","Traditional Arabic","Amiri",serif';
  var META_FONT = '"Noto Kufi Arabic","Noto Sans Arabic",Tahoma,Arial,sans-serif';
  var AR = '٠١٢٣٤٥٦٧٨٩';

  var TEMPLATES = {
    gold:  { key: 'gold',  name: 'ذهبي', bg0: '#0b1a2b', bg1: '#12293f', glow: 'rgba(240,207,138,0.13)', frame: 'rgba(240,207,138,0.30)', ink: '#f7e6bd', ref: '#e3bb69', label: 'rgba(240,207,138,0.72)', sig: '#f2dcae', soft: 'rgba(247,230,189,0.62)', rule: 'rgba(240,207,138,0.45)' },
    cream: { key: 'cream', name: 'لبني', bg0: '#faf4e8', bg1: '#efe2cd', glow: 'rgba(255,255,255,0.20)', frame: 'rgba(138,106,47,0.32)', ink: '#22303a', ref: '#8a6a2f', label: 'rgba(138,106,47,0.70)', sig: '#3a2f22', soft: 'rgba(58,47,34,0.60)', rule: 'rgba(138,106,47,0.40)' },
    night: { key: 'night', name: 'ليلي', bg0: '#180f2e', bg1: '#2b1b4e', glow: 'rgba(160,120,255,0.16)', frame: 'rgba(201,179,255,0.28)', ink: '#f3edff', ref: '#cbb4ff', label: 'rgba(201,179,255,0.72)', sig: '#e8dcff', soft: 'rgba(243,237,255,0.60)', rule: 'rgba(201,179,255,0.42)' },
    sea:   { key: 'sea',   name: 'بحري', bg0: '#05302e', bg1: '#0b4a46', glow: 'rgba(120,235,205,0.14)', frame: 'rgba(159,224,207,0.30)', ink: '#eafaf4', ref: '#9fe6d3', label: 'rgba(159,224,207,0.72)', sig: '#d9f5ec', soft: 'rgba(234,250,244,0.60)', rule: 'rgba(159,224,207,0.42)' }
  };
  TEMPLATES.gold.ref = '#e3bb69';

  var ORDER = ['gold', 'cream', 'night', 'sea'];

  function fmt(n, numerals) {
    var s = String(n);
    if (numerals === 'latin') return s;
    return s.replace(/[0-9]/g, function (d) { return AR[+d]; });
  }

  function refLine(v, numerals) {
    var chap = fmt(v.chapter, numerals);
    var ver = fmt(v.verse, numerals);
    if (v.verseEnd) ver = ver + ' - ' + fmt(v.verseEnd, numerals);
    return v.book + ' ' + chap + ' : ' + ver;
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function wrap(ctx, text, maxW) {
    var words = String(text).split(/\s+/).filter(Boolean);
    var lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var next = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(next).width <= maxW || !line) { line = next; }
      else { lines.push(line); line = words[i]; }
    }
    if (line) lines.push(line);
    return lines;
  }

  function fit(ctx, text, maxW, maxH, maxSize, minSize) {
    var size = maxSize, lines, lh;
    for (; size >= minSize; size -= Math.max(2, Math.round(maxSize * 0.03))) {
      ctx.font = '400 ' + size + 'px ' + VERSE_FONT;
      lines = wrap(ctx, text, maxW);
      lh = Math.round(size * 1.72);
      if (lines.length * lh <= maxH) break;
    }
    /* موازنة الأسطر: أضيق عرض لسه بيدي نفس عدد الأسطر */
    if (lines.length > 1) {
      var lo = Math.round(maxW * 0.55), hi = maxW, best = maxW;
      for (var k = 0; k < 14; k++) {
        var mid = Math.round((lo + hi) / 2);
        if (wrap(ctx, text, mid).length <= lines.length) { best = mid; hi = mid; }
        else { lo = mid + 1; }
      }
      var bal = wrap(ctx, text, best);
      if (bal.length === lines.length) lines = bal;
    }
    return { size: size, lines: lines, lh: lh };
  }

  /* ---------- رسم الكارت ---------- */
  function drawCard(ctx, o) {
    var S = o.size || 1080;
    var t = TEMPLATES[o.template] || TEMPLATES.gold;
    var numerals = o.numerals || 'arabic';
    var v = o.verse;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, S, S);

    var g = ctx.createLinearGradient(0, 0, S, S);
    g.addColorStop(0, t.bg0); g.addColorStop(1, t.bg1);
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);

    var rg = ctx.createRadialGradient(S * 0.5, S * 0.30, S * 0.02, S * 0.5, S * 0.48, S * 0.80);
    rg.addColorStop(0, t.glow); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, S, S);

    var pad = Math.round(S * 0.042);
    roundRect(ctx, pad, pad, S - 2 * pad, S - 2 * pad, Math.round(S * 0.030));
    ctx.strokeStyle = t.frame;
    ctx.lineWidth = Math.max(2, Math.round(S * 0.0022));
    ctx.stroke();

    ctx.direction = 'rtl';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    var cx = S / 2;

    /* التسمية العلوية */
    var yLabel = pad + Math.round(S * 0.062);
    ctx.font = '600 ' + Math.round(S * 0.027) + 'px ' + META_FONT;
    ctx.fillStyle = t.label;
    ctx.fillText(o.label || 'آية', cx, yLabel);

    /* خط فاصل رفيع تحت التسمية */
    var ruleW = Math.round(S * 0.085);
    ctx.strokeStyle = t.rule;
    ctx.lineWidth = Math.max(1.5, Math.round(S * 0.0016));
    ctx.beginPath();
    ctx.moveTo(cx - ruleW, yLabel + Math.round(S * 0.042));
    ctx.lineTo(cx + ruleW, yLabel + Math.round(S * 0.042));
    ctx.stroke();

    /* التوقيع أسفل الكارت */
    var sigProgram = o.signature || 'برنامج شباب المسيح';
    var sigMeeting = o.meeting || 'اجتماع شباب في المسيح · كنيسة الشهداء بأسيوط';
    var yMeeting, yProgram;
    if (o.footer) {
      var yFooter = S - pad - Math.round(S * 0.030);
      yMeeting = yFooter - Math.round(S * 0.040);
      yProgram = yMeeting - Math.round(S * 0.046);
      ctx.font = '400 ' + Math.round(S * 0.020) + 'px ' + META_FONT;
      ctx.fillStyle = t.soft;
      ctx.fillText(o.footer, cx, yFooter);
    } else {
      yMeeting = S - pad - Math.round(S * 0.042);
      yProgram = yMeeting - Math.round(S * 0.050);
    }
    ctx.font = '700 ' + Math.round(S * 0.033) + 'px ' + META_FONT;
    ctx.fillStyle = t.sig;
    ctx.fillText(sigProgram, cx, yProgram);
    if (sigMeeting) {
      ctx.font = '400 ' + Math.round(S * 0.022) + 'px ' + META_FONT;
      ctx.fillStyle = t.soft;
      ctx.fillText(sigMeeting, cx, yMeeting);
    }

    /* الآية */
    var maxW = S - 2 * (pad + Math.round(S * 0.088));
    var areaTop = yLabel + Math.round(S * 0.085);
    var areaBottom = yProgram - Math.round(S * 0.070);
    var avail = areaBottom - areaTop;

    var len = String(v.text).length;
    var maxSize = Math.round(S * (len < 45 ? 0.082 : len < 85 ? 0.070 : 0.061));
    var refH = Math.round(S * 0.030);
    var gap = Math.round(S * 0.072);

    var f = fit(ctx, v.text, maxW, avail - refH - gap, maxSize, Math.round(S * 0.029));
    if (f.lines.length * f.lh > avail - refH - gap) {
      f.lh = Math.max(f.size + 2, Math.floor((avail - refH - gap) / f.lines.length));
    }
    var blockH = f.lines.length * f.lh;
    var groupH = blockH + gap + refH;
    var top = areaTop + Math.max(0, Math.round((avail - groupH) / 2));

    ctx.font = '400 ' + f.size + 'px ' + VERSE_FONT;
    ctx.fillStyle = t.ink;
    for (var i = 0; i < f.lines.length; i++) {
      ctx.fillText(f.lines[i], cx, top + f.lh / 2 + i * f.lh);
    }

    /* فاصل قصير بين الآية والمرجع */
    var yRule = top + blockH + Math.round(gap * 0.42);
    var rw = Math.round(S * 0.030);
    ctx.strokeStyle = t.rule;
    ctx.lineWidth = Math.max(1.5, Math.round(S * 0.0016));
    ctx.beginPath();
    ctx.moveTo(cx - rw, yRule); ctx.lineTo(cx + rw, yRule);
    ctx.stroke();

    /* المرجع */
    ctx.font = '600 ' + Math.round(S * 0.027) + 'px ' + META_FONT;
    ctx.fillStyle = t.ref;
    ctx.fillText(refLine(v, numerals), cx, top + blockH + gap + refH / 2);

    ctx.textAlign = 'right';
    ctx.direction = 'ltr';
  }

  /* ---------- الواجهة ---------- */
  function el(tag, cls, txt) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (txt != null) n.textContent = txt;
    return n;
  }

  function mount(root, options) {
    if (!root) throw new Error('لازم عنصر للتركيب');
    var o = options || {};
    var state = {
      verses: o.verses || ns.demoVerses || [],
      index: 0,
      template: o.template && TEMPLATES[o.template] ? o.template : 'gold',
      theme: o.theme === 'night' ? 'night' : 'day',
      size: o.size || 1080,
      numerals: o.numerals === 'latin' ? 'latin' : 'arabic'
    };
    if (!state.verses.length) throw new Error('مفيش آيات');

    root.classList.add('vs-root');
    root.setAttribute('data-vs-theme', state.theme);
    root.textContent = '';

    var head = el('div', 'vs-head');
    var title = el('h2', 'vs-title', o.title || 'شارك آية كصورة');
    var themeBtn = el('button', 'vs-theme-btn', 'وضع الليل');
    themeBtn.type = 'button';
    head.appendChild(title); head.appendChild(themeBtn);

    var field = el('div', 'vs-field');
    var lab = el('label', 'vs-label', 'اختار الآية');
    var sel = el('select', 'vs-select');
    sel.id = 'vs-select-' + Math.random().toString(36).slice(2, 8);
    lab.setAttribute('for', sel.id);
    state.verses.forEach(function (v, i) {
      var opt = el('option', null, v.book + ' ' + v.chapter + ' : ' + v.verse);
      opt.value = String(i);
      sel.appendChild(opt);
    });
    field.appendChild(lab); field.appendChild(sel);

    var tpls = el('div', 'vs-templates');
    var tplName = el('span', 'vs-swatch-name', '');
    ORDER.forEach(function (k) {
      var b = el('button', 'vs-swatch');
      b.type = 'button';
      b.setAttribute('data-vs-tpl', k);
      b.setAttribute('aria-pressed', k === state.template ? 'true' : 'false');
      b.setAttribute('aria-label', TEMPLATES[k].name);
      b.style.background = 'linear-gradient(140deg,' + TEMPLATES[k].bg0 + ',' + TEMPLATES[k].bg1 + ')';
      b.style.borderColor = k === state.template ? '' : '';
      tpls.appendChild(b);
    });
    tpls.appendChild(tplName);

    var stage = el('div', 'vs-stage');
    var canvas = el('canvas', 'vs-canvas');
    canvas.width = state.size; canvas.height = state.size;
    stage.appendChild(canvas);

    var actions = el('div', 'vs-actions');
    var dlBtn = el('button', 'vs-btn', 'نزّل الصورة');
    var shBtn = el('button', 'vs-btn', 'شاركها');
    dlBtn.type = 'button'; shBtn.type = 'button';
    shBtn.setAttribute('data-vs-variant', 'ghost');
    actions.appendChild(dlBtn); actions.appendChild(shBtn);

    var status = el('p', 'vs-status', '');

    root.appendChild(head); root.appendChild(field); root.appendChild(tpls);
    root.appendChild(stage); root.appendChild(actions); root.appendChild(status);

    var ctx = canvas.getContext('2d');
    var supportsShare = false;
    try {
      supportsShare = !!(navigator.canShare && navigator.share);
    } catch (e) { supportsShare = false; }
    if (typeof o.onShare === 'function') supportsShare = true;

    function setStatus(msg) { status.textContent = msg; }

    function paint() {
      drawCard(ctx, {
        size: state.size, template: state.template, verse: state.verses[state.index],
        numerals: state.numerals, label: o.label, signature: o.signature,
        meeting: o.meeting, footer: o.footer
      });
    }

    function sync() {
      sel.value = String(state.index);
      tplName.textContent = TEMPLATES[state.template].name;
      var btns = tpls.querySelectorAll('.vs-swatch');
      for (var i = 0; i < btns.length; i++) {
        btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-vs-tpl') === state.template ? 'true' : 'false');
      }
      themeBtn.textContent = state.theme === 'night' ? 'وضع النهار' : 'وضع الليل';
      root.setAttribute('data-vs-theme', state.theme);
      if (!supportsShare) {
        shBtn.disabled = true;
        setStatus('المشاركة مش متاحة هنا، نزّل الصورة.');
      } else {
        setStatus('');
      }
    }

    function render() { paint(); sync(); }

    function fileName() {
      var v = state.verses[state.index];
      return 'shabab-verse-' + v.id + '.png';
    }

    function toBlob() {
      return new Promise(function (res, rej) {
        if (canvas.toBlob) canvas.toBlob(function (b) { b ? res(b) : rej(new Error('مقدرتش أعمل الصورة')); }, 'image/png');
        else rej(new Error('المتصفح مش بيدعم toBlob'));
      });
    }

    function download() {
      toBlob().then(function (blob) {
        if (typeof o.onDownload === 'function') { o.onDownload(blob, fileName()); setStatus('الصورة جاهزة.'); return; }
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url; a.download = fileName();
        document.body.appendChild(a); a.click();
        document.body.removeChild(a);
        requestAnimationFrame(function () { URL.revokeObjectURL(url); });
        setStatus('نزلت: ' + fileName());
      })['catch'](function () { setStatus('حصلت مشكلة، جرب تاني.'); });
    }

    function share() {
      if (!supportsShare) return;
      toBlob().then(function (blob) {
        if (typeof o.onShare === 'function') { o.onShare(blob, fileName()); setStatus(''); return; }
        var file = new File([blob], fileName(), { type: 'image/png' });
        if (!navigator.canShare({ files: [file] })) {
          setStatus('المشاركة مش متاحة، نزّل الصورة.');
          return;
        }
        return navigator.share({ files: [file], title: 'آية من برنامج شباب المسيح' })
          .then(function () { setStatus('اتشاركت.'); })
          ['catch'](function () { setStatus(''); });
      })['catch'](function () { setStatus('حصلت مشكلة، جرب تاني.'); });
    }

    sel.addEventListener('change', function () {
      state.index = Math.max(0, Math.min(state.verses.length - 1, parseInt(sel.value, 10) || 0));
      render();
    });
    tpls.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.vs-swatch') : null;
      if (!b) return;
      var k = b.getAttribute('data-vs-tpl');
      if (!TEMPLATES[k]) return;
      state.template = k;
      render();
    });
    themeBtn.addEventListener('click', function () {
      state.theme = state.theme === 'night' ? 'day' : 'night';
      render();
    });
    dlBtn.addEventListener('click', download);
    shBtn.addEventListener('click', share);

    render();

    try {
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () { paint(); });
      }
    } catch (e) {}

    return {
      el: root,
      render: render,
      setVerse: function (id) {
        var i = -1;
        state.verses.forEach(function (v, k) { if (v.id === id) i = k; });
        if (i >= 0) { state.index = i; render(); }
      },
      setTemplate: function (k) { if (TEMPLATES[k]) { state.template = k; render(); } },
      setTheme: function (t) { state.theme = t === 'night' ? 'night' : 'day'; render(); },
      setSize: function (px) {
        state.size = Math.max(320, Math.min(2048, px | 0));
        canvas.width = state.size; canvas.height = state.size; paint();
      },
      toBlob: toBlob,
      download: download,
      share: share,
      getState: function () {
        return { index: state.index, template: state.template, theme: state.theme, size: state.size, verse: state.verses[state.index] };
      }
    };
  }

  ns.version = '1.0.0';
  ns.templates = ORDER.map(function (k) { return { key: k, name: TEMPLATES[k].name }; });
  ns.mount = mount;
  ns.drawCard = drawCard;
})(window.ShababVerseShare = window.ShababVerseShare || {});
