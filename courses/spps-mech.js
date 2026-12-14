/* SPPS course: the mechanism engine and the mechanisms themselves.
 *
 * Structures are drawn as SVG from plain data, so there is no chemistry library and nothing
 * loads from the network. A mechanism is a list of frames; each frame is a molecule plus the
 * curly arrows that turn it into the next one.
 *
 *   var m = Mol().a('c1', 0, 0, 'N').b('c1', 'c2', { n: 2 })   atoms and bonds
 *   frames.push(frame(m, { arrows: [arw('c1', 'c2:c3')], caption: '...', note: '...' }))
 *
 * Arrow endpoints: 'id' (an atom or its lone pair), 'i:j' (the middle of a bond),
 * 'i~j' (the middle of a bond that is not there yet), or [x, y].
 */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  function sv(tag, attrs) {
    var n = document.createElementNS(NS, tag);
    if (attrs) for (var k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  }
  function deg(d) { return d * Math.PI / 180; }

  /* ---------------- molecule builder ---------------- */
  function Mol() {
    if (!(this instanceof Mol)) return new Mol();
    this.at = {}; this.bo = []; this.tx = []; this.order = [];
  }
  Mol.prototype.a = function (id, x, y, label, o) {
    o = o || {};
    this.at[id] = { id: id, x: x, y: y, label: label || '', charge: o.charge || '', cdir: o.cdir || 45,
      lp: o.lp || null, hl: o.hl || false, dim: !!o.dim, sz: o.sz || 0 };
    this.order.push(id);
    return this;
  };
  /* a chain of carbons / labelled atoms laid out as a zigzag */
  Mol.prototype.zig = function (pre, x, y, steps) {
    /* steps: array of [dx, dy, label] */
    var px = x, py = y, prev = null;
    for (var i = 0; i < steps.length; i++) {
      var s = steps[i], id = pre + i;
      px += s[0]; py += s[1];
      this.a(id, px, py, s[2] || '');
      if (prev) this.b(prev, id);
      prev = id;
    }
    return this;
  };
  Mol.prototype.b = function (i, j, o) {
    o = o || {};
    this.bo.push({ i: i, j: j, n: o.n || 1, s: o.s || '', side: o.side || 0, cen: o.cen || null,
      hl: !!o.hl, dim: !!o.dim, dash: !!o.dash });
    return this;
  };
  Mol.prototype.t = function (x, y, text, o) {
    o = o || {};
    this.tx.push({ x: x, y: y, text: text, sz: o.sz || 13, anchor: o.anchor || 'middle',
      muted: !!o.muted, bold: !!o.bold, box: !!o.box, hl: !!o.hl });
    return this;
  };
  /* a ring: n atoms, ids pre+0..n-1, radius r, first vertex at angle rot (degrees, 0 = right) */
  /* a caption, centred under everything placed so far */
  Mol.prototype.cap = function (text, o) {
    o = o || {};
    var xs = [], ys = [], self = this;
    Object.keys(this.at).forEach(function (k) { xs.push(self.at[k].x); ys.push(self.at[k].y + 12); });
    this.tx.forEach(function (t) { xs.push(t.x); ys.push(t.y + t.sz / 2); });
    if (!xs.length) { xs = [0]; ys = [0]; }
    var cx = (Math.min.apply(null, xs) + Math.max.apply(null, xs)) / 2;
    var by = Math.max.apply(null, ys) + (o.gap === undefined ? 24 : o.gap);
    return this.t(o.x === undefined ? cx : o.x, by, text, { muted: o.muted !== false, sz: o.sz || 12 });
  };
  Mol.prototype.ring = function (pre, n, cx, cy, r, rot, o) {
    o = o || {};
    var labels = o.labels || {}, i;
    for (i = 0; i < n; i++) {
      var th = deg(rot + i * 360 / n);
      this.a(pre + i, cx + r * Math.cos(th), cy + r * Math.sin(th), labels[i] || '', (o.opts || {})[i]);
    }
    for (i = 0; i < n; i++) {
      var k = (i + 1) % n, dbl = o.arom && (i % 2 === 0);
      this.b(pre + i, pre + k, { n: dbl ? 2 : 1, cen: [cx, cy] });
    }
    return this;
  };
  /* fuse a benzene ring onto the existing bond a-b, on the side given by sign (+1 / -1) */
  Mol.prototype.benzo = function (pre, a, b, sign, o) {
    o = o || {};
    var A = this.at[a], B = this.at[b];
    var ux = B.x - A.x, uy = B.y - A.y, s = Math.sqrt(ux * ux + uy * uy);
    ux /= s; uy /= s;
    var pts = [[A.x, A.y], [B.x, B.y]], dx = ux, dy = uy, px = B.x, py = B.y, i;
    for (i = 0; i < 4; i++) {
      var th = deg(60 * sign), nx = dx * Math.cos(th) - dy * Math.sin(th), ny = dx * Math.sin(th) + dy * Math.cos(th);
      dx = nx; dy = ny; px += dx * s; py += dy * s;
      pts.push([px, py]);
    }
    var cx = 0, cy = 0;
    for (i = 0; i < 6; i++) { cx += pts[i][0] / 6; cy += pts[i][1] / 6; }
    var ids = [a, b];
    for (i = 0; i < 4; i++) { var id = pre + i; this.a(id, pts[i + 2][0], pts[i + 2][1], ''); ids.push(id); }
    for (i = 1; i < 6; i++) this.b(ids[i], ids[(i + 1) % 6], { n: i % 2 === 1 ? 1 : 2, cen: [cx, cy] });
    if (!o.keepBond) this.setBond(a, b, { n: 2, cen: [cx, cy] });
    return this;
  };
  Mol.prototype.clone = function () {
    var m = new Mol(), k, i;
    for (k in this.at) { m.at[k] = JSON.parse(JSON.stringify(this.at[k])); }
    m.order = this.order.slice();
    for (i = 0; i < this.bo.length; i++) m.bo.push(JSON.parse(JSON.stringify(this.bo[i])));
    for (i = 0; i < this.tx.length; i++) m.tx.push(JSON.parse(JSON.stringify(this.tx[i])));
    return m;
  };
  Mol.prototype.find = function (i, j) {
    for (var k = 0; k < this.bo.length; k++) {
      var b = this.bo[k];
      if ((b.i === i && b.j === j) || (b.i === j && b.j === i)) return b;
    }
    return null;
  };
  Mol.prototype.setBond = function (i, j, o) { var b = this.find(i, j); if (b) for (var k in o) b[k] = o[k]; return this; };
  Mol.prototype.del = function (i, j) {
    var b = this.find(i, j);
    if (b) this.bo.splice(this.bo.indexOf(b), 1);
    return this;
  };
  Mol.prototype.set = function (id, o) { var a = this.at[id]; if (a) for (var k in o) a[k] = o[k]; return this; };
  Mol.prototype.drop = function (id) {
    delete this.at[id];
    var i = this.order.indexOf(id); if (i >= 0) this.order.splice(i, 1);
    this.bo = this.bo.filter(function (b) { return b.i !== id && b.j !== id; });
    return this;
  };
  /* move a whole set of atoms (ids given as a prefix test) */
  Mol.prototype.shift = function (test, dx, dy) {
    var self = this;
    Object.keys(this.at).forEach(function (id) {
      if (typeof test === 'string' ? id.indexOf(test) === 0 : test(id)) { self.at[id].x += dx; self.at[id].y += dy; }
    });
    return this;
  };
  Mol.prototype.clearHl = function () {
    var self = this;
    Object.keys(this.at).forEach(function (id) { self.at[id].hl = false; });
    this.bo.forEach(function (b) { b.hl = false; });
    this.tx.forEach(function (t) { t.hl = false; });
    return this;
  };

  /* A token names a place electrons come from or go to: an atom ('n2') or a bond
     ('i:j' an existing one, 'i~j' one being formed). hitId turns either into the id
     used by the clickable overlay, so a click can be compared with an arrow. */
  function hitId(tok) {
    if (Object.prototype.toString.call(tok) === '[object Array]') return null;
    var m = String(tok).split(/[:~]/);
    if (m.length === 2) return 'b|' + m.slice().sort().join('-');
    return 'a|' + tok;
  }

  function arw(from, to, o) {
    o = o || {};
    return { from: from, to: to, bow: o.bow === undefined ? 0.35 : o.bow, lbl: o.lbl || '',
      pad: o.pad === undefined ? 11 : o.pad, half: !!o.half };
  }
  function frame(mol, o) {
    o = o || {};
    return { mol: mol, arrows: o.arrows || [], caption: o.caption || '', note: o.note || '',
      ask: o.ask || '', ans: o.ans || '' };
  }

  /* ---------------- renderer ---------------- */
  function atomRadii(a) {
    if (!a.label) return [3, 3];
    var n = a.label.replace(/<[^>]*>/g, '').length;
    return [6.5 + 4.6 * Math.min(n, 4), 11];
  }
  /* where a line from (x,y) towards an atom should stop */
  function trim(a, fromx, fromy, extra) {
    var r = atomRadii(a), dx = a.x - fromx, dy = a.y - fromy, L = Math.sqrt(dx * dx + dy * dy) || 1;
    var rx = r[0] + (extra || 0), ry = r[1] + (extra || 0);
    var t = 1 / Math.sqrt((dx / L / rx) * (dx / L / rx) + (dy / L / ry) * (dy / L / ry));
    return [a.x - dx / L * t, a.y - dy / L * t];
  }

  function render(mol, arrows, opts) {
    opts = opts || {};
    var pad = 26, xs = [], ys = [];
    Object.keys(mol.at).forEach(function (k) {
      var a = mol.at[k], r = atomRadii(a);
      xs.push(a.x - r[0] - 6, a.x + r[0] + 6); ys.push(a.y - r[1] - 6, a.y + r[1] + 6);
    });
    mol.tx.forEach(function (t) {
      var w2 = t.text.replace(/<[^>]*>/g, '').length * t.sz * 0.52;
      var l = t.anchor === 'start' ? 0 : t.anchor === 'end' ? w2 : w2 / 2;
      xs.push(t.x - l, t.x - l + w2); ys.push(t.y - t.sz, t.y + t.sz);
    });
    if (!xs.length) { xs = [0]; ys = [0]; }
    var minx = Math.min.apply(null, xs) - pad, maxx = Math.max.apply(null, xs) + pad;
    var miny = Math.min.apply(null, ys) - pad, maxy = Math.max.apply(null, ys) + pad;
    var w = maxx - minx, h = maxy - miny;
    var svg = sv('svg', { viewBox: minx + ' ' + miny + ' ' + w + ' ' + h, class: 'mechsvg',
      preserveAspectRatio: 'xMidYMid meet', role: 'img' });
    svg.setAttribute('style', 'aspect-ratio:' + (w / h).toFixed(3) + ';max-width:' + Math.round(w * 1.06) + 'px');

    var gBond = sv('g', { class: 'mb' }), gAtom = sv('g', { class: 'ma' }), gArr = sv('g', { class: 'mr' });
    var gHit = sv('g', { class: 'mh' });
    svg.appendChild(gBond); svg.appendChild(gAtom); svg.appendChild(gArr); svg.appendChild(gHit);

    /* bonds */
    mol.bo.forEach(function (b) {
      var A = mol.at[b.i], B = mol.at[b.j];
      if (!A || !B) return;
      var p = trim(A, B.x, B.y, 1.5), q = trim(B, A.x, A.y, 1.5);
      var ax = p[0], ay = p[1], bx = q[0], by = q[1];
      var dx = bx - ax, dy = by - ay, L = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / L, ny = dx / L;
      if (b.cen) {
        var mx = (ax + bx) / 2, my = (ay + by) / 2;
        if ((b.cen[0] - mx) * nx + (b.cen[1] - my) * ny < 0) { nx = -nx; ny = -ny; }
      } else if (b.side) { nx *= b.side; ny *= b.side; }
      var cls = 'bond' + (b.hl ? ' hl' : '') + (b.dim ? ' dim' : '');
      function line(x1, y1, x2, y2, extra) {
        var l = sv('line', { x1: x1, y1: y1, x2: x2, y2: y2, class: cls + (extra || '') });
        if (b.dash) l.setAttribute('stroke-dasharray', '5 4');
        gBond.appendChild(l);
      }
      if (b.s === 'wedge' || b.s === 'hash') {
        var wsp = 5;
        if (b.s === 'wedge') {
          gBond.appendChild(sv('path', { d: 'M' + ax + ',' + ay + ' L' + (bx + nx * wsp) + ',' + (by + ny * wsp) +
            ' L' + (bx - nx * wsp) + ',' + (by - ny * wsp) + ' Z', class: 'wedge' + (b.hl ? ' hl' : '') }));
        } else {
          for (var k = 1; k <= 5; k++) {
            var f = k / 5.4, cxp = ax + dx * f, cyp = ay + dy * f, ww = wsp * f;
            line(cxp + nx * ww, cyp + ny * ww, cxp - nx * ww, cyp - ny * ww, ' thin');
          }
        }
        return;
      }
      if (b.n === 1) { line(ax, ay, bx, by); return; }
      if (b.n === 2) {
        var off = 4.4;
        if (b.cen || b.side) {
          line(ax, ay, bx, by);
          var s2 = 0.16;
          line(ax + nx * off + dx * s2, ay + ny * off + dy * s2, bx + nx * off - dx * s2, by + ny * off - dy * s2);
        } else {
          line(ax + nx * 2.6, ay + ny * 2.6, bx + nx * 2.6, by + ny * 2.6);
          line(ax - nx * 2.6, ay - ny * 2.6, bx - nx * 2.6, by - ny * 2.6);
        }
        return;
      }
      line(ax, ay, bx, by);
      line(ax + nx * 4.4, ay + ny * 4.4, bx + nx * 4.4, by + ny * 4.4);
      line(ax - nx * 4.4, ay - ny * 4.4, bx - nx * 4.4, by - ny * 4.4);
    });

    /* atoms */
    mol.order.forEach(function (id) {
      var a = mol.at[id];
      if (!a) return;
      if (a.hl) gAtom.appendChild(sv('circle', { cx: a.x, cy: a.y, r: a.label ? 15 : 9, class: 'ahl' }));
      if (a.label) {
        var t = sv('text', { x: a.x, y: a.y, class: 'alab' + (a.dim ? ' dim' : ''), 'text-anchor': 'middle',
          'dominant-baseline': 'central' });
        if (a.sz) t.setAttribute('font-size', a.sz);
        t.innerHTML = a.label.replace(/_(\d)/g, '<tspan class="sub" dy="4">$1</tspan><tspan dy="-4"></tspan>');
        gAtom.appendChild(t);
      }
      if (a.charge) {
        var r = atomRadii(a), th = deg(a.cdir);
        var cx2 = a.x + Math.cos(th) * (r[0] + 4), cy2 = a.y + Math.sin(th) * (r[1] + 4);
        var ct = sv('text', { x: cx2, y: cy2, class: 'chg', 'text-anchor': 'middle', 'dominant-baseline': 'central' });
        ct.textContent = a.charge === '+' ? '⊕' : a.charge === '-' ? '⊖' : a.charge;
        gAtom.appendChild(ct);
      }
      if (a.lp) {
        a.lp.forEach(function (ang) {
          var r2 = atomRadii(a), th2 = deg(ang);
          var bx2 = a.x + Math.cos(th2) * (r2[0] + 4.5), by2 = a.y + Math.sin(th2) * (r2[1] + 4.5);
          var px2 = -Math.sin(th2) * 3.2, py2 = Math.cos(th2) * 3.2;
          gAtom.appendChild(sv('circle', { cx: bx2 + px2, cy: by2 + py2, r: 1.8, class: 'lp' }));
          gAtom.appendChild(sv('circle', { cx: bx2 - px2, cy: by2 - py2, r: 1.8, class: 'lp' }));
        });
      }
    });

    /* free text */
    mol.tx.forEach(function (t) {
      var n = sv('text', { x: t.x, y: t.y, class: 'mtxt' + (t.muted ? ' dim' : '') + (t.hl ? ' hl' : ''),
        'text-anchor': t.anchor, 'dominant-baseline': 'central', 'font-size': t.sz });
      if (t.bold) n.setAttribute('font-weight', '600');
      n.innerHTML = t.text.replace(/_(\d)/g, '<tspan class="sub" dy="4">$1</tspan><tspan dy="-4"></tspan>');
      gArr.appendChild(n);
    });

    /* curly arrows */
    function point(tok, mol2) {
      if (Object.prototype.toString.call(tok) === '[object Array]') return [tok[0], tok[1]];
      var mm = String(tok).split(/[:~]/);
      if (mm.length === 2) {
        var A = mol2.at[mm[0]], B = mol2.at[mm[1]];
        if (!A || !B) return null;
        return [(A.x + B.x) / 2, (A.y + B.y) / 2];
      }
      var a = mol2.at[tok];
      if (!a) return null;
      if (a.lp && a.lp.length) {
        var th = deg(a.lp[0]), r = atomRadii(a);
        return [a.x + Math.cos(th) * (r[0] + 5), a.y + Math.sin(th) * (r[1] + 5)];
      }
      return [a.x, a.y];
    }
    if (!opts.hideArrows) {
      (arrows || []).forEach(function (ar) {
        var P = point(ar.from, mol), Q = point(ar.to, mol);
        if (!P || !Q) return;
        var dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
        var ux = dx / L, uy = dy / L, p0 = [P[0] + ux * ar.pad, P[1] + uy * ar.pad];
        var p1 = [Q[0] - ux * ar.pad, Q[1] - uy * ar.pad];
        var mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2;
        var c = [mx - uy * L * ar.bow, my + ux * L * ar.bow];
        var path = sv('path', { d: 'M' + p0[0] + ',' + p0[1] + ' Q' + c[0] + ',' + c[1] + ' ' + p1[0] + ',' + p1[1],
          class: 'curly' + (ar.half ? ' half' : ''), 'marker-end': ar.half ? 'url(#mhHalf)' : 'url(#mhFull)' });
        gArr.appendChild(path);
        if (ar.lbl) {
          var lt = sv('text', { x: (mx + c[0]) / 2, y: (my + c[1]) / 2, class: 'arrlbl', 'text-anchor': 'middle',
            'dominant-baseline': 'central' });
          lt.textContent = ar.lbl;
          gArr.appendChild(lt);
        }
      });
    }

    /* clickable overlay: one target per bond and per atom, plus any bond that is about to
       be formed (passed in as opts.ghosts), so a learner can point at it before it exists */
    var seen = {};
    function hitLine(i, j) {
      var A = mol.at[i], B = mol.at[j];
      if (!A || !B) return;
      var id = 'b|' + [i, j].sort().join('-');
      if (seen[id]) return;
      seen[id] = 1;
      /* a band around the bond rather than a line: a vertical line has a zero-width box,
         which some browsers and test drivers will not treat as a target */
      var dx = B.x - A.x, dy = B.y - A.y, L = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / L * 7, ny = dx / L * 7;
      var pts = [[A.x + nx, A.y + ny], [B.x + nx, B.y + ny], [B.x - nx, B.y - ny], [A.x - nx, A.y - ny]];
      var l = sv('polygon', { points: pts.map(function (q) { return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '),
        class: 'hit hitbond' });
      l.setAttribute('data-hit', id);
      gHit.appendChild(l);
    }
    mol.bo.forEach(function (b) { hitLine(b.i, b.j); });
    (opts.ghosts || []).forEach(function (g) { hitLine(g[0], g[1]); });
    Object.keys(mol.at).forEach(function (k) {
      var a = mol.at[k];
      var c = sv('circle', { cx: a.x, cy: a.y, r: a.label ? 14 : 10, class: 'hit hitatom' });
      c.setAttribute('data-hit', 'a|' + k);
      gHit.appendChild(c);
    });

    var defs = sv('defs');
    [['mhFull', 'M0,0 L8,3 L0,6 Z'], ['mhHalf', 'M0,0 L8,3 L1,3 Z']].forEach(function (d) {
      var mk = sv('marker', { id: d[0], viewBox: '0 0 9 6', refX: 7, refY: 3, markerWidth: 7, markerHeight: 5,
        orient: 'auto-start-reverse', markerUnits: 'strokeWidth' });
      mk.appendChild(sv('path', { d: d[1], class: 'curlyhead' }));
      defs.appendChild(mk);
    });
    svg.insertBefore(defs, svg.firstChild);
    return svg;
  }

  Hub.mech = { Mol: Mol, arw: arw, frame: frame, render: render, hitId: hitId, list: {} };
})();
