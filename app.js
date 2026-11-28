(function () {
  'use strict';
  var KEY = 'muraqabah:v1';
  var NAMES = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];
  var db = { v: 2, days: {}, adj: 0, seen: '' };
  var $ = function (id) { return document.getElementById(id); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var keyOf = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parse = function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };

  // Validates entries and converts the old format (Salah / Piety flags) to per-prayer ticks.
  function clean(src) {
    var out = {}, k, e, pr, o;
    for (k in src) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(k)) continue;
      e = src[k] || {};
      if (Array.isArray(e.pr) && e.pr.length === 5) pr = e.pr.map(Boolean);
      else if (e.s) pr = [true, true, true, true, true];
      else pr = [false, false, false, false, false];
      o = {};
      if (pr.some(Boolean)) o.pr = pr;
      if (e.g) o.g = true;
      if (typeof e.n === 'string' && e.n) o.n = e.n.slice(0, 300);
      if (Object.keys(o).length) out[k] = o;
    }
    return out;
  }

  try {
    var raw = localStorage.getItem(KEY);
    if (raw) {
      var j = JSON.parse(raw);
      db.days = clean(j.days || {});
      db.adj = +j.adj || 0;
      db.seen = typeof j.seen === 'string' ? j.seen : '';
    }
  } catch (e) {}

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); }
    catch (e) { alert('Could not save. Storage is blocked or full. Export a backup.'); }
  }

  // Today never moves backwards, so setting the phone clock back does not unlock earlier days.
  var tk;
  function refreshToday() {
    var r = keyOf(new Date());
    tk = (db.seen && db.seen > r) ? db.seen : r;
    if (db.seen !== tk) { db.seen = tk; save(); }
  }
  refreshToday();
  save();

  var t0 = parse(tk);
  var view = new Date(t0.getFullYear(), t0.getMonth(), 1);
  var sel = tk;

  var hf = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
  function hijri(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + db.adj, 12);
    var p = {};
    hf.formatToParts(x).forEach(function (o) { p[o.type] = o.value; });
    return p;
  }

  var get = function (k) { return db.days[k] || {}; };
  var cnt = function (e) { return e.pr ? e.pr.filter(Boolean).length : 0; };
  var piety = function (e) { return cnt(e) === 5 && !!e.g; };
  var faces = function (e) { return (cnt(e) === 5 ? '😊' : '') + (e.g ? '🌸' : ''); };

  function stats() {
    var P = 0, S = 0, G = 0, k, e;
    for (k in db.days) { e = db.days[k]; if (cnt(e) === 5) S++; if (e.g) G++; if (piety(e)) P++; }
    var streak = 0, d = parse(tk);
    if (!piety(get(keyOf(d)))) d.setDate(d.getDate() - 1);
    while (piety(get(keyOf(d)))) { streak++; d.setDate(d.getDate() - 1); }
    return { P: P, S: S, G: G, streak: streak };
  }

  function render() {
    var y = view.getFullYear(), m = view.getMonth();
    $('mTitle').textContent = view.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    var a = hijri(new Date(y, m, 1)), b = hijri(new Date(y, m + 1, 0));
    $('hTitle').textContent = a.month === b.month && a.year === b.year
      ? a.month + ' ' + a.year + ' AH'
      : a.month + (a.year !== b.year ? ' ' + a.year : '') + ' – ' + b.month + ' ' + b.year + ' AH';

    var first = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate(), h = '', i, d;
    for (i = 0; i < first; i++) h += '<span></span>';
    for (d = 1; d <= n; d++) {
      var dt = new Date(y, m, d), k = keyOf(dt), e = get(k), c = cnt(e);
      h += '<button class="day' + (k === tk ? ' today' : '') + (k === sel ? ' sel' : '') + (piety(e) ? ' pious' : '') + (k > tk ? ' future' : '') +
        '" data-k="' + k + '" aria-label="' + dt.toDateString() + '"><span class="gn">' + d + '</span><span class="hj">' + hijri(dt).day +
        '</span><span class="em">' + faces(e) + (c > 0 && c < 5 ? '<small>' + c + '/5</small>' : '') + '</span></button>';
    }
    $('grid').innerHTML = h;

    var se = get(sel), sd = parse(sel), hp = hijri(sd), isT = sel === tk, past = sel < tk, ph = '', f = faces(se);
    $('pDate').textContent = sd.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('pHijri').textContent = hp.day + ' ' + hp.month + ' ' + hp.year + ' AH';
    $('pState').textContent = sel > tk ? 'Future day. View only.'
      : past ? 'Day ended. Locked.' + (f ? ' ' + f : '')
      : (f || 'Tick each prayer after you pray it.');
    for (i = 0; i < 5; i++) {
      var on = !!(se.pr && se.pr[i]);
      ph += '<button class="tog" data-i="' + i + '" aria-pressed="' + on + '"' + ((on || !isT) ? ' disabled' : '') + '>' +
        NAMES[i] + (on ? ' ✓' : (past ? ' (missed)' : '')) + '</button>';
    }
    $('prayers').innerHTML = ph;
    $('bG').setAttribute('aria-pressed', !!se.g);
    $('bG').disabled = !isT;
    $('note').disabled = sel > tk;
    if (document.activeElement !== $('note')) $('note').value = se.n || '';

    var st = stats();
    $('stP').textContent = st.P; $('stS').textContent = st.S; $('stG').textContent = st.G; $('stK').textContent = st.streak;
    var tf = faces(get(tk));
    $('mood').textContent = tf || '😟';
    $('mood').className = 'mood' + (tf ? '' : ' bad');
    $('mood').setAttribute('aria-label', tf ? 'Today: doing well' : 'Today: needs work');
    $('adjV').textContent = (db.adj > 0 ? '+' : '') + db.adj;
  }

  function edit(fn) {
    var e = Object.assign({}, get(sel));
    e.pr = (e.pr || [false, false, false, false, false]).slice();
    fn(e);
    if (!e.pr.some(Boolean)) delete e.pr;
    if (!e.g) delete e.g;
    if (!e.n) delete e.n;
    if (Object.keys(e).length) db.days[sel] = e; else delete db.days[sel];
    save(); render();
  }

  $('prayers').onclick = function (ev) {
    var b = ev.target.closest('button');
    if (!b || b.disabled || sel !== tk) return;
    var i = +b.dataset.i, cur = get(sel);
    if (cur.pr && cur.pr[i]) return;
    if (!confirm('Mark ' + NAMES[i] + ' as prayed? This cannot be undone.')) return;
    edit(function (e) { e.pr[i] = true; });
  };
  $('bG').onclick = function () {
    if (sel !== tk) return;
    edit(function (e) { e.g = !e.g; });
  };
  $('note').oninput = function () {
    if (sel > tk) return;
    var e = Object.assign({}, get(sel)); e.n = this.value.trim();
    if (!e.n) delete e.n;
    if (Object.keys(e).length) db.days[sel] = e; else delete db.days[sel];
    save();
  };

  $('grid').onclick = function (ev) {
    var b = ev.target.closest('.day'); if (!b) return;
    sel = b.dataset.k; render();
    var rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    $('panel').scrollIntoView({ block: 'nearest', behavior: rm ? 'auto' : 'smooth' });
  };
  $('prev').onclick = function () { view.setMonth(view.getMonth() - 1); render(); };
  $('next').onclick = function () { view.setMonth(view.getMonth() + 1); render(); };
  $('todayBtn').onclick = function () {
    refreshToday(); var t = parse(tk); view = new Date(t.getFullYear(), t.getMonth(), 1); sel = tk; render();
  };
  $('adjM').onclick = function () { db.adj = Math.max(-2, db.adj - 1); save(); render(); };
  $('adjP').onclick = function () { db.adj = Math.min(2, db.adj + 1); save(); render(); };

  $('exp').onclick = function () {
    var blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'muraqabah-backup-' + tk + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  };
  $('imp').onchange = function (ev) {
    var f = ev.target.files[0]; if (!f) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var j = JSON.parse(r.result);
        if (!j || typeof j.days !== 'object') throw new Error('bad');
        if (!confirm('Replace all current data with this backup?')) return;
        db = { v: 2, days: clean(j.days), adj: +j.adj || 0, seen: db.seen };
        refreshToday(); save(); render();
      } catch (e) { alert('Invalid backup file.'); }
      ev.target.value = '';
    };
    r.readAsText(f);
  };

  function rollover() {
    var before = tk;
    refreshToday();
    if (tk !== before) {
      if (sel === before) {
        sel = tk; var t = parse(tk); view = new Date(t.getFullYear(), t.getMonth(), 1);
      }
      render();
    }
  }
  setInterval(rollover, 30000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) rollover(); });

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  render();
})();
