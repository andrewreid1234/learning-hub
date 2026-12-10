/* Claude Science for chemistry: what it does for this group's work, with example prompts.
 * "Claude Science" here means Claude Science in Claude (claude.ai/science): plugins inside the normal
 * Claude app. The separate Claude Science desktop app can no longer be downloaded and stops working on
 * 16 December 2026 (8 January 2027 on Enterprise), so this course does not cover it.
 * Product facts checked against the official documentation (claude.com/docs/claude-science-in-claude/...)
 * on 2026-12-10: overview, core-concepts, connectors-and-skills, tools-and-environments,
 * artifacts, your-own-compute. Claude Science is in beta and its menus change often.
 * NMR figures come from Anthropic's chemistry white paper, "Making Claude a chemist" (5 June 2026).
 * Every chemistry example is drawn from a published paper of the Jamieson group (2020-2026); PMIDs and
 * DOIs are given in the lessons so a reader can check each one. Nothing unpublished appears here.
 * Connecting Woody to Claude Science has NOT been tried or agreed; the lessons say so. */
(function () {
  'use strict';
  var p = function (html) { return { t: 'p', html: html }; };
  var h = function (text, id) { return { t: 'h', text: text, id: id }; };
  var sub = function (text) { return { t: 'sub', text: text }; };
  var ul = function (items) { return { t: 'list', items: items }; };
  var ol = function (items) { return { t: 'list', items: items, ordered: true }; };
  var code = function (text, label) { return { t: 'code', text: text, label: label }; };
  var co = function (kind, label, html) { return { t: 'callout', kind: kind, label: label, html: html }; };
  var table = function (head, rows) { return { t: 'table', head: head, rows: rows }; };
  var check = function (title, items) { return { t: 'check', title: title, items: items }; };
  var quiz = function (q, opts, answer, why) { return { t: 'quiz', q: q, opts: opts, answer: answer, why: why }; };
  var a = function (url, text) { return '<a href="' + url + '" target="_blank" rel="noopener">' + (text || url.replace(/^https:\/\//, '')) + '</a>'; };
  var pm = function (id) { return a('https://pubmed.ncbi.nlm.nih.gov/' + id + '/', 'PMID ' + id); };

  var SCI = 'https://claude.ai/science';
  var DOCS = 'https://claude.com/docs/claude-science-in-claude/';
  /* A prompt block: the standard four-part shape used throughout the course. */
  var prompt = function (text) { return code(text, 'paste into a new chat'); };

  Hub.register({
    id: 'claude-science',
    title: 'Claude Science',
    tag: 'Showcase',
    minutes: 75,
    blurb: 'What Claude Science can do for medicinal and computational chemistry, with example prompts built from this group\'s own published work: SAR tables you can defend, docking and structure triage, macrocycle and stapled-peptide analysis, RDKit at scale, literature reviews with every citation checked, NMR prediction, and reports footnoted to their sources.',
    modules: [

      /* ================= 1. WHAT IT DOES ================= */
      {
        id: 'what-it-does', title: 'Module 1: What it does, and how to ask',
        lessons: [
          {
            id: 'capabilities', title: 'What Claude Science is for', blocks: [
              p('<strong>Claude Science</strong> turns Claude into a working seat at the bench: live access to about forty scientific databases, a computer that writes and runs code on your data, interactive viewers for proteins and molecules, and an audit trail behind every number. You keep the question and the judgement. It does the fetching, the coding, the plotting and the first draft.'),
              p('This course is not a tour of the buttons. It is a tour of <em>jobs in this group\'s work</em> that it does well, built from published papers of the group so you can check every example against the real result.'),
              h('The six things worth knowing it can do'),
              table(['Capability', 'What it means in practice'], [
                ['<strong>Live database work</strong>', 'ChEMBL, PubChem, BindingDB, ZINC22, the PDB, AlphaFold DB, UniProt, PubMed, bioRxiv, Europe PMC, Open Targets, ClinicalTrials.gov and more, queried during the conversation rather than recalled from memory.'],
                ['<strong>Code on your data</strong>', 'Python, R and shell. Curve fitting, RDKit, pandas over a plate-reader export, a figure redrawn five times while you watch.'],
                ['<strong>Interactive viewers</strong>', 'Protein structures, chemical structures and genome tracks render as things you can rotate and click, not as pictures.'],
                ['<strong>Traceable outputs</strong>', 'Every figure and table carries <strong>Details</strong>: the code that made it, the package versions, the time. A report can have each number footnoted to its source.'],
                ['<strong>A Reviewer</strong>', 'A separate checking pass that re-reads the work and flags citations that do not support the claim, numbers that cannot be traced, and figures that do not match the code behind them.'],
                ['<strong>Your own compute</strong>', 'Point it at your laptop, a lab machine or a cluster, and it will run AlphaFold2, Boltz-2, DiffDock-L, ESM-2 and other models on your GPUs.']
              ]),
              p('The documentation for each of these is linked from the ' + a(DOCS + 'overview', 'Claude Science in Claude overview') + '.'),
              co('note', 'Which Claude Science?', '<p>There used to be a separate <strong>Claude Science desktop app</strong>. It can no longer be downloaded and stops working on 16 December 2026 (8 January 2027 on Enterprise), so ignore any guide that tells you to install it. Everything here uses <strong>Claude Science in Claude</strong>, at ' + a(SCI) + '. It is in beta: if a menu name here does not match what you see, the ' + a(DOCS + 'overview', 'official documentation') + ' wins.</p>'),
              h('What it is not'),
              ul([
                'It is <strong>not</strong> a replacement for reading the paper. It is very good at finding the paper and telling you which figure to look at.',
                'It is <strong>not</strong> a source of numbers. Every value it reports has a source, and you follow the source.',
                'It is <strong>not</strong> approved for clinical or diagnostic use, or for patient data.'
              ]),
              co('summary', 'The one idea to keep', '<p>Claude Science is fastest at the work between the ideas: pulling the comparable data together, running the fit, checking the citation, drawing the figure again. Those are the hours it gives back.</p>'),
              check('Checkpoint', ['I can name three databases it reaches live', 'I know where to find the code behind a figure it made', 'I know what the Reviewer checks'])
            ]
          },
          {
            id: 'turn-on', title: 'Set it up (five minutes)', blocks: [
              p('You need a <strong>paid plan</strong> (Pro, Max, Ultra, Team or Enterprise) and a computer for the first setup. Afterwards it works on the phone app too. There is nothing extra to buy: it uses your plan\'s usage limits.'),
              ol([
                'Sign in at ' + a('https://claude.ai') + ' on a computer.',
                'Go to ' + a(SCI) + ' and select <strong>Turn on Claude Science</strong>.',
                'Add both sets: <strong>Research and analysis</strong> (the core plugin, any field) and <strong>Life sciences</strong> (the field-specific plugins listed in the next lesson).',
                'Check the capability settings, then start a <strong>new</strong> chat.'
              ]),
              co('mistake', 'The three settings everything depends on', '<p>In <strong>Settings &gt; Capabilities</strong>, these must be on: <strong>Create and edit files</strong> (lets Claude run code), <strong>Allow plugin-listed web requests</strong> (lets it reach the databases) and <strong>Use the internet while making files</strong>, called <strong>Allow network egress</strong> in some accounts (lets the code install packages and fetch data). With any of them off, the plugins look broken. Right after setup the connections can take a few minutes; then start a new chat, because an old chat does not pick up new settings.</p>'),
              p('On <strong>Team or Enterprise</strong>, an Owner turns it on once in <strong>Organization settings &gt; Claude Science</strong>; then each member turns it on at ' + a(SCI) + '. If you see <strong>Request access</strong>, select it. On a University account the Owner is whoever manages that account.'),
              co('note', 'Two quirks', '<p>Claude Science does not work inside the <em>new</em> version of Claude projects (beta), or in Incognito chats. Use an ordinary chat.</p>'),
              h('In a chat'),
              table(['Control', 'What it does'], [
                ['<strong>+ &gt; Science</strong>, or "Use Claude Science to&hellip;"', 'Makes sure the science tools are used'],
                ['<code>/</code>', 'Pick a skill yourself instead of letting Claude choose'],
                ['<strong>Manual</strong> / <strong>Auto</strong> in the message box', 'Manual asks before new tools and new sites; Auto keeps working. Stay on Manual for your first week'],
                ['<strong>Notebook</strong> (book icon, top of chat)', 'Every piece of code it ran, step by step, downloadable as a Jupyter notebook'],
                ['Activity panel &gt; <strong>Reviewer</strong>', 'Run the checking pass'],
                ['Click part of a figure or table', 'Comment on it: "log scale", "why is this point dropped?". <strong>Queue</strong> collects several comments and sends them together']
              ]),
              check('Checkpoint', ['Claude Science is on and both plugin sets are added', 'The three capability settings are on', 'I know where the Notebook and the Reviewer are'])
            ]
          },
          {
            id: 'plugins', title: 'The plugins that matter here', blocks: [
              p('Claude Science arrives as <em>plugins</em>: bundles of skills (instructions Claude loads for a kind of task) and connectors (live links to outside services). The ones that carry this group\'s work:'),
              table(['Plugin', 'What it reaches'], [
                ['<strong>Claude Science</strong> (core)', 'Runs code on your data, finds and checks papers, makes figures, reads long PDFs, searches US federal funding on Grants.gov. Required.'],
                ['<strong>Small molecules</strong>', 'ChEMBL, PubChem, BindingDB, ChEBI, Rhea, ZINC22'],
                ['<strong>Drug research</strong>', 'ChEMBL, Open Targets, ClinicalTrials.gov, Drugs@FDA, openFDA drug labels, PubMed; builds a dossier on a disease or target'],
                ['<strong>Protein structure</strong>', 'RCSB PDB, AlphaFold DB, EMDB'],
                ['<strong>Gene and protein lookup</strong>', 'UniProt, InterPro, Ensembl, Europe PMC, Human Protein Atlas, MyGene.info, QuickGO, Antibody Registry and others'],
                ['<strong>Biomedical literature</strong>', 'PubMed and bioRxiv'],
                ['<strong>Protein design</strong>', 'Sequence design with ProteinMPNN, SolubleMPNN and LigandMPNN'],
                ['<strong>Pathways</strong>', 'Reactome, STRING, IntAct, Complex Portal']
              ]),
              p('Four of these list proper <em>connectors</em> you will see named in the chat: PubMed, bioRxiv, Clinical Trials and ChEMBL. The rest work through skills that query the sites directly. The full list is on the ' + a(DOCS + 'connectors-and-skills', 'connectors and skills page') + '.'),
              co('note', 'GPU models', '<p>When you connect a machine with an NVIDIA GPU, Claude can run <strong>AlphaFold2, Boltz-2, DiffDock-L, ESM-2, Borzoi, scGPT</strong> and others on it. That is covered in <a href="#/claude-science/own-compute">Running the models on your own GPUs</a>.</p>'),
              check('Checkpoint', ['Both plugin sets are added', 'I know which plugin to name when I want ChEMBL, the PDB or PubMed'])
            ]
          },
          {
            id: 'prompt-anatomy', title: 'How to ask: the four-part prompt', blocks: [
              p('Claude Science\'s own ' + a('https://claude.com/docs/claude-science/example-gallery', 'example gallery') + ' frames each example as a real question with a verifiable answer, not as a task. That is the shape to copy. Every prompt in this course has four parts:'),
              table(['Part', 'Why', 'Example fragment'], [
                ['<strong>The question</strong>', 'A question has an answer you can be wrong about; "analyse this" does not.', '"Does the 5-iodo substituent change the macrocycle\'s backbone geometry?"'],
                ['<strong>The source, named</strong>', 'Naming the database or the file stops Claude answering from memory.', '"Search ChEMBL and BindingDB", "use the attached plate export"'],
                ['<strong>The deliverable</strong>', 'Says what you will do with it, so the output is usable first time.', '"a table with one row per analogue", "a publication-ready figure, 8&nbsp;cm wide"'],
                ['<strong>The check</strong>', 'Makes the answer auditable without you redoing it.', '"give the ChEMBL ID and PMID for every row", "show me the code", "reproduce the published pA<sub>2</sub> of 8.41 first"']
              ]),
              h('The same request, three ways'),
              p('Weak &mdash; no source, no deliverable, no check:'),
              code('Tell me about GPR84 antagonists.', 'don\'t'),
              p('Better &mdash; source and deliverable, but nothing to check against:'),
              code('Search ChEMBL for GPR84 antagonists and make a table of their potencies.', 'getting there'),
              p('Good &mdash; all four parts, and the last clause is what makes it trustworthy:'),
              prompt('Use Claude Science. Our group published a 1,2,4-triazine GPR84 antagonist series (J Med Chem 2022, doi 10.1021/acs.jmedchem.2c00804) and a chromenopyrrole orthosteric antagonist series (J Med Chem 2026, doi 10.1021/acs.jmedchem.5c03367).\n\nQuestion: how does the chromenopyrrole lead 42E2 compare with the best triazine antagonists, and with other published GPR84 antagonists, on potency and on selectivity against FFA1, FFA2 and FFA3?\n\nSearch ChEMBL, BindingDB and PubMed. Give me one table: compound, series, assay type and readout, value as published (keep pA2, pKi, IC50 and pIC50 separate - do not convert between them), cell background, species, and the ChEMBL ID plus PMID for every row. Flag any row where the assay is not comparable with the others and say why.\n\nBefore the table, tell me which values you could not find a primary source for.'),
              co('mistake', 'The clause that saves the most time', '<p>"Tell me the approach before you run it." Claude will then show a plan you can correct, instead of a finished figure built on the wrong assumption. The documentation calls this a <a href="' + DOCS + 'core-concepts" target="_blank" rel="noopener">plan</a>, and you can ask for one or skip it.</p>'),
              quiz('Which clause does the most to make an answer checkable?',
                ['"Be accurate and do not make anything up"', '"Give the ChEMBL ID and PMID for every row"', '"You are an expert medicinal chemist"'],
                1,
                'An instruction to be accurate changes nothing you can verify. An identifier per row lets you open the source in seconds, and it also makes the Reviewer able to check the work. Role-play preambles do very little.'),
              check('Checkpoint', ['My prompts name the database or the file', 'My prompts say what the output should look like', 'My prompts ask for IDs, code, or a known value to reproduce'])
            ]
          }
        ]
      },

      /* ================= 2. COMPOUNDS AND TARGETS ================= */
      {
        id: 'compounds', title: 'Module 2: Compound and target work',
        lessons: [
          {
            id: 'sar-table', title: 'Showcase: an SAR table you can defend', blocks: [
              p('The slowest honest job in medicinal chemistry is assembling other people\'s numbers into one comparable table. Most of the work is not finding values: it is noticing that one is a pA<sub>2</sub> from a Schild analysis, the next a pK<sub>i</sub> from radioligand displacement and the third an IC<sub>50</sub> in a different cell line.'),
              p('Claude Science does the fetching, and does it with sources attached. You do the judging, which is now the only part left.'),
              h('The group\'s own worked example'),
              p('Two GPR84 antagonist series from this group give a real target with real numbers to reproduce:'),
              table(['Series', 'Paper', 'The published anchor'], [
                ['1,2,4-triazines', 'J Med Chem 2022 &middot; ' + pm('35948061'), 'An extensive SAR around antagonist <strong>1</strong>, lead compound <strong>42</strong> with a favourable PK profile, plus in silico docking supported by mutagenesis'],
                ['Chromenopyrroles', 'J Med Chem 2026 &middot; ' + pm('41870364'), 'Single active enantiomer <strong>42E2</strong>: pA<sub>2</sub> = 8.41, pK<sub>i</sub> = 8.16, competitive inhibition confirmed by Schild analysis and radioligand displacement, strong selectivity over related free fatty acid receptors']
              ]),
              p('Those two published values are the check: a prompt that cannot reproduce them from the literature is not to be trusted on the rest of the table.'),
              prompt('Use Claude Science. I want a comparable potency table for published GPR84 antagonists.\n\nSearch ChEMBL, BindingDB and PubMed. Include our own two series: the 1,2,4-triazines (PMID 35948061) and the chromenopyrroles (PMID 41870364).\n\nStart by finding the published values for chromenopyrrole 42E2 and quoting them back to me with their source, so I can see your sourcing is right before I read the rest.\n\nThen one table: compound, series, mechanism (orthosteric competitive / non-competitive / unclear), assay type, readout and units exactly as published, cell background, species, and ChEMBL ID + PMID. Add a column "comparable with 42E2?" with yes/no and a one-line reason.\n\nDo not convert between pA2, pKi, IC50 and Kd. List separately any compound you found with no primary source.'),
              h('Where it earns its keep next'),
              ul([
                '<strong>"Now plot it."</strong> Potency against lipophilicity, series coloured, with the two leads labelled. Then click the figure and ask for the axis you actually wanted.',
                '<strong>"Now check it."</strong> Run the Reviewer from the activity panel. It is built to catch exactly the failure mode of this task: a citation that does not support the row it is attached to.',
                '<strong>"Now keep it."</strong> Ask for the analysis as a report with every number footnoted to its source, or download the notebook. Either is a record you can hand to a student in a year.'
              ]),
              co('mistake', 'The four traps in this job', '<ul><li><strong>Mixed readouts.</strong> pA<sub>2</sub>, pK<sub>i</sub>, pIC<sub>50</sub> and K<sub>d</sub> are not interchangeable. Ask for them in separate columns and never ask for "potency" as one number.</li><li><strong>Mechanism blur.</strong> The 2022 paper exists partly because a non-competitive GPR84 blocker reached phase II and failed. A table that mixes competitive and non-competitive antagonists without saying so is misleading.</li><li><strong>Cell background and species.</strong> Values from different backgrounds belong in different rows, not averaged.</li><li><strong>Database aggregation.</strong> ChEMBL rows carry confidence scores and are sometimes derived. The PMID is the real source; follow it for anything that matters.</li></ul>'),
              check('Checkpoint', ['I asked it to reproduce a published value before trusting the table', 'Every row in my table has a PMID I can open', 'Non-comparable assays are flagged, not averaged'])
            ]
          },
          {
            id: 'chemical-space', title: 'Scanning chemical space around a lead', blocks: [
              p('Once a series is defined, the next questions are about neighbours: who else has made something like this, what is purchasable, and what the property profile looks like before you commit synthesis time.'),
              h('Analogue and prior-art search'),
              prompt('Use Claude Science. Here is the scaffold of our chromenopyrrole GPR84 antagonist series (PMID 41870364).\n\nSearch PubChem, ChEMBL and ZINC22 for published or purchasable compounds within Tanimoto 0.7 of [[SMILES]], and separately for compounds sharing the chromenopyrrole core regardless of similarity score.\n\nGive me a table: structure as SMILES, source database and ID, any reported activity at any free fatty acid receptor with its PMID, and purchasability if ZINC22 shows it. Group the rows by which part of the scaffold they vary.\n\nTell me explicitly which searches returned nothing, rather than filling the table from what you remember.'),
              h('Property profile before you synthesise'),
              p('The chromenopyrrole paper reports favourable solubility and plasma protein binding but metabolic stability still to be optimised, and the geometry-first PfCLK3 work (' + pm('41618901') + ') reports a mouse hepatocyte half-life of 35 minutes for the methyl sulfamate <strong>SB5-171</strong>. Those are the kinds of numbers worth gathering across a series at once:'),
              prompt('Use Claude Science. Attached is a CSV of [[n]] analogues with a SMILES column and our measured potencies.\n\nCompute with RDKit: MW, cLogP, TPSA, HBD, HBA, rotatable bonds, aromatic ring count, fraction sp3, and the number of stereocentres. Add Lipinski and the Ghose filter as pass/fail columns rather than a single score.\n\nThen: a pairs plot of potency against each descriptor, with the Spearman correlation and its p value on each panel, and a short note on which descriptor trends are strong enough to act on given n = [[n]].\n\nShow me the code before you run it, and tell me if any SMILES failed to parse rather than silently dropping the row.'),
              co('mistake', 'Silent row loss', '<p>The single most common quiet error in batch cheminformatics is a SMILES that will not parse, dropped without comment, so the table has fewer rows than your plate did. Always ask for the count in and the count out, and for failures listed by row number. This applies just as much to the macrocycles in the next module, where unusual ring systems and non-natural residues trip parsers more often.</p>'),
              h('Target dossier'),
              p('The Drug research plugin builds a dossier on a target or disease across Open Targets, ClinicalTrials.gov, Drugs@FDA, openFDA labels and PubMed. For a target with a clinical history worth knowing before designing the next ligand:'),
              prompt('Use Claude Science. Build me a target dossier on GPR84 as a drug target.\n\nCover: the human genetics and expression evidence (Open Targets, UniProt, Human Protein Atlas); every clinical trial of a GPR84 modulator on ClinicalTrials.gov with its phase, sponsor, indication and outcome; and the published chemical matter by mechanism (agonist, orthosteric antagonist, non-competitive blocker).\n\nI particularly want the history of the non-competitive blocker that reached phase II and failed: what was it, what was the trial, and what did the sponsor say about why.\n\nStructure it as a short report with every claim footnoted to its source, then list the three things the published record does not tell us.'),
              check('Checkpoint', ['I asked for failed searches to be named', 'I asked for SMILES parse failures to be listed', 'I know the plugin that builds a target dossier'])
            ]
          }
        ]
      },

      /* ================= 3. STRUCTURES ================= */
      {
        id: 'structures', title: 'Module 3: Structures, docking and binding',
        lessons: [
          {
            id: 'find-structures', title: 'Finding and reading the structures', blocks: [
              p('The Protein structure plugin reaches the RCSB PDB, AlphaFold DB and EMDB, and results come back in an <strong>interactive viewer</strong>: you rotate it, select residues and ask about what you are looking at, in the chat, next to the structure.'),
              h('Showcase: the pocket you are designing into'),
              p('The group\'s covalent antimalarial work rests on a cocrystal structure of the malarial kinase <strong>PfCLK3</strong> with the reversible inhibitor <strong>TCMDC-135051</strong>, which revealed <strong>Cys368</strong>, a cysteine poorly conserved in the human kinome, as a covalent handle (J Med Chem 2024, ' + pm('39441986') + '). Everything that followed &mdash; chloroacetamide <strong>4</strong>, then the geometry-first series (' + pm('41618901') + ') and the lysine-targeting series (' + pm('40521344') + ') &mdash; is designed into that pocket.'),
              prompt('Use Claude Science. Find every experimental structure of Plasmodium falciparum PfCLK3 in the PDB, including the cocrystal with TCMDC-135051 reported in PMID 39441986.\n\nFor each: PDB ID, ligand, resolution, method, completeness of the activation loop, and the publication. Then open the TCMDC-135051 complex in the viewer.\n\nQuestions I want answered from the structure, not from memory: which residues line the pocket within 5 A of the ligand; where Cys368 sits relative to the ligand and in which direction its side chain points; which residues at those positions differ in the closest human CLK homologues, using a UniProt alignment of PfCLK3 against human CLK1-4.\n\nGive me the alignment positions so I can check them, and say which parts of your answer come from the coordinates versus from the papers.'),
              co('note', 'AlphaFold DB as the fallback', '<p>When there is no experimental structure &mdash; the usual situation for a GPCR in the state you care about &mdash; ask for the AlphaFold DB model and have Claude report the per-residue pLDDT over the pocket you intend to dock into. A pocket built from residues below about 70 pLDDT is not a pocket you should trust a docking score from.</p>'),
              check('Checkpoint', ['I have opened a structure in the viewer and asked a question about a specific residue', 'I asked which parts of the answer came from coordinates and which from text'])
            ]
          },
          {
            id: 'docking-triage', title: 'Showcase: triaging docking and covalent geometry', blocks: [
              p('Docking produces far more output than anyone reads. The useful work is triage: which poses are physically sensible, which agree with the mutagenesis, which are an artefact of the scoring function. That is analysis of files you already have, and it is exactly what a code-running assistant is for.'),
              h('Orthosteric antagonist poses against the mutagenesis'),
              p('The 2022 triazine paper paired in silico docking with mutagenesis to propose a binding pose for an orthosteric GPR84 antagonist (' + pm('35948061') + '). That pairing is the pattern to reproduce: a pose is a hypothesis, and the mutagenesis is the test.'),
              prompt('Use Claude Science. Attached are [[n]] docked poses (SDF) of our triazine GPR84 antagonists in a GPR84 model, plus the receptor PDB.\n\nFor each pose: the contact residues within 4 A split by interaction type, whether the proposed key contacts from PMID 35948061 are made, buried SASA, ligand internal strain relative to an RDKit-minimised conformer, and any unsatisfied buried hydrogen bond donor.\n\nThen one table ranking poses by agreement with the published mutagenesis, not by docking score, and a figure of the contact fingerprint as a heatmap, compounds on one axis and residues on the other.\n\nTell me plainly where the poses disagree with each other, and show me the code.'),
              h('Covalent warheads: geometry before reactivity'),
              p('The geometry-first paper makes an argument worth repeating with any covalent series: maintaining the &alpha;-reactive geometry of the chloroacetamide let much less reactive electrophiles still engage Cys368, giving <strong>SB5-171</strong> an EC<sub>50</sub> of 104&nbsp;nM with a mouse hepatocyte half-life of 35 minutes (' + pm('41618901') + '). Geometry and intrinsic reactivity can be decoupled, and that is measurable from structures:'),
              prompt('Use Claude Science. Attached are docked poses of our covalent PfCLK3 inhibitor series (chloroacetamide SB4-17, the methyl sulfamate SB5-171, and [[n]] intermediates) in the PfCLK3 cocrystal structure.\n\nFor each pose, measure the covalent approach geometry at Cys368: S-to-electrophilic-carbon distance, the S...C-X attack angle, the dihedral describing the warhead orientation, and the solvent exposure of the thiol.\n\nPlot each geometric term against the published antiparasitic EC50 values from PMID 41618901 and PMID 39441986, with the compound labels on the points, and tell me which single geometric term best separates the potent from the weak compounds.\n\nState the limitation in your own words: these are docked, not crystallographic, geometries.'),
              co('mistake', 'What a docking score is not', '<ul><li>A docking score is <strong>not</strong> an affinity, and neither is a Boltz-2 affinity prediction. Rank with them; never quote them as K<sub>i</sub>.</li><li>A pose that agrees with your mutagenesis is <strong>evidence</strong>; a pose that merely scores well is a picture.</li><li>Ask for the strain energy. A pose in a conformer 10&nbsp;kcal/mol above the minimum is telling you about the search, not the binding.</li><li>When you steer with a pocket constraint, the result partly reflects what you told it. Always also run it unconstrained and compare, exactly as the <a href="#/boltz/before">Boltz-2 course</a> recommends.</li></ul>'),
              quiz('Claude ranks ten docked poses and the top one scores far better than the rest. What is the next question?',
                ['Which pose has the best score?', 'Does the top pose make the contacts the mutagenesis says are required?', 'Can we get the score down further?'],
                1,
                'Scoring functions are ranked by how often they put a near-native pose near the top, not by being right. Independent evidence - mutagenesis, SAR, a crystal structure of a close analogue - is what turns a pose into a hypothesis worth acting on.'),
              check('Checkpoint', ['I ranked poses by evidence, not by score', 'I asked for ligand strain and unsatisfied donors', 'I know not to quote a docking or Boltz affinity as a Ki'])
            ]
          },
          {
            id: 'macrocycles', title: 'Showcase: macrocycles and stapled peptides', blocks: [
              p('Macrocyclic and constrained peptides are where standard cheminformatics tools quietly fail: descriptors assume drug-like rings, conformer generators struggle with large rings, and non-natural residues break SMILES handling. This is the group\'s core chemistry, and it needs prompts that say so.'),
              h('The group\'s published platforms'),
              table(['Platform', 'Paper', 'What it makes'], [
                ['5-iodo-1,4-triazole disulfide bridge mimetics', 'Org Lett 2025 &middot; ' + pm('41003678'), 'Macrocyclic atosiban mimetics by on-resin CuAAC, then late-stage arylation at the triazole 5-position by Suzuki&ndash;Miyaura; the 5-iodo substituent itself influences peptide conformation'],
                ['The same chemistry, generalised', 'J Org Chem 2026 &middot; ' + pm('42199059'), 'A panel of 6- to 12-residue macrocycles with varied side chains, N-terminal groups and topologies; aryl diversification by Suzuki&ndash;Miyaura and alkyl/handle installation by Sonogashira'],
                ['Diyne-girder staples', 'RSC Chem Biol 2025 &middot; ' + pm('39830683') + ', Chem Eur J 2023 &middot; ' + pm('37130830'), 'An <em>i</em>,&nbsp;<em>i</em>+7 stapled p53 helix (peptide <strong>4</strong>): nanomolar MDM2 affinity by fluorescence polarisation, about 100-fold weaker at MDMX, and visible by Raman in the cell-silent region without a fluorophore']
              ]),
              h('Conformation: does the modification do what you think?'),
              p('Both macrocycle papers make a structural claim &mdash; that the 5-iodo substituent influences the conformation, and that the <em>i</em>,&nbsp;<em>i</em>+7 diyne girder enforces helicity &mdash; which is the kind of claim a prediction can support or embarrass:'),
              prompt('Use Claude Science. I have two macrocyclic peptides from our 5-iodo-1,4-triazole platform (PMID 41003678): the same sequence with and without the 5-iodo substituent on the triazole. SMILES attached.\n\nQuestion: does the iodine measurably change the accessible backbone geometry, or only the local sterics?\n\nGenerate conformer ensembles for both with RDKit using settings suitable for a macrocycle - say which settings you chose and why, because the defaults are tuned for small rings - then compare the ensembles on: backbone dihedral distributions, radius of gyration, intramolecular hydrogen bonding, and the triazole-to-backbone dihedral.\n\nGive me overlaid distributions rather than single numbers, and state how many conformers converged for each.'),
              h('Selectivity: why peptide 4 prefers MDM2 over MDMX'),
              prompt('Use Claude Science. Our diyne-girder stapled p53 peptide 4 (PMID 39830683) binds MDM2 with nanomolar affinity but roughly 100-fold more weakly to MDMX, and the paper attributes this to diminished hydrophobic interactions at the MDMX site driven by the constrained staple geometry.\n\nTest that explanation structurally. Fetch the relevant MDM2 and MDMX structures with p53-derived helices bound from the PDB, align the two binding clefts, and quantify what differs: cleft volume, the residues lining the three hydrophobic subpockets, and where the i,i+7 staple would sit in each.\n\nShow me both clefts in the viewer with the differing residues highlighted, and tell me which parts of the published explanation the structures support and which they do not address.'),
              co('note', 'Where the prediction tools fit', '<p>Boltz-2 can model a head-to-tail cyclic peptide of natural amino acids directly, and AlphaFold3 cannot &mdash; but a triazole bridge, a diyne girder, D-amino acids or N-methylation have to go in as a SMILES ligand instead. The <a href="#/boltz/before">Boltz-2</a> and <a href="#/alphafold3/what-is-af3">AlphaFold3</a> courses cover the input files and parameters in detail; Claude Science is useful either side of those runs, preparing the inputs and making sense of the outputs.</p>'),
              check('Checkpoint', ['I asked for macrocycle-appropriate conformer settings and the reason for them', 'I asked how many conformers converged', 'I used a structure to test a published explanation rather than to illustrate it'])
            ]
          },
          {
            id: 'own-compute', title: 'Running the models on your own GPUs', blocks: [
              p('Code runs in Anthropic\'s cloud by default. You can instead point Claude Science at your own machine, which is how you get a GPU and how large files stay where they are. The ' + a(DOCS + 'your-own-compute', 'own compute documentation') + ' has the current steps; the shape of it:'),
              table(['Where', 'Best for', 'GPUs'], [
                ['Anthropic\'s cloud (default)', 'Quick analyses, database work, small datasets', 'No'],
                ['Your own computer', 'Keeping data loaded longer; a protected VM with up to 4 cores and 4&ndash;8&nbsp;GB', 'Only on a Mac connected as a lab machine'],
                ['A server, lab machine or cluster', 'Large or long-running jobs', 'NVIDIA and Apple silicon']
              ]),
              p('Connecting a Linux machine is one command: <strong>Add compute</strong> under <strong>Remote compute</strong> at ' + a(SCI) + ', run it on the machine, answer yes to the GPU question. Code then runs in a sandbox that limits which files and sites it can reach, reads your data folders without changing them, and writes results to <code>~/claude-science-work</code>. On a Slurm cluster you can ask Claude to submit jobs.'),
              p('With a GPU connected, Claude can run <strong>AlphaFold2, Boltz-2, DiffDock-L, ESM-2</strong> and other models for you &mdash; writing the input files, launching the job, and then analysing the output in the same conversation.'),
              co('safety', 'Woody: not agreed, do not connect it', '<p>Connecting <strong>Woody</strong> to Claude Science <strong>has not been tried or approved</strong>. Woody is shared and has no job queue, so a Claude session that launches GPU jobs affects everyone on the machine. Do not connect it without agreeing it with whoever administers it. If it is ever agreed: keep the sandbox on (never <code>--dangerously-skip-sandbox</code>), check <code>nvidia-smi</code> before asking for GPU work, and follow the etiquette in <a href="#/woody/what-is-woody">Using Woody</a>.</p>'),
              p('Until then, run AlphaFold3 and Boltz-2 on Woody by hand with the <a href="#/alphafold3/what-is-af3">AlphaFold3</a> and <a href="#/boltz/before">Boltz-2</a> courses, and use Claude Science around those runs. A prompt for the analysis half, which needs no compute of your own:'),
              prompt('Use Claude Science. Attached is the output directory from a Boltz-2 run: [[n]] diffusion samples of a macrocyclic peptide with our target, plus the confidence JSON and the predicted affinity.\n\nParse every sample. Give me: a table of confidence scores per sample, the pairwise RMSD matrix over the macrocycle backbone, and which samples agree on the binding mode versus which are outliers.\n\nThen a figure: confidence against backbone RMSD to the top-ranked sample, outliers labelled.\n\nFinally, tell me in plain terms how much of the agreement between samples is evidence about the real structure and how much is just the model being self-consistent.'),
              co('note', 'A paid alternative', '<p>Boltz also publishes a <strong>Boltz API</strong> connector in the Claude directory: structure and binding prediction, small-molecule and protein library screens, and design workflows, run on their infrastructure. Each workflow estimates its cost before running, and it is billed per job and needs its own sign-in. Worth knowing it exists; nothing in this course needs it.</p>'),
              check('Checkpoint', ['I know code runs in the cloud unless I connect a machine', 'I know Woody must not be connected without agreement', 'I know Claude Science is useful for analysing model output even with no GPU connected'])
            ]
          }
        ]
      },

      /* ================= 4. YOUR OWN DATA ================= */
      {
        id: 'own-data', title: 'Module 4: Your own data',
        lessons: [
          {
            id: 'assay-data', title: 'Showcase: from plate reader to pA2', blocks: [
              p('This is the job Claude Science does most reliably: a messy export, a fit that needs doing properly, and a figure that needs redrawing six times. It writes the code, you read it, and the notebook is your record.'),
              h('Dose-response, done properly'),
              prompt('Use Claude Science. Attached is a plate-reader export from a [[calcium mobilisation]] assay: [[n]] compounds, [[3]] biological repeats, [[8]]-point curves, with the layout described in the first sheet.\n\nBefore you run anything, tell me the approach you propose: normalisation, which curve model, whether you fit repeats individually and then average the parameters or pool the points, and how you will treat the Hill slope. I will approve or change it.\n\nThen fit it, and give me: EC50 with 95% confidence intervals per compound, the Hill slope with its CI, the number of points excluded and why, and a figure with mean and SEM, the fitted curves, and a log x-axis.\n\nList any compound whose fit is not reliable and say what is wrong with it.'),
              co('summary', 'Why "tell me the approach first" matters here', '<p>Fitting each repeat and averaging the parameters, versus pooling every point into one fit, gives different confidence intervals and sometimes different conclusions. That choice is yours, not the tool\'s, and it is much easier to make before the figure exists.</p>'),
              h('Schild analysis, to the published anchor'),
              p('The chromenopyrrole paper reports pA<sub>2</sub> = 8.41 for <strong>42E2</strong> from Schild analysis, alongside a pK<sub>i</sub> of 8.16 from radioligand displacement (' + pm('41870364') + '). A published pair like that is the best possible test of an analysis pipeline:'),
              prompt('Use Claude Science. Attached are agonist concentration-response curves at [[receptor]] in the absence and presence of [[4]] concentrations of our antagonist.\n\nRun a Schild analysis: fit the curves, compute the dose ratios, make the Schild plot, and report the slope with its 95% CI and the pA2.\n\nThe slope is the result I care about most: tell me whether it is statistically distinguishable from unity and what it would mean for the mechanism if it were not.\n\nFor comparison, quote the published pA2 and pKi for chromenopyrrole 42E2 from PMID 41870364, with the source, and note whether our value sits in a plausible range for this series. Show the code.'),
              h('Biophysics and spectroscopy data'),
              ul([
                '<strong>Fluorescence polarisation.</strong> "Fit these FP titrations for MDM2 and MDMX binding, report K<sub>d</sub> with CIs, and give me the fold-selectivity with a propagated error rather than a ratio of point estimates." The diyne-girder paper\'s roughly 100-fold MDM2 selectivity (' + pm('39830683') + ') is the kind of claim that deserves a propagated error.',
                '<strong>Circular dichroism.</strong> "Compute fractional helicity from these CD spectra for the stapled and unstapled peptides, say which method you used for the mean residue ellipticity and why, and overlay the spectra."',
                '<strong>Raman.</strong> "Baseline-correct these spectra, integrate the diyne band in the cell-silent region, and plot signal against concentration with the limit of detection."',
                '<strong>HPLC and LC-MS.</strong> "Integrate these traces, report purity per compound, and flag anything below 95%."'
              ]),
              co('note', 'The two habits that make this safe', '<p>Ask <strong>"show me the code"</strong> for anything that will leave the chat, and open <strong>Details</strong> on a figure to see the code and package versions behind it. Then download the <strong>Notebook</strong> for anything heading into a thesis, a paper or a group meeting: it runs without Claude, and it is your record of exactly what was done.</p>'),
              check('Checkpoint', ['I asked for the approach before the fit', 'My fits report confidence intervals, not bare point estimates', 'I downloaded the notebook for a result I will reuse'])
            ]
          },
          {
            id: 'batch-chem', title: 'RDKit and batch cheminformatics', blocks: [
              p('The group\'s panels are small enough to handle by hand and just big enough that nobody does. A panel of 6- to 12-residue macrocycles with varied side chains, N-terminal protecting groups and topologies (' + pm('42199059') + ') is a good example: twenty minutes of RDKit that nobody has twenty minutes for.'),
              h('Characterising a macrocycle panel'),
              prompt('Use Claude Science. Attached is a CSV of our macrocyclic peptide panel from the 5-iodo-triazole platform: name, sequence, SMILES, ring size in residues, bridge type, and measured purity.\n\nWith RDKit: confirm every SMILES parses and report failures by row; compute ring size in atoms, the number of rotatable bonds inside versus outside the macrocycle, TPSA, cLogP, HBD/HBA, and the count of non-natural residues.\n\nThen group the panel by bridge type and ring size and tell me where the chemistry has and has not been sampled - I want to see the gaps in the panel, as a heatmap of ring size against bridge type.\n\nSay which descriptors you would not trust for molecules this size, and why.'),
              co('mistake', 'Descriptors built for the wrong molecules', '<p>cLogP, TPSA and the rule-of-five thresholds were calibrated on small drug-like molecules. For a 12-residue macrocycle they are still computable and still comparable <em>within</em> your series, but they are not a judgement on the molecule. Ask Claude to say so in the output, so the table does not grow legs and turn into a filter in somebody\'s next slide deck.</p>'),
              h('Reaction and synthesis data'),
              p('The group\'s methodology papers produce exactly the kind of condition-screening tables that are tedious to assemble and easy to misread. The green-chemistry paper reports NBP replacing DMF across on-resin transformations, with SIT deprotection reaching 92% conversion in a single four-hour treatment, Acm and Trt removed selectively with iodine or N-halosuccinimides, and Lys(Dde) cleaved with 4% hydrazine in NBP in the presence of Cys(Acm) (' + pm('41615276') + ').'),
              prompt('Use Claude Science. Attached is our condition screen for on-resin cyclisation and deprotection in NBP versus DMF (PMID 41615276): solvent, reagent, equivalents, time, temperature and conversion by LC-MS, across [[n]] substrates.\n\nGive me: a conversion heatmap of condition against substrate; for each transformation the best condition with its conversion and how much better it is than the next; and any condition tested on only one substrate, which I should not generalise from.\n\nThen compute the green-chemistry comparison I can actually defend: for the solvent swap, which published solvent-selection guide ranks NBP and DMF where, with the citation.\n\nDo not propose a mechanism unless I ask - I want the data summarised, not interpreted.'),
              co('note', 'Reaction reasoning: useful, not authoritative', '<p>Anthropic\'s chemistry white paper names route planning, selectivity, likely byproducts and mechanism drawing as areas of active work. In practice Claude is a good partner for "what else could this electrophile hit?" or "what would you expect to see if the Sonogashira had gone twice?", and a poor authority on whether a route will work. Use it to widen the list of things to check, then check them.</p>'),
              check('Checkpoint', ['I asked for parse failures by row', 'I asked which descriptors not to trust at this molecular size', 'I asked it to flag conditions tested on only one substrate'])
            ]
          }
        ]
      },

      /* ================= 5. LITERATURE ================= */
      {
        id: 'literature', title: 'Module 5: Literature and the written record',
        lessons: [
          {
            id: 'review', title: 'Showcase: a review with every citation checked', blocks: [
              p('The literature plugins reach PubMed, bioRxiv and Europe PMC, and the core plugin reads long PDFs. The thing that makes this more than a search box is the combination of a cited draft and a Reviewer built to catch incorrect citations, untraceable numbers and figures that do not match the code behind them.'),
              h('The prompt shape for a review'),
              prompt('Use Claude Science. I need a literature review on covalent inhibition of protozoan kinases, as background for our PfCLK3 programme (PMID 39441986, 41618901, 40521344).\n\nSearch PubMed, bioRxiv and Europe PMC from 2015 to now. Organise the review by covalent strategy - cysteine-targeting, lysine-targeting, reversible-covalent - not chronologically.\n\nFor every factual claim give the PMID or DOI inline. Where a number appears (potency, selectivity index, half-life), say which assay produced it in the same sentence.\n\nEnd with three sections: what the field agrees on, what is contested and who takes which side, and what nobody has shown yet.\n\nThen run the Reviewer over the draft and tell me what it flagged, including anything you had to remove.'),
              co('summary', 'Why the last line matters', '<p>Asking what the Reviewer flagged, and what was removed, turns a checking pass into information you can act on. A draft that came back clean and a draft that came back with four unsupported claims removed are very different documents, and you cannot tell them apart afterwards.</p>'),
              h('Reading your own group\'s record'),
              p('A useful first session, and a good test of its honesty, is pointing it at work where you know the answer:'),
              prompt('Use Claude Science. Find every paper on PubMed and Europe PMC with Andrew G. Jamieson at the University of Glasgow as an author since 2020.\n\nBuild me a table: year, journal, PMID, DOI, the chemistry platform or target, and one sentence on the main result.\n\nThen group them into research threads and, for each thread, give the sequence of papers that build on each other and what the open question at the end of the thread is.\n\nTell me where your grouping is a judgement call rather than something the papers state, and list any paper you found that you were unsure belonged to this author.'),
              h('Methods and supporting information'),
              p('The real detail of a methodology paper is in the SI, which is exactly where nobody wants to read. Reading long PDFs is a core-plugin capability:'),
              prompt('Use Claude Science. Attached are the supporting information PDFs for our three on-resin triazole papers (PMID 41003678, 42199059, 41615276).\n\nExtract every CuAAC, Suzuki-Miyaura and Sonogashira condition used on resin into one table: catalyst, ligand, base, solvent, equivalents, time, temperature, substrate, and reported conversion or yield, with the paper and SI page number for each row.\n\nThen tell me which conditions changed between the papers and in which direction, and which combinations have never been tried.\n\nIf a value is ambiguous in the SI, put the row in and mark it unclear rather than guessing.'),
              check('Checkpoint', ['Every claim in my draft carries an inline PMID or DOI', 'I ran the Reviewer and asked what it flagged', 'I asked for SI page numbers so I can check a row in seconds'])
            ]
          },
          {
            id: 'negative-results', title: 'Asking it to argue against you', blocks: [
              p('The failure mode of any assistant is agreeableness: ask for support for a hypothesis and you will get support. The fix is to commission the opposite, explicitly.'),
              p('This group has published the honest version of this twice. Stapled ACE2 peptidomimetics designed against the SARS-CoV-2 spike protein bound ACE2 but did not prevent virus internalisation, and peptides from the receptor binding motif bound ACE2 without blocking entry or pro-inflammatory signalling (' + pm('33615115') + ', ' + pm('34793553') + '). A tool that only ever finds supporting evidence would never have told you that.'),
              prompt('Use Claude Science. I am about to argue that [[constraining this peptide into its bioactive conformation will give a cell-active inhibitor of this protein-protein interaction]].\n\nYour job is to find the evidence against it. Search PubMed, bioRxiv and Europe PMC for: published attempts at this that failed, cases where binding affinity improved without cellular activity following, and reviews that discuss why.\n\nInclude our own negative results: PMID 33615115 and PMID 34793553. Tell me what the authors concluded was the reason in each case.\n\nGive me a table of failure modes with citations, ranked by how likely each is to apply to my case, and say what experiment would distinguish them early.'),
              co('mistake', 'Three asks that keep it honest', '<ul><li><strong>"What would change your mind?"</strong> after any conclusion it offers.</li><li><strong>"Which of these citations did you not open?"</strong> &mdash; it will tell you, and that list is where errors live.</li><li><strong>"Give me the strongest version of the opposite case."</strong> Much more useful than asking whether it is confident.</li></ul>'),
              quiz('You ask for evidence that your hypothesis is right and get six supporting papers. What is the most useful next prompt?',
                ['"Are you confident in these?"', '"Now find the strongest published evidence against it, including failed attempts."', '"Find six more."'],
                1,
                'Asking a model whether it is confident mostly tests its wording. Commissioning the opposite case is a different search with different results, and it is the search that changes decisions.'),
              check('Checkpoint', ['I have asked for the case against a hypothesis of mine', 'I asked which citations were not opened'])
            ]
          }
        ]
      },

      /* ================= 6. NMR ================= */
      {
        id: 'nmr', title: 'Module 6: Spectra and structure',
        lessons: [
          {
            id: 'nmr-prediction', title: 'NMR prediction and assignment', blocks: [
              p('Anthropic published a chemistry white paper, ' + a('https://www.anthropic.com/research/making-claude-a-chemist', '"Making Claude a chemist"') + ', on 5 June 2026, testing Claude on NMR against ChemDraw and MestReNova. It is worth knowing the actual numbers rather than the impression, because they are better than most chemists expect in one respect and unremarkable in another.'),
              h('What was measured'),
              p('Twenty novel compounds from ChemRxiv preprints published after the models\' training cutoff, so the answers could not have been memorised:'),
              table(['Task', 'Result'], [
                ['<sup>1</sup>H shift prediction', 'The best Claude model averaged about &plusmn;0.079&nbsp;ppm error, the lowest of everything tested, and had the highest share of peaks within a &plusmn;0.20&nbsp;ppm tolerance'],
                ['<sup>13</sup>C shift prediction', 'About &plusmn;1.37&nbsp;ppm, roughly tied with MestReNova at &plusmn;1.48&nbsp;ppm'],
                ['Peak splitting', 'Sub-peak spacing within half a hertz about 80% of the time, against 26&ndash;35% for ChemDraw and MestReNova &mdash; the clearest margin in the study'],
                ['Structure from spectra', 'Given a molecular formula and spectra for 15 problems, the best model solved all 8 simpler structures on every attempt; with the starting material as a hint it solved 4 of the 7 harder targets on all three runs and the rest on two of three']
              ]),
              co('note', 'Read the limits with the results', '<p>Twenty compounds and fifteen problems is a small evaluation. It covered only some scaffolds, three solvents and <strong>1D</strong> NMR: 2D experiments and stereochemistry were not assessed, and complex natural products were not tested. The models tested were the generation before the current ones, so treat the figures as the order of magnitude to expect, not a specification. This is a tool for forming and ranking hypotheses about a spectrum, not for assigning one.</p>'),
              h('Where this fits the group\'s chemistry'),
              p('Late-stage functionalisation produces exactly the assignment problems this helps with. A Suzuki&ndash;Miyaura arylation at the triazole 5-position, or a Sonogashira installing an alkyl handle (' + pm('41003678') + ', ' + pm('42199059') + '), gives a product whose spectrum you need to distinguish from unreacted iodotriazole, the des-iodo compound, and a double-coupled byproduct.'),
              prompt('Use Claude Science. I have a macrocyclic peptide with a 5-iodo-1,4-triazole bridge and I have run an on-resin Suzuki-Miyaura arylation with [[4-methoxyphenylboronic acid]].\n\nFor each of these four possible products - the desired 5-aryl triazole, unreacted 5-iodo starting material, the des-iodo (protodehalogenated) triazole, and the bis-arylated byproduct - predict the 1H and 13C shifts and multiplicities for the protons and carbons that would distinguish them, with the SMILES you assumed for each.\n\nGive me a table of the diagnostic signals: which shift or coupling tells each product apart from the others, and which signals would be ambiguous.\n\nState your confidence per signal, and say explicitly which predictions depend on the macrocycle conformation rather than on the local chemistry.'),
              h('Checking an assignment you already have'),
              prompt('Use Claude Science. Attached is the 1H and 13C data for compound [[14]] from our covalent PfCLK3 series, with my proposed structure as SMILES and my proposed assignment.\n\nPredict the spectrum for my structure, compare it with the observed data peak by peak, and give me a table: observed, predicted, difference, and whether the difference is within the tolerance you would expect for that environment.\n\nList every peak that does not fit, and for each one propose what structural feature would explain it better.\n\nThen propose the single 2D experiment that would most cheaply settle the remaining ambiguity, and say what you would expect to see if I am right.'),
              co('mistake', 'The honest use of this', '<p>Treat a prediction as a <strong>hypothesis generator</strong>. Its real value is the question "which peak does not fit, and what would explain it?", because that question reliably sends you to a 2D experiment you would otherwise have skipped. Do not put a predicted shift in a paper, and do not let a prediction settle a structure that a COSY or HSQC could settle properly.</p>'),
              quiz('Claude predicts a spectrum that matches your observed data well. What has it established?',
                ['That your structure is correct', 'That your structure is consistent with the data, which is also true of any isomer with similar environments', 'That you do not need 2D experiments'],
                1,
                'Agreement is consistency, not proof. Regioisomers and diastereomers frequently have very similar 1D spectra, and the white paper did not assess stereochemistry at all. The prediction narrows the candidates; the 2D experiment decides.'),
              check('Checkpoint', ['I know the reported accuracy and the size of the evaluation behind it', 'I asked which predictions depend on conformation', 'I asked which 2D experiment would settle the ambiguity'])
            ]
          }
        ]
      },

      /* ================= 7. WRITING AND REFERENCE ================= */
      {
        id: 'writing', title: 'Module 7: Writing up, and the prompt library',
        lessons: [
          {
            id: 'reports', title: 'Reports, methods and handing work on', blocks: [
              p('The output of a Claude Science session does not have to stay in the chat. Several formats are built in, and the choice matters for whether anyone can check the work later.'),
              table(['Ask for', 'What you get', 'Use it for'], [
                ['A <strong>report</strong>', 'A document with each number footnoted to its source. Can be a Word file if you ask', 'Something a supervisor or collaborator will read and question'],
                ['An <strong>export</strong> of the analysis', 'A summary, the notebook, the package list and the results. Your input data files are not included', 'Handing an analysis to a colleague or a student'],
                ['The <strong>Notebook</strong>', 'Every step of code with its output, downloadable as a Jupyter notebook', 'The permanent record for a thesis, a paper or a reviewer'],
                ['A <strong>.tex</strong> file', 'LaTeX source you can edit in place, with a compiled PDF', 'A manuscript or a thesis chapter'],
                ['A <strong>shared chat</strong>', 'A view-only copy, with figures and structures still explorable in the viewers for people in your organisation', 'A group meeting, or a question to a collaborator']
              ]),
              h('A methods section that is true'),
              prompt('Use Claude Science. Draft the methods paragraph for the dose-response analysis we just did.\n\nIt must describe exactly what was done, not what is usually done: the curve model, the normalisation, how repeats were combined, every exclusion and its reason, and the software with version numbers taken from the notebook rather than from memory.\n\nWrite it in the style of our J Med Chem papers - PMID 41870364 is a good model - and then list separately anything a reviewer would ask for that we have not recorded.'),
              co('mistake', 'The one thing not to delegate', '<p>Never accept a methods paragraph you have not checked against the notebook. The failure is not invention, it is plausible generality: "curves were fitted using a four-parameter logistic model" when what ran was three-parameter with a fixed Hill slope. Ask for the version numbers from the notebook and read them.</p>'),
              h('Two smaller things worth knowing'),
              ul([
                '<strong>Funding.</strong> The core plugin searches US federal funding opportunities on Grants.gov. Useful for a specific question ("current NIH calls relevant to antimalarial target validation"), not for UK funding.',
                '<strong>Figure iteration.</strong> Clicking a figure and commenting is much faster than describing a change in prose. <strong>Queue</strong> several comments and send them at once; the next version addresses all of them.'
              ]),
              check('Checkpoint', ['I know the difference between a report, an export and the notebook', 'I checked a drafted methods paragraph against the notebook'])
            ]
          },
          {
            id: 'prompt-library', title: 'The prompt library', blocks: [
              p('Copy, then swap in your own target, file or compound. Each one follows the four-part shape from <a href="#/claude-science/prompt-anatomy">Module 1</a>: question, named source, deliverable, check.'),
              sub('Compounds and targets'),
              table(['Job', 'Prompt'], [
                ['Comparable SAR table', '"Search ChEMBL, BindingDB and PubMed for published antagonists of [[target]]. One table: compound, series, mechanism, assay type, readout and units exactly as published, cell background, species, ChEMBL ID, PMID. Do not convert between readouts. Start by reproducing the published value for [[known compound]] so I can check your sourcing."'],
                ['Analogue and prior-art scan', '"Find compounds within Tanimoto 0.7 of [[SMILES]] in PubChem, ChEMBL and ZINC22, and separately anything sharing the [[core]] scaffold. Report any activity at [[target family]] with its PMID, and purchasability where ZINC22 shows it. Name the searches that returned nothing."'],
                ['Selectivity picture', '"For [[compound]], collect every reported activity across the whole [[receptor]] family from ChEMBL and BindingDB, with assay and PMID per value, and tell me which claimed selectivities rest on a single measurement."'],
                ['Target dossier', '"Build a dossier on [[target]]: genetics and expression evidence, every clinical trial of a modulator with phase, sponsor and outcome, and the published chemical matter grouped by mechanism. Footnote every claim, then list what the record does not tell us."'],
                ['Property profile', '"For the attached SMILES list, compute MW, cLogP, TPSA, HBD, HBA, rotatable bonds, fraction sp3 and stereocentre count with RDKit. Report parse failures by row. Plot each against our measured potency with Spearman rho and p. Say which trends are strong enough to act on at this n."']
              ]),
              sub('Structures and modelling'),
              table(['Job', 'Prompt'], [
                ['Structure census', '"Find every experimental structure of [[protein]] in the PDB: ID, ligand, resolution, method, loop completeness, publication. Then open [[the one I care about]] in the viewer and list the residues within 5 A of the ligand."'],
                ['Model quality check', '"Fetch the AlphaFold DB model for [[UniProt ID]] and report per-residue pLDDT across the residues lining [[pocket]]. Tell me whether this pocket is reliable enough to dock into."'],
                ['Pose triage', '"For the attached docked poses: contact residues within 4 A by interaction type, buried SASA, ligand strain versus an RDKit-minimised conformer, unsatisfied buried donors. Rank by agreement with the mutagenesis in [[PMID]], not by score. Contact fingerprint as a heatmap."'],
                ['Covalent geometry', '"Measure the approach geometry at [[Cys]] for each attached pose: S-to-carbon distance, attack angle, warhead dihedral, thiol exposure. Plot each against measured EC50 and tell me which single term separates potent from weak."'],
                ['Macrocycle conformers', '"Generate conformer ensembles for these macrocycles with RDKit settings suitable for large rings - say which settings and why - and compare backbone dihedral distributions, radius of gyration and intramolecular H-bonding. Report how many conformers converged."'],
                ['Prediction output triage', '"Parse this Boltz-2 or AlphaFold output directory: confidence per sample, pairwise backbone RMSD, which samples agree on the binding mode. Then tell me how much of the agreement is evidence and how much is self-consistency."']
              ]),
              sub('Your own data'),
              table(['Job', 'Prompt'], [
                ['Dose-response', '"Tell me your proposed approach first: normalisation, curve model, repeat handling, Hill slope treatment. Then fit, and give EC50 with 95% CIs, the slope with its CI, exclusions and reasons, and a figure with mean and SEM on a log axis."'],
                ['Schild analysis', '"Fit these curves, compute dose ratios, make the Schild plot, report the slope with its 95% CI and the pA2, and tell me whether the slope is distinguishable from unity and what it would mean if not."'],
                ['Binding and selectivity', '"Fit these FP titrations, report Kd with CIs, and give fold-selectivity with a propagated error rather than a ratio of point estimates."'],
                ['Helicity', '"Compute fractional helicity from these CD spectra for the stapled and unstapled peptides, say which method you used for mean residue ellipticity and why, and overlay the spectra."'],
                ['Condition screen', '"Conversion heatmap of condition against substrate; best condition per transformation with its margin over the next; and flag any condition tested on only one substrate. Summarise the data, do not interpret it."'],
                ['Purity', '"Integrate these HPLC traces, report purity per compound, flag anything below 95%, and show me the baseline you used."']
              ]),
              sub('Literature and writing'),
              table(['Job', 'Prompt'], [
                ['Cited review', '"Review [[topic]] from PubMed, bioRxiv and Europe PMC since [[year]], organised by [[strategy, not chronology]]. PMID or DOI inline for every claim; name the assay in the same sentence as any number. End with agreed / contested / unshown. Then run the Reviewer and tell me what it flagged and what you removed."'],
                ['The case against', '"I am about to argue [[claim]]. Find the strongest published evidence against it, including failed attempts and cases where affinity improved without cellular activity. Table of failure modes with citations, ranked by relevance to my case, and the experiment that would distinguish them early."'],
                ['SI mining', '"From the attached SI PDFs, extract every [[reaction type]] condition into one table: catalyst, ligand, base, solvent, equivalents, time, temperature, substrate, conversion, with paper and SI page per row. Mark ambiguous values unclear rather than guessing."'],
                ['Spectrum assignment', '"Predict 1H and 13C for my proposed structure and compare peak by peak with the attached data: observed, predicted, difference, within-tolerance. List every peak that does not fit with a structural explanation, then name the one 2D experiment that would settle it."'],
                ['Methods paragraph', '"Draft the methods for the analysis we just did: exactly what ran, every exclusion, software versions taken from the notebook. Then list what a reviewer would ask for that we have not recorded."'],
                ['Group record', '"Find every paper by [[author]] at [[institution]] since [[year]] on PubMed and Europe PMC. Table of year, journal, PMID, DOI, platform or target, one-sentence result. Group into research threads and give the open question at the end of each."']
              ]),
              check('Checkpoint', ['I have run one prompt from each of the four groups', 'I have one of my own prompts saved somewhere I will find it again'])
            ]
          },
          {
            id: 'claude-science-cheatsheet', title: 'Habits and cheat sheet', blocks: [
              p('Claude Science is fast, and confident whether or not it is right. Four habits catch nearly everything that matters. Print this page from <strong>Settings</strong> (the cog, bottom left).'),
              h('The four habits'),
              table(['Habit', 'In practice'], [
                ['<strong>Ask for the plan before the work</strong>', '"Tell me the approach before you run it." Correcting a plan costs a minute; distrusting a finished figure costs an afternoon.'],
                ['<strong>Demand identifiers</strong>', 'PMIDs, DOIs, ChEMBL and PDB IDs, SI page numbers. Then open two of them at random.'],
                ['<strong>Ask how a number was made</strong>', '"Show me the code." Open <strong>Details</strong> on the figure. Look at what was excluded, filtered or averaged.'],
                ['<strong>Keep the record</strong>', 'Run the <strong>Reviewer</strong>, then download the <strong>Notebook</strong> for anything that will outlive the chat.']
              ]),
              h('Chemistry traps, specifically'),
              table(['Trap', 'What to ask for'], [
                ['Mixed readouts', 'pA<sub>2</sub>, pK<sub>i</sub>, pIC<sub>50</sub>, K<sub>d</sub> in separate columns; no conversions'],
                ['Mechanism blur', 'A mechanism column: competitive, non-competitive, unclear'],
                ['Assay and species mismatch', 'Cell background and species per row, never averaged'],
                ['Docking or predicted affinity quoted as a real one', 'Ranking language only, and agreement with independent evidence'],
                ['Descriptors outside their calibration', '"Say which descriptors you would not trust at this molecular size"'],
                ['Silently dropped rows', '"Report parse failures and exclusions by row number"'],
                ['Predicted spectra treated as assignment', '"Which peak does not fit, and which 2D experiment settles it?"'],
                ['Plausible-sounding methods text', 'Version numbers from the notebook, and read them']
              ]),
              h('Reference'),
              table(['Setting up', ''], [
                [a(SCI), 'turn on Claude Science, add plugins, add compute'],
                ['Research and analysis + Life sciences', 'the two plugin sets to add'],
                ['Settings &gt; Capabilities', 'Create and edit files; Allow plugin-listed web requests; Use the internet while making files'],
                ['Organization settings &gt; Claude Science', 'where a Team or Enterprise Owner switches it on']
              ]),
              table(['In a chat', ''], [
                ['<strong>+</strong> &gt; <strong>Science</strong>, or "Use Claude Science to&hellip;"', 'make sure the science tools are used'],
                ['<code>/</code>', 'pick a skill yourself'],
                ['<strong>Manual</strong> / <strong>Auto</strong>', 'approve each step, or fewer'],
                ['Click a figure, then comment; <strong>Queue</strong>', 'change part of a result, or several at once'],
                ['Activity panel &gt; <strong>Reviewer</strong>', 'check citations, traceability and figure-code agreement'],
                ['<strong>Notebook</strong> (book icon)', 'every step of code; download as Jupyter'],
                ['<strong>Details</strong> on a figure', 'the code and package versions behind it'],
                ['"Export this analysis"', 'summary + notebook + packages + results for a colleague']
              ]),
              co('safety', 'Data, and the one hard line', '<p>Files you attach are uploaded to your Claude account, and by default code runs on Anthropic\'s cloud. Before attaching <strong>unpublished</strong> data, structures or sequences, check with your supervisor that it is allowed for that project and follow the University\'s guidance on AI tools and research data. Never put in passwords, API keys, or anything identifying a person: Claude Science is not HIPAA eligible and must not receive protected health information. It is a research tool, not for clinical or diagnostic use. And do not connect Woody without agreement.</p>'),
              p('Official documentation: ' + a(DOCS + 'overview', 'overview') + ', ' + a(DOCS + 'get-started', 'getting started') + ', ' + a(DOCS + 'connectors-and-skills', 'connectors and skills') + ', ' + a(DOCS + 'your-own-compute', 'your own compute') + ', ' + a(DOCS + 'artifacts', 'artifacts') + '. Chemistry white paper: ' + a('https://www.anthropic.com/research/making-claude-a-chemist', 'Making Claude a chemist') + ' (5 June 2026).'),
              check('Checkpoint', ['I have the four habits', 'I know the chemistry traps to ask against', 'I know what must not go into a chat'])
            ]
          }
        ]
      }
    ]
  });
})();
