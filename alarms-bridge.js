/* v1103: ربط شاشة المنبهات بالطبقة الأندرويدية (AlarmManager) عبر AndroidTTS
   المصدر: كود ١٠٦٥ (AndroidTTS.setAlarm / cancelAlarm / alarmList) — منقول بالحرف. */
(function (window) {
  var ids = {};                     /* alarmId -> {nid, at} */
  var lastErr = '';

  function nat() {
    try {
      var b = window.AndroidTTS;
      return (b && typeof b.setAlarm === 'function') ? b : null;
    } catch (e) { return null; }
  }
  function has() { return !!nat(); }

  function typeOf(a) {
    var k = String((a && a.kind) || 'alarm');
    if (k === 'verse') return 'verse';
    if (k === 'pray' || k === 'gospel') return 'pray';
    return 'word';
  }
  function nativeType(t) { return t === 'pray' ? 'gospel' : (t === 'verse' ? 'verse' : 'alarm'); }

  function playlist(t) {
    try { return (window.__ALMPL && window.__ALMPL[t]) || ''; } catch (e) { return ''; }
  }

  function stopMinutes(a) {
    /* نفس منطق ١٠٦٥: لو متكرر → مدة التكرار × عدد المرات، وإلا صفر (مرة واحدة) */
    if (!a || !a.repeat) return 0;
    var step = +a.repeat || 0, times = +a.repeatLimit || 0;
    if (!step || !times) return 0;
    return Math.max(1, step * times);
  }

  function nextEpoch(a) {
    try {
      if (window.SMAlarms && window.SMAlarms.nextAt) {
        var d = window.SMAlarms.nextAt(a, new Date());
        return d ? d.getTime() : null;
      }
    } catch (e) {}
    return null;
  }

  function cancelFor(id) {
    var prev = ids[id]; if (!prev) return;
    try { var B = nat(); if (B && B.cancelAlarm) B.cancelAlarm(prev.nid); } catch (e) {}
    delete ids[id];
  }

  function schedule(a) {
    var B = nat(); if (!B) return null;
    var at = nextEpoch(a); if (!at) return null;
    var t = typeOf(a);
    var prev = ids[a.id];
    if (prev && prev.at === at) return prev;         /* مش محتاج نعيد الجدولة */
    if (prev) cancelFor(a.id);
    var jr = {};
    try { jr = JSON.parse(String(B.setAlarm(String(at), nativeType(t), stopMinutes(a), playlist(t))) || '{}') || {}; }
    catch (e) { jr = {}; lastErr = 'setAlarm threw: ' + e; }
    if (jr && jr.ok) { ids[a.id] = { nid: jr.id, at: at, exact: !!jr.exact }; return ids[a.id]; }
    lastErr = 'rejected';
    return null;
  }

  function sync(alarms) {
    if (!has()) return { ok: false, reason: 'no-native' };
    var seen = {};
    (alarms || []).forEach(function (a) {
      if (!a || !a.enabled) { if (a && a.id) cancelFor(a.id); return; }
      seen[a.id] = 1;
      schedule(a);
    });
    Object.keys(ids).forEach(function (k) { if (!seen[k]) cancelFor(k); });
    return { ok: true, count: Object.keys(ids).length };
  }

  /* إعادة الجدولة بعد فتح التطبيق — المواعيد اللي فاتت تتلغى وتتحسب من جديد */
  function resync() {
    try {
      if (!window.SMAlarms || !window.SMAlarms.list) return;
      sync(window.SMAlarms.list());
    } catch (e) {}
  }

  window.AlarmBridge = {
    has: has,
    sync: sync,
    resync: resync,
    schedule: schedule,
    cancel: cancelFor,
    ids: function () { return ids; },
    lastError: function () { return lastErr; },
    /* دوال مساعدة للاختبار */
    _nextEpoch: nextEpoch,
    _stopMinutes: stopMinutes,
    _type: typeOf
  };
})(window);
