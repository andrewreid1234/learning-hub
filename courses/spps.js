/* Solid phase peptide synthesis: the chemistry an undergraduate joining the group needs.
 * Written as a reference, not a textbook: the interactive mechanisms and the lookup widgets
 * carry the content, and the text is kept short on purpose. Chemistry checked against standard
 * Fmoc/tBu practice; group examples are from published work only (this repository is public). */
(function () {
  'use strict';
  var p = function (html) { return { t: 'p', html: html }; };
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
    minutes: 105,
    blurb: 'Draw the arrows yourself: eight mechanisms from the lab, plus protecting-group strategy, side reactions, troubleshooting and a peptide-mass calculator. For undergraduates joining the group, and a reference once you are running your own syntheses.',
    modules: [

      /* ======================================================= 1. peptides and amino acids */
      {
        id: 'background',
        title: 'Peptides and amino acids',
        lessons: [
          {
            id: 'what-is-a-peptide',
            title: 'Peptides, and the direction you build them',
            blocks: [
              p('A peptide is a short chain of amino acids joined by amide bonds. The whole of this course is about making that one bond, over and over, in a controlled order, without damaging anything else.'),
              ul([
                'Sequences are written <strong>N-terminus first</strong>: <code>LFTRRSLDSPAAR</code> starts with Leu and ends with Arg.',
                'Synthesis runs the <strong>other way</strong>. The C-terminal residue goes on the resin first, and each new residue is coupled to the free N-terminus.',
                '<code>Ac-</code> means an acetylated N-terminus; <code>-NH<sub>2</sub></code> means a C-terminal amide, which needs a Rink amide resin.',
                'Positions in a staple or bridge are quoted as <em>i</em> and <em>i</em>+4 or <em>i</em>+7: one or two turns of an &alpha;-helix apart.'
              ]),
              p('Peptides bind large, flat protein surfaces that small molecules cannot, and every atom can be changed by chemistry. The costs are proteolysis, fast clearance and poor permeability &ndash; most of the group&rsquo;s chemistry (stapling, macrocyclisation, non-natural residues) exists to fix one of those.'),
              quiz('You are asked to make Ac-WKKLFTR-NH<sub>2</sub>. Which residue goes on the resin first?',
                ['Trp, because it is written first', 'Arg, because synthesis runs C to N', 'Whichever is cheapest'],
                1, 'Arg goes on first and Trp is coupled last, after which the N-terminus is acetylated. The -NH<sub>2</sub> tells you to use a Rink amide resin.')
            ]
          },
          {
            id: 'amino-acids',
            title: 'The twenty residues, as reagents',
            blocks: [
              p('You handle these as Fmoc-protected building blocks, not as the free amino acids of a textbook. What matters is what protects the side chain, what the residue does to a coupling, and what it does to your analysis.'),
              widget('aminoacids'),
              p('All twenty are used as the <strong>L</strong> enantiomer unless you deliberately buy a D-residue; keeping that configuration through every activation is the subject of the racemisation lesson. The group also uses azido, alkynyl, alkenyl, N-methylated and &beta;-amino acids: same chemistry, more expensive, so longer couplings and fewer equivalents.'),
              quiz('Why Fmoc-Asn(Trt)-OH rather than plain Fmoc-Asn-OH?',
                ['It is cheaper', 'The unprotected side-chain amide dehydrates to a nitrile during activation', 'Only for solubility'],
                1, 'The coupling reagent dehydrates an unprotected primary amide to the nitrile. Trt prevents it, and helps solubility. The same goes for glutamine.')
            ]
          },
          {
            id: 'charge-and-shape',
            title: 'Charge and shape',
            blocks: [
              p('Which groups are charged decides solubility, HPLC behaviour and the charge states you see by mass spectrometry.'),
              table(['Group', 'pK<sub>a</sub>', 'At pH 7'], [
                ['C-terminal COOH', '2.3', 'negative'],
                ['Asp / Glu', '3.9 / 4.3', 'negative'],
                ['His', '6.0', 'partly positive &ndash; the only residue that switches near physiological pH'],
                ['Cys', '8.3', 'mostly neutral; the thiolate is the reactive form'],
                ['N-terminal NH<sub>2</sub>', '9.0', 'positive'],
                ['Tyr', '10.1', 'neutral'],
                ['Lys / Arg', '10.5 / 12.5', 'positive']
              ]),
              co('practice', 'Rules of thumb', 'A peptide is least soluble at its pI, so move the pH away from it, not towards it. After HPLC your peptide is a <strong>TFA salt</strong>: each basic residue carries a trifluoroacetate, which adds to the weight you measure and can be toxic in cell assays.'),
              sub('Shape'),
              p('A short peptide in water is mostly disordered, and pays an entropic price to fold into the shape that binds. An &alpha;-helix has 3.6 residues per turn, which is why <em>i</em>, <em>i</em>+4 and <em>i</em>, <em>i</em>+7 are the staple spacings. &beta;-sheet is the enemy on resin: growing chains sheet with each other and reagents cannot get in. Pro and Gly promote turns &ndash; useful in a macrocycle, and the cause of diketopiperazine.'),
              p('Constraining a peptide pre-pays that entropic cost. The group&rsquo;s diyne-girder p53 staples gave nanomolar MDM2 affinity with about 100-fold selectivity over MDMX (<a href="https://doi.org/10.1039/d4cb00288a">10.1039/d4cb00288a</a>); circular dichroism, with minima at 208 and 222 nm, is how you check it worked.'),
              check('Before you move on', ['I can estimate a peptide&rsquo;s net charge at pH 7', 'I know why staples are placed at <em>i</em>, <em>i</em>+4 or <em>i</em>, <em>i</em>+7'])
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
            title: 'The bargain solid phase makes',
            blocks: [
              p('Making a peptide in solution means purifying after every bond. Merrifield&rsquo;s idea was to anchor the chain to an insoluble bead, so that purification becomes filtration and washing. That has two consequences, and they explain nearly everything else:'),
              ol([
                '<strong>You can use a large excess.</strong> Nothing is stoichiometric; couplings run with 3&ndash;5 equivalents because the rest is washed away.',
                '<strong>You cannot purify the intermediate.</strong> Every failure stays attached until the end, so each step has to be driven to completion rather than to a good yield.'
              ]),
              co('summary', 'The arithmetic', 'Crude purity &asymp; (per-step yield)<sup>steps</sup>. At 99% per coupling a 20-mer is 0.99<sup>19</sup> &asymp; 83% full length; at 95% it is 38%. That is why a chemist spends an hour moving 97% to 99.5%.'),
              quiz('Why not simply run every coupling for three hours?',
                ['You can, time is free', 'The activated species is what racemises and rearranges, so long exposure does its own damage', 'The resin dissolves'],
                1, 'Two short couplings with fresh reagent beat one very long one.')
            ]
          },
          {
            id: 'resins',
            title: 'Resins, linkers and loading',
            blocks: [
              p('The solid phase is not a surface. A 1% divinylbenzene-crosslinked polystyrene bead swells several-fold in DMF or DCM into a gel, and most of your peptide is <em>inside</em> it. A solvent that does not swell the bead stops the reaction.'),
              table(['Resin', 'Use it for', 'Notes'], [
                ['Polystyrene (1% DVB)', 'almost everything', 'Swells in DMF, NBP, DCM, NMP; not in water, methanol or ether.'],
                ['PEG-based (TentaGel, ChemMatrix)', 'long, aggregating, hydrophobic sequences', 'Swells in water too; better solvation; lower loading and more expensive.'],
                ['Rink amide', 'C-terminal amide', 'Cleaved by 95% TFA.'],
                ['Wang', 'C-terminal acid', 'Cheap, but loading needs activation and can racemise the first residue.'],
                ['2-chlorotrityl chloride', 'acids, protected fragments, cyclic peptides', 'Loaded with DIPEA alone. Cleaved by 1&ndash;2% TFA with side chains intact; suppresses DKP.']
              ]),
              p('<strong>Loading</strong> is attachment points per gram (mmol/g). It is on the bottle for a pre-loaded resin; if you load it yourself, measure it by treating a weighed dry sample with piperidine and reading the dibenzofulvene adduct at 301 nm (&epsilon; &asymp; 7800 M<sup>&minus;1</sup> cm<sup>&minus;1</sup>).'),
              co('practice', 'Deliberately under-load', 'For a long or hydrophobic peptide use 0.2&ndash;0.4 mmol/g rather than 0.8. Chains further apart aggregate less, and aggregation is the usual reason a synthesis fails after residue ten.'),
              mech('loading'),
              quiz('You need a fully side-chain-protected peptide to cyclise head to tail. Which resin?',
                ['Rink amide', 'Wang', '2-chlorotrityl chloride'],
                2, 'Only the trityl linker comes off in 1&ndash;2% TFA, leaving tBu, Boc and Pbf in place. Rink and Wang both need 95% TFA.')
            ]
          },
          {
            id: 'the-cycle',
            title: 'The cycle you will run',
            blocks: [
              p('A synthesis is this loop, once per residue, then a cleavage. Click through it before your first day at the bench, and again when something has gone wrong.'),
              widget('cycle'),
              co('safety', 'Before you touch any of it', '<strong>TFA</strong> causes severe burns and permeates nitrile gloves. <strong>DMF and NMP</strong> are reproductive toxins absorbed through skin &ndash; hence the group&rsquo;s work on NBP. <strong>Piperidine</strong> is a controlled precursor and is logged. <strong>EDT</strong> stinks: keep it contained and quench the waste with bleach. <strong>Hydrazine</strong> is toxic; <strong>Pd(PPh<sub>3</sub>)<sub>4</sub></strong> work is under argon. Always follow the group&rsquo;s own risk assessment for the procedure you are running &ndash; nothing here replaces it.'),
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
            title: 'Temporary, permanent, orthogonal',
            blocks: [
              p('Fmoc SPPS splits protection into two jobs: the <strong>temporary</strong> Fmoc on the &alpha;-amine, removed once per cycle by base, and the <strong>permanent</strong> side-chain groups (tBu, Boc, Trt, Pbf), removed together by acid at the end. The pair works because base and acid are chemically different conditions. That is orthogonality: each group comes off under conditions that leave the other untouched, in either order.'),
              co('note', 'Orthogonal, or just different?', 'Mtt needs 1% TFA and tBu needs 95%: both acid-labile, so they are <em>quasi-orthogonal</em> &ndash; separated by rate, not by mechanism. A quasi-orthogonal removal has to be checked by LC-MS because it can creep; a genuinely orthogonal one (hydrazine, palladium) can be pushed to completion safely.'),
              p('A third, orthogonal group on one residue (Dde, Alloc, Mtt, Acm) is what lets you do chemistry on a single side chain while the peptide is still on the resin &ndash; the step from making peptides to making the modified peptides this group works on.'),
              quiz('Why is Fmoc/tBu orthogonal while Boc/benzyl is not?',
                ['Fmoc is bigger', 'Fmoc comes off with base and tBu with acid; Boc and benzyl both need acid, differing only in strength', 'Boc/benzyl needs no protection'],
                1, 'Boc chemistry removes Boc with TFA and benzyl groups with HF: a difference of degree, not of kind, and it needs HF handling.')
            ]
          },
          {
            id: 'the-groups',
            title: 'The groups themselves',
            blocks: [
              p('The reference table, and the checker that answers the question you will actually ask: <em>if I remove this, does that survive?</em>'),
              widget('pgroups'),
              co('practice', 'Reading a name', 'Fmoc-Lys(Dde)-OH: Fmoc on the &alpha;-amine, Dde on the side chain, free acid for coupling. Anything in brackets is the side-chain group; no bracket means the side chain needs none.')
            ]
          },
          {
            id: 'strategy',
            title: 'Choosing a strategy',
            blocks: [
              p('Protecting groups are chosen by working backwards from the molecule you want, before you order anything.'),
              widget('strategy'),
              co('note', 'A worked example from the group', 'The 5-iodotriazole atosiban mimetics are made entirely on resin: a standard Fmoc/tBu chain, an azide and an alkyne on the two partners, CuAAC to close the macrocycle, then Suzuki arylation of the 5-iodotriazole &ndash; which is how the fluorescent and biotinylated analogues come from one resin-bound intermediate (<a href="https://doi.org/10.1021/acs.orglett.5c03507">10.1021/acs.orglett.5c03507</a>).'),
              quiz('You want a fluorophore on one of three lysines. What do you order?',
                ['Fmoc-Lys(Boc)-OH for all three', 'Boc for two, Mtt or Dde for the one to be labelled', 'Dde for all three'],
                1, 'The labelled lysine needs a group you can remove on its own: Mtt (1% TFA) or Dde (hydrazine), with Boc on the others.'),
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
              p('Draw the arrows yourself: click where the electrons come from, then where they go. Almost every Fmoc-specific side reaction &ndash; aspartimide, diketopiperazine, the UV monitoring on a synthesiser &ndash; follows from the details of this one mechanism.'),
              mech('fmoc'),
              co('practice', 'At the bench', '20% piperidine in DMF, 2 &times; 5 min. Variants: 20% 4-methylpiperidine (not a controlled precursor), piperazine with a little DBU, or 2% DBU + 2% piperidine on a synthesiser. For an aspartimide-prone sequence, add 0.1 M Oxyma to the piperidine.'),
              quiz('Why two short treatments rather than one long one?',
                ['Convenience', 'Deprotection is fast and the side reactions are slow, so you want the least total time in base', 'Piperidine is expensive'],
                1, 'The first treatment does most of the work; the second finishes the slow chains without giving aspartimide and DKP extra time.')
            ]
          },
          {
            id: 'mech-coupling',
            title: 'Activation and coupling',
            blocks: [
              p('An amine and an acid form a salt, not an amide. Every coupling reagent exists to make the carbonyl electrophilic enough to be attacked, while leaking as little energy as possible into side reactions.'),
              mech('coupling'),
              table(['Reagent', 'Releases', 'Use it for'], [
                ['HBTU / HCTU', 'HOBt / 6-Cl-HOBt', 'routine couplings'],
                ['HATU', 'HOAt', 'hindered residues, cyclisations'],
                ['COMU', 'Oxyma', 'as good as HATU, no explosive benzotriazole, colour change on activation'],
                ['PyBOP / PyAOP', 'HOBt / HOAt', 'phosphonium: cannot guanidinylate your amine, so preferred for slow cyclisations'],
                ['DIC + Oxyma', 'Oxyma', 'automated and green synthesis, and Cys and His (no tertiary base)']
              ]),
              co('mistake', 'Order of addition', 'Pre-mix acid, reagent and base for a minute or two, then add that to the resin. A uronium reagent that meets your free amine first caps it as a tetramethylguanidine (+99 Da), and that chain is finished.'),
              quiz('How would you couple Fmoc-Cys(Trt)-OH?',
                ['HATU with 10 eq DIPEA for an hour', 'DIC/Oxyma, no tertiary base, short pre-activation', 'HBTU with DBU'],
                1, 'Base is what racemises cysteine, and DIC/Oxyma needs none.')
            ]
          },
          {
            id: 'mech-carbodiimide',
            title: 'Carbodiimides, Oxyma and greener solvents',
            blocks: [
              p('Older, cheaper and &ndash; with the additive &ndash; just as good. This is the route in most synthesisers, and in the group&rsquo;s work on replacing DMF.'),
              mech('carbodiimide'),
              co('note', 'Why the solvent is a research question', 'SPPS uses enormous volumes of solvent, mostly for washing, and DMF is a reproductive toxin under REACH restriction. NBP swells resin and dissolves reagents well enough to replace it, including for the steps <em>after</em> the linear chain: selective removal of Cys(SIT), Cys(Acm), Cys(Trt) and Lys(Dde), on-resin disulfide and triazole formation, and N-terminal acetylation, with SIT removal at 92% conversion in a single 4-hour treatment (<a href="https://doi.org/10.1039/d5ob01890k">Malone et al., Org. Biomol. Chem. 2026</a>).'),
              quiz('What does Oxyma (or HOBt) do in a DIC coupling?',
                ['Acts as the base', 'Traps the O-acylisourea as a tamer active ester, suppressing racemisation and N-acylurea', 'Dissolves the resin'],
                1, 'Without the additive you get epimerisation and the dead-end N-acylurea.')
            ]
          },
          {
            id: 'mech-cleavage',
            title: 'Cleavage, deprotection and scavengers',
            blocks: [
              p('The last chemical step cuts the peptide off the linker and strips every side-chain group at once. Both happen by the same ionisation, and both generate cations that will attack your peptide if you let them.'),
              mech('cleavage'),
              widget('cocktail'),
              co('practice', 'Doing it properly', 'About 10 mL of cocktail per gram of resin, prepared fresh. Agitate 2&ndash;3 h, filter off the resin, rinse it with a little neat TFA, blow down under nitrogen, then add dropwise to at least ten volumes of ice-cold diethyl ether. Centrifuge, wash the pellet twice with cold ether, dissolve and freeze-dry.'),
              quiz('Your peptide has two Trp, one Met and three Arg. The biggest risk?',
                ['Not enough acid to cleave the linker', 'Cations from Pbf and tBu alkylating Trp during the long cleavage that three Arg require', 'The peptide not precipitating'],
                1, 'That is the case for a scavenger-rich cocktail with EDT and thioanisole.'),
              check('Before you move on', ['I can draw all four of these mechanisms unaided', 'I can choose a cleavage cocktail from a sequence'])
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
              p('The side reaction you cannot see: the epimer has your peptide&rsquo;s mass, so only chromatography or chiral analysis finds it &ndash; and it can be completely inactive.'),
              mech('racemisation'),
              co('summary', 'The four levers', 'Less base, and weaker (DIC/Oxyma uses none). Pre-activate 1&ndash;2 min, not 10. Room temperature or below for Cys and His, microwave protocols included. HOAt or Oxyma, always.'),
              quiz('Which is most likely to racemise?',
                ['Fmoc-Ala-OH with HBTU for 30 min', 'A protected fragment activated at its C-terminal His with HATU and 10 eq DIPEA', 'Fmoc removal with piperidine'],
                1, 'A fragment has an acyl group on the nitrogen next to the activated carbonyl, so the oxazolone forms easily; His is the worst residue; and excess base makes it worse. Fragment couplings are done at Gly or Pro for this reason.')
            ]
          },
          {
            id: 'mech-aspartimide',
            title: 'Aspartimide',
            blocks: [
              p('The commonest sequence-specific problem in Fmoc chemistry. Check every new sequence for Asp-Gly, then Asp-Asn, Asp-Ser, Asp-Thr and Asn-Gly.'),
              mech('aspartimide'),
              co('mistake', 'Why it is worse in Fmoc chemistry', 'Every cycle exposes the peptide to piperidine, so the damage grows with the number of residues added <em>after</em> the aspartate. An Asp near the C-terminus of a 30-mer sees the base thirty times.'),
              quiz('First change for a peptide containing Asp-Gly?',
                ['Fmoc-Asp(OMpe)-OH, or the Fmoc-Asp(OtBu)-(Dmb)Gly-OH dipeptide', 'Couple for longer', 'More DIPEA'],
                0, 'Both act on the mechanism: OMpe is too hindered for the amide nitrogen to reach, and Dmb protects the nitrogen that would attack. Oxyma in the piperidine helps too.')
            ]
          },
          {
            id: 'mech-dkp',
            title: 'Diketopiperazine',
            blocks: [
              p('A one-step loss of your first two residues, at exactly one moment in the synthesis. If a synthesis gives almost nothing and the sequence has Pro or Gly at position 2, suspect this first.'),
              mech('dkp')
            ]
          },
          {
            id: 'other-side-reactions',
            title: 'The rest of the list',
            blocks: [
              p('Keep this beside the LC-MS. Most unexplained peaks in a crude peptide are here.'),
              table(['Shift', 'What it is', 'Why, and what to do'], [
                ['+16', 'Met sulfoxide', 'Air oxidation. Degas, add EDT, do not leave the crude standing. Reducible with NH<sub>4</sub>I or TCEP.'],
                ['+42', 'Acetylation', 'Intended if you capped the N-terminus; otherwise acetic anhydride reached a side chain.'],
                ['+56', 'tert-Butyl adduct', 'A cation caught by Trp, Tyr, Met or Cys. More scavenger, shorter cleavage.'],
                ['+67', 'Piperidide', 'Aspartimide opened by piperidine.'],
                ['+99', 'Guanidinylation', 'A uronium reagent met your free amine. Pre-activate, or use PyBOP.'],
                ['+222', 'Fmoc still on', 'A deprotection failed, or you cleaved before the last one.'],
                ['+252', 'Pbf still on', 'Cleavage too short. Resubject the crude to fresh cocktail.'],
                ['&minus;17', 'Pyroglutamate', 'An N-terminal Gln cyclising. Acetylate the N-terminus, keep the crude cold.'],
                ['&minus;18', 'Dehydration', 'Unprotected Asn/Gln going to the nitrile on activation. Use the Trt blocks.'],
                ['&minus;2', 'Disulfide', 'Intramolecular; or roughly double the mass for a dimer.'],
                ['&minus;1 residue', 'Deletion', 'A coupling failed and the chain continued. Cap next time, so it shows as an easily separated truncation.']
              ]),
              p('Two more: <strong>arginine &delta;-lactam</strong>, where the guanidine attacks its own activated carbonyl and the residue is wasted (hence doubled Arg couplings), and <strong>over-acylation of Ser/Thr</strong> if a tBu ether has been lost to a stray acid exposure.'),
              check('Before you move on', ['I can identify the common mass shifts without looking them up', 'I know which are preventable and how'])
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
            title: 'Planning, weighing out, and checking each step',
            blocks: [
              co('practice', 'The pre-flight check', '<ol><li>Asp-Gly, Asn-Gly, or Asp before Ser/Thr/Asn? Order Asp(OMpe) or a Dmb dipeptide.</li><li>Pro or Gly at position 2? Use 2-chlorotrityl resin.</li><li>Runs of &beta;-branched or hydrophobic residues? Pseudoprolines and a low-loading resin.</li><li>Acid or amide C-terminus? That chooses the resin.</li><li>Anything to be modified on resin? That chooses the orthogonal group.</li><li>How many Arg? That sets the cleavage time.</li></ol>'),
              widget('sppscalc'),
              sub('Knowing whether a step worked'),
              table(['Test', 'Detects', 'Reading it'], [
                ['Kaiser (ninhydrin)', 'free primary amine', 'Blue means free amine: failure after a coupling, success after a deprotection.'],
                ['Chloranil', 'free secondary amine', 'Use after proline, where Kaiser is blind.'],
                ['Fmoc UV, 301 nm', 'how much Fmoc came off', 'Quantitative; what a synthesiser reports each cycle.'],
                ['Test cleavage + LC-MS', 'the actual molecule', 'The only test that tells the truth. Do one halfway through any long synthesis.']
              ]),
              co('mistake', 'The trap in the Kaiser test', 'It is qualitative, and faint blue can still mean 2% failure &ndash; which over fifteen more residues is a serious impurity. When in doubt, double couple.'),
              quiz('After coupling onto proline the Kaiser test is colourless. Conclusion?',
                ['The coupling worked', 'Nothing &ndash; run a chloranil test', 'The resin is dead'],
                1, 'Kaiser sees primary amines only, so proline gives no colour either way.')
            ]
          },
          {
            id: 'difficult-sequences',
            title: 'Difficult sequences',
            blocks: [
              p('Around residue 8 to 15 some syntheses simply stop: couplings go sluggish, Kaiser stays blue, the beads clump. That is aggregation &ndash; the chains &beta;-sheet with each other and reagents cannot reach them. It is a physical problem, so a stronger reagent alone will not fix it.'),
              ol([
                '<strong>Lower loading</strong>, 0.2&ndash;0.4 mmol/g.',
                '<strong>Pseudoproline dipeptides</strong> (Fmoc-Xaa-Ser/Thr(&Psi;<sup>Me,Me</sup>pro)-OH) every 6&ndash;8 residues: a kink that breaks the sheet and reverts on cleavage. The single most effective fix.',
                '<strong>Backbone protection</strong> (Hmb, Dmb), which doubles as aspartimide protection.',
                '<strong>Better solvation</strong>: PEG resin, DMF/DMSO mixtures, chaotropic salts.',
                '<strong>Heat</strong>, 50&ndash;75 &deg;C or microwave &ndash; but not for Cys, His or Asp-Gly.',
                '<strong>Double couple and cap</strong>: not a cure, but it keeps the failures separable.'
              ]),
              quiz('A 24-mer stalls at residue 13 with persistent blue Kaiser tests. Best single change?',
                ['10 equivalents instead of 5', 'A pseudoproline a few residues back, restarting from a lower-loading resin', 'Cleave and purify what you have'],
                1, 'Aggregation is about access, not concentration.')
            ]
          }
        ]
      },

      /* ======================================================= 7. analysis */
      {
        id: 'analysis',
        title: 'Analysis and troubleshooting',
        lessons: [
          {
            id: 'lcms',
            title: 'Reading the LC-MS, and purifying',
            blocks: [
              p('Electrospray gives multiply charged ions, so a peptide appears as a family of peaks: one with three arginines usually shows [M+2H]<sup>2+</sup> and [M+3H]<sup>3+</sup> more strongly than [M+H]<sup>+</sup>.'),
              widget('pepmass'),
              co('practice', 'Reading a crude trace', 'Find your mass first, in every charge state. Then take the differences between the other peaks and yours and match them against the mass-shift table. Only then look at the UV trace &ndash; a Trp-containing impurity can dominate at 280 nm. Two peaks of identical mass means stereochemistry or an &alpha;/&beta; isomer, not an artefact.'),
              sub('Purification and handling'),
              ul([
                'RP-HPLC with 0.1% TFA in water/acetonitrile; the TFA is an ion-pairing agent that sharpens the peaks.',
                'C18 for most peptides; C4 or C8 for long or very hydrophobic ones, which stick to C18.',
                'Shallow gradients, around 1%/min near the elution point: peptides elute over a narrow window.',
                'Freeze-dry fractions promptly &ndash; peptides left in acidic acetonitrile oxidise and epimerise.',
                'Quantify by UV at 280 nm when there is a Trp or Tyr. Material is lost to plastic tubes and to precipitation on dilution far more often than to the column.'
              ]),
              check('Before you move on', ['I can calculate a monoisotopic mass and its charge states', 'I know how to quantify a peptide properly'])
            ]
          },
          {
            id: 'troubleshooting',
            title: 'Troubleshooting practice',
            blocks: [
              p('Nine situations from real syntheses. Work through them now, and come back when something has gone wrong.'),
              widget('sppstriage')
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
              p('<code>Lys(Mtt)</code> 1% TFA/DCM &middot; <code>Lys(Dde)</code>, <code>Lys(ivDde)</code> 2&ndash;4% hydrazine &middot; <code>Lys(Alloc)</code> and <code>Asp(OAll)</code> Pd(PPh<sub>3</sub>)<sub>4</sub>/PhSiH<sub>3</sub> &middot; <code>Cys(Acm)</code> I<sub>2</sub> &middot; <code>Cys(StBu)</code>, <code>Cys(SIT)</code> reduction &middot; 2-chlorotrityl resin 1&ndash;2% TFA/DCM.'),
              sub('Mass shifts'),
              p('+16 Met oxide &middot; +42 acetyl &middot; +56 tBu &middot; +67 piperidide &middot; +99 guanidinylation &middot; +222 Fmoc &middot; +252 Pbf &middot; &minus;17 pyroglutamate &middot; &minus;18 dehydration &middot; &minus;2 disulfide.'),
              sub('Red flags in a sequence'),
              p('Asp-Gly (aspartimide) &middot; Pro or Gly at position 2 (DKP) &middot; Cys or His (racemisation) &middot; three or more Arg (long cleavage, Trp alkylation) &middot; runs of Val/Ile/Leu/Ala (aggregation) &middot; N-terminal Gln (pyroglutamate).'),
              co('summary', 'Three questions for any step', '<ol><li>What is the electrophile, and what made it electrophilic?</li><li>What else in the molecule could attack it?</li><li>What is the leaving group, and where does it go?</li></ol>Almost every side reaction above is the answer to question 2.'),
              sub('Further reading'),
              ul([
                'Chan &amp; White, <em>Fmoc Solid Phase Peptide Synthesis: A Practical Approach</em> &ndash; the procedures book.',
                'Isidro-Llobet, &Aacute;lvarez &amp; Albericio, &ldquo;Amino acid-protecting groups&rdquo;, <em>Chem. Rev.</em> 2009, 109, 2455.',
                'The group&rsquo;s own: sustainable SPPS in NBP (<a href="https://doi.org/10.1039/d5ob01890k">10.1039/d5ob01890k</a>), 5-iodotriazole macrocycles (<a href="https://doi.org/10.1021/acs.orglett.5c03507">10.1021/acs.orglett.5c03507</a>), diyne-girder p53 staples (<a href="https://doi.org/10.1039/d4cb00288a">10.1039/d4cb00288a</a>).',
                'Other courses here: <a href="#/woody/overview">Using Woody</a>, <a href="#/python/overview">Python for Chemists</a>, <a href="#/af3/overview">AlphaFold3</a>, <a href="#/boltz/overview">Boltz-2</a>.'
              ]),
              co('todo', 'Lab-specific details to add', 'Where the resins and amino acids are kept, which synthesiser and its protocol names, the local HPLC methods, and the group&rsquo;s risk assessments. Ask your supervisor, then add them here so the next person does not have to.')
            ]
          }
        ]
      }
    ]
  });
})();
