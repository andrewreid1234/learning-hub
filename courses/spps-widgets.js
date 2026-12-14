/* SPPS course widgets.
 *   mech        a mechanism you step through, with the arrows hidden until you ask for them
 *   cycle       the SPPS cycle, one step at a time
 *   aminoacids  the 20 residues: building block, protecting group, what goes wrong
 *   pgroups     protecting groups, with an orthogonality checker
 *   strategy    which protecting-group scheme for which kind of peptide
 *   cocktail    a cleavage cocktail chosen from the residues in your sequence
 *   sppscalc    scale, loading and how much of everything to weigh out
 *   pepmass     peptide mass and the m/z values you will see on the LC-MS
 *   sppstriage  troubleshooting: symptom in, diagnosis out
 */
(function () {
  'use strict';
  var U = Hub.util, esc = U.esc, el = U.el;

  function field(label, node) { var w = el('div'); w.appendChild(el('label', { class: 'f' }, esc(label))); w.appendChild(node); return w; }
  function input(type, value, on, ph) {
    var i = el('input', { type: type });
    i.value = value; if (ph) i.placeholder = ph;
    i.oninput = function () { on(i.value); };
    return i;
  }
  function select(opts, value, on) {
    var s = el('select');
    opts.forEach(function (o) { var op = el('option', { value: o[0] }, esc(o[1])); if (o[0] === value) op.selected = true; s.appendChild(op); });
    s.onchange = function () { on(s.value); };
    return s;
  }
  function chipRow(items, onPick) {
    var row = el('div', { class: 'chips' });
    items.forEach(function (it) {
      var b = el('button', { type: 'button' }, esc(it[1]));
      b.onclick = function () {
        Array.prototype.forEach.call(row.children, function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        onPick(it[0]);
      };
      row.appendChild(b);
    });
    return row;
  }

  /* ================================================================= mechanism player
     The learner draws the arrows: click where the electrons come from (a lone pair, a
     negative charge or a bond), then where they go. Each click is matched against the
     frame's own arrows, so nothing has to be hard-coded twice. */
  Hub.widget('mech', function (host, props) {
    var m = Hub.mech.list[props.id];
    if (!m) { host.textContent = 'Unknown mechanism: ' + props.id; return; }
    var i = 0, found = [], pick = null, wrong = 0, revealed = false;

    var box = el('div', { class: 'mechbox' });
    box.appendChild(el('h4', null, m.title));
    box.appendChild(el('p', { class: 'msub' }, m.sub));
    var stage = el('div', { class: 'mechstage' });
    var prompt = el('p', { class: 'mechprompt noprint' });
    var dots = el('div', { class: 'mechdots' });
    var capEl = el('p', { class: 'mechcap' });
    var noteEl = el('p', { class: 'mechnote' });
    var askBox = el('div', { class: 'mechask' });
    var bar = el('div', { class: 'mechbar noprint' });

    var prev = el('button', { type: 'button', class: 'btn small' }, '&larr; Back');
    var showBtn = el('button', { type: 'button', class: 'btn small' }, 'Show me');
    var next = el('button', { type: 'button', class: 'btn small primary' }, 'Next step &rarr;');
    prev.onclick = function () { if (i > 0) { i--; reset(); } };
    next.onclick = function () { if (i < m.frames.length - 1) { i++; reset(); } };
    showBtn.onclick = function () {
      revealed = !revealed;
      if (revealed) found = m.frames[i].arrows.map(function (x, k) { return k; });
      else { found = []; wrong = 0; }
      pick = null; draw();
    };
    bar.appendChild(prev); bar.appendChild(showBtn); bar.appendChild(next);

    box.appendChild(stage); box.appendChild(prompt); box.appendChild(dots); box.appendChild(capEl);
    box.appendChild(noteEl); box.appendChild(askBox); box.appendChild(bar);
    host.appendChild(box);

    function reset() { found = []; pick = null; wrong = 0; revealed = false; draw(); }
    function targets() {
      return m.frames[i].arrows.map(function (ar) {
        return { s: Hub.mech.hitId(ar.from), t: Hub.mech.hitId(ar.to) };
      });
    }
    function ghosts() {
      var out = [];
      m.frames[i].arrows.forEach(function (ar) {
        [ar.from, ar.to].forEach(function (tok) {
          if (typeof tok === 'string' && tok.indexOf('~') > 0) out.push(tok.split('~'));
        });
      });
      return out;
    }
    function say(text, kind) { prompt.className = 'mechprompt noprint' + (kind ? ' ' + kind : ''); prompt.innerHTML = text; }

    function click(id) {
      var T = targets();
      if (!pick) {
        var isSource = T.some(function (t, k) { return t.s === id && found.indexOf(k) < 0; });
        pick = id;
        draw();
        say(isSource ? 'Good start. Now click where those electrons end up.'
          : 'Now click where those electrons end up. (Arrows start at a lone pair, a negative charge or a bond.)',
          isSource ? 'ok' : '');
        return;
      }
      var from = pick, to = id;
      pick = null;
      var hit = -1, reversed = false;
      T.forEach(function (t, k) {
        if (found.indexOf(k) >= 0) return;
        if (t.s === from && t.t === to) hit = k;
        else if (t.s === to && t.t === from) reversed = true;
      });
      if (hit >= 0) {
        found.push(hit);
        wrong = 0;
        draw();
        if (found.length === T.length) {
          say(T.length > 1 ? 'Both arrows right. That is the step.' : 'That is the arrow.', 'ok');
        } else {
          say('Right &ndash; ' + found.length + ' of ' + T.length + '. Keep going.', 'ok');
        }
        return;
      }
      wrong++;
      draw();
      if (reversed) say('Nearly: the arrow goes the other way. Electrons flow <em>from</em> the lone pair or bond <em>to</em> where they end up.', 'warn');
      else if (wrong >= 2) say('Not that one. The places an arrow can start are highlighted &ndash; try one of those.', 'warn');
      else say('Not that one. Ask yourself what the richest pair of electrons is, and what the best electrophile is.', 'warn');
    }

    function draw() {
      var f = m.frames[i], T = targets(), total = T.length;
      stage.innerHTML = '';
      var shown = f.arrows.filter(function (x, k) { return found.indexOf(k) >= 0; });
      var svg = Hub.mech.render(f.mol, shown, { ghosts: ghosts() });
      stage.appendChild(svg);
      var interactive = total > 0 && found.length < total;
      if (interactive) {
        svg.classList.add('picking');
        Array.prototype.forEach.call(svg.querySelectorAll('[data-hit]'), function (n) {
          var id = n.getAttribute('data-hit');
          if (pick === id) n.classList.add('picked');
          if (wrong >= 2 && T.some(function (t, k) { return t.s === id && found.indexOf(k) < 0; })) n.classList.add('hint');
          n.onclick = function (e) { e.preventDefault(); click(id); };
        });
      }
      dots.innerHTML = '';
      m.frames.forEach(function (fr, k) {
        var d = el('button', { type: 'button', class: 'mechdot' + (k === i ? ' on' : '') + (k < i ? ' past' : ''),
          title: fr.caption.replace(/<[^>]*>/g, '') });
        d.textContent = k + 1;
        d.onclick = function () { i = k; reset(); };
        dots.appendChild(d);
      });
      capEl.innerHTML = '<span class="stepno">Step ' + (i + 1) + ' of ' + m.frames.length + '</span> ' + f.caption;
      noteEl.innerHTML = f.note;
      askBox.innerHTML = '';
      if (f.ask) {
        var q = el('p', { class: 'askq' }, '<strong>Check yourself.</strong> ' + f.ask);
        var ansEl = el('p', { class: 'askans' }, f.ans);
        ansEl.style.display = 'none';
        var rb = el('button', { type: 'button', class: 'btn small noprint' }, 'Show the answer');
        rb.onclick = function () {
          var open = ansEl.style.display === 'none';
          ansEl.style.display = open ? 'block' : 'none';
          rb.innerHTML = open ? 'Hide the answer' : 'Show the answer';
        };
        askBox.appendChild(q); askBox.appendChild(rb); askBox.appendChild(ansEl);
      }
      prev.disabled = i === 0;
      next.disabled = i === m.frames.length - 1;
      showBtn.style.display = total ? '' : 'none';
      showBtn.innerHTML = revealed ? 'Let me try' : 'Show me';
      if (!total) say('No arrows in this step &ndash; read it and move on.');
      else if (found.length === total) { if (revealed) say('These are the arrows. Press &ldquo;Let me try&rdquo; to draw them yourself.'); }
      else if (!pick) say('<strong>Your turn.</strong> Click where the electrons come from (a lone pair, a negative charge or a bond), then where they go. ' +
        (total > 1 ? total + ' arrows.' : '1 arrow.'));
    }
    reset();
  });

  /* ================================================================= the SPPS cycle */
  var CYCLE = [
    { id: 'swell', name: 'Swell the resin', time: '30 min', what: 'DMF (or NBP) on the resin, agitate.',
      why: 'A dry polystyrene bead is a collapsed network. Solvation opens it so reagents can reach the chains inside, where most of your peptide is. Skipping this is a classic first-synthesis mistake.',
      wrong: 'Using a solvent that does not swell the resin (methanol, ether, water) shuts the bead and the reaction stops at the surface.',
      check: 'The beads should look translucent and the bed should roughly double in volume.' },
    { id: 'deprot', name: 'Remove the Fmoc group', time: '2 &times; 5 min', what: '20% piperidine in DMF, twice.',
      why: 'Frees the &alpha;-amine for the next coupling. Two short treatments beat one long one: the first does most of the work, the second finishes the slow chains without giving aspartimide and DKP time.',
      wrong: 'Aspartimide at Asp-Gly, diketopiperazine at the dipeptide stage, and racemisation if you leave it far too long.',
      check: 'On a synthesiser, the UV absorbance at 301 nm. By hand, a Kaiser test afterwards should be strongly blue.' },
    { id: 'wash1', name: 'Wash', time: '5 &times;', what: 'DMF, enough to see the yellow colour go.',
      why: 'Any piperidine left behind will attack the activated ester you are about to add, and any dibenzofulvene adduct left behind will contaminate the product.',
      wrong: 'Under-washing is the commonest cause of unexplained failed couplings.',
      check: 'The drainings run colourless.' },
    { id: 'couple', name: 'Couple the next residue', time: '30&ndash;60 min', what: '3&ndash;5 eq Fmoc-AA-OH, 3&ndash;5 eq HBTU or DIC/Oxyma, 6&ndash;10 eq DIPEA (none with DIC).',
      why: 'Excess drives the reaction to completion, because you cannot purify resin-bound material. Pre-activate for only 1&ndash;2 minutes before adding to the resin.',
      wrong: 'Racemisation if there is too much base or too long a pre-activation; guanidinylation if you add the uronium reagent to the resin before the acid; incomplete coupling on &beta;-branched or aggregating sequences.',
      check: 'Kaiser test: colourless beads mean no free amine, so the coupling is done. Use the chloranil test after proline.' },
    { id: 'wash2', name: 'Wash', time: '5 &times;', what: 'DMF again.',
      why: 'Removes the excess activated amino acid, urea by-products and base before the next deprotection.',
      wrong: 'Carrying activated ester into the piperidine step wastes reagent and makes the UV monitoring meaningless.',
      check: 'Colourless drainings again.' },
    { id: 'cap', name: 'Cap (when you need to)', time: '10 min', what: 'Acetic anhydride / DIPEA in DMF, or acetylimidazole.',
      why: 'If a coupling will not go to completion, acetylate the chains that failed. They stop growing, so you get a short truncated peptide that separates easily instead of a deletion peptide that differs from your product by one residue and co-elutes with it.',
      wrong: 'Capping when you plan to cyclise or modify the N-terminus later, or capping a sequence where you intended a double coupling instead.',
      check: 'Kaiser test goes colourless.' },
    { id: 'repeat', name: 'Repeat for every residue', time: '&times; n', what: 'Deprotect, wash, couple, wash.',
      why: 'A 20-mer is 20 of these cycles and around 80 operations. Every step has a yield: 99% per coupling over 20 residues still leaves you about 82% of full-length material.',
      wrong: 'Small, repeated losses are what actually determines crude purity. This is why people care about 99.5% rather than 99%.',
      check: 'Keep a written record of each cycle. A missed residue is impossible to diagnose later without one.' },
    { id: 'final', name: 'Final deprotection and drying', time: '',
      what: 'Remove the last Fmoc (unless you want it kept), wash with DMF, then DCM, then dry.',
      why: 'DCM shrinks the bead and drives off DMF, so the resin dries to a free-flowing powder and the cleavage cocktail is not diluted.',
      wrong: 'Cleaving a DMF-wet resin: the water and DMF change the cocktail and the peptide can be hard to precipitate.',
      check: 'The resin flows freely and does not clump.' },
    { id: 'cleave', name: 'Cleave and deprotect', time: '2&ndash;3 h',
      what: '95:2.5:2.5 TFA / TIPS / water, more scavengers if the sequence needs them.',
      why: 'One acid treatment takes the peptide off the linker and removes every side-chain protecting group. The scavengers trap the cations released.',
      wrong: 'Too short and Pbf stays on arginine; too long and you alkylate Trp or oxidise Met.',
      check: 'The resin goes from pale to deeply coloured, and the beads lose their peptide (a test cleavage weighed beforehand tells you the yield).' },
    { id: 'workup', name: 'Precipitate, analyse, purify', time: '',
      what: 'Blow down the TFA, precipitate into cold diethyl ether, centrifuge, wash, dissolve and freeze-dry.',
      why: 'Cold ether precipitates the peptide while scavengers, cleaved protecting groups and TFA stay in solution.',
      wrong: 'Very short or very hydrophobic peptides may not precipitate at all; recover those by evaporating and going straight to HPLC.',
      check: 'LC-MS on the crude: look for your mass, and for the by-product masses listed in the troubleshooting lesson.' }
  ];

  Hub.widget('cycle', function (host) {
    var i = 1;
    var box = el('div', { class: 'mechbox' });
    box.appendChild(el('h4', null, 'The SPPS cycle, step by step'));
    box.appendChild(el('p', { class: 'msub' }, 'Click a step. Everything in a synthesis is one of these, repeated.'));
    var row = el('div', { class: 'cyclerow' });
    var body = el('div', { class: 'cyclebody' });
    box.appendChild(row); box.appendChild(body);
    host.appendChild(box);
    function draw() {
      row.innerHTML = '';
      CYCLE.forEach(function (s, k) {
        var b = el('button', { type: 'button', class: 'cyclestep' + (k === i ? ' on' : '') });
        b.innerHTML = '<span class="n">' + (k + 1) + '</span>' + s.name;
        b.onclick = function () { i = k; draw(); };
        row.appendChild(b);
      });
      var s = CYCLE[i];
      body.innerHTML = '<h5>' + s.name + (s.time ? ' <span class="pill">' + s.time + '</span>' : '') + '</h5>' +
        '<p class="what"><strong>What you do.</strong> ' + s.what + '</p>' +
        '<p><strong>Why.</strong> ' + s.why + '</p>' +
        '<p class="warn"><strong>What goes wrong.</strong> ' + s.wrong + '</p>' +
        '<p class="ok"><strong>How you know it worked.</strong> ' + s.check + '</p>';
    }
    draw();
  });

  /* ================================================================= amino acids */
  var AA = [
    /* code3, code1, name, class, mono, avg, block, pg, pka, note */
    ['Gly', 'G', 'Glycine', 'special', 57.02146, 57.0519, 'Fmoc-Gly-OH', '&ndash;', '',
      'No side chain and no stereocentre. Flexible, so it promotes turns, aggregation and &ndash; next to Asp &ndash; aspartimide.'],
    ['Ala', 'A', 'Alanine', 'nonpolar', 71.03711, 71.0788, 'Fmoc-Ala-OH', '&ndash;', '', 'The default small residue. Couples easily.'],
    ['Val', 'V', 'Valine', 'nonpolar', 99.06841, 99.1326, 'Fmoc-Val-OH', '&ndash;', '',
      '&beta;-branched: slow to couple and slow to be coupled onto. Val-Val and Ile-Ile pairs often need a double coupling.'],
    ['Leu', 'L', 'Leucine', 'nonpolar', 113.08406, 113.1594, 'Fmoc-Leu-OH', '&ndash;', '', 'Easy. Strongly helix-forming and hydrophobic.'],
    ['Ile', 'I', 'Isoleucine', 'nonpolar', 113.08406, 113.1594, 'Fmoc-Ile-OH', '&ndash;', '',
      '&beta;-branched, and has two stereocentres: watch that you have the L-<em>allo</em>-free material.'],
    ['Pro', 'P', 'Proline', 'special', 97.05276, 97.1167, 'Fmoc-Pro-OH', '&ndash;', '',
      'A secondary amine, so the Kaiser test does not work after it &ndash; use chloranil. Breaks helices, promotes cis amides and diketopiperazine at the dipeptide stage.'],
    ['Phe', 'F', 'Phenylalanine', 'aromatic', 147.06841, 147.1766, 'Fmoc-Phe-OH', '&ndash;', '', 'Easy, hydrophobic, strong UV at 257 nm.'],
    ['Trp', 'W', 'Tryptophan', 'aromatic', 186.07931, 186.2132, 'Fmoc-Trp(Boc)-OH', 'Boc on the indole N', '',
      'The indole is electron-rich and is alkylated by cations during cleavage. Boc protection plus good scavengers (EDT, thioanisole). Dominates the UV at 280 nm.'],
    ['Tyr', 'Y', 'Tyrosine', 'aromatic', 163.06333, 163.1760, 'Fmoc-Tyr(tBu)-OH', 'tBu ether', '10.1',
      'The phenol must be protected or it gets acylated and alkylated. Also the residue most often sulfated or phosphorylated in modified peptides.'],
    ['Ser', 'S', 'Serine', 'polar', 87.03203, 87.0782, 'Fmoc-Ser(tBu)-OH', 'tBu ether', '',
      'Can be used as a pseudoproline dipeptide (Fmoc-Xaa-Ser(&Psi;Me,Mepro)-OH) to break up aggregation.'],
    ['Thr', 'T', 'Threonine', 'polar', 101.04768, 101.1051, 'Fmoc-Thr(tBu)-OH', 'tBu ether', '',
      '&beta;-branched as well as polar: slow couplings. Also available as a pseudoproline.'],
    ['Cys', 'C', 'Cysteine', 'polar', 103.00919, 103.1388, 'Fmoc-Cys(Trt)-OH', 'Trt (also Acm, Mmt, StBu, SIT)',
      '8.3', 'The most racemisation-prone residue: couple with DIC/Oxyma, little or no tertiary base, at room temperature or below. Its many protecting groups are what makes regioselective disulfide chemistry possible.'],
    ['Met', 'M', 'Methionine', 'nonpolar', 131.04049, 131.1926, 'Fmoc-Met-OH', '&ndash;', '',
      'Unprotected thioether: oxidises to the sulfoxide (+16) in air and is alkylated during cleavage. Use EDT in the cocktail and degassed buffers.'],
    ['Asn', 'N', 'Asparagine', 'polar', 114.04293, 114.1038, 'Fmoc-Asn(Trt)-OH', 'Trt on the amide', '',
      'Unprotected Asn dehydrates to the nitrile during activation, so always use the Trt-protected block. Asn-Gly deamidates by the aspartimide mechanism.'],
    ['Gln', 'Q', 'Glutamine', 'polar', 128.05858, 128.1307, 'Fmoc-Gln(Trt)-OH', 'Trt on the amide', '',
      'Same dehydration problem as Asn. An N-terminal Gln cyclises to pyroglutamate (&minus;17).'],
    ['Asp', 'D', 'Aspartic acid', 'acidic', 115.02694, 115.0886, 'Fmoc-Asp(OtBu)-OH', 'OtBu ester (OMpe when at risk)',
      '3.9', 'Aspartimide formation, worst at Asp-Gly. Use OMpe, a backbone-protected dipeptide, or Oxyma in the deprotection solution.'],
    ['Glu', 'E', 'Glutamic acid', 'acidic', 129.04259, 129.1155, 'Fmoc-Glu(OtBu)-OH', 'OtBu ester', '4.3',
      'Much better behaved than Asp: the six-membered glutarimide forms far more slowly. An N-terminal Glu can form pyroglutamate.'],
    ['Lys', 'K', 'Lysine', 'basic', 128.09496, 128.1741, 'Fmoc-Lys(Boc)-OH', 'Boc (orthogonal: Mtt, Mmt, Dde, ivDde, Alloc)',
      '10.5', 'The handle for everything: labels, staples, lactam bridges, branches. The choice of side-chain group is the choice of what you can do on resin.'],
    ['Arg', 'R', 'Arginine', 'basic', 156.10111, 156.1875, 'Fmoc-Arg(Pbf)-OH', 'Pbf sulfonamide', '12.5',
      'Pbf is slow to remove: long cleavages for arginine-rich peptides, and the cation it releases attacks Trp. Also prone to &delta;-lactam formation during activation.'],
    ['His', 'H', 'Histidine', 'basic', 137.05891, 137.1411, 'Fmoc-His(Trt)-OH', 'Trt on the &pi;-nitrogen', '6.0',
      'Racemises badly because its own imidazole deprotonates the C&alpha;. Couple cool, with minimal base. Also catalyses acyl transfer, so it can cause unexpected side reactions.']
  ];

  Hub.widget('aminoacids', function (host) {
    var filter = 'all', sel = 'Cys';
    var box = el('div', { class: 'mechbox' });
    box.appendChild(el('h4', null, 'The twenty residues, as building blocks'));
    box.appendChild(el('p', { class: 'msub' }, 'What you order, what protects the side chain, and what it does to your synthesis.'));
    var chips = chipRow([['all', 'All'], ['nonpolar', 'Nonpolar'], ['polar', 'Polar'], ['aromatic', 'Aromatic'],
      ['acidic', 'Acidic'], ['basic', 'Basic'], ['special', 'Gly &amp; Pro'], ['tricky', 'The awkward ones']],
      function (v) { filter = v; draw(); });
    chips.firstChild.classList.add('on');
    box.appendChild(chips);
    var grid = el('div', { class: 'aagrid' });
    var card = el('div', { class: 'aacard' });
    box.appendChild(grid); box.appendChild(card);
    host.appendChild(box);
    var TRICKY = { Cys: 1, His: 1, Asp: 1, Arg: 1, Trp: 1, Met: 1, Asn: 1, Gln: 1, Pro: 1 };
    function draw() {
      grid.innerHTML = '';
      AA.forEach(function (a) {
        if (filter !== 'all' && (filter === 'tricky' ? !TRICKY[a[0]] : a[3] !== filter)) return;
        var b = el('button', { type: 'button', class: 'aabtn ' + a[3] + (a[0] === sel ? ' on' : '') });
        b.innerHTML = '<span class="one">' + a[1] + '</span><span class="three">' + a[0] + '</span>';
        b.onclick = function () { sel = a[0]; draw(); };
        grid.appendChild(b);
      });
      var a2 = null;
      AA.forEach(function (a) { if (a[0] === sel) a2 = a; });
      if (!a2) { card.innerHTML = ''; return; }
      card.innerHTML = '<h5>' + a2[2] + ' <span class="pill">' + a2[1] + ' / ' + a2[0] + '</span></h5>' +
        '<table class="aatab"><tbody>' +
        '<tr><th>Building block</th><td><code>' + a2[6] + '</code></td></tr>' +
        '<tr><th>Side-chain protection</th><td>' + a2[7] + '</td></tr>' +
        '<tr><th>Side-chain pK<sub>a</sub></th><td>' + (a2[8] || 'not ionisable') + '</td></tr>' +
        '<tr><th>Residue mass</th><td>' + a2[4].toFixed(4) + ' monoisotopic, ' + a2[5].toFixed(2) + ' average</td></tr>' +
        '</tbody></table><p class="aanote">' + a2[9] + '</p>';
    }
    draw();
  });

  /* ================================================================= protecting groups */
  var PG = [
    { name: 'Fmoc', on: '&alpha;-amine (temporary)', put: 'bought already on the amino acid',
      off: '20% piperidine in DMF, 2 &times; 5 min', stable: 'acid, including 95% TFA', cls: 'base',
      note: 'The temporary group of the whole strategy. Comes off by E1cb elimination, not by substitution.' },
    { name: 'Boc', on: 'amine (Lys, Trp indole), N-terminus', put: 'Boc<sub>2</sub>O, or bought on the residue',
      off: '95% TFA, with the global cleavage', stable: 'piperidine and every base you use', cls: 'acid',
      note: 'In Fmoc chemistry Boc is a permanent group. In Boc chemistry it is the temporary one and benzyl groups are permanent &ndash; that scheme needs HF and is now rare.' },
    { name: 'tBu', on: 'Ser, Thr, Tyr (ethers); Asp, Glu (esters)', put: 'bought on the residue',
      off: '95% TFA, 2&ndash;3 h', stable: 'base, nucleophiles', cls: 'acid',
      note: 'The standard permanent group. Releases the tert-butyl cation, which is why you need scavengers.' },
    { name: 'OMpe', on: 'Asp side-chain ester', put: 'bought as Fmoc-Asp(OMpe)-OH',
      off: '95% TFA (a little slower than OtBu)', stable: 'base', cls: 'acid',
      note: 'More hindered than OtBu, so the neighbouring amide cannot reach it as easily: the standard answer to aspartimide.' },
    { name: 'Trt', on: 'Cys, His, Asn, Gln', put: 'bought on the residue', off: '95% TFA (fast); 1&ndash;5% TFA with scavenger for Cys(Trt) on resin',
      stable: 'base', cls: 'acid',
      note: 'Trityl cations are very stable, so Trt comes off in mild acid. Bulky, which also helps suppress side reactions of Asn and Gln.' },
    { name: 'Pbf', on: 'Arg guanidine', put: 'bought as Fmoc-Arg(Pbf)-OH', off: '95% TFA, but slowly &ndash; 2&ndash;4 h, longer for several Arg',
      stable: 'base', cls: 'acid',
      note: 'The slowest group in a standard cleavage, and the source of the cation that alkylates Trp. Replaced Pmc because it is a little faster.' },
    { name: 'Mtt / Mmt', on: 'Lys, Cys, Asn side chains', put: 'bought on the residue',
      off: '1&ndash;2% TFA in DCM (Mmt: 0.5&ndash;1%), repeated short treatments', stable: 'piperidine; survives if you are careful with acid', cls: 'mild acid',
      note: 'Quasi-orthogonal: it comes off with acid, like tBu, but needs so much less of it that you can remove it selectively on resin. Watch that Trt groups elsewhere do not go with it.' },
    { name: 'Dde / ivDde', on: 'Lys (and Orn, Dap, Dab)', put: 'bought on the residue', off: '2&ndash;4% hydrazine in DMF (or NBP)',
      stable: 'TFA and piperidine (ivDde much more so than Dde)', cls: 'hydrazine',
      note: 'Genuinely orthogonal to both Fmoc and tBu: a different reagent class altogether. Dde can migrate between lysines and is partly removed by long piperidine treatments; ivDde is the robust version.' },
    { name: 'Alloc', on: 'Lys amine, and Allyl on Asp/Glu acids', put: 'bought on the residue',
      off: 'Pd(PPh<sub>3</sub>)<sub>4</sub> with PhSiH<sub>3</sub> or morpholine, in DCM', stable: 'acid and base', cls: 'palladium',
      note: 'The other truly orthogonal pair. Allyl/Alloc on a pair of side chains is how most on-resin lactam bridges are made.' },
    { name: 'Acm', on: 'Cys thiol', put: 'bought on the residue', off: 'I<sub>2</sub>, or Tl(III), or NCS &ndash; which also closes the disulfide',
      stable: 'TFA and piperidine', cls: 'oxidative',
      note: 'Stays on through the cleavage, so a second disulfide can be formed afterwards in a controlled way. The basis of regioselective two-disulfide peptides.' },
    { name: 'StBu / SIT', on: 'Cys thiol', put: 'bought on the residue', off: 'reduction: a phosphine or a thiol (SIT also with thiol, more cleanly)',
      stable: 'TFA and piperidine', cls: 'reductive',
      note: 'Removed by yet another reagent class. The Glasgow group showed SIT removal running to 92% in a single 4-hour treatment in NBP (Malone et al. 2026).' },
    { name: '2-chlorotrityl linker', on: 'the C-terminal acid (the resin itself)', put: 'load with DIPEA in DCM',
      off: '1&ndash;2% TFA in DCM, 5 &times; 2 min', stable: 'piperidine; also survives Pd and hydrazine', cls: 'mild acid',
      note: 'Gives the fully protected peptide, which is what you need for head-to-tail cyclisation or for fragment coupling.' },
    { name: 'Rink amide linker', on: 'the C-terminal amide', put: 'the resin comes ready; remove its Fmoc and couple',
      off: '95% TFA, with the global cleavage', stable: 'base', cls: 'acid',
      note: 'Use it whenever the natural peptide has a C-terminal amide, which most bioactive peptides do.' },
    { name: 'Wang linker', on: 'the C-terminal acid', put: 'esterify with DIC/DMAP or the symmetric anhydride',
      off: '95% TFA, with the global cleavage', stable: 'base', cls: 'acid',
      note: 'Cheap and standard for peptide acids, but loading it can racemise the first residue and it is more prone to diketopiperazine than 2-chlorotrityl.' }
  ];

  Hub.widget('pgroups', function (host) {
    var box = el('div', { class: 'mechbox' });
    box.appendChild(el('h4', null, 'Protecting groups and what takes them off'));
    box.appendChild(el('p', { class: 'msub' }, 'Pick two groups to see whether they are orthogonal: can you remove one and leave the other?'));
    var tbl = el('div', { class: 'pgtable' });
    box.appendChild(tbl);
    var pick = el('div', { class: 'row' });
    var a = 'Fmoc', b = 'Dde / ivDde';
    var opts = PG.map(function (g) { return [g.name, g.name]; });
    pick.appendChild(field('Remove this group', select(opts, a, function (v) { a = v; check(); })));
    pick.appendChild(field('and keep this one', select(opts, b, function (v) { b = v; check(); })));
    box.appendChild(pick);
    var verdict = el('div', { class: 'verdict' });
    box.appendChild(verdict);
    host.appendChild(box);

    PG.forEach(function (g) {
      var r = el('div', { class: 'pgrow' });
      r.innerHTML = '<div class="pgname">' + g.name + '<span class="pgcls ' + g.cls.split(' ')[0] + '">' + g.cls + '</span></div>' +
        '<div class="pgbody"><p><strong>Protects:</strong> ' + g.on + '</p>' +
        '<p><strong>Removed by:</strong> ' + g.off + '</p>' +
        '<p><strong>Survives:</strong> ' + g.stable + '</p><p class="pgnote">' + g.note + '</p></div>';
      tbl.appendChild(r);
    });

    function get(n) { var out = null; PG.forEach(function (g) { if (g.name === n) out = g; }); return out; }
    function check() {
      var ga = get(a), gb = get(b);
      if (!ga || !gb) return;
      var same = ga.cls === gb.cls;
      var gradation = (ga.cls === 'mild acid' && gb.cls === 'acid');
      var cls = same ? 'bad' : gradation ? 'warn' : 'good';
      var text;
      if (ga.name === gb.name) { cls = 'bad'; text = 'Pick two different groups.'; }
      else if (same) {
        text = '<strong>Not orthogonal.</strong> Both come off under the same kind of conditions (' + ga.cls +
          '), so removing ' + ga.name + ' will take ' + gb.name + ' with it. You need a group from a different class.';
      } else if (gradation) {
        text = '<strong>Quasi-orthogonal.</strong> Both are acid-labile, but ' + ga.name +
          ' needs far less acid than ' + gb.name + '. It works on resin with dilute TFA and short treatments, and you check it by LC-MS of a test cleavage rather than assuming.';
      } else {
        text = '<strong>Orthogonal.</strong> ' + ga.name + ' comes off with ' + ga.off.split(',')[0] +
          '. ' + gb.name + ' survives that, because it needs ' + gb.off.split(',')[0] +
          ' instead. You can free one side chain and work on it while the rest of the peptide stays protected.';
      }
      verdict.className = 'verdict ' + cls;
      verdict.innerHTML = text;
    }
    check();
  });

  /* ================================================================= strategy builder */
  var STRAT = {
    linear: { title: 'A plain linear peptide', resin: 'Rink amide (for a C-terminal amide) or Wang / 2-chlorotrityl (for an acid)',
      scheme: 'Standard Fmoc/tBu: Boc on Lys and Trp, OtBu on Asp/Glu/Ser/Thr/Tyr, Trt on Cys/His/Asn/Gln, Pbf on Arg.',
      steps: ['Build the chain with the usual cycle.', 'Cleave with 95:2.5:2.5 TFA/TIPS/water.', 'Precipitate into cold ether, then purify by RP-HPLC.'],
      why: 'Everything comes off in one step at the end. Nothing needs to be orthogonal.' },
    sidechain: { title: 'A side-chain to side-chain lactam bridge (Lys to Asp/Glu)',
      resin: 'Rink amide or Wang &ndash; the bridge is made on resin, so the linker is not involved',
      scheme: 'Standard Fmoc/tBu everywhere, <strong>except</strong> Lys(Alloc) and Asp(OAll) (or Lys(Mtt) and Asp(ODmab)) on the two residues to be joined.',
      steps: ['Build the whole chain.', 'Remove Alloc and allyl together with Pd(PPh<sub>3</sub>)<sub>4</sub> / PhSiH<sub>3</sub> in DCM, under argon.',
        'Cyclise on resin with PyAOP or HATU and DIPEA, dilute, often overnight.', 'Check by test cleavage and LC-MS, then cleave and purify.'],
      why: 'Pd chemistry touches nothing else, so the two partners are freed while every other side chain stays protected and cannot compete.' },
    headtotail: { title: 'A head-to-tail cyclic peptide', resin: '2-chlorotrityl chloride, essential',
      scheme: 'Standard Fmoc/tBu side chains. The point is the linker, not the side chains.',
      steps: ['Load the first residue onto 2-CTC with DIPEA; cap with methanol.', 'Build the chain and remove the final Fmoc.',
        'Cleave with 1&ndash;2% TFA in DCM to get the fully protected peptide, and neutralise straight away.',
        'Cyclise in dilute solution (around 1 mM) with HATU/DIPEA or DIC/Oxyma, to favour the ring over oligomers.',
        'Then remove the side-chain groups with 95% TFA.'],
      why: 'You need a free acid and a free amine while every side chain is still protected. Only a hyper-acid-labile linker gives you that.' },
    disulfide: { title: 'One or two disulfides', resin: 'Rink amide or 2-chlorotrityl',
      scheme: 'First pair: Cys(Trt). Second pair: Cys(Acm) (or Cys(SIT) / Cys(StBu) if you want a reductive route).',
      steps: ['Build the chain.', 'For an on-resin disulfide, remove Trt and oxidise on the resin (or cleave first and oxidise by air or DMSO at high dilution).',
        'Cleave with a cocktail containing EDT.', 'Close the second bridge by treating the Acm pair with iodine, which removes the group and oxidises in one step.'],
      why: 'Trt comes off with the cleavage, Acm does not. That difference is what lets you decide which cysteines pair with which.' },
    staple: { title: 'A stapled or macrocyclised peptide (the group&rsquo;s own chemistry)',
      resin: 'Rink amide, or 2-chlorotrityl if you want protected material',
      scheme: 'Standard Fmoc/tBu, plus the unnatural residues that carry the staple: alkenes for ring-closing metathesis, or an azide and an alkyne for CuAAC.',
      steps: ['Incorporate the two anchor residues at the correct spacing (i, i+4 for one helix turn; i, i+7 for two).',
        'Close the ring on resin: Grubbs II in DCE for metathesis, or CuI/ascorbate for the triazole.',
        'For the group&rsquo;s 5-iodotriazole route, the iodotriazole can then be arylated by Suzuki coupling on resin, which is how the fluorophore or biotin goes on.',
        'Cleave, purify, and check the helicity by circular dichroism.'],
      why: 'Constraining the backbone locks the bioactive conformation. See the diyne-girder p53 staples (DOI 10.1039/d4cb00288a) and the 5-iodotriazole atosiban mimetics (DOI 10.1021/acs.orglett.5c03507).' },
    label: { title: 'A labelled peptide (fluorophore, biotin, PEG)', resin: 'Rink amide',
      scheme: 'Standard Fmoc/tBu, with Lys(Mtt), Lys(Dde) or Lys(Alloc) wherever the label is to go.',
      steps: ['Build the chain and cap the N-terminus if the label is not going there.',
        'Remove the orthogonal group only: 1% TFA in DCM for Mtt, 2&ndash;4% hydrazine in DMF or NBP for Dde, Pd for Alloc.',
        'Acylate the freed amine with the label (they are expensive: use 1.5&ndash;2 eq and a long coupling, not 5 eq).',
        'Cleave in the dark if the label is light-sensitive.'],
      why: 'The label must go on one specific nitrogen. Orthogonality is what makes "one specific" possible.' }
  };

  Hub.widget('strategy', function (host) {
    var sel = 'linear';
    var box = el('div', { class: 'mechbox' });
    box.appendChild(el('h4', null, 'Choosing a protecting-group strategy'));
    box.appendChild(el('p', { class: 'msub' }, 'Start from what you want to make, and the protecting groups follow.'));
    var chips = chipRow([['linear', 'Linear peptide'], ['sidechain', 'Lactam bridge'], ['headtotail', 'Head-to-tail cyclic'],
      ['disulfide', 'Disulfides'], ['staple', 'Staple / macrocycle'], ['label', 'Labelled peptide']], function (v) { sel = v; draw(); });
    chips.firstChild.classList.add('on');
    box.appendChild(chips);
    var body = el('div', { class: 'cyclebody' });
    box.appendChild(body);
    host.appendChild(box);
    function draw() {
      var s = STRAT[sel];
      body.innerHTML = '<h5>' + s.title + '</h5>' +
        '<p><strong>Resin.</strong> ' + s.resin + '</p>' +
        '<p><strong>Protecting groups.</strong> ' + s.scheme + '</p>' +
        '<ol class="stratsteps">' + s.steps.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>' +
        '<p class="ok"><strong>Why it works.</strong> ' + s.why + '</p>';
    }
    draw();
  });

  /* ================================================================= cleavage cocktail */
  Hub.widget('cocktail', function (host) {
    var has = { W: false, M: false, C: false, R: false, Y: false, S: false };
    var box = el('div', { class: 'mechbox' });
    box.appendChild(el('h4', null, 'Build a cleavage cocktail'));
    box.appendChild(el('p', { class: 'msub' }, 'Tick what your sequence contains. The cocktail follows from the cations that will be released.'));
    var row = el('div', { class: 'chips' });
    [['W', 'Trp'], ['Y', 'Tyr'], ['M', 'Met'], ['C', 'Cys'], ['R', 'two or more Arg(Pbf)'], ['S', 'Ser/Thr/Asp/Glu only']].forEach(function (o) {
      var b = el('button', { type: 'button' }, esc(o[1]));
      b.onclick = function () { has[o[0]] = !has[o[0]]; b.classList.toggle('on'); draw(); };
      row.appendChild(b);
    });
    box.appendChild(row);
    var out = el('div', { class: 'cyclebody' });
    box.appendChild(out);
    host.appendChild(box);
    function draw() {
      var sulfur = has.M || has.C, rich = has.W || has.Y;
      var recipe, time, why, risk = [];
      if (sulfur && rich) {
        recipe = 'TFA 82.5 : thioanisole 5 : water 5 : phenol 5 : EDT 2.5 &nbsp;(&ldquo;Reagent K&rdquo;)';
        why = 'Sulfur-containing residues and electron-rich aromatics together need both a thiol scavenger (EDT) and aromatic scavengers (thioanisole, phenol). EDT smells appalling: work in a fume hood and quench the waste.';
      } else if (sulfur) {
        recipe = 'TFA 94 : EDT 2.5 : water 2.5 : TIPS 1';
        why = 'EDT is there to protect the thioether and the thiol: it traps cations and keeps cysteine reduced.';
      } else if (rich) {
        recipe = 'TFA 92.5 : water 2.5 : TIPS 2.5 : phenol 2.5';
        why = 'Trp and Tyr are the alkylation targets. More TIPS plus phenol keeps the tert-butyl and Pbf cations away from them.';
      } else {
        recipe = 'TFA 95 : TIPS 2.5 : water 2.5';
        why = 'The default. Water and TIPS between them handle the tert-butyl cations from tBu and Boc.';
      }
      time = has.R ? '3&ndash;4 h (Pbf is the slow one; with three or more Arg, 4 h)' : '2&ndash;3 h at room temperature';
      if (has.W) risk.push('+56 on Trp if the scavengers run out; use Fmoc-Trp(Boc)-OH.');
      if (has.M) risk.push('Met oxidation (+16): degas, keep it short, and do not leave the crude in air.');
      if (has.C) risk.push('Disulfide scrambling: keep EDT in and work quickly; store the crude dry and cold.');
      if (has.R) risk.push('Incomplete Pbf removal shows as +252 per arginine. The fix is more time, not more TFA.');
      out.innerHTML = '<h5>Suggested cocktail</h5><p class="recipe">' + recipe + '</p>' +
        '<p><strong>Time.</strong> ' + time + '</p><p><strong>Why.</strong> ' + why + '</p>' +
        (risk.length ? '<p class="warn"><strong>Watch for.</strong></p><ul>' + risk.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ul>' : '') +
        '<p class="muted">Use roughly 10 mL of cocktail per gram of resin, and precipitate into at least ten volumes of cold diethyl ether.</p>';
    }
    draw();
  });

  /* ================================================================= scale calculator */
  Hub.widget('sppscalc', function (host) {
    var st = { mass: 100, loading: 0.5, eq: 4, base: 8, reagent: 'hbtu', mw: 350 };
    var box = el('div', { class: 'mechbox' });
    box.appendChild(el('h4', null, 'Scale and reagent calculator'));
    box.appendChild(el('p', { class: 'msub' }, 'Everything in SPPS is counted in equivalents of the resin&rsquo;s amine. Work it out once, write it in your notebook.'));
    var r1 = el('div', { class: 'row' });
    r1.appendChild(field('Resin (mg)', input('number', st.mass, function (v) { st.mass = parseFloat(v) || 0; draw(); })));
    r1.appendChild(field('Loading (mmol/g)', input('number', st.loading, function (v) { st.loading = parseFloat(v) || 0; draw(); })));
    r1.appendChild(field('Equivalents of amino acid', input('number', st.eq, function (v) { st.eq = parseFloat(v) || 0; draw(); })));
    box.appendChild(r1);
    var r2 = el('div', { class: 'row' });
    r2.appendChild(field('Coupling reagent', select([['hbtu', 'HBTU + DIPEA'], ['hatu', 'HATU + DIPEA'], ['dic', 'DIC + Oxyma (no base)']],
      st.reagent, function (v) { st.reagent = v; draw(); })));
    r2.appendChild(field('MW of the Fmoc-amino acid (g/mol)', input('number', st.mw, function (v) { st.mw = parseFloat(v) || 0; draw(); })));
    box.appendChild(r2);
    var out = el('div', { class: 'cyclebody' });
    box.appendChild(out);
    host.appendChild(box);
    function draw() {
      var mmol = st.mass / 1000 * st.loading;
      var aa = mmol * st.eq;
      var rows = [];
      rows.push(['Scale (amine on the resin)', mmol.toFixed(4) + ' mmol']);
      rows.push(['Fmoc-amino acid', aa.toFixed(4) + ' mmol &nbsp;=&nbsp; <strong>' + (aa * st.mw).toFixed(1) + ' mg</strong> at MW ' + st.mw]);
      if (st.reagent === 'hbtu') {
        rows.push(['HBTU (MW 379.2)', (aa * 0.95).toFixed(4) + ' mmol = <strong>' + (aa * 0.95 * 379.2).toFixed(1) + ' mg</strong>, slightly under the acid so none is left to guanidinylate your amine']);
        rows.push(['DIPEA (MW 129.2, d 0.742)', (mmol * st.base).toFixed(4) + ' mmol = <strong>' + (mmol * st.base * 129.2 / 0.742).toFixed(1) + ' &micro;L</strong> (' + st.base + ' eq)']);
      } else if (st.reagent === 'hatu') {
        rows.push(['HATU (MW 380.2)', (aa * 0.95).toFixed(4) + ' mmol = <strong>' + (aa * 0.95 * 380.2).toFixed(1) + ' mg</strong>']);
        rows.push(['DIPEA (MW 129.2, d 0.742)', (mmol * st.base).toFixed(4) + ' mmol = <strong>' + (mmol * st.base * 129.2 / 0.742).toFixed(1) + ' &micro;L</strong> (' + st.base + ' eq)']);
      } else {
        rows.push(['Oxyma (MW 142.1)', aa.toFixed(4) + ' mmol = <strong>' + (aa * 142.1).toFixed(1) + ' mg</strong>']);
        rows.push(['DIC (MW 126.2, d 0.806)', aa.toFixed(4) + ' mmol = <strong>' + (aa * 126.2 / 0.806).toFixed(1) + ' &micro;L</strong>']);
        rows.push(['Base', 'none &ndash; that is the point of this combination for Cys and His']);
      }
      rows.push(['Solvent (DMF or NBP)', (st.mass * 0.01).toFixed(1) + '&ndash;' + (st.mass * 0.015).toFixed(1) + ' mL, enough to cover the resin and let it move freely']);
      rows.push(['Piperidine solution per deprotection', (st.mass * 0.01).toFixed(1) + ' mL of 20% in DMF, twice']);
      rows.push(['Cleavage cocktail', (st.mass / 100).toFixed(1) + ' mL, into ' + (st.mass / 10).toFixed(0) + ' mL of cold ether']);
      out.innerHTML = '<table class="calctab"><tbody>' + rows.map(function (r) {
        return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>';
      }).join('') + '</tbody></table>' +
        '<p class="muted">Loading is the resin&rsquo;s own number from the bottle for a pre-loaded resin, or the number you measured by Fmoc UV after loading it yourself. For a difficult sequence, buy or make a resin at 0.2&ndash;0.4 mmol/g instead of pushing the equivalents up.</p>';
    }
    draw();
  });

  /* ================================================================= peptide mass */
  var RES = {};
  AA.forEach(function (a) { RES[a[1]] = { mono: a[4], avg: a[5], name: a[2] }; });

  Hub.widget('pepmass', function (host) {
    var seq = 'LFTRRSLDSPAAR', cterm = 'acid', nterm = 'free';
    var box = el('div', { class: 'mechbox' });
    box.appendChild(el('h4', null, 'Peptide mass, and what the LC-MS will show'));
    box.appendChild(el('p', { class: 'msub' }, 'Type a one-letter sequence. Nothing leaves your browser.'));
    var ta = el('textarea', { rows: 2, placeholder: 'One-letter codes, e.g. LFTRRSLDSPAAR' });
    ta.value = seq;
    ta.oninput = function () { seq = ta.value; draw(); };
    box.appendChild(field('Sequence (N to C)', ta));
    var r = el('div', { class: 'row' });
    r.appendChild(field('C-terminus', select([['acid', 'Free acid (Wang, 2-CTC)'], ['amide', 'Amide (Rink)']], cterm, function (v) { cterm = v; draw(); })));
    r.appendChild(field('N-terminus', select([['free', 'Free amine'], ['acetyl', 'Acetylated'], ['fmoc', 'Fmoc still on']], nterm, function (v) { nterm = v; draw(); })));
    box.appendChild(r);
    var out = el('div', { class: 'cyclebody' });
    box.appendChild(out);
    host.appendChild(box);
    function draw() {
      var s = seq.toUpperCase().replace(/[^A-Z]/g, ''), mono = 0, avg = 0, bad = [], n = 0, aro = { W: 0, Y: 0, F: 0 };
      for (var k = 0; k < s.length; k++) {
        var c = s.charAt(k);
        if (!RES[c]) { if (bad.indexOf(c) < 0) bad.push(c); continue; }
        mono += RES[c].mono; avg += RES[c].avg; n++;
        if (aro[c] !== undefined) aro[c]++;
      }
      if (!n) { out.innerHTML = '<p class="muted">Type a sequence.</p>'; return; }
      mono += 18.010565; avg += 18.0153;
      if (cterm === 'amide') { mono += -0.98402; avg += -0.9847; }
      if (nterm === 'acetyl') { mono += 42.010565; avg += 42.0367; }
      if (nterm === 'fmoc') { mono += 222.068; avg += 222.24; }
      var ext = aro.W * 5500 + aro.Y * 1490;
      var mz = [1, 2, 3].map(function (z) { return '[M+' + z + 'H]<sup>' + z + '+</sup> = ' + ((mono + z * 1.00728) / z).toFixed(2); });
      out.innerHTML = '<table class="calctab"><tbody>' +
        '<tr><th>Residues</th><td>' + n + '</td></tr>' +
        '<tr><th>Monoisotopic mass</th><td><strong>' + mono.toFixed(3) + '</strong> Da &ndash; this is the one to compare with a high-resolution MS</td></tr>' +
        '<tr><th>Average mass</th><td>' + avg.toFixed(2) + ' Da &ndash; compare with a low-resolution or deconvoluted spectrum</td></tr>' +
        '<tr><th>Ions you should see</th><td>' + mz.join('<br>') + '</td></tr>' +
        '<tr><th>&epsilon; at 280 nm</th><td>' + (ext ? ext + ' M<sup>&minus;1</sup> cm<sup>&minus;1</sup> (' + aro.W + ' Trp, ' + aro.Y + ' Tyr) &ndash; you can quantify this peptide by UV' :
          'no Trp or Tyr: you cannot quantify this one at 280 nm, use 214 nm or amino-acid analysis') + '</td></tr>' +
        '</tbody></table>' +
        (bad.length ? '<p class="warn">Ignored: ' + bad.join(', ') + '. Only the twenty standard one-letter codes are known here.</p>' : '') +
        '<p class="muted">Common differences from this number: &minus;17 pyroglutamate from an N-terminal Gln, +16 oxidised Met, +42 an acetyl cap, +56 a tert-butyl adduct, +67 a piperidide from aspartimide, +99 guanidinylation by a uronium reagent, +222 an Fmoc group left on, +252 an arginine still carrying Pbf.</p>';
    }
    draw();
  });

  /* ================================================================= troubleshooting */
  var CASES = [
    { s: 'The crude LC-MS shows a strong peak at your mass minus 113 Da.',
      opts: ['A deletion: one leucine or isoleucine never coupled', 'Oxidised methionine', 'The peptide is still on the resin'],
      a: 0, why: 'A mass difference equal to one residue is a deletion. 113 is Leu or Ile. It means that coupling failed and the chain carried on afterwards, which also tells you that capping would have turned this into an easily separated truncation instead.' },
    { s: 'Your Kaiser test is colourless after coupling, but you have just coupled onto a proline.',
      opts: ['The coupling worked', 'The test cannot tell you anything here', 'The resin has collapsed'],
      a: 1, why: 'Kaiser (ninhydrin) detects primary amines. Proline&rsquo;s nitrogen is secondary, so the test is colourless whether or not the coupling worked. Use the chloranil test after proline.' },
    { s: 'A peptide containing Asp-Gly gives two peaks of identical mass, plus a peak at +67.',
      opts: ['Epimerisation at cysteine', 'Aspartimide: the &alpha;/&beta; pair plus the piperidide', 'Incomplete Pbf removal'],
      a: 1, why: 'The +67 is piperidine opening the aspartimide; the two equal-mass peaks are the &alpha;- and &beta;-peptides. Resynthesise with Asp(OMpe), or with a Dmb-protected glycine, and add Oxyma to the piperidine solution.' },
    { s: 'After the first few residues everything couples fine; from residue 11 onwards couplings become sluggish and the beads clump.',
      opts: ['Aggregation of the growing chains', 'Your DMF is wet', 'The resin loading is too low'],
      a: 0, why: 'Interchain &beta;-sheet formation, usually in hydrophobic or Ala/Val-rich stretches. Fixes: a lower-loading resin, pseudoproline dipeptides, a backbone amide protecting group (Hmb/Dmb), heating or microwave, or a more solvating solvent system such as DMSO/DMF or adding chaotropic salts.' },
    { s: 'The crude mass is 99 Da higher than expected and the peptide will not elongate.',
      opts: ['A tert-butyl adduct', 'Guanidinylation by HBTU/HATU', 'A sodium adduct'],
      a: 1, why: 'If a uronium reagent meets the free amine before it meets the carboxylate, it caps the amine as a tetramethylguanidine. Always pre-activate the acid with the reagent and base first, and never add the reagent to the resin.' },
    { s: 'You recover almost no peptide, and your sequence has proline as the second residue on a Wang resin.',
      opts: ['Diketopiperazine', 'The cleavage failed', 'Aspartimide'],
      a: 0, why: 'After the second Fmoc removal, the free amine attacks the resin ester to form a diketopiperazine, which washes away. Proline and glycine at position 2 are the classic offenders. Use 2-chlorotrityl resin, or couple the first two residues as a pre-formed dipeptide.' },
    { s: 'An arginine-rich peptide shows masses at +252 and +504 after cleavage.',
      opts: ['Pbf groups that did not come off', 'Dimerisation', 'Trifluoroacetate adducts'],
      a: 0, why: 'Each Pbf left on adds 252. The answer is a longer cleavage (3&ndash;4 h), not a more concentrated acid. Resubject the crude to fresh cocktail if you find it after the fact.' },
    { s: 'Your cysteine-containing peptide shows the right mass but two peaks in roughly equal amounts.',
      opts: ['Aspartimide', 'Epimerised cysteine', 'A disulfide dimer'],
      a: 1, why: 'Equal mass, two peaks, cysteine present: suspect D-Cys from racemisation during the coupling. Recouple Cys with DIC/Oxyma and no tertiary base, at room temperature or below, with a short pre-activation. A disulfide dimer would show as roughly double the mass minus two.' },
    { s: 'The peptide looks right by mass but the yield after HPLC is tiny, and the crude trace is a mess of late-eluting peaks.',
      opts: ['The peptide is simply hydrophobic and hard to handle', 'The resin never swelled', 'Scavenger-derived by-products'],
      a: 0, why: 'This is as much a handling problem as a chemistry one: hydrophobic peptides stick to plastic, aggregate on the column and precipitate on dilution. Dissolve in a little DMSO or acetonitrile first, use glass, and pick a gradient and a column (C4 rather than C18 for long or hydrophobic peptides) that suit the peptide.' }
  ];

  Hub.widget('sppstriage', function (host) {
    var i = 0, answered = -1, score = 0, done = 0;
    var box = el('div', { class: 'mechbox' });
    box.appendChild(el('h4', null, 'Troubleshooting: what went wrong?'));
    box.appendChild(el('p', { class: 'msub' }, 'Nine real situations. Pick a diagnosis, then read why.'));
    var body = el('div', { class: 'cyclebody' });
    var nav = el('div', { class: 'mechbar noprint' });
    box.appendChild(body); box.appendChild(nav);
    host.appendChild(box);
    function draw() {
      var c = CASES[i];
      body.innerHTML = '<p class="case"><strong>Case ' + (i + 1) + ' of ' + CASES.length + '.</strong> ' + c.s + '</p>';
      var list = el('div', { class: 'triopts' });
      c.opts.forEach(function (o, k) {
        var b = el('button', { type: 'button', class: 'triopt' + (answered >= 0 ? (k === c.a ? ' right' : (k === answered ? ' wrong' : '')) : '') });
        b.innerHTML = o;
        b.onclick = function () {
          if (answered >= 0) return;
          answered = k; done++; if (k === c.a) score++;
          draw();
        };
        list.appendChild(b);
      });
      body.appendChild(list);
      if (answered >= 0) {
        body.appendChild(el('p', { class: answered === c.a ? 'ok' : 'warn' },
          (answered === c.a ? '<strong>Yes.</strong> ' : '<strong>Not this time.</strong> ') + c.why));
        body.appendChild(el('p', { class: 'muted' }, 'Score so far: ' + score + ' of ' + done + '.'));
      }
      nav.innerHTML = '';
      var nb = el('button', { type: 'button', class: 'btn small primary' }, i < CASES.length - 1 ? 'Next case &rarr;' : 'Start again');
      nb.onclick = function () { i = i < CASES.length - 1 ? i + 1 : 0; answered = -1; draw(); };
      nav.appendChild(nb);
    }
    draw();
  });
})();
