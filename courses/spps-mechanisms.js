/* SPPS course: the mechanisms, as data for the engine in spps-mech.js.
 * Each entry: { title, sub, frames: [...] }. Frames are drawn in order; the arrows on a frame
 * are the ones that produce the next frame. */
(function () {
  'use strict';
  var M = Hub.mech, Mol = M.Mol, arw = M.arw, frame = M.frame;
  var L = M.list;

  /* ============================================================ 1. Fmoc deprotection */
  (function () {
    /* fluorene: five-membered ring with C9 at the bottom, two benzo rings fused above */
    function base() {
      var m = Mol();
      m.a('c9', 0, 0, '').a('c9a', -31, -23, '').a('c4b', -19, -60, '').a('c4a', 19, -60, '').a('c9b', 31, -23, '');
      m.b('c9', 'c9a').b('c9a', 'c4b').b('c4b', 'c4a').b('c4a', 'c9b').b('c9b', 'c9');
      m.benzo('la', 'c4b', 'c9a', 1);
      m.benzo('rb', 'c9b', 'c4a', 1);
      m.a('h9', -6, 38, 'H');
      m.b('c9', 'h9');
      /* CH2-O-C(=O)-NH-peptide */
      m.a('ch2', 36, 20, '').a('o1', 70, 0, 'O', { lp: [250] }).a('cc', 104, 20, '')
       .a('o2', 104, 58, 'O').a('n', 138, 0, 'N').a('hn', 138, -30, 'H');
      m.b('c9', 'ch2').b('ch2', 'o1').b('o1', 'cc').b('cc', 'o2', { n: 2 }).b('cc', 'n').b('n', 'hn');
      m.a('pep', 176, 20, 'Pep', { sz: 13 });
      m.b('n', 'pep');
      return m;
    }
    function piperidine(m, cx, cy, nlp) {
      m.ring('pi', 6, cx, cy, 30, -90, { labels: { 0: 'N' } });
      m.set('pi0', { lp: [nlp === undefined ? 90 : nlp] });
      m.a('pih', cx, cy - 56, 'H');
      m.b('pi0', 'pih');
      return m;
    }

    var f1 = base();
    piperidine(f1, -92, 84, 20);
    f1.set('h9', { hl: true });
    f1.t(-150, -70, 'Fmoc group', { muted: true, sz: 12 });

    var f2 = base();
    piperidine(f2, -92, 84, 20);
    f2.drop('h9');
    f2.set('c9', { charge: '-', cdir: 235, hl: true, lp: [200] });
    f2.set('pi0', { charge: '+', cdir: -30, lp: null });
    f2.a('pih2', -92, 28, 'H');
    f2.b('pi0', 'pih2');

    var f3 = Mol();
    /* dibenzofulvene */
    f3.a('c9', 0, 0, '').a('c9a', -31, -23, '').a('c4b', -19, -60, '').a('c4a', 19, -60, '').a('c9b', 31, -23, '');
    f3.b('c9', 'c9a').b('c9a', 'c4b').b('c4b', 'c4a').b('c4a', 'c9b').b('c9b', 'c9');
    f3.benzo('la', 'c4b', 'c9a', 1);
    f3.benzo('rb', 'c9b', 'c4a', 1);
    f3.a('ch2', 36, 20, '');
    f3.b('c9', 'ch2', { n: 2, side: 1, hl: true });
    f3.t(0, 62, 'dibenzofulvene', { muted: true, sz: 12 });
    /* carbamate anion, to the right */
    f3.a('o1', 150, 0, 'O', { charge: '-', cdir: 250, lp: [200, 300] }).a('cc', 184, 20, '')
      .a('o2', 184, 58, 'O').a('n', 218, 0, 'N').a('hn', 218, -30, 'H').a('pep', 256, 20, 'Pep');
    f3.b('o1', 'cc').b('cc', 'o2', { n: 2 }).b('cc', 'n').b('n', 'hn').b('n', 'pep');
    f3.t(210, 92, 'carbamate anion', { muted: true, sz: 12 });

    var f4 = Mol();
    f4.a('co', 0, 0, '').a('cob', -36, 0, 'O').a('coc', 36, 0, 'O');
    f4.b('co', 'cob', { n: 2 }).b('co', 'coc', { n: 2 });
    f4.t(0, 40, 'carbon dioxide', { muted: true, sz: 12 });
    f4.a('n2', 150, 0, 'H_2N', { hl: true, lp: [90] }).a('pep2', 190, 20, 'Pep');
    f4.b('n2', 'pep2');
    f4.t(170, 54, 'free amine, ready to couple', { muted: true, sz: 12 });

    var f5 = Mol();
    f5.a('c9', 0, 0, '').a('c9a', -31, -23, '').a('c4b', -19, -60, '').a('c4a', 19, -60, '').a('c9b', 31, -23, '');
    f5.b('c9', 'c9a').b('c9a', 'c4b').b('c4b', 'c4a').b('c4a', 'c9b').b('c9b', 'c9');
    f5.benzo('la', 'c4b', 'c9a', 1);
    f5.benzo('rb', 'c9b', 'c4a', 1);
    f5.a('ch2', 36, 20, '');
    f5.b('c9', 'ch2');
    f5.ring('pi', 6, 72, 46, 30, -90, { labels: { 0: 'N' } });
    f5.b('ch2', 'pi0', { hl: true });
    f5.a('h9', -6, 38, 'H');
    f5.b('c9', 'h9');
    f5.t(20, 108, 'DBF&ndash;piperidine adduct: the by-product you wash away', { muted: true, sz: 12 });
    f5.set('ch2', { hl: true });

    L.fmoc = {
      title: 'Fmoc removal: E1cb elimination',
      sub: '20% piperidine in DMF (or NBP), 2 &times; 5 min. This is the reaction you run most often.',
      frames: [
        frame(f1, {
          arrows: [arw('pi0', 'h9', { bow: -0.2 }), arw('c9:h9', 'c9', { bow: 0.4 })],
          caption: 'Piperidine takes the C9 proton',
          note: 'The fluorene C9&ndash;H has a pK<sub>a</sub> around 22 because the carbanion it leaves behind is spread over both aromatic rings. Piperidine (pK<sub>aH</sub> 11) cannot deprotonate an ordinary C&ndash;H, but it can touch this one. Everything else about Fmoc follows from that single acidic proton.',
          ask: 'Why is piperidine the base rather than, say, triethylamine?',
          ans: 'Two reasons. It is a cyclic secondary amine, so it is a stronger and less hindered base than a trialkylamine, and it is also a good nucleophile, which matters in the last step: it mops up the dibenzofulvene by-product.'
        }),
        frame(f2, {
          arrows: [arw('c9', 'c9~ch2', { bow: 0.3 }), arw('ch2:o1', 'o1', { bow: 0.35 })],
          caption: 'The carbanion pushes out the carbamate',
          note: 'The lone pair on C9 forms the C9=CH<sub>2</sub> &pi; bond and, in the same step, the CH<sub>2</sub>&ndash;O bond breaks. This is E1cb: deprotonate first (conjugate base), then eliminate. The driving force is that the leaving group is a stabilised carbamate anion.',
          ask: 'What is the leaving group here?',
          ans: 'The carbamate anion, Pep-NH-CO-O<sup>&minus;</sup>. Its negative charge is delocalised over two oxygens and the nitrogen, which is why a weak base is enough to set the whole cascade off.'
        }),
        frame(f3, {
          arrows: [arw('o1', 'o1~cc', { bow: 0.3 }), arw('cc:n', 'n', { bow: -0.35 })],
          caption: 'The carbamate loses CO<sub>2</sub>',
          note: 'Carbamic acids and their salts are not isolable: the oxygen lone pair pushes in to make a second C=O and the C&ndash;N bond breaks, releasing carbon dioxide. That decarboxylation is spontaneous and fast at room temperature.',
          ask: 'Where does the gas in your reaction vessel come from?',
          ans: 'This step. On a big scale, or with an automated synthesiser, the CO<sub>2</sub> released during Fmoc removal is real and needs to vent.'
        }),
        frame(f4, {
          arrows: [],
          caption: 'A free amine and one equivalent of CO<sub>2</sub>',
          note: 'The amine is picked up as the free base in the excess piperidine, not as a salt, so it is nucleophilic and ready for the next coupling. <strong>Do not neutralise anything.</strong> This is the key advantage of Fmoc over Boc chemistry, where every deprotection leaves an ammonium salt that has to be neutralised with base.',
          ask: 'Compare this to Boc removal. What does Boc chemistry need that Fmoc does not?',
          ans: 'Boc comes off with acid (TFA), so the amine is left as a TFA salt and needs a separate neutralisation step with a tertiary amine. Fmoc removal under basic conditions hands you the free amine directly, which is why Fmoc/tBu became the standard.'
        }),
        frame(f5, {
          arrows: [],
          caption: 'Piperidine mops up the dibenzofulvene',
          note: 'Dibenzofulvene is a reactive Michael acceptor, and would otherwise alkylate your peptide&rsquo;s free amine. The excess piperidine adds to it instead and the adduct is washed away. That adduct is also what you are watching when a synthesiser monitors Fmoc removal by UV at 301 nm: the absorbance tells you how much Fmoc came off, and so how well the previous coupling went.',
          ask: 'Your synthesiser reports a much smaller UV peak at residue 12 than at residue 11. What does that say?',
          ans: 'Less Fmoc came off, so there was less Fmoc there to remove: coupling 11 was incomplete. It is a warning about the <em>previous</em> step, not this one. Repeat the coupling (double couple) before going on.'
        })
      ]
    };
  })();

  /* ============================================================ 2. Uronium activation + coupling */
  (function () {
    function acid(m, deprot) {
      m.a('ca', 0, 0, '').a('oa', 0, 38, 'O').a('ob', 34, -20, 'O', { lp: [250, 330] })
       .a('cal', -34, -20, '').a('r1', -34, -58, 'R', { sz: 13 }).a('nh', -74, 0, 'NHFmoc', { sz: 12.5 });
      m.b('ca', 'oa', { n: 2 }).b('ca', 'ob').b('ca', 'cal').b('cal', 'r1').b('cal', 'nh');
      if (!deprot) { m.a('oh', 68, 0, 'H'); m.b('ob', 'oh'); }
      return m;
    }
    /* HBTU drawn as its reactive core: (Me2N)2C(+)-OBt */
    function uronium(m, x, y) {
      m.a('uc', x, y, '').a('un1', x - 44, y - 26, 'Me_2N', { sz: 12 })
       .a('un2', x - 44, y + 26, 'Me_2N', { sz: 12, charge: '+', cdir: 90 })
       .a('uo', x + 36, y, 'O', { lp: [90] }).a('bt', x + 76, y, 'Bt', { sz: 13 });
      m.b('uc', 'un1').b('uc', 'un2', { n: 2 }).b('uc', 'uo').b('uo', 'bt');
      return m;
    }

    var g1 = acid(Mol(), false);
    g1.a('bn', 0, 110, 'N', { lp: [0] }).a('bi1', -40, 130, 'iPr', { sz: 12 }).a('bi2', 40, 130, 'iPr', { sz: 12 })
      .a('be', 0, 72, 'Et', { sz: 12 });
    g1.b('bn', 'bi1').b('bn', 'bi2').b('bn', 'be');
    g1.set('oh', { hl: true });
    g1.cap('DIPEA takes the acidic proton; nothing is activated yet');

    var g2 = acid(Mol(), true);
    g2.set('ob', { charge: '-', cdir: 0, lp: [250, 330] });
    g2.set('oa', { hl: true }); g2.set('ob', { hl: true });
    uronium(g2, 184, 74);
    g2.t(260, 40, 'HBTU core', { muted: true, sz: 11.5 });
    g2.cap('a carboxylate and a very electrophilic uronium carbon');

    var g3 = Mol();
    g3.a('ca', 0, 0, '').a('oa', 0, 38, 'O').a('ob', 34, -20, 'O').a('cal', -34, -20, '')
      .a('r1', -34, -58, 'R').a('nh', -74, 0, 'NHFmoc', { sz: 12.5 });
    g3.b('ca', 'oa', { n: 2 }).b('ca', 'ob').b('ca', 'cal').b('cal', 'r1').b('cal', 'nh');
    g3.a('uc', 68, 0, '').a('un1', 108, -24, 'NMe_2', { sz: 12 }).a('un2', 108, 24, 'NMe_2', { sz: 12, charge: '+', cdir: 90 });
    g3.b('ob', 'uc').b('uc', 'un1').b('uc', 'un2', { n: 2 });
    g3.set('ca', { hl: true }); g3.set('ob', { hl: true });
    g3.a('bt', -30, -110, 'Bt', { sz: 13, charge: '-', cdir: 0, lp: [180] });
    g3.t(-30, -136, 'benzotriazolate, released', { muted: true, sz: 11.5 });
    g3.cap('O-acylisouronium: too reactive to meet your peptide');

    var g4 = Mol();
    g4.a('ca', 0, 0, '').a('oa', 0, 38, 'O').a('ob', 34, -20, 'O').a('cal', -34, -20, '')
      .a('r1', -34, -58, 'R').a('nh', -74, 0, 'NHFmoc', { sz: 12.5 }).a('bt', 72, -20, 'Bt', { sz: 13 });
    g4.b('ca', 'oa', { n: 2 }).b('ca', 'ob').b('ca', 'cal').b('cal', 'r1').b('cal', 'nh').b('ob', 'bt');
    g4.set('ca', { hl: true });
    g4.a('tc', 190, -60, '').a('tn1', 150, -84, 'Me_2N', { sz: 12 }).a('tn2', 230, -84, 'NMe_2', { sz: 12 })
      .a('to', 190, -22, 'O');
    g4.b('tc', 'tn1').b('tc', 'tn2').b('tc', 'to', { n: 2 });
    g4.t(190, 6, 'tetramethylurea', { muted: true, sz: 11.5 });
    /* incoming amine on resin */
    g4.a('n', 10, 104, 'H_2N', { lp: [90] }).a('pep', 58, 124, 'Pep', { sz: 13 }).a('res', 110, 104, 'resin', { sz: 12 });
    g4.b('n', 'pep').b('pep', 'res', { dash: true, dim: true });
    g4.set('n', { hl: true });
    g4.cap('OBt active ester (left) meets the resin-bound amine (below)');

    var g5 = Mol();
    g5.a('ca', 0, 0, '').a('oa', -14, -42, 'O', { charge: '-', cdir: 180, lp: [60, 120] })
      .a('ob', 40, -22, 'O').a('bt', 80, -22, 'Bt', { sz: 13 })
      .a('cal', -38, 24, '').a('r1', -38, 62, 'R', { sz: 13 }).a('nh', -78, 4, 'NHFmoc', { sz: 12.5 })
      .a('n', 28, 36, 'N', { charge: '+', cdir: 0 }).a('hn', 6, 70, 'H').a('pep', 62, 62, 'Pep', { sz: 13 });
    g5.b('ca', 'oa').b('ca', 'ob').b('ca', 'cal').b('cal', 'r1').b('cal', 'nh').b('ob', 'bt')
      .b('ca', 'n', { hl: true }).b('n', 'hn').b('n', 'pep');
    g5.cap('tetrahedral intermediate');

    var g6 = Mol();
    g6.a('ca', 0, 0, '').a('oa', 0, 38, 'O').a('cal', -34, -20, '').a('r1', -34, -58, 'R')
      .a('nh', -74, 0, 'NHFmoc', { sz: 12.5 }).a('n', 34, -20, 'N', { hl: true }).a('hn', 34, -52, 'H')
      .a('pep', 72, 0, 'Pep', { sz: 13 }).a('res', 118, -20, 'resin', { sz: 12 });
    g6.b('ca', 'oa', { n: 2 }).b('ca', 'cal').b('cal', 'r1').b('cal', 'nh').b('ca', 'n', { hl: true })
      .b('n', 'hn').b('n', 'pep').b('pep', 'res', { dash: true, dim: true });
    g6.cap('new amide bond; HOBt is released and washed away');

    L.coupling = {
      title: 'Coupling with a uronium salt (HBTU / HATU / COMU)',
      sub: 'Fmoc-AA-OH + HBTU + DIPEA in DMF, then the resin-bound amine. The workhorse of the lab.',
      frames: [
        frame(g1, {
          arrows: [arw('bn', 'oh', { bow: -0.3 }), arw('ob:oh', 'ob', { bow: 0.35 })],
          caption: 'DIPEA deprotonates the acid',
          note: 'Nothing happens until the acid is a carboxylate: a neutral COOH is a poor nucleophile. DIPEA (H&uuml;nig&rsquo;s base) is chosen because it is a strong base but too hindered to attack any of the electrophiles floating around. You normally use about 2 equivalents of base to 1 of coupling reagent.',
          ask: 'What goes wrong if you use far too much DIPEA?',
          ans: 'Excess base promotes racemisation (through the oxazolone, mechanism 4) and, with uronium reagents, can speed up guanidinylation of your free amine. More base is not more coupling.'
        }),
        frame(g2, {
          arrows: [arw('ob', 'uc', { bow: -0.3 })],
          caption: 'The carboxylate attacks the uronium carbon',
          note: 'HBTU, HATU and COMU all present the same electrophile: a carbon flanked by two NMe<sub>2</sub> groups and carrying a good leaving group (OBt, OAt or Oxyma). The carboxylate oxygen attacks it and displaces the benzotriazolate.',
          ask: 'HBTU is drawn here as the uronium (O-bound) form. Does the aminium (N-bound) form matter?',
          ans: 'Only a little in practice: crystallography showed HBTU and HATU are mostly the N-bound guanidinium form in the solid state, but both forms deliver the same active ester. The form matters for one thing &ndash; the N-bound form is the one that caps your peptide as a guanidine if you pre-mix wrongly.'
        }),
        frame(g3, {
          arrows: [arw('bt', 'ca', { bow: 0.38 }), arw('ca:oa', 'oa', { bow: 0.35 })],
          caption: 'Benzotriazolate swaps in to give the active ester',
          note: 'The O-acylisouronium is far too reactive to meet your peptide directly: it would racemise and over-react. The released HOBt anion attacks it, expelling tetramethylurea, and you get a clean, well-behaved OBt ester. HOBt/HOAt are therefore not just additives, they are the real acylating species.',
          ask: 'Why does HATU couple faster and more cleanly than HBTU?',
          ans: 'HATU uses HOAt, which has a ring nitrogen next to the ester oxygen. That nitrogen hydrogen-bonds to the incoming amine and delivers it to the carbonyl (a neighbouring-group effect), so the ester is both more reactive and less prone to racemisation.'
        }),
        frame(g4, {
          arrows: [arw('n', 'ca', { bow: -0.3 })],
          caption: 'The resin-bound amine attacks the active ester',
          note: 'This is the only step that involves your growing peptide. It is a nucleophilic acyl substitution: the amine adds to the carbonyl carbon. Everything before it was about making a carbonyl electrophilic enough for a neutral amine to attack at room temperature.',
          ask: 'The amine is on the resin and the ester is in solution. What does that mean practically?',
          ans: 'You use a large excess of the activated amino acid (typically 3&ndash;5 equivalents) to drive the reaction, because you cannot purify the resin-bound product &ndash; you can only wash it. Excess reagent is the price of not being able to chromatograph.'
        }),
        frame(g5, {
          arrows: [arw('oa', 'ca~oa', { bow: 0.5, pad: 7 }), arw('ca:ob', 'ob', { bow: 0.4, pad: 7 })],
          caption: 'The tetrahedral intermediate collapses',
          note: 'The alkoxide pushes back down to re-form the C=O and ejects the OBt. A proton is lost from the nitrogen along the way (to HOBt or DIPEA), giving the neutral amide.',
          ask: 'Why is OBt a good leaving group when a plain alkoxide is not?',
          ans: 'Its negative charge is delocalised into the benzotriazole ring system, so HOBt is a weak acid (pK<sub>a</sub> ~4.6) and its conjugate base is stable. The same logic explains pentafluorophenyl and NHS esters.'
        }),
        frame(g6, {
          arrows: [],
          caption: 'The amide bond is made',
          note: 'The chain is one residue longer and still carries an Fmoc group, ready for the next deprotection. Wash, test with Kaiser or chloranil, and move on. This cycle &ndash; deprotect, wash, couple, wash &ndash; is the whole of linear SPPS.',
          ask: 'Your Kaiser test after this coupling is still blue. What are your options?',
          ans: 'Blue means free amine, so the coupling is incomplete. Couple again (double couple), this time with fresh reagent and possibly a stronger one such as HATU or PyAOP, or heat it; if it still will not go, cap with acetic anhydride so the failed chains stop growing and give a clean truncated impurity instead of a deletion.'
        })
      ]
    };
  })();

  /* ============================================================ 3. Carbodiimide / Oxyma */
  (function () {
    var d1 = Mol();
    d1.a('ca', 0, 0, '').a('oa', 0, 38, 'O').a('ob', 34, -20, 'O', { charge: '-', cdir: 300, lp: [60, 180] })
      .a('cal', -34, -20, '').a('r1', -34, -58, 'R').a('nh', -74, 0, 'NHFmoc', { sz: 12.5 });
    d1.b('ca', 'oa', { n: 2 }).b('ca', 'ob').b('ca', 'cal').b('cal', 'r1').b('cal', 'nh');
    d1.a('dn1', 130, -40, 'N').a('dc', 170, -40, '').a('dn2', 210, -40, 'N')
      .a('di1', 130, -78, 'iPr', { sz: 12 }).a('di2', 210, -78, 'iPr', { sz: 12 });
    d1.b('dn1', 'dc', { n: 2 }).b('dc', 'dn2', { n: 2 }).b('dn1', 'di1').b('dn2', 'di2');
    d1.t(170, -8, 'DIC', { muted: true, sz: 12 });
    d1.set('dc', { hl: true });
    d1.cap('a carboxylate and a carbodiimide');

    var d2 = Mol();
    d2.a('ca', 0, 0, '').a('oa', 0, 38, 'O').a('ob', 34, -20, 'O').a('cal', -34, -20, '')
      .a('r1', -34, -58, 'R').a('nh', -74, 0, 'NHFmoc', { sz: 12.5 });
    d2.b('ca', 'oa', { n: 2 }).b('ca', 'ob').b('ca', 'cal').b('cal', 'r1').b('cal', 'nh');
    d2.a('dc', 68, 0, '').a('dn1', 68, 40, 'N').a('dh', 36, 62, 'H').a('di1', 108, 62, 'iPr', { sz: 12 })
      .a('dn2', 102, -22, 'N', { lp: [330] }).a('di2', 142, -4, 'iPr', { sz: 12 });
    d2.b('ob', 'dc').b('dc', 'dn1').b('dn1', 'dh').b('dn1', 'di1').b('dc', 'dn2', { n: 2 }).b('dn2', 'di2');
    d2.set('ca', { hl: true });
    d2.a('ox', -84, 76, 'Oxyma&ndash;O', { sz: 12.5, charge: '-', cdir: 180, lp: [20] });
    d2.set('ox', { hl: true });
    d2.cap('O-acylisourea: reactive, and the cause of every side reaction below');

    var d3 = Mol();
    d3.a('ca', 0, 0, '').a('oa', 0, 38, 'O').a('ob', 34, -20, 'O').a('cal', -34, -20, '')
      .a('r1', -34, -58, 'R').a('nh', -74, 0, 'NHFmoc', { sz: 12.5 }).a('ox', 92, -20, 'Oxyma', { sz: 12.5 });
    d3.b('ca', 'oa', { n: 2 }).b('ca', 'ob').b('ca', 'cal').b('cal', 'r1').b('cal', 'nh').b('ob', 'ox');
    d3.set('ca', { hl: true });
    d3.cap('Oxyma active ester, plus diisopropylurea (the white solid in your syringe)');

    var d4 = Mol();
    d4.a('n', 0, 0, 'N').a('i1', -40, 22, 'iPr', { sz: 12 })
      .a('uc', 0, -40, '').a('uo', -36, -62, 'O').a('un', 36, -62, 'NH').a('ui', 76, -40, 'iPr', { sz: 12 })
      .a('ac', 40, 24, '').a('ao', 40, 62, 'O').a('cal', 80, 2, '').a('r', 80, -36, 'R')
      .a('nf', 122, 24, 'NHFmoc', { sz: 12.5 });
    d4.b('n', 'i1').b('n', 'uc').b('uc', 'uo', { n: 2 }).b('uc', 'un').b('un', 'ui')
      .b('n', 'ac', { hl: true }).b('ac', 'ao', { n: 2 }).b('ac', 'cal').b('cal', 'r').b('cal', 'nf');
    d4.cap('N-acylurea: the acyl group has migrated to nitrogen and is lost for good');

    L.carbodiimide = {
      title: 'Carbodiimide coupling: DIC with Oxyma',
      sub: 'The cheaper, safer route, and the standard for green SPPS in NBP. Same chemistry, no explosive triazoles.',
      frames: [
        frame(d1, {
          arrows: [arw('ob', 'dc', { bow: -0.3 }), arw('dc:dn1', 'dn1', { bow: 0.3 })],
          caption: 'The carboxylate adds across the carbodiimide',
          note: 'A carbodiimide is a dehydrating agent: its central carbon is electrophilic and the nitrogens are basic. The carboxylate adds to that carbon and picks up the proton, giving an O-acylisourea.',
          ask: 'DIC rather than DCC. Why?',
          ans: 'Both work, but dicyclohexylurea from DCC is a solid that clogs frits and is almost impossible to wash out of resin; diisopropylurea from DIC is far more soluble in DMF. DIC is also a liquid, so it is easy to dispense.'
        }),
        frame(d2, {
          arrows: [arw('ox', 'ca', { bow: -0.35 }), arw('ca:oa', 'oa', { bow: 0.3 })],
          caption: 'Oxyma converts it to a tamer active ester',
          note: 'Left alone, the O-acylisourea racemises and rearranges. Oxyma (ethyl cyano(hydroxyimino)acetate) traps it immediately as an active ester, exactly as HOBt does in the uronium route. Oxyma is as effective as HOBt and is not explosive, which is why it has largely replaced it.',
          ask: 'Why not just add the O-acylisourea to the resin and save a reagent?',
          ans: 'You would get racemisation and N-acylurea (the next frame). The additive is not optional in practice &ndash; DIC alone gives noticeably more epimerisation, especially for Cys and His.'
        }),
        frame(d3, {
          arrows: [],
          caption: 'Coupling then proceeds as before',
          note: 'The amine attacks this ester exactly as in the uronium mechanism. The group&rsquo;s own work shows this coupling runs well in N-butyl-2-pyrrolidinone (NBP) instead of DMF, including for the on-resin steps that come after the linear chain is built (Malone et al., <em>Org. Biomol. Chem.</em> 2026, DOI 10.1039/d5ob01890k).',
          ask: 'Why does the solvent matter so much here?',
          ans: 'DMF is a reproductive toxin and is under REACH restriction, and SPPS uses enormous volumes of it for washing. NBP and similar amides solvate the resin and dissolve the reagents well enough to replace it, which is the single biggest change you can make to the environmental footprint of a synthesis.'
        }),
        frame(d4, {
          arrows: [],
          caption: 'The side reaction to know: N-acylurea',
          note: 'If the O-acylisourea lingers, the acyl group migrates from oxygen to the neighbouring nitrogen. The resulting N-acylurea is unreactive: that amino acid is wasted and the chain does not grow. The fix is always the same &ndash; add the additive, keep the pre-activation time short, and do not pre-activate in a solvent such as DCM where the intermediate is long-lived.',
          ask: 'You see a persistent deletion of one residue and a white solid in the syringe. Diagnosis?',
          ans: 'The white solid is just diisopropylurea, which is normal. The deletion is the real problem: suspect N-acylurea formation or simple steric failure. Pre-activate for 1&ndash;2 minutes only, use fresh Oxyma, and double couple.'
        })
      ]
    };
  })();

  /* ============================================================ 4. Racemisation via the oxazolone */
  (function () {
    function act(m) {
      m.a('pep', -168, 20, 'Pep', { sz: 13 }).a('cam', -124, 0, '').a('oam', -124, -40, 'O', { lp: [100] })
       .a('nam', -80, 20, 'N').a('hn', -80, 58, 'H').a('cal', -40, 0, '')
       .a('r1', -56, -38, 'R', { sz: 13 }).a('hal', -16, 36, 'H')
       .a('ca', 0, 20, '').a('oa', 0, 60, 'O').a('lg', 40, 0, 'OBt', { sz: 12.5 });
      m.b('pep', 'cam').b('cam', 'oam', { n: 2 }).b('cam', 'nam').b('nam', 'hn').b('nam', 'cal')
       .b('cal', 'r1').b('cal', 'hal', { s: 'wedge' }).b('cal', 'ca').b('ca', 'oa', { n: 2 }).b('ca', 'lg');
      return m;
    }
    var r1 = act(Mol());
    r1.set('oam', { hl: true }); r1.set('ca', { hl: true });
    r1.cap('an activated residue whose nitrogen carries an acyl group');

    /* oxazolone */
    function oxaz(m, cx, cy) {
      m.ring('ox', 5, cx, cy, 34, -90, { labels: { 0: '', 1: 'O', 2: '', 3: 'N' } });
      /* ox0 = C4 (top), ox1 = O1, ox2 = C2?? keep simple: map below */
      return m;
    }
    var r2 = Mol();
    /* five-membered oxazol-5(4H)-one: C5(=O)-O1-C2(=N3)-... draw explicitly */
    r2.a('c5', 0, 0, '').a('o1', 32, -23, 'O').a('c2', 20, -62, '').a('n3', -20, -62, 'N').a('c4', -32, -23, '');
    r2.b('c5', 'o1').b('o1', 'c2').b('c2', 'n3', { n: 2, cen: [0, -34] }).b('n3', 'c4').b('c4', 'c5');
    r2.a('o5', 0, 40, 'O');
    r2.b('c5', 'o5', { n: 2 });
    r2.a('c2r', 46, -92, 'Pep', { sz: 13 });
    r2.b('c2', 'c2r');
    r2.a('h4', -58, 6, 'H').a('r4', -72, -46, 'R', { sz: 13 });
    r2.b('c4', 'h4', { s: 'wedge', hl: true }).b('c4', 'r4');
    r2.set('c4', { hl: true });
    r2.cap('oxazol-5(4H)-one: the C4&ndash;H is now very acidic');
    r2.a('bn', -136, 30, 'B', { sz: 13, charge: '-', cdir: 180, lp: [20] });

    var r3 = Mol();
    r3.a('c5', 0, 0, '').a('o1', 32, -23, 'O').a('c2', 20, -62, '').a('n3', -20, -62, 'N').a('c4', -32, -23, '');
    r3.b('c5', 'o1').b('o1', 'c2').b('c2', 'n3').b('n3', 'c4', { n: 2, cen: [0, -34], hl: true }).b('c4', 'c5');
    r3.a('o5', 0, 40, 'O');
    r3.b('c5', 'o5', { n: 2 });
    r3.a('c2r', 46, -92, 'Pep', { sz: 13 });
    r3.b('c2', 'c2r');
    r3.a('r4', -70, -16, 'R', { sz: 13 });
    r3.b('c4', 'r4');
    r3.set('n3', { label: 'N' });
    r3.cap('flat, conjugated enol: the stereocentre is gone');
    r3.set('c4', { hl: true });
    r3.a('bh', -124, -40, 'B&ndash;H', { sz: 12.5 });

    var r4 = Mol();
    r4.a('c5', 0, 0, '').a('o1', 32, -23, 'O').a('c2', 20, -62, '').a('n3', -20, -62, 'N').a('c4', -32, -23, '');
    r4.b('c5', 'o1').b('o1', 'c2').b('c2', 'n3', { n: 2, cen: [0, -34] }).b('n3', 'c4').b('c4', 'c5');
    r4.a('o5', 0, 40, 'O');
    r4.b('c5', 'o5', { n: 2 });
    r4.a('c2r', 46, -92, 'Pep', { sz: 13 });
    r4.b('c2', 'c2r');
    r4.a('h4', -58, 6, 'H').a('r4', -72, -46, 'R', { sz: 13 });
    r4.b('c4', 'h4', { s: 'hash', hl: true }).b('c4', 'r4');
    r4.set('c4', { hl: true });
    r4.cap('reprotonation on either face: a D/L mixture, which the amine then opens');

    L.racemisation = {
      title: 'Racemisation through the oxazolone',
      sub: 'The side reaction that quietly ruins stereochemistry. Worst for Cys and His, and for any pre-formed segment.',
      frames: [
        frame(r1, {
          arrows: [arw('oam', 'ca', { bow: -0.42 }), arw('ca:lg', 'lg', { bow: 0.4 })],
          caption: 'The neighbouring amide oxygen cyclises onto the activated carbonyl',
          note: 'An activated acid whose nitrogen carries an <em>acyl</em> group (a peptide, an acetyl, a Bz) can cyclise: the amide oxygen is nucleophilic enough to displace the leaving group and close a five-membered ring. A carbamate nitrogen (Fmoc, Boc) does this far less readily, which is the deep reason Fmoc amino acids are relatively safe to activate.',
          ask: 'Why do single Fmoc-amino acids racemise much less than peptide fragments?',
          ans: 'Fmoc is a carbamate, so the oxygen that would have to attack is part of a delocalised carbamate and the resulting oxazolone is destabilised. Couple a <em>fragment</em>, where the N-terminus of the activated residue is a real amide, and oxazolone formation becomes easy &ndash; which is why fragment condensation is done at glycine or proline junctions where there is no stereocentre to lose.'
        }),
        frame(r2, {
          arrows: [arw('bn', 'h4', { bow: -0.25 }), arw('c4:h4', 'c4', { bow: 0.35 })],
          caption: 'The ring makes C4&ndash;H acidic, and base removes it',
          note: 'In the oxazolone, the C4 proton sits between a C=N and a C=O: deprotonation gives a fully conjugated, aromatic-like anion. Any base present &ndash; DIPEA, the incoming amine, piperidine &ndash; can take it.',
          ask: 'Which amino acids are worst, and why?',
          ans: 'Cysteine and histidine. Cys because the &beta;-thioether/thiol stabilises the carbanion and its C&alpha;&ndash;H is more acidic; His because its own imidazole nitrogen acts as an internal base and deprotonates C&alpha; intramolecularly. Both are usually coupled with less base, at lower temperature, and with DIC/Oxyma rather than a uronium salt plus a lot of DIPEA.'
        }),
        frame(r3, {
          arrows: [arw('bh', 'c4', { bow: 0.3, lbl: '' })],
          caption: 'The stereocentre has been destroyed',
          note: 'The planar intermediate has no memory of which face the R group was on. Everything from here is a coin toss.',
          ask: 'If racemisation is reversible deprotonation, why does the damage accumulate?',
          ans: 'Because the protonation is not selective. Each cycle through the flat intermediate scrambles a little more, so long pre-activation times, excess base and heat all raise the D content. Time at the activated stage is the variable you control.'
        }),
        frame(r4, {
          arrows: [],
          caption: 'An epimer you cannot separate later',
          note: 'The D-epimer has the same mass as your product, so mass spectrometry will not see it. It shows as a shoulder or a second peak by analytical HPLC, or needs chiral analysis of the hydrolysate to quantify. Prevention is the only cure: short pre-activation, the minimum base, HOAt/Oxyma additives, room temperature or below for Cys and His, and never activate a peptide fragment at a stereocentre.',
          ask: 'Your HPLC shows two peaks of equal mass after coupling Cys. What do you change first?',
          ans: 'Drop the base (use DIC/Oxyma with no tertiary amine at all, or 1 equivalent of a weaker base such as 2,4,6-collidine), keep the coupling at room temperature or below, and shorten pre-activation. Pre-formed Fmoc-Cys(Trt)-OPfp or a DIC/Oxyma protocol is the standard answer.'
        })
      ]
    };
  })();

  /* ============================================================ 5. Aspartimide */
  (function () {
    var a1 = Mol();
    /* backbone left to right, Asp side chain hanging below */
    a1.a('pep1', -196, 0, 'Pep', { sz: 13 }).a('n1', -152, -20, 'N').a('h1', -152, -58, 'H')
      .a('ca', -112, 0, '').a('cc', -72, -20, '').a('oc', -72, -58, 'O')
      .a('n2', -32, 0, 'N').a('h2', -32, 40, 'H').a('cn', 8, -20, '').a('pep2', 52, 0, 'Pep', { sz: 13 });
    a1.b('pep1', 'n1').b('n1', 'h1').b('n1', 'ca').b('ca', 'cc').b('cc', 'oc', { n: 2 }).b('cc', 'n2')
      .b('n2', 'h2').b('n2', 'cn').b('cn', 'pep2');
    a1.a('cb', -112, 46, '').a('cg', -148, 68, '').a('og', -148, 108, 'O').a('tbu', -188, 46, 'OtBu', { sz: 12.5 });
    a1.b('ca', 'cb').b('cb', 'cg').b('cg', 'og', { n: 2 }).b('cg', 'tbu');
    a1.set('n2', { hl: true }); a1.set('cg', { hl: true });
    a1.cap('Asp(OtBu): the side-chain ester and the next amide NH are close in space');

    var a2 = Mol();
    a2.ring('s', 5, 0, 0, 44, -90, { labels: { 0: 'N' } });
    a2.a('o1', 96, -4, 'O').a('o4', -96, -4, 'O');
    a2.b('s1', 'o1', { n: 2 }).b('s4', 'o4', { n: 2 });
    a2.a('pepn', 0, -86, 'Pep', { sz: 13 }).a('nca', -44, 76, 'HN', { sz: 13 }).a('pepc', -84, 96, 'Pep', { sz: 13 });
    a2.b('s0', 'pepn').b('s3', 'nca').b('nca', 'pepc');
    a2.set('s0', { hl: true }); a2.set('s1', { hl: true }); a2.set('s4', { hl: true });
    a2.a('nuR', 150, 50, 'Nu', { sz: 13, charge: '-', cdir: 0, lp: [160] });
    a2.a('nuL', -150, 50, 'Nu', { sz: 13, charge: '-', cdir: 180, lp: [20] });
    a2.cap('aspartimide: a five-membered imide built into the backbone');

    var a3 = Mol();
    a3.t(0, -86, 'the ring opens at either carbonyl', { sz: 13, bold: true, muted: false });
    a3.t(-150, -40, '&alpha;-peptide: what you wanted', { muted: true, sz: 12 });
    a3.t(-150, -16, 'attack at the backbone carbonyl', { muted: true, sz: 11.5 });
    a3.t(150, -40, '&beta;-peptide: backbone one atom longer', { muted: true, sz: 12 });
    a3.t(150, -16, 'attack at the side-chain carbonyl', { muted: true, sz: 11.5 });
    a3.t(0, 26, 'roughly 1 : 2 in favour of the &beta;-isomer, plus the piperidide', { sz: 12.5, muted: false });
    a3.t(0, 56, 'all of them have your peptide&rsquo;s mass (+67 for the piperidide)', { muted: true, sz: 12 });
    a3.t(0, 82, 'and the C&alpha; can racemise while the ring is open', { muted: true, sz: 12 });

    L.aspartimide = {
      title: 'Aspartimide formation',
      sub: 'The classic Asp problem. Asp-Gly is the worst sequence in peptide chemistry.',
      frames: [
        frame(a1, {
          arrows: [arw('n2', 'cg', { bow: 0.42 }), arw('cg:tbu', 'tbu', { bow: -0.55, pad: 9 })],
          caption: 'The downstream amide nitrogen attacks the side-chain ester',
          note: 'Piperidine deprotonates the backbone amide NH, and the resulting amide anion is perfectly placed to close a five-membered ring onto the Asp side-chain ester, expelling tert-butoxide. Five-membered rings form fast: this is intramolecular, so it competes easily with anything intermolecular.',
          ask: 'Why is Asp-Gly so much worse than, say, Asp-Val?',
          ans: 'Glycine has no side chain, so there is nothing to block the nitrogen&rsquo;s approach and no conformational penalty to cyclisation. &beta;-branched or bulky following residues slow it down a lot. Asn-Gly can do the same thing, and Asn-Gly deamidation in proteins has exactly this mechanism.'
        }),
        frame(a2, {
          arrows: [arw('nuR', 's1', { bow: 0.3 }), arw('nuL', 's4', { bow: -0.3 })],
          caption: 'Nucleophiles open the imide at either end',
          note: 'The aspartimide itself is a transient species: piperidine, hydroxide or water opens it. But the ring is symmetric in the sense that both carbonyls are available, so you get a mixture of the &alpha;-peptide (the one you wanted) and the &beta;-peptide, in which the backbone now runs through the side-chain carbon. Piperidine gives a piperidide, +67 Da.',
          ask: 'Every Fmoc deprotection exposes the peptide to piperidine. What does that imply?',
          ans: 'That aspartimide accumulates with each remaining cycle, so the damage is worst when Asp is near the C-terminus of a long peptide. Every subsequent deprotection is another chance to cyclise.'
        }),
        frame(a3, {
          arrows: [],
          caption: 'How to stop it',
          note: 'In order of how often you will use them: swap OtBu for a more hindered ester (OMpe, or the 3-methylpent-3-yl ester); add 0.1 M Oxyma or 5% formic acid to the piperidine solution, or use piperazine, to cut the basicity; protect the offending backbone amide with Dmb or Hmb (Fmoc-Asp(OtBu)-(Dmb)Gly-OH is sold as a dipeptide for exactly this); keep deprotections short and at room temperature.',
          ask: 'You find a +67 Da peak and a pair of closely eluting isomers. What happened, and can you fix it after the fact?',
          ans: 'Aspartimide, opened by piperidine (+67) and by water (the &alpha;/&beta; pair). You cannot fix it afterwards &ndash; the &beta;-peptide is a different molecule and usually co-elutes. Resynthesise with Dmb on the following glycine or with OMpe protection.'
        })
      ]
    };
  })();

  /* ============================================================ 6. Diketopiperazine */
  (function () {
    var k1 = Mol();
    k1.a('n', -40, 0, 'N', { lp: [120], hl: true }).a('h1', -40, -34, 'H').a('h1b', -74, 20, 'H')
      .a('ca2', -6, 20, '').a('r2', -6, 58, 'R', { sz: 13 }).a('cc2', 28, 0, '').a('o2', 28, -38, 'O')
      .a('n1', 62, 20, 'N').a('hn1', 62, 58, 'H').a('ca1', 96, 0, '').a('r1', 96, -38, 'R', { sz: 13 })
      .a('cc1', 130, 20, '').a('o1', 130, 58, 'O').a('oe', 164, 0, 'O').a('res', 200, 20, 'resin', { sz: 12.5 });
    k1.b('n', 'h1').b('n', 'h1b').b('n', 'ca2').b('ca2', 'r2').b('ca2', 'cc2').b('cc2', 'o2', { n: 2 })
      .b('cc2', 'n1').b('n1', 'hn1').b('n1', 'ca1').b('ca1', 'r1').b('ca1', 'cc1').b('cc1', 'o1', { n: 2 })
      .b('cc1', 'oe').b('oe', 'res');
    k1.set('cc1', { hl: true });
    k1.t(60, 92, 'the dipeptide stage: a free amine and an ester, six atoms apart', { muted: true, sz: 12 });

    var k2 = Mol();
    k2.ring('d', 6, 0, 0, 40, -90, { labels: { 0: 'N', 3: 'N' } });
    k2.a('oa', 70, -44, 'O').a('ob', -70, 44, 'O');
    k2.b('d1', 'oa', { n: 2 }).b('d4', 'ob', { n: 2 });
    k2.a('ha', 0, -66, 'H').a('hb', 0, 66, 'H');
    k2.b('d0', 'ha').b('d3', 'hb');
    k2.a('ra', -56, -46, 'R', { sz: 13 }).a('rb', 56, 46, 'R', { sz: 13 });
    k2.b('d5', 'ra').b('d2', 'rb');
    k2.t(0, 96, 'diketopiperazine: your dipeptide, cleaved off the resin as a cyclic by-product', { muted: true, sz: 12 });
    k2.a('oh', 120, 10, 'HO&ndash;resin', { sz: 12.5, dim: true });

    L.dkp = {
      title: 'Diketopiperazine formation',
      sub: 'Loses your first two residues off the resin, at exactly one point in the synthesis: after the second Fmoc removal.',
      frames: [
        frame(k1, {
          arrows: [arw('n', 'cc1', { bow: -0.35 }), arw('cc1:o1', 'o1', { bow: 0.3 })],
          caption: 'The new N-terminal amine attacks the resin ester',
          note: 'After the second Fmoc removal, the free &alpha;-amine and the ester that anchors residue 1 to the resin are set up for a six-membered transition state. The amine attacks, the resin leaves as an alkoxide, and the dipeptide walks off the solid support as a cyclic diamide.',
          ask: 'Why is this a problem only at the dipeptide stage?',
          ans: 'Because only then is the amine six atoms from the ester. Once residue 3 is on, the amine is too far away and the ring that would form is too large. The risk window is one deprotection long &ndash; but if it happens, you lose a large fraction of your chains.'
        }),
        frame(k2, {
          arrows: [],
          caption: 'A clean, unreactive ring and a bare resin',
          note: 'The worst sequences are those that favour the cis-amide needed to close the ring: Pro or Gly at position 2, and D-amino acids at position 1. Remedies: use 2-chlorotrityl resin (bulky, and the ester is much more hindered), introduce the first two residues as a pre-formed Fmoc-dipeptide, shorten the second deprotection, or neutralise and couple residue 3 immediately in the same pot.',
          ask: 'You are making a peptide ending in -Gly-Pro on a Wang resin and recover almost nothing. What is the single best change?',
          ans: 'Move to 2-chlorotrityl chloride resin. It both suppresses DKP sterically and lets you cleave with very dilute acid later. Coupling residue 3 straight after deprotection, without a long wash, also helps.'
        })
      ]
    };
  })();

  /* ============================================================ 7. TFA cleavage and scavengers */
  (function () {
    var c1 = Mol();
    /* tBu ester on a Glu side chain + TFA */
    c1.a('cg', -70, 0, '').a('og', -70, 38, 'O').a('o', -36, -20, 'O').a('cq', -2, 0, '')
      .a('m1', -2, 38, 'Me', { sz: 12 }).a('m2', 32, -20, 'Me', { sz: 12 }).a('m3', -2, -38, 'Me', { sz: 12 })
      .a('pep', -104, -20, 'Pep', { sz: 13 });
    c1.b('cg', 'og', { n: 2 }).b('cg', 'o').b('o', 'cq').b('cq', 'm1').b('cq', 'm2').b('cq', 'm3').b('cg', 'pep');
    c1.set('o', { lp: [250], hl: true });
    c1.a('tfa', -58, 96, 'F_3C&ndash;CO&ndash;O', { sz: 13 }).a('tfah', 10, 96, 'H');
    c1.b('tfa', 'tfah');
    c1.t(-30, 126, 'TFA (95%)', { muted: true, sz: 11.5 });
    c1.t(-40, -70, 'tert-butyl ester on an Asp/Glu side chain', { muted: true, sz: 12 });

    var c2 = Mol();
    c2.a('cg', -70, 0, '').a('og', -70, 38, 'O').a('o', -36, -20, 'O', { charge: '+', cdir: -90 })
      .a('oh', -36, -58, 'H').a('cq', -2, 0, '').a('m1', -2, 38, 'Me', { sz: 12 })
      .a('m2', 32, -20, 'Me', { sz: 12 }).a('m3', -2, -38, 'Me', { sz: 12 }).a('pep', -104, -20, 'Pep', { sz: 13 });
    c2.b('cg', 'og', { n: 2 }).b('cg', 'o').b('o', 'oh').b('o', 'cq', { hl: true }).b('cq', 'm1').b('cq', 'm2')
     .b('cq', 'm3').b('cg', 'pep');
    c2.drop('m3');
    c2.a('m3', 24, 30, 'Me', { sz: 12 });
    c2.b('cq', 'm3');
    c2.t(-30, 80, 'protonated ester: now the C&ndash;O bond can ionise', { muted: true, sz: 12 });

    var c3 = Mol();
    c3.a('cq', 0, -16, '', { charge: '+', cdir: -90, hl: true }).a('m1', -34, 4, 'Me', { sz: 12 })
      .a('m2', 34, 4, 'Me', { sz: 12 }).a('m3', 0, -54, 'Me', { sz: 12 });
    c3.b('cq', 'm1').b('cq', 'm2').b('cq', 'm3');
    c3.t(0, 40, 'tert-butyl cation: stable and very electrophilic', { muted: true, sz: 12 });
    c3.a('acid', -210, -16, 'Pep&ndash;CO_2H', { sz: 13 });
    c3.t(-210, 14, 'free side chain', { muted: true, sz: 11.5 });
    c3.a('trp', 190, -74, 'Trp / Tyr / Met', { sz: 13, hl: true });
    c3.t(190, -48, 'ready to be alkylated', { muted: true, sz: 11.5 });
    c3.a('sc', 190, 42, 'TIPS, H_2O, EDT', { sz: 13 });
    c3.t(190, 70, 'scavengers, there to get in the way', { muted: true, sz: 11.5 });

    var c4 = Mol();
    c4.a('si', 0, 0, 'Si').a('i1', -40, -24, 'iPr', { sz: 12 }).a('i2', 40, -24, 'iPr', { sz: 12 })
      .a('i3', 0, 44, 'iPr', { sz: 12 }).a('h', -40, 24, 'H');
    c4.b('si', 'i1').b('si', 'i2').b('si', 'i3').b('si', 'h', { hl: true });
    c4.a('cq', -140, 0, '', { charge: '+', cdir: -90 }).a('m1', -174, 20, 'Me', { sz: 12 })
      .a('m2', -106, 20, 'Me', { sz: 12 }).a('m3', -140, -38, 'Me', { sz: 12 });
    c4.b('cq', 'm1').b('cq', 'm2').b('cq', 'm3');
    c4.t(-60, 86, 'TIPS hands over a hydride; the cation becomes isobutane and is gone', { muted: true, sz: 12 });

    L.cleavage = {
      title: 'TFA cleavage: acidolysis and why you need scavengers',
      sub: '95:2.5:2.5 TFA / TIPS / water, 2&ndash;3 h. One cocktail removes tBu, Boc, Trt, Pbf and the linker.',
      frames: [
        frame(c1, {
          arrows: [arw('o', 'tfah', { bow: -0.3 })],
          caption: 'TFA protonates the ester oxygen',
          note: 'Trifluoroacetic acid is strong enough (pK<sub>a</sub> 0.23) to protonate an ester oxygen in bulk. Nothing special happens to amides at this stage, which is the whole basis of the Fmoc/tBu strategy: the permanent protecting groups are acid-labile <em>ethers, esters and carbamates of tertiary carbons</em>, while the backbone is amides.',
          ask: 'Why do the peptide bonds survive 95% TFA for hours?',
          ans: 'Amide hydrolysis needs water as a nucleophile and is slow even with acid catalysis at room temperature; here there is almost no water and only a few hours. The tert-butyl groups go by a unimolecular ionisation that does not need a nucleophile at all, so there is a huge rate difference.'
        }),
        frame(c2, {
          arrows: [arw('o:cq', 'cq', { bow: 0.3, half: false })],
          caption: 'The C&ndash;O bond ionises (S<sub>N</sub>1)',
          note: 'The bond breaks heterolytically because the carbocation it produces is tertiary and well stabilised. That is the design: every acid-labile protecting group in Fmoc SPPS &ndash; tBu, Boc, Trt, Pbf, Mtt &ndash; releases a tertiary or benzylic/trityl cation. The more stabilised the cation, the milder the acid needed, which is exactly what gives you the Mtt/Mmt and 2-chlorotrityl gradations.',
          ask: 'Rank Trt, tBu and Mtt for how much acid they need.',
          ans: 'Trityl-type cations are the most stabilised, so they go first: Mmt &lt; Mtt &lt; Trt &lt; tBu/Boc &lt; Pbf. In practice 1% TFA in DCM removes Mtt and takes a peptide off 2-chlorotrityl resin, while tBu, Boc and Pbf need 95% TFA.'
        }),
        frame(c3, {
          arrows: [arw('sc', 'trp', { bow: -0.3, lbl: '' })],
          caption: 'The cation is loose in your cleavage mixture',
          note: 'A tert-butyl or trityl cation will alkylate anything electron-rich: the indole of Trp, the phenol of Tyr, the thioether of Met, the thiol of Cys. That is why a cleavage cocktail is never just TFA. Water and TIPS (triisopropylsilane) are the default scavengers; add EDT or thioanisole when the peptide contains Cys, Met or several Trp.',
          ask: 'What does Pbf release, and why is that a problem for Trp?',
          ans: 'The Pbf group on arginine releases a stabilised sulfonyl-aryl cation that is a potent alkylating agent for indole. A Trp-containing peptide with several arginines is a classic case for a long cleavage with a rich scavenger cocktail (TFA/thioanisole/EDT/phenol/water, &ldquo;Reagent K&rdquo;-style) and for using Boc-protected Trp.'
        }),
        frame(c4, {
          arrows: [arw('si:h', 'cq', { bow: 0.35 })],
          caption: 'TIPS quenches the cation with a hydride',
          note: 'Silanes are hydride donors: the Si&ndash;H bond is weak and polarised, and the silyl cation produced is captured by trifluoroacetate. Water does the same job by trapping the cation as tert-butanol. TIPS replaced the older triethylsilane and phenol mixtures because it is more effective per equivalent and smells less.',
          ask: 'Your cleaved peptide shows a +56 Da satellite. What is it, and how do you prevent it?',
          ans: '+56 is a tert-butyl group on Trp, Tyr, Met or Cys. More scavenger: raise the TIPS and water, add EDT for sulfur-containing residues, keep the cleavage cold at the start, and do not extend it far past the time needed to remove Pbf.'
        })
      ]
    };
  })();

  /* ============================================================ 8. Loading 2-chlorotrityl resin */
  (function () {
    var t1 = Mol();
    t1.a('cq', 0, 0, '').a('cl', -6, 42, 'Cl', { lp: [250, 300] });
    t1.b('cq', 'cl', { hl: true });
    t1.a('ph1', -44, -22, 'Ph', { sz: 12.5 }).a('ph2', 44, -22, 'Ph', { sz: 12.5 }).a('resin', 0, -44, 'resin', { sz: 12.5 });
    t1.b('cq', 'ph1').b('cq', 'ph2').b('cq', 'resin');
    t1.t(0, 80, '2-chlorotrityl chloride resin', { muted: true, sz: 12 });
    t1.a('ac', 210, 0, '').a('ao', 210, 38, 'O').a('oo', 244, -20, 'O', { charge: '-', cdir: 20, lp: [250, 330] })
      .a('cal', 176, -20, '').a('r', 176, -58, 'R', { sz: 13 }).a('nf', 136, 0, 'NHFmoc', { sz: 12 });
    t1.b('ac', 'ao', { n: 2 }).b('ac', 'oo').b('ac', 'cal').b('cal', 'r').b('cal', 'nf');
    t1.t(200, 80, 'Fmoc-AA-O&minus; (made with DIPEA, in DCM)', { muted: true, sz: 12 });

    var t2 = Mol();
    t2.a('cq', 0, 0, '', { charge: '+', cdir: -30, hl: true });
    t2.a('ph1', -40, 22, 'Ph', { sz: 12.5 }).a('ph2', 40, 22, 'Ph', { sz: 12.5 }).a('resin', 0, -42, 'resin', { sz: 12.5 });
    t2.b('cq', 'ph1').b('cq', 'ph2').b('cq', 'resin');
    t2.t(0, 60, 'trityl cation, stabilised by three aryl rings', { muted: true, sz: 12 });
    t2.a('cl', -90, 0, 'Cl', { charge: '-', cdir: 200, sz: 13 });
    t2.a('ac', 212, -40, '').a('ao', 212, -2, 'O').a('oo', 178, -60, 'O', { charge: '-', cdir: 250, lp: [160, 230] })
      .a('cal', 252, -60, '').a('r', 252, -98, 'R', { sz: 13 }).a('nf', 292, -40, 'NHFmoc', { sz: 12 });
    t2.b('ac', 'ao', { n: 2 }).b('ac', 'oo').b('ac', 'cal').b('cal', 'r').b('cal', 'nf');

    var t3 = Mol();
    t3.a('cq', 0, 0, '').a('ph1', -40, 22, 'Ph', { sz: 12.5 }).a('ph2', 40, 22, 'Ph', { sz: 12.5 })
      .a('resin', 0, -42, 'resin', { sz: 12.5 }).a('oo', 44, -12, 'O').a('ac', 78, -32, '')
      .a('ao', 78, -70, 'O').a('cal', 112, -12, '').a('r', 112, 26, 'R', { sz: 13 }).a('nf', 146, -32, 'NHFmoc', { sz: 12 });
    t3.b('cq', 'ph1').b('cq', 'ph2').b('cq', 'resin').b('cq', 'oo', { hl: true }).b('oo', 'ac').b('ac', 'ao', { n: 2 })
     .b('ac', 'cal').b('cal', 'r').b('cal', 'nf');
    t3.cap('loaded resin: a very hindered, very acid-labile ester');

    L.loading = {
      title: 'Loading the first residue: 2-chlorotrityl chloride resin',
      sub: 'Fmoc-AA-OH, 2 eq DIPEA, DCM, 1 h, then cap with MeOH. No activation, no racemisation, no DKP.',
      frames: [
        frame(t1, {
          arrows: [arw('cq:cl', 'cl', { bow: 0.3 })],
          caption: 'The resin ionises',
          note: 'The benzylic C&ndash;Cl bond of a trityl chloride ionises on its own in DCM: three aryl rings and an ortho-chlorine make the cation very stable. You are not activating the amino acid at all here, only the resin.',
          ask: 'The amino acid is a carboxylate, not an active ester. Why does that matter?',
          ans: 'Because the carbonyl is never activated, the C&alpha; stereocentre is never at risk. Loading by the trityl route gives no epimerisation, unlike esterifying a Wang resin with an activated amino acid and DMAP, which can racemise badly.'
        }),
        frame(t2, {
          arrows: [arw('oo', 'cq', { bow: -0.32 })],
          caption: 'The carboxylate captures the cation',
          note: 'A plain S<sub>N</sub>1 substitution. DIPEA is there to make the carboxylate and to soak up the HCl. The loading you achieve is deliberately kept below the resin&rsquo;s maximum (typically 0.4&ndash;0.7 mmol/g) because crowded chains couple badly and aggregate.',
          ask: 'Why would you deliberately under-load a resin?',
          ans: 'Fewer chains per bead means more space between them, which cuts interchain aggregation and makes difficult couplings behave. For long or hydrophobic sequences, loading at 0.2&ndash;0.4 mmol/g is a standard fix. You lose yield per gram and gain purity.'
        }),
        frame(t3, {
          arrows: [],
          caption: 'Loaded, and ready to cap',
          note: 'Unreacted trityl chloride sites are capped with methanol (or DCM/MeOH/DIPEA) so they cannot catch anything later. Determine the real loading by cleaving a weighed sample of dry resin and measuring the Fmoc released at 301 nm. The same ester is cleaved later with 1&ndash;2% TFA in DCM, which gives you the fully side-chain-protected peptide &ndash; the starting point for cyclisation and stapling.',
          ask: 'Why is 2-chlorotrityl the resin of choice for making protected fragments and cyclic peptides?',
          ans: 'Because you can take the peptide off with 1% TFA while every tBu, Boc and Pbf group stays on. You then cyclise head-to-tail in dilute solution, or do solution-phase chemistry, and only remove the side-chain groups at the very end. That orthogonality is the whole reason the resin exists.'
        })
      ]
    };
  })();
})();
