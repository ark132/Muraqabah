(function () {
  'use strict';
  var KEY = 'muraqabah:v1';
  var db = { days: {}, adj: 0 };
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) { var j = JSON.parse(raw); db.days = j.days || {}; db.adj = +j.adj || 0; }
  } catch (e) {}

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(db)); }
    catch (e) { alert('Could not save. Storage is blocked or full. Export a backup.'); }
  }
  var $ = function (id) { return document.getElementById(id); };
  var pad = function (n) { return String(n).padStart(2, '0'); };
  var keyOf = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
  var parse = function (k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };

  var today = new Date();
  var view = new Date(today.getFullYear(), today.getMonth(), 1);
  var sel = keyOf(today);

  var hf = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' });
  function hijri(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate() + db.adj, 12);
    var p = {};
    hf.formatToParts(x).forEach(function (o) { p[o.type] = o.value; });
    return p;
  }

  var get = function (k) { return db.days[k] || {}; };
  var piety = function (e) { return e.p != null ? e.p : !!(e.s && e.g); };

  function stats() {
    var P = 0, S = 0, G = 0, k, e;
    for (k in db.days) { e = db.days[k]; if (e.s) S++; if (e.g) G++; if (piety(e)) P++; }
    var streak = 0, d = new Date(today.getFullYear(), today.getMonth(), today.getDate());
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

    var first = new Date(y, m, 1).getDay(), n = new Date(y, m + 1, 0).getDate(), tk = keyOf(today), h = '', i, d;
    for (i = 0; i < first; i++) h += '<span></span>';
    for (d = 1; d <= n; d++) {
      var dt = new Date(y, m, d), k = keyOf(dt), e = get(k);
      h += '<button class="day' + (k === tk ? ' today' : '') + (k === sel ? ' sel' : '') + (piety(e) ? ' pious' : '') +
        '" data-k="' + k + '" aria-label="' + dt.toDateString() + '"><span class="gn">' + d + '</span><span class="hj">' + hijri(dt).day +
        '</span><span class="dots">' + (e.s ? '<b class="s"></b>' : '') + (e.g ? '<b class="g"></b>' : '') + (piety(e) ? '<b class="p"></b>' : '') + '</span></button>';
    }
    $('grid').innerHTML = h;

    var se = get(sel), sd = parse(sel), hp = hijri(sd);
    $('pDate').textContent = sd.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    $('pHijri').textContent = hp.day + ' ' + hp.month + ' ' + hp.year + ' AH';
    $('bS').setAttribute('aria-pressed', !!se.s);
    $('bG').setAttribute('aria-pressed', !!se.g);
    $('bP').setAttribute('aria-pressed', piety(se));
    if (document.activeElement !== $('note')) $('note').value = se.n || '';

    var st = stats();
    $('stP').textContent = st.P; $('stS').textContent = st.S; $('stG').textContent = st.G; $('stK').textContent = st.streak;
    var good = st.streak > 0;
    $('mood').textContent = good ? '😊' : '😟';
    $('mood').className = 'mood' + (good ? '' : ' bad');
    $('mood').setAttribute('aria-label', good ? 'Doing well' : 'Needs work');
    $('adjV').textContent = (db.adj > 0 ? '+' : '') + db.adj;
  }

  function update(fn) {
    var e = Object.assign({}, get(sel));
    fn(e);
    if (e.p === !!(e.s && e.g)) e.p = null;
    if (!e.s) delete e.s;
    if (!e.g) delete e.g;
    if (e.p == null) delete e.p;
    if (!e.n) delete e.n;
    if (Object.keys(e).length) db.days[sel] = e; else delete db.days[sel];
    save(); render();
  }

  $('bS').onclick = function () { update(function (e) { e.s = !e.s; e.p = null; }); };
  $('bG').onclick = function () { update(function (e) { e.g = !e.g; e.p = null; }); };
  $('bP').onclick = function () { update(function (e) { e.p = !piety(e); }); };
  $('note').oninput = function () {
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
    today = new Date(); view = new Date(today.getFullYear(), today.getMonth(), 1); sel = keyOf(today); render();
  };
  $('adjM').onclick = function () { db.adj = Math.max(-2, db.adj - 1); save(); render(); };
  $('adjP').onclick = function () { db.adj = Math.min(2, db.adj + 1); save(); render(); };

  $('exp').onclick = function () {
    var blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'muraqabah-backup-' + keyOf(new Date()) + '.json';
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
        db = { days: j.days, adj: +j.adj || 0 }; save(); render();
      } catch (e) { alert('Invalid backup file.'); }
      ev.target.value = '';
    };
    r.readAsText(f);
  };

  document.addEventListener('visibilitychange', function () {
    if (!document.hidden && keyOf(new Date()) !== keyOf(today)) {
      today = new Date(); view = new Date(today.getFullYear(), today.getMonth(), 1); sel = keyOf(today); render();
    }
  });

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
  render();
})();
