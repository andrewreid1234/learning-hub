/* Learning Hub engine.
 * A course is plain data: {id,title,blurb,modules:[{id,title,skippable,lessons:[{id,title,blocks:[...]}]}]}
 * Register with Hub.register(course); register custom widgets with Hub.widget(name, fn(el, props)).
 * Block types: h, p, list, code, callout, table, check, quiz, widget, html.
 */
(function () {
  'use strict';
  var courses = [], widgets = {}, store = {};
  var PKEY = 'jlhub.profiles.v2', OLDKEY = 'jlhub.progress.v1', OLDOS = 'jlhub.os.v1';
  var OSES = [['win', 'Windows'], ['mac', 'Mac'], ['linux', 'Linux']];
  var prof = { cur: 'Guest', names: ['Guest'], prefs: {} };
  var osName = 'linux';
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage blocked: nothing will persist */ } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* storage blocked */ } }
  function progKey(n) { return 'jlhub.progress.v2.' + encodeURIComponent(n); }
  function guessOS() {
    var ua = (navigator.userAgent + ' ' + (navigator.platform || '')).toLowerCase();
    return /win/.test(ua) ? 'win' : /mac|iphone|ipad/.test(ua) ? 'mac' : 'linux';
  }
  function myPrefs() { return prof.prefs[prof.cur] || (prof.prefs[prof.cur] = {}); }
  function saveProf() { lsSet(PKEY, JSON.stringify(prof)); }
  function setOS(v) { osName = v; myPrefs().os = v; saveProf(); }
  function applyPrefs() {
    var pr = myPrefs();
    osName = pr.os || guessOS();
    if (pr.theme) document.documentElement.setAttribute('data-theme', pr.theme); else document.documentElement.removeAttribute('data-theme');
  }
  function cleanName(n) { return String(n || '').replace(/[\u0000-\u001f<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, 30); }
  function nameTaken(n, except) { return prof.names.some(function (x) { return x !== except && x.toLowerCase() === n.toLowerCase(); }); }

  /* ---------- helpers ---------- */
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (k === 'class') e.className = attrs[k]; else e.setAttribute(k, attrs[k]); }
    if (html != null) e.innerHTML = html;
    return e;
  }
  function load() {
    var raw = lsGet(PKEY), ok = false;
    if (raw) { try { var o = JSON.parse(raw); if (o && o.names && o.names.length && o.names.indexOf(o.cur) >= 0) { prof = o; prof.prefs = prof.prefs || {}; ok = true; } } catch (e) { /* corrupt: start fresh */ } }
    if (!ok) {   /* first run, or upgrading from the single-user version */
      prof = { cur: 'Guest', names: ['Guest'], prefs: {} };
      var old = lsGet(OLDKEY), oos = lsGet(OLDOS);
      if (old) lsSet(progKey('Guest'), old);
      if (oos) prof.prefs.Guest = { os: oos };
      saveProf();
    }
    loadStore(); applyPrefs();
  }
  function loadStore() { try { store = JSON.parse(lsGet(progKey(prof.cur))) || {}; } catch (e) { store = {}; } }
  function save() { lsSet(progKey(prof.cur), JSON.stringify(store)); }
  function isDone(cid, lid) { return !!(store[cid] && store[cid][lid]); }
  function setDone(cid, lid, v) { store[cid] = store[cid] || {}; if (v) store[cid][lid] = 1; else delete store[cid][lid]; save(); }
  function flatLessons(c) {
    var out = [];
    c.modules.forEach(function (m) { m.lessons.forEach(function (l) { out.push({ m: m, l: l }); }); });
    return out;
  }
  function copyText(text, btn) {
    function ok() { if (!btn) return; var t = btn.textContent; btn.textContent = 'Copied'; btn.classList.add('ok'); setTimeout(function () { btn.textContent = t; btn.classList.remove('ok'); }, 1400); }
    if (navigator.clipboard && window.isSecureContext) { navigator.clipboard.writeText(text).then(ok, fallback); } else fallback();
    function fallback() {
      var ta = el('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); ok(); } catch (e) { if (btn) btn.textContent = 'Select + Ctrl-C'; }
      document.body.removeChild(ta);
    }
  }

  /* code block: text may mark swap-in parts as [[like this]] (highlighted, brackets stripped when copied) */
  /* literal: true turns the [[swap]] highlighting off, for code that really contains double square brackets (pandas df[["a", "b"]]) */
  function codeBlock(text, label, literal) {
    var raw = literal ? text : text.replace(/\[\[(.*?)\]\]/g, '$1');
    var shown = literal ? esc(text) : esc(text).replace(/\[\[(.*?)\]\]/g, '<span class="swap">$1</span>');
    var wrap = el('div', { class: 'codewrap' });
    if (literal) wrap.setAttribute('data-literal', '1');
    var bar = el('div', { class: 'codelabel' }, '<span>' + esc(label || '') + '</span>');
    var btn = el('button', { class: 'copy', type: 'button' }, 'Copy');
    btn.onclick = function () { copyText(raw, btn); };
    bar.appendChild(btn);
    wrap.appendChild(bar);
    wrap.appendChild(el('pre', null, '<code>' + shown + '</code>'));
    return wrap;
  }

  /* ---------- block renderers ---------- */
  var R = {
    h: function (b) { return el('h2', { id: b.id || '' }, esc(b.text)); },
    sub: function (b) { return el('h3', { class: 'sub' }, esc(b.text)); },
    p: function (b) { return el('p', null, b.html); },
    html: function (b) { var d = el('div', null, b.html); return d; },
    list: function (b) { var l = el(b.ordered ? 'ol' : 'ul'); b.items.forEach(function (i) { l.appendChild(el('li', null, i)); }); return l; },
    code: function (b) { return codeBlock(b.text, b.label, b.literal); },
    callout: function (b) {
      var k = b.kind || 'summary';
      return el('div', { class: 'callout callout-' + k }, '<span class="label">' + esc(b.label || k) + '</span><div>' + b.html + '</div>');
    },
    table: function (b) {
      var h = '<table><thead><tr>' + b.head.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
        b.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
      var d = el('div', null, h); return d;
    },
    check: function (b, ctx) {
      var card = el('div', { class: 'card checklist' }, '<h4>' + esc(b.title || 'Checkpoint') + '</h4>');
      var k = ctx.cid + '/' + ctx.lid + '/' + (b.id || b.title);
      var saved = (store._checks && store._checks[k]) || {};
      b.items.forEach(function (it, i) {
        var lab = el('label'), cb = el('input', { type: 'checkbox' });
        cb.checked = !!saved[i];
        cb.onchange = function () { store._checks = store._checks || {}; store._checks[k] = store._checks[k] || {}; store._checks[k][i] = cb.checked ? 1 : 0; save(); };
        lab.appendChild(cb); lab.appendChild(el('span', null, it)); card.appendChild(lab);
      });
      return card;
    },
    quiz: function (b, ctx) {
      var card = el('div', { class: 'card quiz' }, '<h4>Check yourself</h4><div>' + b.q + '</div>');
      var why = el('div', { class: 'why' }); why.hidden = true;
      var btns = [], k = ctx.cid + '/' + ctx.lid + '/' + b.q;
      function show(i) {
        btns.forEach(function (x, j) { x.disabled = true; if (j === b.answer) x.classList.add('right'); });
        if (i !== b.answer) btns[i].classList.add('wrong');
        why.hidden = false; why.innerHTML = (i === b.answer ? '<strong>Correct.</strong> ' : '<strong>Not quite.</strong> ') + b.why;
      }
      b.opts.forEach(function (o, i) {
        var bt = el('button', { class: 'opt', type: 'button' }, o);
        bt.onclick = function () { store._quiz = store._quiz || {}; store._quiz[k] = i; save(); show(i); };
        btns.push(bt); card.appendChild(bt);
      });
      card.appendChild(why);
      var saved = store._quiz && store._quiz[k];
      if (typeof saved === 'number' && btns[saved]) show(saved);
      return card;
    },
    /* os: {t:'os', win:[blocks], mac:[blocks], linux:[blocks], other:[blocks]} shows the set for the reader's chosen OS */
    os: function (b, ctx) {
      var wrap = el('div', { class: 'osblock' });
      var lab = el('div', { class: 'oslabel' }, 'Showing instructions for ');
      OSES.forEach(function (o) {
        var bt = el('button', { type: 'button', class: 'osq' + (o[0] === osName ? ' on' : '') }, o[1]);
        bt.onclick = function () { var y = window.scrollY; setOS(o[0]); route_(true); window.scrollTo(0, y); };
        lab.appendChild(bt);
      });
      lab.appendChild(el('span', null, ' <a href="#/settings">Settings</a>'));
      wrap.appendChild(lab);
      (b[osName] || b.other || []).forEach(function (x) { var r = R[x.t]; if (r) wrap.appendChild(r(x, ctx)); });
      return wrap;
    },
    widget: function (b, ctx) {
      var host = el('div', { class: 'card' });
      var fn = widgets[b.name];
      if (!fn) { host.textContent = 'Missing widget: ' + b.name; return host; }
      try { fn(host, b.props || {}, ctx); } catch (e) { host.textContent = 'Widget error: ' + e.message; }
      return host;
    }
  };

  /* ---------- profiles and progress ---------- */
  function switchProfile(n) { prof.cur = n; saveProf(); loadStore(); applyPrefs(); route_(); }
  function newProfile(raw) {
    var n = cleanName(raw);
    if (!n) { alert('Please type a name.'); return false; }
    if (nameTaken(n)) { alert('There is already a profile called "' + n + '".'); return false; }
    prof.names.push(n); prof.prefs[n] = { os: osName, theme: myPrefs().theme }; prof.cur = n; saveProf(); store = {}; save(); applyPrefs(); route_(); return true;
  }
  function renameProfile(raw) {
    var n = cleanName(raw), old = prof.cur;
    if (!n || n === old) return false;
    if (nameTaken(n, old)) { alert('There is already a profile called "' + n + '".'); return false; }
    var data = lsGet(progKey(old));
    prof.names[prof.names.indexOf(old)] = n; prof.prefs[n] = prof.prefs[old] || {}; delete prof.prefs[old]; prof.cur = n;
    if (data != null) lsSet(progKey(n), data);
    lsDel(progKey(old)); saveProf(); route_(); return true;
  }
  function deleteProfile() {
    if (prof.names.length < 2) { alert('This is your only profile, so it cannot be deleted. Use "Reset all progress" to clear it instead.'); return; }
    if (!confirm('Delete the profile "' + prof.cur + '" and all of its saved progress? This cannot be undone.')) return;
    var gone = prof.cur; lsDel(progKey(gone));
    prof.names = prof.names.filter(function (x) { return x !== gone; }); delete prof.prefs[gone]; prof.cur = prof.names[0];
    saveProf(); loadStore(); applyPrefs(); route_();
  }
  /* Checklists and quiz answers are keyed "<course>/<lesson>/<title or question>". */
  function savedKeys(bucket, cid, lids) {
    return Object.keys(store[bucket] || {}).filter(function (k) {
      if (k.indexOf(cid + '/') !== 0) return false;
      return !lids || lids.indexOf(k.slice(cid.length + 1).split('/')[0]) >= 0;
    });
  }
  function moduleHasProgress(c, m) {
    var lids = m.lessons.map(function (l) { return l.id; });
    return lids.some(function (lid) { return isDone(c.id, lid); }) ||
      savedKeys('_checks', c.id, lids).some(function (k) { return Object.keys(store._checks[k]).some(function (i) { return store._checks[k][i]; }); }) ||
      savedKeys('_quiz', c.id, lids).length > 0;
  }
  function clearProgress(cid, lids) {
    if (lids) { if (store[cid]) lids.forEach(function (lid) { delete store[cid][lid]; }); } else delete store[cid];
    ['_checks', '_quiz'].forEach(function (b) { savedKeys(b, cid, lids).forEach(function (k) { delete store[b][k]; }); });
  }
  function resetModule(c, m) {
    if (!confirm('Reset "' + m.title + '" in ' + c.title + '? This clears its completed lessons, ticked checkpoints and quiz answers. The rest of the course is not affected.')) return;
    clearProgress(c.id, m.lessons.map(function (l) { return l.id; }));
    save(); route_(true);
  }
  function resetCourse(c) {
    if (!confirm('Reset your progress, checklists and quiz answers for "' + c.title + '"? Other courses are not affected.')) return;
    clearProgress(c.id);
    if (store._last && store._last.cid === c.id) delete store._last;
    save(); route_();
  }
  function resetAll() {
    if (!confirm('Reset ALL progress, checklists and quiz answers for "' + prof.cur + '"? Your name and preferences are kept.')) return;
    store = {}; save(); route_();
  }
  function exportProfile() {
    var data = JSON.stringify({ format: 'jlhub-profile', version: 2, name: prof.cur, prefs: myPrefs(), progress: store }, null, 2);
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = 'learning-hub-' + prof.cur.replace(/[^\w.-]+/g, '_') + '.json';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  }
  function importProfile(file) {
    var rd = new FileReader();
    rd.onload = function () {
      var o; try { o = JSON.parse(rd.result); } catch (e) { alert('That file is not a Learning Hub profile.'); return; }
      if (!o || o.format !== 'jlhub-profile' || typeof o.progress !== 'object' || o.progress === null) { alert('That file is not a Learning Hub profile.'); return; }
      var n = cleanName(o.name) || 'Imported', base = n, i = 2;
      while (nameTaken(n)) { n = base + ' (' + i++ + ')'; }
      prof.names.push(n); prof.prefs[n] = (o.prefs && typeof o.prefs === 'object') ? { os: o.prefs.os, theme: o.prefs.theme } : {}; prof.cur = n; saveProf();
      store = o.progress; save(); applyPrefs(); route_();
    };
    rd.readAsText(file);
  }

  /* ---------- views ---------- */
  var side = null, main = null;

  function renderSide(route) {
    side.innerHTML = '';
    side.appendChild(el('p', { class: 'brand' }, 'Learning Hub<small>Jamieson Group</small>'));
    var home = el('a', { class: 'nav' + (!route.cid ? ' active' : ''), href: '#/' }, '<span>All courses</span>');
    side.appendChild(home);
    if (!route.cid) {
      side.appendChild(el('h3', null, 'Courses'));
      courses.forEach(function (c) {
        var all = flatLessons(c), n = all.filter(function (x) { return isDone(c.id, x.l.id); }).length;
        side.appendChild(el('a', { class: 'nav', href: '#/' + c.id + '/' + all[0].l.id },
          '<span>' + esc(c.title) + '<small class="cnt">' + n + ' / ' + all.length + ' lessons</small></span>'));
      });
    }
    courses.forEach(function (c) {
      if (!route.cid || route.cid !== c.id) return;
      side.appendChild(el('h3', null, esc(c.title)));
      c.modules.forEach(function (m) {
        var mh = el('div', { class: 'modhead' }, '<span>' + esc(m.title) + (m.skippable ? '<span class="modtag">skippable</span>' : '') + '</span>');
        if (moduleHasProgress(c, m)) {
          var rb = el('button', { type: 'button', class: 'modreset', title: 'Reset this module', 'aria-label': 'Reset ' + m.title }, '&#8634; Reset');
          rb.onclick = function () { resetModule(c, m); };
          mh.appendChild(rb);
        }
        side.appendChild(mh);
        m.lessons.forEach(function (l) {
          var a = el('a', { class: 'nav' + (isDone(c.id, l.id) ? ' done' : '') + (route.lid === l.id ? ' active' : ''), href: '#/' + c.id + '/' + l.id },
            '<span class="tick">&#10003;</span><span>' + esc(l.title) + '</span>');
          side.appendChild(a);
        });
      });
    });
    side.appendChild(el('div', { class: 'spacer' }));
    var cog = el('a', { class: 'cog' + (route.settings ? ' active' : ''), href: '#/settings', title: 'Settings', 'aria-label': 'Settings' },
      '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>' +
      '<span>Settings<small class="cnt">' + esc(prof.cur) + '</small></span>');
    side.appendChild(cog);
  }

  function setSeg(label, opts, cur, onpick) {
    var wrap = el('div', { class: 'setrow' }, '<div class="setlabel">' + label + '</div>');
    var seg = el('div', { class: 'seg', role: 'group', 'aria-label': label });
    opts.forEach(function (o) {
      var b = el('button', { type: 'button', class: o[0] === cur ? 'on' : '' }, o[1]);
      b.onclick = function () { onpick(o[0]); };
      seg.appendChild(b);
    });
    wrap.appendChild(seg); return wrap;
  }
  function renderSettings() {
    main.innerHTML = '';
    main.appendChild(el('div', { class: 'crumb' }, 'Learning Hub'));
    main.appendChild(el('h1', null, 'Settings'));
    main.appendChild(el('p', { class: 'muted' }, 'Everything here is saved in this browser, for the profile shown below.'));

    /* profile */
    var c1 = el('section', { class: 'card setcard' }, '<h2>Profile</h2>');
    c1.appendChild(el('p', { class: 'muted' }, 'A profile keeps your progress, computer and theme separate from other people who use this browser. It is just a name: there are no passwords, and nothing leaves your computer.'));
    var sel = el('select', { 'aria-label': 'Choose profile' });
    prof.names.forEach(function (n) { var o = el('option', { value: n }, esc(n)); if (n === prof.cur) o.selected = true; sel.appendChild(o); });
    sel.onchange = function () { switchProfile(sel.value); };
    c1.appendChild(el('label', { class: 'f' }, 'Current profile')); c1.appendChild(sel);
    var row = el('div', { class: 'btnrow' });
    [['New profile', function () { var n = prompt('Name for the new profile:'); if (n !== null) newProfile(n); }],
     ['Rename', function () { var n = prompt('New name for "' + prof.cur + '":', prof.cur); if (n !== null) renameProfile(n); }],
     ['Delete profile', deleteProfile, 'danger']].forEach(function (x) { var b = el('button', { type: 'button', class: 'btn small ' + (x[2] || 'ghost') }, x[0]); b.onclick = x[1]; row.appendChild(b); });
    c1.appendChild(row); main.appendChild(c1);

    /* computer + appearance */
    var c2 = el('section', { class: 'card setcard' }, '<h2>Your computer and appearance</h2>');
    c2.appendChild(setSeg('Your computer (changes the instructions you see)', OSES, osName, function (v) { setOS(v); route_(true); }));
    var th = myPrefs().theme || 'auto';
    c2.appendChild(setSeg('Theme', [['auto', 'Match my system'], ['light', 'Light'], ['dark', 'Dark']], th, function (v) {
      if (v === 'auto') delete myPrefs().theme; else myPrefs().theme = v;
      saveProf(); applyPrefs(); route_(true);
    }));
    main.appendChild(c2);

    /* progress */
    var c3 = el('section', { class: 'card setcard' }, '<h2>Progress</h2>');
    var tbl = el('div', { class: 'progtable' });
    courses.forEach(function (c) {
      var all = flatLessons(c), n = all.filter(function (x) { return isDone(c.id, x.l.id); }).length;
      var r = el('div', { class: 'progrow' }, '<span><strong>' + esc(c.title) + '</strong><small class="cnt">' + n + ' of ' + all.length + ' lessons complete</small></span>');
      var b = el('button', { type: 'button', class: 'btn small danger' }, 'Reset'); b.disabled = n === 0 && !hasChecks(c);
      b.onclick = function () { resetCourse(c); };
      r.appendChild(b); tbl.appendChild(r);
    });
    c3.appendChild(tbl);
    var r2 = el('div', { class: 'btnrow' });
    var ra = el('button', { type: 'button', class: 'btn small danger' }, 'Reset all progress'); ra.onclick = resetAll;
    var ex = el('button', { type: 'button', class: 'btn small ghost' }, 'Export my progress'); ex.onclick = exportProfile;
    var imp = el('input', { type: 'file', accept: '.json,application/json', style: 'display:none', 'aria-label': 'Import progress file' });
    imp.onchange = function () { if (imp.files[0]) importProfile(imp.files[0]); };
    var ib = el('button', { type: 'button', class: 'btn small ghost' }, 'Import progress'); ib.onclick = function () { imp.click(); };
    [ra, ex, ib, imp].forEach(function (x) { r2.appendChild(x); });
    c3.appendChild(r2);
    c3.appendChild(el('p', { class: 'muted small' }, 'Resetting clears completed lessons, ticked checklists and quiz answers, not your name or preferences. To reset one module, use the Reset button next to its name in the course menu. To move your progress to another computer, export a file and import it there.'));
    main.appendChild(c3);

    /* print */
    var c4 = el('section', { class: 'card setcard' }, '<h2>Print</h2>');
    c4.appendChild(el('p', { class: 'muted' }, 'Print any lesson, for example a cheat sheet to pin above your desk. The menu and buttons are left out of the printout.'));
    var ps = el('select', { 'aria-label': 'Lesson to print' });
    courses.forEach(function (c) {
      var g = el('optgroup', { label: c.title });
      flatLessons(c).forEach(function (x) { g.appendChild(el('option', { value: c.id + '/' + x.l.id }, esc(x.l.title))); });
      ps.appendChild(g);
    });
    var cheats = ['woody/woody-cheatsheet'];
    if (cheats.length) ps.value = cheats[0];
    var pbn = el('button', { type: 'button', class: 'btn small' }, 'Open and print');
    pbn.onclick = function () { location.hash = '#/' + ps.value; setTimeout(function () { window.print(); }, 250); };
    c4.appendChild(ps); c4.appendChild(el('div', { class: 'btnrow' })).appendChild(pbn);
    main.appendChild(c4);
    window.scrollTo(0, 0);
  }
  function hasChecks(c) {
    return savedKeys('_checks', c.id).length > 0 || savedKeys('_quiz', c.id).length > 0;
  }

  function plain(html) { return String(html || '').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\[\[|\]\]/g, ''); }
  function blockText(b) {
    var t = [b.text, b.html, b.label, b.q, b.title, b.why].concat(b.items || [], b.opts || [], b.head || []);
    (b.rows || []).forEach(function (r) { t = t.concat(r); });
    ['win', 'mac', 'linux'].forEach(function (k) { (b[k] || []).forEach(function (x) { t.push(blockText(x)); }); });
    return t.filter(function (x) { return typeof x === 'string'; }).join(' ');
  }
  var searchIdx = null;
  function buildIndex() {
    searchIdx = [];
    courses.forEach(function (c) {
      c.modules.forEach(function (m) {
        m.lessons.forEach(function (l) {
          var body = plain(l.blocks.map(blockText).join(' ')).replace(/\s+/g, ' ');
          searchIdx.push({ c: c, m: m, l: l, title: l.title.toLowerCase(), body: body, low: body.toLowerCase() });
        });
      });
    });
  }
  function search(q) {
    if (!searchIdx) buildIndex();
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    var out = [];
    searchIdx.forEach(function (e) {
      var score = 0, ok = true;
      words.forEach(function (w) {
        var inT = e.title.indexOf(w) >= 0, inB = e.low.indexOf(w) >= 0;
        if (!inT && !inB) ok = false; else score += (inT ? 5 : 0) + (inB ? 1 : 0);
      });
      if (ok) {
        var pos = e.low.indexOf(words[0]), snip = '';
        if (pos >= 0) snip = (pos > 40 ? '&hellip;' : '') + esc(e.body.substr(Math.max(0, pos - 40), 150)) + '&hellip;';
        out.push({ e: e, score: score, snip: snip });
      }
    });
    out.sort(function (a, b) { return b.score - a.score; });
    return out.slice(0, 12);
  }

  function renderHome() {
    main.innerHTML = '';
    var total = 0, done = 0, last = store._last;
    courses.forEach(function (c) {
      flatLessons(c).forEach(function (x) { total++; if (isDone(c.id, x.l.id)) done++; });
    });
    var lastLesson = null;
    if (last) { var lc = courses.find(function (c) { return c.id === last.cid; }); if (lc) { var lf = flatLessons(lc).find(function (x) { return x.l.id === last.lid; }); if (lf) lastLesson = { c: lc, l: lf.l }; } }
    var firstC = courses[0], firstL = firstC && flatLessons(firstC)[0].l;

    var hero = el('section', { class: 'landing' });
    var fresh = prof.names.length === 1 && prof.cur === 'Guest' && !total0();
    function total0() { return Object.keys(store).some(function (k) { return k.charAt(0) !== '_'; }); }
    hero.appendChild(el('div', { class: 'eyebrow' }, 'Jamieson Group &middot; School of Chemistry, University of Glasgow'));
    hero.appendChild(el('h1', null, 'Learn the tools.<br>Run them yourself.'));
    hero.appendChild(el('p', { class: 'lede' }, 'Step-by-step, hands-on courses for the software we use on Woody, our shared GPU server. Written for complete beginners, with shortcuts for experienced users. Everything is done by you, by hand, so nothing needs an assistant to run.'));
    var cta = el('div', { class: 'cta' });
    function browse() {
      var b = el('button', { type: 'button', class: 'btn big ghost' }, 'Browse courses');
      b.onclick = function () { document.getElementById('courses').scrollIntoView({ behavior: 'smooth' }); };
      return b;
    }
    if (lastLesson) {
      cta.appendChild(el('a', { class: 'btn big', href: '#/' + lastLesson.c.id + '/' + lastLesson.l.id }, 'Continue: ' + esc(lastLesson.l.title)));
      cta.appendChild(browse());
    } else {
      cta.appendChild(el('a', { class: 'btn big', href: '#/' + firstC.id + '/' + firstL.id }, 'Start with ' + esc(firstC.title)));
      cta.appendChild(browse());
    }
    hero.appendChild(cta);
    if (fresh) {
      var wc = el('div', { class: 'welcome' }, '<strong>What should we call you?</strong><span class="muted"> Optional. A name lets you keep your progress and settings separate from other people using this computer.</span>');
      var wi = el('input', { type: 'text', placeholder: 'Your name', maxlength: '30', 'aria-label': 'Your name' });
      var wb = el('button', { type: 'button', class: 'btn' }, 'Save name');
      wb.onclick = function () { if (renameProfile(wi.value)) { /* route_ re-renders */ } };
      wi.onkeydown = function (e) { if (e.key === 'Enter') wb.onclick(); };
      var wr = el('div', { class: 'wrow' }); wr.appendChild(wi); wr.appendChild(wb); wc.appendChild(wr);
      hero.appendChild(wc);
    } else if (prof.cur !== 'Guest') {
      hero.insertBefore(el('p', { class: 'hello' }, 'Welcome back, <strong>' + esc(prof.cur) + '</strong>.'), cta);
    }
    var stats = el('div', { class: 'stats' });
    stats.appendChild(el('div', null, '<b>' + courses.length + '</b><span>courses</span>'));
    stats.appendChild(el('div', null, '<b>' + total + '</b><span>lessons</span>'));
    stats.appendChild(el('div', null, '<b>' + done + '</b><span>completed by you</span>'));
    hero.appendChild(stats);
    main.appendChild(hero);

    var feats = el('div', { class: 'feats' });
    [['Hands-on', 'Every lesson ends in something you do on the real machine, with a checkpoint so you know it worked.'],
     ['Interactive tools', 'Build input files, explore every parameter, and practise reading real results with built-in widgets.'],
     ['Made for your computer', 'Windows, Mac or Linux: pick yours once in Settings, or with the switch above any OS-specific steps, and the instructions follow it.']].forEach(function (f) {
      feats.appendChild(el('div', { class: 'feat' }, '<h3>' + f[0] + '</h3><p>' + f[1] + '</p>'));
    });
    main.appendChild(feats);

    var sr = el('div', { class: 'searchbox' });
    var inp = el('input', { type: 'search', placeholder: 'Search lessons: tmux, MSA, rsync', 'aria-label': 'Search lessons' });
    var res = el('div', { class: 'results', 'aria-live': 'polite' });
    inp.oninput = function () {
      var r = search(inp.value); res.innerHTML = '';
      if (inp.value.trim() && !r.length) res.appendChild(el('p', { class: 'muted' }, 'No lessons match. Try a shorter or different word.'));
      r.forEach(function (x) {
        res.appendChild(el('a', { class: 'result', href: '#/' + x.e.c.id + '/' + x.e.l.id },
          '<strong>' + esc(x.e.l.title) + '</strong><span class="where">' + esc(x.e.c.title) + ' &rsaquo; ' + esc(x.e.m.title) + '</span><span class="snip">' + x.snip + '</span>'));
      });
    };
    sr.appendChild(inp); sr.appendChild(res); main.appendChild(sr);

    main.appendChild(el('h2', { id: 'courses', class: 'sect' }, 'Courses'));
    main.appendChild(el('p', { class: 'muted' }, 'If you are new to Woody, begin with <strong>Using Woody</strong>. Then take whichever software course you need.'));
    var grid = el('div', { class: 'grid' });
    courses.forEach(function (c, ci) {
      var all = flatLessons(c), n = all.filter(function (x) { return isDone(c.id, x.l.id); }).length;
      var next = all.find(function (x) { return !isDone(c.id, x.l.id); });
      var label = n === 0 ? 'Start course' : (n === all.length ? 'Review course' : 'Continue');
      var target = n === all.length || !next ? all[0] : next;
      var card = el('a', { class: 'coursecard', href: '#/' + c.id + '/' + target.l.id });
      card.innerHTML =
        '<div class="ctop"><span class="num">' + (ci + 1) + '</span>' + (c.tag ? '<span class="tagpill">' + esc(c.tag) + '</span>' : '') + '</div>' +
        '<strong class="ctitle">' + esc(c.title) + '</strong>' +
        '<div class="cblurb">' + c.blurb + '</div>' +
        '<div class="cmeta">' + c.modules.length + ' modules &middot; ' + all.length + ' lessons' + (c.minutes ? ' &middot; about ' + (c.minutes >= 60 ? Math.round(c.minutes / 6) / 10 + ' hours' : c.minutes + ' min') : '') + '</div>' +
        '<div class="bar"><i style="width:' + Math.round(100 * n / all.length) + '%"></i></div>' +
        '<div class="cfoot"><span>' + n + ' of ' + all.length + ' complete</span><span class="go">' + label + ' &rarr;</span></div>';
      grid.appendChild(card);
    });
    main.appendChild(grid);

    main.appendChild(el('p', { class: 'footnote' }, 'Progress is saved in this browser only. Nothing is sent anywhere. The courses are written to be followed by hand; commands were checked against the real Woody install.'));
    window.scrollTo(0, 0);
  }

  function renderLesson(c, lid, keepScroll) {
    var all = flatLessons(c), idx = all.findIndex(function (x) { return x.l.id === lid; });
    if (idx < 0) { location.hash = '#/' + c.id + '/' + all[0].l.id; return; }
    var cur = all[idx];
    store._last = { cid: c.id, lid: lid }; save();
    main.innerHTML = '';
    main.appendChild(el('div', { class: 'crumb' }, esc(c.title) + ' &rsaquo; ' + esc(cur.m.title)));
    main.appendChild(el('h1', null, esc(cur.l.title)));
    if (cur.m.skippable && cur.m.lessons[0] === cur.l) {
      var nextMod = all.find(function (x) { return x.m !== cur.m; });
      if (nextMod) main.appendChild(el('div', { class: 'callout callout-note' },
        '<span class="label">Already comfortable?</span><div>This module is optional background. If you already SSH into Woody and use a terminal, <a href="#/' + c.id + '/' + nextMod.l.id + '">skip to ' + esc(nextMod.l.title) + '</a>.</div>'));
    }
    var ctx = { cid: c.id, lid: lid };
    cur.l.blocks.forEach(function (b) {
      var r = R[b.t]; if (!r) return;
      main.appendChild(r(b, ctx));
    });
    var done = isDone(c.id, lid);
    var nav = el('div', { class: 'nav2' });
    var prev = all[idx - 1], next = all[idx + 1];
    nav.appendChild(prev ? el('a', { href: '#/' + c.id + '/' + prev.l.id }, '&larr; ' + esc(prev.l.title)) : el('span'));
    var mk = el('button', { type: 'button', class: done ? '' : 'primary' }, done ? 'Completed (undo)' : (next ? 'Mark complete' : 'Mark course complete'));
    mk.onclick = function () {
      setDone(c.id, lid, !done);
      if (!done && next) location.hash = '#/' + c.id + '/' + next.l.id; else route_();
    };
    nav.appendChild(mk);
    nav.appendChild(next ? el('a', { href: '#/' + c.id + '/' + next.l.id }, esc(next.l.title) + ' &rarr;') : el('span'));
    main.appendChild(nav);
    if (!keepScroll) window.scrollTo(0, 0);
  }

  function route_(keep) {
    var parts = location.hash.replace(/^#\/?/, '').split('/');
    var c = courses.find(function (x) { return x.id === parts[0]; });
    var route = { cid: c && c.id, lid: parts[1], settings: parts[0] === 'settings' };
    renderSide(route);
    if (route.settings) renderSettings(); else if (!c) renderHome(); else renderLesson(c, parts[1], keep === true);
    if (keep !== true) document.body.classList.remove('menu');
  }

  window.Hub = {
    register: function (c) { courses.push(c); },
    widget: function (name, fn) { widgets[name] = fn; },
    util: { esc: esc, el: el, copyText: copyText, codeBlock: codeBlock },
    start: function () {
      load();
      side = document.getElementById('side'); main = document.getElementById('main');
      document.getElementById('menuBtn').onclick = function () { document.body.classList.toggle('menu'); };
      window.addEventListener('hashchange', route_);
      route_();
    }
  };
})();
