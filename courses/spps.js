/* Solid phase peptide synthesis: the chemistry an undergraduate joining the group needs.
 * Written as a reference as much as a course: the mechanism and lookup widgets are the point,
 * the text is there to connect them. Chemistry checked against standard Fmoc/tBu practice;
 * group-specific examples are from published work only (this repository is public). */
(function () {
  'use strict';
  var p = function (html) { return { t: 'p', html: html }; };
  var h = function (text, id) { return { t: 'h', text: text, id: id }; };
  var sub = function (text) { return { t: 'sub', text: text }; };
  var ul = function (items) { return { t: 'list', items: items }; };
  var ol = function (items) { return { t: 'list', ordered: true, items: items }; };
  var co = function (kind, label, html) { return { t: 'callout', kind: kind, label: label, html: html }; };
  var table = function (head, rows) { return { t: 'table', head: head, rows: rows }; };
  var check = function (title, items) { return { t: 'check', title: title, items: items }; };
  var quiz = function (q, opts, answer, why) { return { t: 'quiz', q: q, opts: opts, answer: answer, why: why }; };
  var widget = function (name, props) { return { t: 'widget', name: name, props: props || {} }; };
  var mech = function (id) { return widget('mech', { id: id }); };

  Hub.register({
    id: 'spps',
    title: 'Solid Phase Peptide Synthesis',
    tag: 'Chemistry',
    minutes: 150,
    blurb: 'The chemistry you run at the bench, mechanism by mechanism: Fmoc removal, coupling, cleavage and the side reactions that spoil a synthesis, with protecting-group strategy, troubleshooting and a peptide-mass calculator. Built for undergraduates joining the group, and kept as a reference afterwards.',
    modules: [

      /* ======================================================= 1. peptides and amino acids */
      {
        id: 'background',
        title: 'Peptides and amino acids',
        lessons: [
          {
            id: 'what-is-a-peptide',
            title: 'What a peptide is, and why we make them',
            blocks: [
              p('A peptide is a short chain of amino acids joined by amide bonds. Everything in this course is about making one bond, the amide, over and over again, in a controlled order, without damaging anything else.'),
              p('Three conventions you will see everywhere in the group:'),
              ul([
                'Sequences are written <strong>N-terminus first</strong>, left to right. <code>LFTRRSLDSPAAR</code> starts with leucine and ends with arginine.',
                'A peptide is built on resin in the <strong>opposite</strong> direction: you attach the C-terminal residue first and add each new residue to the free N-terminus. The sequence on paper runs backwards from the order you do the chemistry.',
                'Residues are counted from the N-terminus, and positions in a staple or a bridge are quoted as <em>i</em> and <em>i</em>+4 or <em>i</em>+7, meaning one or two turns of an &alpha;-helix apart.'
              ]),
              sub('Why peptides are worth the trouble'),
              p('Peptides sit between small molecules and biologics. They bind large, flat protein surfaces that a small molecule cannot, and they are made by chemistry rather than by cells, so every atom can be changed. The costs are the familiar ones: they are degraded by proteases, cleared quickly, and usually do not cross membranes without help. Most of the group&rsquo;s chemistry &ndash; stapling, macrocyclisation, non-natural residues &ndash; exists to fix one of those three problems.'),
              co('note', 'Where this fits', 'If you also want to predict a structure for a peptide or a complex you have made, the <a href="#/af3/overview">AlphaFold3</a> and <a href="#/boltz/overview">Boltz-2</a> courses cover the tools on Woody. Boltz can model a head-to-tail cyclic peptide directly, which is useful for the macrocycles made here.'),
              quiz('You are asked to make Ac-WKKLFTR-NH<sub>2</sub>. Which residue is coupled to the resin first?',
                ['Tryptophan, because it is written first', 'Arginine, because synthesis runs C to N', 'Whichever is cheapest'],
                1, 'Synthesis goes C-terminus to N-terminus. Arginine is attached to the resin first and tryptophan is coupled last, after which the N-terminus is acetylated. The -NH<sub>2</sub> tells you it is a C-terminal amide, so you need a Rink amide resin.'),
              check('Before you move on', ['I can read a sequence and say which end is attached to the resin', 'I know what Ac- and -NH<sub>2</sub> mean at the ends of a sequence'])
            ]
          },
          {
            id: 'amino-acids',
            title: 'The twenty residues, as reagents',
            blocks: [
              p('You will handle these as bottles of Fmoc-protected building blocks, not as the free amino acids in a textbook. What matters at the bench is: what protects the side chain, what the residue does to a coupling, and what it does to your analysis.'),
              widget('aminoacids'),
              sub('Stereochemistry'),
              p('All twenty are used as the <strong>L</strong> enantiomer unless you deliberately buy a D-residue. Glycine has no stereocentre; isoleucine and threonine have two. Keeping that L configuration through every activation step is the whole subject of the racemisation lesson later: the mass spectrum will never tell you that you have lost it.'),
              sub('Non-natural residues'),
              p('The group uses plenty of residues that are not in this list: azido- and alkynyl-amino acids for click chemistry, &alpha;-methylated alkenyl residues for ring-closing metathesis staples, N-methylated residues to block hydrogen bonds and protease cleavage, and &beta;-amino acids. They are coupled by the same chemistry; they are simply more expensive and often slower, so they get longer couplings and fewer equivalents.'),
              quiz('Why is Fmoc-Asn(Trt)-OH used rather than plain Fmoc-Asn-OH?',
                ['It is cheaper', 'The unprotected side-chain amide dehydrates to a nitrile during activation', 'Trt makes the residue more soluble only'],
                1, 'An unprotected primary amide is dehydrated by the coupling reagent to the nitrile. The trityl group prevents it, and also improves solubility. The same applies to glutamine.'),
              check('Before you move on', ['I can find the standard building block for any residue', 'I know which residues are the awkward ones and roughly why'])
            ]
          },
          {
            id: 'ionisation',
            title: 'Charge, pKa and how a peptide behaves',
            blocks: [
              p('Which groups are charged decides whether your peptide dissolves, where it elutes on HPLC, what it binds and what charge states you see by mass spectrometry. It is worth being able to do this in your head.'),
              table(['Group', 'Approximate pK<sub>a</sub>', 'Charged when'], [
                ['C-terminal COOH', '2.3', 'negative above pH ~3.5'],
                ['Asp side chain', '3.9', 'negative at pH 7'],
                ['Glu side chain', '4.3', 'negative at pH 7'],
                ['His imidazole', '6.0', 'partly positive at pH 7 &ndash; the only residue that switches near physiological pH'],
                ['N-terminal NH<sub>2</sub>', '9.0', 'positive at pH 7'],
                ['Cys thiol', '8.3', 'mostly neutral at pH 7; the thiolate is the reactive form'],
                ['Tyr phenol', '10.1', 'neutral at pH 7'],
                ['Lys side chain', '10.5', 'positive at pH 7'],
                ['Arg guanidine', '12.5', 'positive at any pH you will work at']
              ]),
              co('practice', 'Rules of thumb', '<ul><li>A peptide is least soluble at its isoelectric point. If a peptide will not dissolve in water, move the pH a unit or two away from the pI, not further towards it.</li><li>More positive charge means later elution on a cation exchange column and generally earlier elution on reversed phase.</li><li>Arginine is positive under every condition you will use. An arginine-rich peptide is almost always water-soluble and almost always sticks to glass and plastic.</li><li>After HPLC with TFA your peptide is a TFA salt. Each basic residue carries a trifluoroacetate, which affects the mass you weigh and can be toxic in cell assays &ndash; exchange it for acetate or chloride if that matters.</li></ul>'),
              quiz('A peptide contains 3 Arg, 1 Lys, 2 Glu and a free C-terminal acid. Roughly what is its net charge at pH 7?',
                ['+1', '+2', '+4'],
                1, '4 positives (3 Arg + 1 Lys) against 3 negatives (2 Glu + the C-terminus) gives about +1... count again: 4 &minus; 3 = +1. The N-terminal amine adds another, so around +2 if the N-terminus is free, +1 if it is acetylated. Being able to make this estimate tells you what charge states to expect by ESI-MS.'),
              check('Before you move on', ['I can estimate a peptide&rsquo;s net charge at pH 7', 'I know what a TFA salt is and why it matters'])
            ]
          },
          {
            id: 'conformation',
            title: 'Shape: helices, sheets, turns and why we constrain them',
            blocks: [
              p('A short peptide in water is mostly disordered. It pays a large entropic price to fold into the shape that binds its target, which is why a peptide taken out of a protein usually binds far more weakly than the same sequence does inside the protein.'),
              ul([
                '<strong>&alpha;-helix.</strong> 3.6 residues per turn, so residues <em>i</em> and <em>i</em>+4 sit on the same face one turn apart, and <em>i</em> and <em>i</em>+7 two turns apart. Those are exactly the spacings used for staples.',
                '<strong>&beta;-sheet.</strong> Extended strands hydrogen-bonded side by side. On resin this is the enemy: growing chains form sheets with each other and the reagents cannot get in.',
                '<strong>Turns.</strong> Proline and glycine promote them. Useful in a macrocycle, and the reason Pro and Gly cause diketopiperazine.'
              ]),
              p('Constraining the peptide &ndash; a staple, a lactam bridge, a macrocycle, a disulfide mimetic &ndash; pre-pays that entropic cost. The group&rsquo;s diyne-girder staples on the p53 transactivation domain raised helicity and gave nanomolar affinity for MDM2 with roughly 100-fold selectivity over MDMX (<a href="https://doi.org/10.1039/d4cb00288a">DOI 10.1039/d4cb00288a</a>), and the 5-iodotriazole macrocycles replace the disulfide of atosiban while leaving a handle for late-stage arylation (<a href="https://doi.org/10.1021/acs.orglett.5c03507">DOI 10.1021/acs.orglett.5c03507</a>).'),
              co('note', 'How you would check it', 'Circular dichroism is the standard measurement: an &alpha;-helix gives minima at 208 and 222 nm, and you quote helicity from the signal at 222 nm. It is a quick way to tell whether a constraint actually did anything.'),
              check('Before you move on', ['I know why <em>i</em>, <em>i</em>+4 and <em>i</em>, <em>i</em>+7 are the spacings used for staples', 'I can say in one sentence why constraining a peptide can improve binding'])
            ]
          }
        ]
      },

      /* ======================================================= 2. solid phase */
      {
        id: 'solid-phase',
        title: 'Why solid phase',
        lessons: [
          {
            id: 'merrifield',
            title: 'Merrifield\u2019s idea, and the bargain it makes',
            blocks: [
              p('Making a peptide in solution means isolating and purifying an intermediate after every single bond. For a ten-residue peptide that is nine purifications, each losing material. Merrifield&rsquo;s idea in 1963 was to anchor the growing chain to an insoluble bead, so that purification becomes <strong>filtration and washing</strong>.'),
              p('That one change has two consequences, and they shape everything else:'),
              ol([
                '<strong>You can use a large excess of everything.</strong> Nothing has to be stoichiometric, because excess reagent is simply washed away. Couplings are run with 3&ndash;5 equivalents to push them to completion.',
                '<strong>You cannot purify the intermediate.</strong> Every failed or side reaction stays attached and comes off at the end. The crude peptide is the sum of every mistake in the synthesis, which is why each step has to be driven to completion rather than merely to a good yield.'
              ]),
              co('summary', 'The arithmetic that matters', 'Crude purity is roughly the per-step yield to the power of the number of steps. At 99% per coupling a 20-mer is 0.99<sup>19</sup> &asymp; 83% full-length; at 95% it is 0.95<sup>19</sup> &asymp; 38%. This is why a chemist will spend an hour on an extra coupling to move from 97% to 99.5%.'),
              quiz('Why can you not just run a longer coupling instead of worrying about completeness?',
                ['You can, time is free', 'Time at the activated stage causes racemisation and other side reactions', 'The resin dissolves'],
                1, 'Longer is not always better: the activated species is what racemises, rearranges to N-acylurea and over-reacts. Two short couplings with fresh reagent beat one very long one.'),
              check('Before you move on', ['I can explain why SPPS uses a big excess of reagents', 'I understand why crude purity falls so fast with length'])
            ]
          },
          {
            id: 'resins',
            title: 'Resins, linkers and loading',
            blocks: [
              p('The &ldquo;solid phase&rdquo; is not really a surface. A polystyrene bead crosslinked with 1% divinylbenzene swells several-fold in DMF or DCM into a gel, and most of your peptide is <em>inside</em> it. Solvent choice is therefore a chemical variable, not a convenience: a solvent that does not swell the bead stops the reaction.'),
              table(['Resin', 'Use it for', 'Notes'], [
                ['Polystyrene (1% DVB)', 'almost everything', 'Swells in DMF, NBP, DCM, NMP. Does not swell in water, methanol or ether.'],
                ['PEG-polystyrene (TentaGel, ChemMatrix)', 'long, aggregating or hydrophobic sequences', 'Swells in water as well; better solvation of difficult sequences; more expensive and lower loading.'],
                ['Rink amide', 'peptides with a C-terminal amide', 'Linker and resin in one. Cleaved by 95% TFA.'],
                ['Wang', 'peptides with a C-terminal acid', 'Cheap. Loading the first residue needs activation, and can racemise it.'],
                ['2-chlorotrityl chloride', 'acids, protected fragments, cyclic peptides', 'Load with DIPEA only, no activation. Cleaved by 1&ndash;2% TFA with side chains intact. Suppresses diketopiperazine.']
              ]),
              sub('Loading'),
              p('Loading is how much peptide the resin carries, in mmol of attachment points per gram. It is printed on the bottle for a pre-loaded resin; if you load it yourself you must measure it. The standard method is to treat a weighed, dry sample with piperidine and measure the absorbance of the dibenzofulvene&ndash;piperidine adduct at 301 nm (&epsilon; &asymp; 7800 M<sup>&minus;1</sup> cm<sup>&minus;1</sup>).'),
              co('practice', 'Deliberately under-load', 'For a long or hydrophobic peptide, use a resin at 0.2&ndash;0.4 mmol/g rather than 0.8. Chains that are far apart on the bead aggregate less, and aggregation is the usual reason a synthesis fails after residue ten. You lose yield per gram of resin and gain crude purity, which is nearly always the better trade.'),
              mech('loading'),
              quiz('You need a fully side-chain-protected peptide to cyclise head to tail. Which resin?',
                ['Rink amide', 'Wang', '2-chlorotrityl chloride'],
                2, 'Only the 2-chlorotrityl linker can be cleaved with 1&ndash;2% TFA, which leaves tBu, Boc and Pbf groups in place. Rink and Wang both need 95% TFA, which removes everything at once.'),
              check('Before you move on', ['I can choose a resin from the C-terminus I need and the chemistry I plan', 'I know what loading means and how it is measured'])
            ]
          },
          {
            id: 'the-cycle',
            title: 'The cycle you will actually run',
            blocks: [
              p('A synthesis is this loop, repeated once per residue, then a cleavage. Click through it before your first day at the bench; it is also the thing to re-read when a synthesis has gone wrong and you are trying to work out where.'),
              widget('cycle'),
              co('safety', 'Before you touch any of it', '<ul><li><strong>TFA</strong> causes severe burns and the vapour damages your lungs. Fume hood, gloves (and change them, TFA permeates nitrile), face protection.</li><li><strong>DMF and NMP</strong> are reproductive toxins and are absorbed through skin. This is why the group works on NBP as an alternative.</li><li><strong>Piperidine</strong> is a controlled precursor: it is logged and locked.</li><li><strong>EDT</strong> is one of the worst-smelling compounds in the building. Keep it contained and quench the waste with bleach.</li><li><strong>Hydrazine</strong> (for Dde removal) is toxic and a suspected carcinogen; <strong>Pd(PPh<sub>3</sub>)<sub>4</sub></strong> work is done under argon.</li><li>Always read the group&rsquo;s own risk assessment for the procedure you are running. Nothing in this course replaces it.</li></ul>'),
              check('Before you move on', ['I can list the steps of one cycle from memory', 'I have read the risk assessment for the synthesis I am about to run'])
            ]
          }
        ]
      },

      /* ======================================================= 3. protecting groups */
      {
        id: 'protection',
        title: 'Protecting groups and orthogonality',
        lessons: [
          {
            id: 'orthogonality',
            title: 'Temporary, permanent and orthogonal',
            blocks: [
              p('An amino acid has at least two reactive groups and often three. To make one specific bond you have to mask the rest. Fmoc SPPS divides the masks into two jobs:'),
              ul([
                '<strong>Temporary</strong>: the Fmoc on the &alpha;-amine, removed before every coupling, once per cycle.',
                '<strong>Permanent</strong>: the side-chain groups (tBu, Boc, Trt, Pbf), which survive every cycle and come off together in the final TFA cleavage.'
              ]),
              p('The pair works because the two jobs use <em>chemically different</em> conditions: base removes Fmoc, acid removes the rest. That is what orthogonality means. Two groups are orthogonal when each can be removed by a reagent that does not touch the other, in either order.'),
              co('note', 'Orthogonal, or just different?', 'Mtt comes off with 1% TFA and tBu needs 95% TFA. Both are acid-labile, so they are not orthogonal in the strict sense &ndash; they are <em>quasi-orthogonal</em>, separated by a difference in rate rather than in mechanism. That distinction matters in practice: a quasi-orthogonal removal needs checking by LC-MS, because it can creep. A genuinely orthogonal one (hydrazine, or palladium) can be pushed to completion without risk to anything else.'),
              p('A third job appears as soon as you want to do chemistry on one specific side chain while the peptide is still on the resin: a <strong>third, orthogonal</strong> group on just that residue. That is what Dde, Alloc, Mtt and Acm are for, and it is the step from making peptides to making the modified peptides this group works on.'),
              quiz('Why is Fmoc/tBu described as an orthogonal strategy, while Boc/benzyl is not?',
                ['Fmoc is bigger', 'Fmoc comes off with base and tBu with acid; Boc and benzyl both come off with acid, differing only in strength',
                  'Boc/benzyl needs no protecting groups'],
                1, 'Boc chemistry removes the temporary Boc with moderate acid (TFA) and the permanent benzyl groups with very strong acid (HF): a difference of degree, not of kind, and it needs HF handling. Fmoc/tBu uses base for one and acid for the other, which is why it took over.'),
              check('Before you move on', ['I can define orthogonality in one sentence', 'I can explain the difference between orthogonal and quasi-orthogonal'])
            ]
          },
          {
            id: 'the-groups',
            title: 'The groups themselves',
            blocks: [
              p('This is the reference table to come back to. The orthogonality checker at the bottom answers the question you will actually ask: <em>if I remove this, does that survive?</em>'),
              widget('pgroups'),
              co('practice', 'Reading a building block name', 'Fmoc-Lys(Dde)-OH: Fmoc on the &alpha;-amine, Dde on the side chain, free acid for coupling. Everything in brackets is the side-chain group. If you see a residue with no bracket, its side chain needs no protection.'),
              check('Before you move on', ['I can look up what removes any group I meet in a procedure', 'I checked at least three pairs in the orthogonality checker'])
            ]
          },
          {
            id: 'strategy',
            title: 'Choosing a strategy for what you want to make',
            blocks: [
              p('Protecting groups are not chosen residue by residue. They are chosen by working backwards from the molecule you want, and the choice is made before you order anything.'),
              widget('strategy'),
              co('note', 'A worked example from the group', 'The 5-iodotriazole atosiban mimetics are made entirely on resin: the linear chain is built with standard Fmoc/tBu, the two partners carry an azide and an alkyne, CuAAC closes the macrocycle, and the resulting 5-iodotriazole is then arylated by Suzuki coupling &ndash; which is how the fluorescent and biotinylated analogues are made from the same resin-bound intermediate (<a href="https://doi.org/10.1021/acs.orglett.5c03507">DOI 10.1021/acs.orglett.5c03507</a>). The group has also shown that these post-linear steps, and selective removal of Cys(SIT), Cys(Acm), Cys(Trt) and Lys(Dde), run in NBP rather than DMF (<a href="https://doi.org/10.1039/d5ob01890k">DOI 10.1039/d5ob01890k</a>).'),
              quiz('You want to attach a fluorophore to one lysine of a peptide that contains three lysines. What do you order?',
                ['Fmoc-Lys(Boc)-OH for all three', 'Fmoc-Lys(Boc)-OH for two and Fmoc-Lys(Mtt)-OH or Fmoc-Lys(Dde)-OH for the one you want to label',
                  'Fmoc-Lys(Dde)-OH for all three'],
                1, 'The labelled lysine needs a group you can remove on its own while the other two stay protected. Boc on the others, Mtt (1% TFA) or Dde (hydrazine) on the target.'),
              check('Before you move on', ['I can design a protecting-group scheme for a cyclic or labelled peptide', 'I know which resin each strategy needs'])
            ]
          }
        ]
      },

      /* ======================================================= 4. mechanisms */
      {
        id: 'mechanisms',
        title: 'The mechanisms',
        lessons: [
          {
            id: 'mech-fmoc',
            title: 'Fmoc removal',
            blocks: [
              p('Step through it with the arrows hidden first and try to predict each one. This is the reaction you run most often, and almost every Fmoc-specific side reaction &ndash; aspartimide, diketopiperazine, the UV monitoring on the synthesiser &ndash; follows from the details of this mechanism.'),
              mech('fmoc'),
              co('practice', 'At the bench', '20% piperidine in DMF, 2 &times; 5 min, is the standard. Alternatives you will see: 20% 4-methylpiperidine (not a controlled precursor), piperazine with a little DBU (gentler on Asp), and 2% DBU + 2% piperidine for fast automated protocols. For an aspartimide-prone sequence, add 0.1 M Oxyma to the piperidine solution.'),
              quiz('Why are two short treatments better than one long one?',
                ['Only for convenience', 'The first removes most of the Fmoc; the second finishes the job without giving aspartimide and DKP extra time',
                  'Piperidine is expensive'],
                1, 'Deprotection is fast; the side reactions are slow and cumulative. Two short treatments give near-complete removal with the least total exposure to base.'),
              check('Before you move on', ['I can draw Fmoc removal from memory, including the dibenzofulvene trap', 'I know what the 301 nm reading on a synthesiser is telling me'])
            ]
          },
          {
            id: 'mech-coupling',
            title: 'Activation and coupling',
            blocks: [
              p('An amine and a carboxylic acid do not form an amide at room temperature: they form a salt. Every coupling reagent exists to turn the acid into something electrophilic enough to be attacked, while releasing as little free energy as possible into side reactions.'),
              mech('coupling'),
              sub('Which reagent, and when'),
              table(['Reagent', 'Additive released', 'Use it for'], [
                ['HBTU / HCTU', 'HOBt / 6-Cl-HOBt', 'routine couplings; cheap and reliable'],
                ['HATU', 'HOAt', 'difficult couplings, hindered residues, cyclisations'],
                ['COMU', 'Oxyma', 'as effective as HATU, safer (no explosive benzotriazole), colour change shows activation'],
                ['PyBOP / PyAOP', 'HOBt / HOAt', 'phosphonium: cannot guanidinylate your amine, so preferred for slow cyclisations'],
                ['DIC + Oxyma', 'Oxyma', 'the default for automated and green synthesis, and for Cys and His (no tertiary base)']
              ]),
              co('mistake', 'The order of addition matters', 'Pre-mix the amino acid, the coupling reagent and the base, wait a minute or two, then add that to the resin. If a uronium reagent meets your resin-bound amine first, it caps it as a tetramethylguanidine (+99 Da) and that chain is finished. Phosphonium reagents such as PyBOP do not have this failure mode, which is why they are used for long cyclisation reactions.'),
              quiz('Which combination would you choose to couple Fmoc-Cys(Trt)-OH?',
                ['HATU with 10 eq DIPEA, 1 h', 'DIC/Oxyma with no tertiary base, short pre-activation', 'HBTU with DBU'],
                1, 'Cysteine racemises readily, and base is what does it. DIC/Oxyma needs no tertiary amine at all, so it is the standard choice for Cys and His.'),
              check('Before you move on', ['I can draw activation and aminolysis from memory', 'I know why the acid and the reagent are pre-mixed before the resin sees them'])
            ]
          },
          {
            id: 'mech-carbodiimide',
            title: 'Carbodiimides, Oxyma and greener solvents',
            blocks: [
              p('The carbodiimide route is older, cheaper and &ndash; with the right additive &ndash; just as good. It is also the route used in most automated synthesisers and in the group&rsquo;s work on replacing DMF.'),
              mech('carbodiimide'),
              co('note', 'Why the solvent is a research question', 'SPPS consumes enormous volumes of solvent, almost all of it in washing, and DMF is a reproductive toxin under REACH restriction. N-butyl-2-pyrrolidinone (NBP) swells resin and dissolves reagents well enough to replace it. The group has shown that the steps <em>after</em> the linear chain &ndash; selective removal of Cys(SIT), Cys(Acm), Cys(Trt) and Lys(Dde), on-resin disulfide and triazole formation, and N-terminal acetylation &ndash; also run in NBP, with SIT removal reaching 92% conversion in a single 4-hour treatment (<a href="https://doi.org/10.1039/d5ob01890k">Malone et al., Org. Biomol. Chem. 2026</a>).'),
              quiz('What is the role of Oxyma or HOBt in a DIC coupling?',
                ['It is a base', 'It traps the O-acylisourea as a less reactive active ester, suppressing racemisation and N-acylurea formation',
                  'It dissolves the resin'],
                1, 'The additive converts the over-reactive O-acylisourea into a well-behaved active ester. Without it you get epimerisation and the dead-end N-acylurea.'),
              check('Before you move on', ['I can explain what N-acylurea is and how to avoid it', 'I know why the group works on NBP'])
            ]
          },
          {
            id: 'mech-cleavage',
            title: 'Cleavage, global deprotection and scavengers',
            blocks: [
              p('The last chemical step does two jobs at once: it cuts the peptide off the linker and strips every side-chain protecting group. Both happen by the same mechanism, and both generate carbocations that will attack your peptide if you let them.'),
              mech('cleavage'),
              widget('cocktail'),
              co('practice', 'Doing it properly', 'Use about 10 mL of cocktail per gram of resin. Prepare it fresh and cold &ndash; TIPS and water do not mix with TFA until you shake them. Agitate for 2&ndash;3 h at room temperature, filter off the resin, rinse it with a little neat TFA, reduce the volume under a stream of nitrogen, then add the solution dropwise to at least ten volumes of ice-cold diethyl ether. Centrifuge, decant, wash the pellet twice with cold ether, dissolve in water/acetonitrile and freeze-dry.'),
              quiz('Your peptide contains two Trp, one Met and three Arg. Which is the biggest risk?',
                ['Too little acid to cleave the linker', 'Cations from Pbf and tBu alkylating the tryptophans during a long cleavage',
                  'The peptide not precipitating'],
                1, 'Three arginines force a long cleavage to remove Pbf, and the longer it runs the more chance the released cations have to alkylate Trp (+56) and oxidise or alkylate Met. That is exactly the case for a scavenger-rich cocktail with EDT and thioanisole.'),
              check('Before you move on', ['I can choose a cleavage cocktail from a sequence', 'I understand what each scavenger is for'])
            ]
          }
        ]
      },

      /* ======================================================= 5. side reactions */
      {
        id: 'side-reactions',
        title: 'The side reactions',
        lessons: [
          {
            id: 'mech-racemisation',
            title: 'Racemisation',
            blocks: [
              p('This is the side reaction you cannot see. The epimer has the same mass as your peptide, so only chromatography or chiral analysis will find it &ndash; and an epimeric peptide can be completely inactive.'),
              mech('racemisation'),
              co('summary', 'The four levers', '<ol><li><strong>Base.</strong> Less of it, and weaker. DIC/Oxyma uses none.</li><li><strong>Time.</strong> Pre-activate for 1&ndash;2 min, not 10.</li><li><strong>Temperature.</strong> Room temperature or below for Cys and His; be careful with microwave protocols for those two residues.</li><li><strong>Additive.</strong> HOAt or Oxyma, always.</li></ol>'),
              quiz('Which of these is most likely to racemise?',
                ['Coupling Fmoc-Ala-OH with HBTU for 30 min', 'Coupling a protected peptide fragment at its C-terminal His with HATU and 10 eq DIPEA',
                  'Removing Fmoc with piperidine'],
                1, 'A fragment presents an acyl group on the nitrogen next to the activated carbonyl, so it forms the oxazolone easily; histidine is the worst residue for epimerisation; and a large excess of base makes it worse. Fragment couplings are done at Gly or Pro for exactly this reason.'),
              check('Before you move on', ['I can draw the oxazolone and explain why C4-H is acidic', 'I know the four things I would change to suppress it'])
            ]
          },
          {
            id: 'mech-aspartimide',
            title: 'Aspartimide',
            blocks: [
              p('The commonest sequence-specific problem in Fmoc chemistry, and the one you should check for before you start a synthesis: look for Asp-Gly, and then for Asp-Asn, Asp-Ser, Asp-Thr and Asn-Gly.'),
              mech('aspartimide'),
              co('mistake', 'Why it is worse in Fmoc chemistry', 'Every cycle exposes the peptide to piperidine, and every exposure is another chance to cyclise. The damage therefore grows with the number of residues added <em>after</em> the aspartate. An Asp near the C-terminus of a 30-mer sees the base thirty times.'),
              quiz('Which change would you make first for a peptide containing Asp-Gly?',
                ['Use Fmoc-Asp(OMpe)-OH, or the Fmoc-Asp(OtBu)-(Dmb)Gly-OH dipeptide', 'Couple for longer', 'Use more DIPEA'],
                0, 'Both work on the mechanism directly: OMpe is a more hindered ester that the amide nitrogen cannot reach as easily, and Dmb protects the backbone nitrogen so there is nothing to attack with. Adding Oxyma to the piperidine solution helps too.'),
              check('Before you move on', ['I check every new sequence for Asp-Gly before ordering', 'I know the three standard fixes'])
            ]
          },
          {
            id: 'mech-dkp',
            title: 'Diketopiperazine',
            blocks: [
              p('A one-step loss of your first two residues, at exactly one moment in the synthesis. If a synthesis gives almost no material and the sequence has Pro or Gly in position 2, this is the first thing to suspect.'),
              mech('dkp'),
              check('Before you move on', ['I know when in a synthesis DKP can happen, and when it cannot', 'I know which resin suppresses it'])
            ]
          },
          {
            id: 'other-side-reactions',
            title: 'The rest of the list',
            blocks: [
              p('Keep this table beside the LC-MS. Most unexplained peaks in a crude peptide are in it.'),
              table(['Mass shift', 'What it is', 'Why, and what to do'], [
                ['+16', 'Methionine sulfoxide', 'Air oxidation. Degas solvents, add EDT to the cleavage, do not leave the crude standing. Reducible with NH<sub>4</sub>I or TCEP.'],
                ['+42', 'Acetylation', 'Intended if you capped the N-terminus; unintended if acetic anhydride got onto a side chain.'],
                ['+56', 'tert-Butyl adduct', 'A cation from tBu or Boc caught by Trp, Tyr, Met or Cys. More scavenger, shorter cleavage.'],
                ['+67', 'Piperidide', 'Aspartimide opened by piperidine. See the aspartimide lesson.'],
                ['+99', 'Guanidinylation', 'A uronium reagent met your free amine. Always pre-activate; or use PyBOP.'],
                ['+222', 'Fmoc still attached', 'A deprotection failed, or you cleaved before the final Fmoc removal.'],
                ['+252', 'Pbf still on an arginine', 'Cleavage too short. Resubject the crude to fresh cocktail.'],
                ['&minus;17', 'Pyroglutamate', 'An N-terminal Gln (or Glu) cyclising. Acetylate the N-terminus, or keep the crude cold and neutral.'],
                ['&minus;18', 'Dehydration', 'Unprotected Asn/Gln going to the nitrile during activation, or an Asp/Ser condensation. Use Trt-protected blocks.'],
                ['&minus;2, or double the mass &minus;2', 'Disulfide', 'Intramolecular or dimeric. Expected if you have two Cys; otherwise keep the crude reduced.'],
                ['&minus;1 residue', 'Deletion', 'A coupling failed and the chain continued. Cap next time so it shows as a truncation instead.']
              ]),
              sub('Two more worth knowing'),
              ul([
                '<strong>Arginine &delta;-lactam.</strong> On activation, the guanidine nitrogen can attack the activated carbonyl of the same residue and form a five-membered lactam, which is unreactive. It is the reason arginine couplings are sometimes doubled.',
                '<strong>Over-acylation of serine and threonine.</strong> If the tBu ether has been lost (for example by an accidental acid exposure), the free hydroxyl is acylated and you get a branch. Any unexplained +residue mass should make you think of this.'
              ]),
              check('Before you move on', ['I can identify the common mass shifts without looking them up', 'I know which of them are preventable and how'])
            ]
          }
        ]
      },

      /* ======================================================= 6. in the lab */
      {
        id: 'lab',
        title: 'Running a synthesis',
        lessons: [
          {
            id: 'planning',
            title: 'Planning and weighing out',
            blocks: [
              p('Before you touch the resin: read the sequence for trouble, decide the resin and protecting groups, and work out every quantity. Ten minutes here saves a week.'),
              co('practice', 'The pre-flight check', '<ol><li>Does the sequence contain Asp-Gly, Asn-Gly, or Asp followed by Ser/Thr/Asn? Order Asp(OMpe) or a Dmb dipeptide.</li><li>Is there Pro or Gly at position 2? Use 2-chlorotrityl resin.</li><li>Are there runs of &beta;-branched or hydrophobic residues? Plan pseudoprolines and a low-loading resin.</li><li>Is the C-terminus an acid or an amide? That chooses the resin.</li><li>Does anything need to be modified on resin? That chooses the orthogonal group.</li><li>How many arginines? That sets the cleavage time.</li></ol>'),
              widget('sppscalc'),
              check('Before you move on', ['I have done the pre-flight check for my own sequence', 'My notebook has the quantities worked out before I start'])
            ]
          },
          {
            id: 'monitoring',
            title: 'Knowing whether a step worked',
            blocks: [
              p('You cannot take a TLC of a resin. These are the tests that tell you where you are.'),
              table(['Test', 'What it detects', 'How to read it'], [
                ['Kaiser (ninhydrin)', 'free primary amine', 'Deep blue beads and solution: free amine present. After a coupling that means failure; after a deprotection it means success.'],
                ['Chloranil / acetaldehyde', 'free secondary amine', 'Use after proline, where Kaiser is blind. Blue-green beads mean free amine.'],
                ['TNBS', 'free primary amine', 'Orange-red beads. An alternative to Kaiser, gentler on the resin.'],
                ['Fmoc UV at 301 nm', 'how much Fmoc came off', 'Quantitative. Used by synthesisers to report each cycle, and the standard way to measure resin loading.'],
                ['Test cleavage + LC-MS', 'the actual molecule', 'The only test that tells you the truth. Take a few mg of resin, cleave for 1&ndash;2 h, and run it. Do this at the halfway point of any long synthesis.']
              ]),
              co('mistake', 'The trap in the Kaiser test', 'It is qualitative, and it is reading a very small amount of amine. Faint blue after a coupling can mean 2% failure &ndash; which over fifteen more residues is a serious impurity. When in doubt, double couple; it costs an hour and an amino acid.'),
              quiz('After coupling onto a proline residue your Kaiser test is colourless. What do you conclude?',
                ['The coupling worked', 'Nothing &ndash; run a chloranil test instead', 'The resin is dead'],
                1, 'Kaiser detects primary amines only. Proline&rsquo;s secondary amine does not give the colour whether or not it coupled.'),
              check('Before you move on', ['I know which test to use after proline', 'I plan a test cleavage into any synthesis longer than about 15 residues'])
            ]
          },
          {
            id: 'difficult-sequences',
            title: 'Difficult sequences',
            blocks: [
              p('Around residue 8 to 15, some syntheses simply stop working: couplings become sluggish, the Kaiser test stays blue, the beads clump and shrink. This is aggregation &ndash; the growing chains hydrogen-bond to each other as &beta;-sheets and the reagents cannot reach them. It is a physical problem, not a reactivity problem, so reagent strength alone will not fix it.'),
              sub('What actually helps'),
              ol([
                '<strong>Lower loading.</strong> 0.2&ndash;0.4 mmol/g. Space the chains out.',
                '<strong>Pseudoproline dipeptides.</strong> Fmoc-Xaa-Ser(&Psi;<sup>Me,Me</sup>pro)-OH or the Thr version. The ring forces a kink that breaks the sheet, and reverts to plain Ser or Thr on TFA cleavage. The single most effective fix, placed every 6&ndash;8 residues.',
                '<strong>Backbone protection.</strong> Hmb or Dmb on a backbone nitrogen does the same job and doubles as aspartimide protection.',
                '<strong>Better solvation.</strong> PEG-based resin, or DMF/DMSO mixtures, or adding a chaotrope.',
                '<strong>Heat.</strong> Microwave or a heated block at 50&ndash;75 &deg;C speeds difficult couplings dramatically. Avoid for Cys and His (racemisation) and for Asp-Gly (aspartimide).',
                '<strong>Double couplings and capping.</strong> Not a cure, but it keeps the failures separable.'
              ]),
              co('note', 'Recognising it early', 'The warning signs are a sudden drop in the 301 nm Fmoc readings, beads that shrink or clump, and a coupling that was fine at residue 9 and sluggish at residue 11. If you see them, change the chemistry at once rather than pushing on and hoping.'),
              quiz('A 24-mer stalls at residue 13 with persistent blue Kaiser tests. Which single change is most likely to rescue it?',
                ['Use 10 equivalents instead of 5', 'Insert a pseudoproline dipeptide a few residues back and restart from a lower-loading resin',
                  'Cleave and purify what you have'],
                1, 'Aggregation is about access, not concentration. More equivalents of a reagent that cannot reach the chain changes nothing; breaking up the sheet does.'),
              check('Before you move on', ['I can recognise aggregation from the symptoms', 'I know what a pseudoproline is and where to put one'])
            ]
          }
        ]
      },

      /* ======================================================= 7. analysis */
      {
        id: 'analysis',
        title: 'Analysis, purification and troubleshooting',
        lessons: [
          {
            id: 'lcms',
            title: 'Reading the LC-MS',
            blocks: [
              p('Electrospray gives multiply charged ions, so a peptide appears as a family of peaks rather than one. Each basic site can carry a proton: a peptide with three arginines will typically show [M+2H]<sup>2+</sup> and [M+3H]<sup>3+</sup> more strongly than the singly charged ion.'),
              widget('pepmass'),
              co('practice', 'How to look at a crude trace', '<ol><li>Find your mass first. Check every charge state, not just +1.</li><li>Then look at the differences between the other peaks and yours, and match them against the mass-shift table.</li><li>Only then look at the UV trace, and ask whether the biggest peak is actually your product &ndash; a Trp-containing impurity can dominate at 280 nm.</li><li>Remember that two peaks of identical mass usually means stereochemistry or an &alpha;/&beta; isomer, not an instrument artefact.</li></ol>'),
              check('Before you move on', ['I can calculate a peptide&rsquo;s monoisotopic mass and its charge states', 'I know what to do when the mass is right but there are two peaks'])
            ]
          },
          {
            id: 'purification',
            title: 'Purification and handling',
            blocks: [
              p('Crude peptide is purified by reversed-phase HPLC, almost always with 0.1% TFA in water and acetonitrile. TFA is there as an ion-pairing agent: it masks the positive charges and sharpens the peaks.'),
              ul([
                '<strong>Column.</strong> C18 for most peptides; C4 or C8 for long or very hydrophobic ones, which can stick irreversibly to C18.',
                '<strong>Gradient.</strong> Start shallow around the elution point found by analytical LC. Peptides elute over a narrow window, so a 1%/min gradient resolves far better than a fast one.',
                '<strong>Dissolving the crude.</strong> Water with a little acetonitrile; if it will not dissolve, a drop of DMSO or a trace of acid or base, depending on the pI. Filter before injecting.',
                '<strong>Collecting.</strong> Freeze-dry the fractions promptly. Peptides in acidic acetonitrile left at room temperature will oxidise and epimerise.',
                '<strong>Counterion.</strong> The product is a TFA salt. For cell work, exchange to acetate or hydrochloride, and remember that the salt is part of the weight when you make a stock solution.'
              ]),
              co('mistake', 'Where material actually goes missing', 'Not usually on the column. It is lost by sticking to plastic tubes, by precipitating when a DMSO stock is diluted into buffer, and by being weighed as a salt and assumed to be pure peptide. Quantify by UV at 280 nm when there is a Trp or Tyr, rather than by mass on a balance.'),
              check('Before you move on', ['I know why TFA is in the HPLC solvent', 'I know how to quantify a peptide properly'])
            ]
          },
          {
            id: 'troubleshooting',
            title: 'Troubleshooting practice',
            blocks: [
              p('Nine situations from real syntheses. Work through them now, and come back when something has gone wrong.'),
              widget('sppstriage'),
              check('Before you move on', ['I scored at least 7 of 9', 'I know where to look up the ones I got wrong'])
            ]
          }
        ]
      },

      /* ======================================================= 8. reference */
      {
        id: 'reference',
        title: 'Reference',
        lessons: [
          {
            id: 'cheat-sheet',
            title: 'Cheat sheet',
            blocks: [
              sub('The cycle'),
              table(['Step', 'Conditions'], [
                ['Swell', 'DMF or NBP, 30 min'],
                ['Fmoc removal', '20% piperidine in DMF, 2 &times; 5 min'],
                ['Wash', 'DMF, 5 &times;'],
                ['Couple', '4 eq Fmoc-AA, 3.8 eq HBTU, 8 eq DIPEA, 30&ndash;60 min (or 4 eq each DIC and Oxyma, no base)'],
                ['Wash', 'DMF, 5 &times;'],
                ['Cap (optional)', 'Ac<sub>2</sub>O / DIPEA in DMF, 10 min'],
                ['Final wash', 'DMF, then DCM, then dry'],
                ['Cleave', '95:2.5:2.5 TFA/TIPS/water, 2&ndash;3 h; longer with several Arg'],
                ['Work up', 'cold ether, centrifuge, wash, freeze-dry']
              ]),
              sub('Default building blocks'),
              p('<code>Arg(Pbf)</code> &middot; <code>Asn(Trt)</code> &middot; <code>Asp(OtBu)</code> or <code>Asp(OMpe)</code> &middot; <code>Cys(Trt)</code> &middot; <code>Gln(Trt)</code> &middot; <code>Glu(OtBu)</code> &middot; <code>His(Trt)</code> &middot; <code>Lys(Boc)</code> &middot; <code>Ser(tBu)</code> &middot; <code>Thr(tBu)</code> &middot; <code>Trp(Boc)</code> &middot; <code>Tyr(tBu)</code>. Everything else needs no side-chain group.'),
              sub('Orthogonal handles'),
              p('<code>Lys(Mtt)</code> 1% TFA/DCM &middot; <code>Lys(Dde)</code> or <code>Lys(ivDde)</code> 2&ndash;4% hydrazine &middot; <code>Lys(Alloc)</code> and <code>Asp(OAll)</code> Pd(PPh<sub>3</sub>)<sub>4</sub>/PhSiH<sub>3</sub> &middot; <code>Cys(Acm)</code> I<sub>2</sub> &middot; <code>Cys(StBu)</code> or <code>Cys(SIT)</code> reduction &middot; 2-chlorotrityl resin 1&ndash;2% TFA/DCM.'),
              sub('Mass shifts'),
              p('+16 Met oxide &middot; +42 acetyl &middot; +56 tBu adduct &middot; +67 piperidide (aspartimide) &middot; +99 guanidinylation &middot; +222 Fmoc &middot; +252 Pbf &middot; &minus;17 pyroglutamate &middot; &minus;18 dehydration &middot; &minus;2 disulfide.'),
              sub('Red flags in a sequence'),
              p('Asp-Gly (aspartimide) &middot; Pro or Gly at position 2 (DKP) &middot; Cys or His (racemisation) &middot; three or more Arg (long cleavage, Trp alkylation) &middot; runs of Val/Ile/Leu/Ala (aggregation) &middot; N-terminal Gln (pyroglutamate).'),
              co('summary', 'The three questions to ask about any step', '<ol><li>What is the electrophile, and what made it electrophilic?</li><li>What else in the molecule could attack it?</li><li>What is the leaving group, and where does it go?</li></ol>Almost every side reaction in this course is the answer to question 2.')
            ]
          },
          {
            id: 'further',
            title: 'Where to go next',
            blocks: [
              p('Reading, in the order that is actually useful:'),
              ul([
                '<strong>Chan &amp; White, <em>Fmoc Solid Phase Peptide Synthesis: A Practical Approach</em>.</strong> The procedures book. Everything in the lab manual traces back to it.',
                '<strong>Isidro-Llobet, &Aacute;lvarez &amp; Albericio, &ldquo;Amino acid-protecting groups&rdquo;, <em>Chem. Rev.</em> 2009, 109, 2455.</strong> The protecting-group reference.',
                '<strong>The group&rsquo;s own papers.</strong> Sustainable SPPS and post-linear modification in NBP (<a href="https://doi.org/10.1039/d5ob01890k">DOI 10.1039/d5ob01890k</a>); on-resin macrocyclisation and late-stage functionalisation with 5-iodotriazoles (<a href="https://doi.org/10.1021/acs.orglett.5c03507">DOI 10.1021/acs.orglett.5c03507</a>); diyne-girder stapled p53 peptides for MDM2 (<a href="https://doi.org/10.1039/d4cb00288a">DOI 10.1039/d4cb00288a</a>). Reading these three tells you what the group actually does with the chemistry in this course.'
              ]),
              p('Other courses in this hub: <a href="#/woody/overview">Using Woody</a> for the group&rsquo;s compute server, <a href="#/python/overview">Python for Chemists</a> for automating your analysis, and <a href="#/af3/overview">AlphaFold3</a> or <a href="#/boltz/overview">Boltz-2</a> for modelling the peptides you make.'),
              co('todo', 'Lab-specific details to add', 'Where the resins and amino acids are kept, which synthesiser the group uses and its protocol names, the local HPLC methods, and the group&rsquo;s own risk assessments. Ask your supervisor, then add them to this lesson so the next person does not have to.')
            ]
          }
        ]
      }
    ]
  });
})();
