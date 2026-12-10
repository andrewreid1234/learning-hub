/* Claude Science: a short setup guide and tips for using Anthropic's Claude Science for research.
 * "Claude Science" here means Claude Science in Claude (claude.ai/science): plugins inside the normal
 * Claude app. The separate Claude Science desktop app can no longer be downloaded and stops working on
 * 16 December 2026 (8 January 2027 on Enterprise), so this course does not cover it.
 * Facts were taken from the official documentation (claude.com/docs/claude-science-in-claude/...) on
 * 2026-12-10. Claude Science is in beta and its menus change often: re-check the docs before relying on a
 * menu name. Connecting Woody as remote compute has NOT been tried; the lesson says so. */
(function () {
  'use strict';
  var p = function (html) { return { t: 'p', html: html }; };
  var h = function (text, id) { return { t: 'h', text: text, id: id }; };
  var ul = function (items) { return { t: 'list', items: items }; };
  var ol = function (items) { return { t: 'list', items: items, ordered: true }; };
  var code = function (text, label) { return { t: 'code', text: text, label: label }; };
  var co = function (kind, label, html) { return { t: 'callout', kind: kind, label: label, html: html }; };
  var table = function (head, rows) { return { t: 'table', head: head, rows: rows }; };
  var check = function (title, items) { return { t: 'check', title: title, items: items }; };
  var quiz = function (q, opts, answer, why) { return { t: 'quiz', q: q, opts: opts, answer: answer, why: why }; };
  var a = function (url, text) { return '<a href="' + url + '" target="_blank" rel="noopener">' + (text || url.replace(/^https:\/\//, '')) + '</a>'; };

  var SCI = 'https://claude.ai/science';
  var DOCS = 'https://claude.com/docs/claude-science-in-claude/';

  Hub.register({
    id: 'claude-science',
    title: 'Claude Science',
    tag: 'Quick start',
    minutes: 30,
    blurb: 'Set up Claude Science, the research tools in Claude, then learn how to get trustworthy results from it: searching papers and databases such as PubMed, ChEMBL and the PDB, analysing your own data and making figures you can check.',
    modules: [

      /* ============ 1. GET SET UP ============ */
      {
        id: 'setup', title: 'Module 1: Get set up', lessons: [
          {
            id: 'what-is-claude-science', title: 'What Claude Science is', blocks: [
              p('<strong>Claude Science</strong> is a set of research tools that you switch on inside the normal Claude app (' + a('https://claude.ai') + ', the desktop app or the phone app). Once it is on, you ask Claude a research question in a chat, and it can search papers and scientific databases, write and run code on your data, and give you figures and tables you can open, question and download.'),
              co('note', 'Which Claude Science?', '<p>There used to be a separate <strong>Claude Science desktop app</strong>. It can no longer be downloaded and stops working on 16 December 2026, so ignore any guide that tells you to install it. Everything in this course uses <strong>Claude Science in Claude</strong>, at ' + a(SCI) + '. It is in beta, so menus and names may have moved since this course was written (December 2026). If something here does not match what you see, the ' + a(DOCS + 'overview', 'official documentation') + ' is the authority.</p>'),
              h('What comes with it'),
              p('Claude Science arrives as <em>plugins</em>: bundles of skills (instructions Claude follows for a kind of task) and connectors (live links to outside databases). There are two sets:'),
              table(['Set', 'What it gives you'], [
                ['<strong>Research and analysis</strong>', 'The core <strong>Claude Science</strong> plugin, for any field. Runs code on your data, finds and checks papers, makes figures, reads long PDFs. You need this one.'],
                ['<strong>Life sciences</strong>', 'Plugins for specific fields, each connected to the databases for that field. Needs Research and analysis as well.']
              ]),
              p('The Life sciences plugins most useful to this group:'),
              table(['Plugin', 'Databases it reaches'], [
                ['Small molecules', 'ChEMBL, PubChem, BindingDB, ChEBI, Rhea, ZINC22'],
                ['Protein structure', 'RCSB PDB, AlphaFold DB, EMDB'],
                ['Gene and protein lookup', 'UniProt, InterPro, Ensembl, Human Protein Atlas, QuickGO and others'],
                ['Drug research', 'ChEMBL, Open Targets, ClinicalTrials.gov, Drugs@FDA, openFDA labels, PubMed'],
                ['Biomedical literature', 'PubMed and bioRxiv'],
                ['Pathways', 'Reactome, STRING, IntAct, Complex Portal'],
                ['Protein design', 'ProteinMPNN, SolubleMPNN, LigandMPNN']
              ]),
              p('The full list is on the ' + a(DOCS + 'connectors-and-skills', 'connectors and skills page') + '.'),
              co('summary', 'The one idea to keep', '<p>Claude Science is Claude with a lab bench attached: databases to look things up in and a computer to run code on. You still decide the question and check the answer.</p>'),
              check('Checkpoint', ['I know Claude Science is switched on inside the normal Claude app, not installed separately', 'I know the two plugin sets and that Research and analysis is the one I need'])
            ]
          },
          {
            id: 'turn-on', title: 'Turn it on (five minutes)', blocks: [
              h('What you need'),
              ul(['A <strong>paid Claude plan</strong>: Pro, Max or Ultra (a personal subscription), or a Team or Enterprise plan (an organisation account). It is not available on the Free plan. There is nothing extra to buy: Claude Science is included in the plan and uses the same usage limits.', 'A <strong>computer</strong> for the first setup. After that it works on your phone too.']),
              h('On a personal plan (Pro, Max or Ultra)'),
              ol([
                'Sign in at ' + a('https://claude.ai') + ' on a computer.',
                'Go to ' + a(SCI) + ' and select <strong>Turn on Claude Science</strong>.',
                'Add both sets: <strong>Research and analysis</strong> and <strong>Life sciences</strong>.',
                'When setup shows the settings below, make sure all three are on. You can also find them later in <strong>Settings &gt; Capabilities</strong>.'
              ]),
              table(['Setting', 'Why it matters'], [
                ['<strong>Create and edit files</strong> (in some accounts <strong>Code execution and file creation</strong>)', 'Lets Claude run code. Without it, no analyses and no skills.'],
                ['<strong>Allow plugin-listed web requests</strong>', 'Lets Claude reach the databases the plugins list. Without it, the plugins are mostly empty.'],
                ['<strong>Use the internet while making files</strong> (in some accounts <strong>Allow network egress</strong>)', 'Lets the code install packages and reach those databases.']
              ]),
              h('On a Team or Enterprise plan'),
              p('An <strong>Owner</strong> of the organisation has to switch it on first, in <strong>Organization settings &gt; Claude Science</strong>, by selecting <strong>Set up</strong>. Then each member goes to ' + a(SCI) + ' and selects <strong>Turn on Claude Science</strong>, unless the Owner has already added it for them. If you see <strong>Request access</strong> instead, select it to ask your Owner. If you are using a University or department account, the Owner is whoever manages that account, not you.'),
              co('mistake', 'If a database does not answer', '<p>Right after setup, the connections can take a few minutes to start working. Wait a few minutes, then start a <strong>new</strong> chat. An old chat does not pick up new settings.</p>'),
              co('note', 'Projects', '<p>Claude Science does not yet work inside the <em>new</em> version of Claude projects (beta). Use it in an ordinary chat outside a project.</p>'),
              check('Checkpoint', ['I am signed in on a paid plan', 'I have turned on Claude Science and added both sets', 'The three settings in Settings > Capabilities are on'])
            ]
          },
          {
            id: 'first-analysis', title: 'Your first session', blocks: [
              p('Start a new chat. To make sure Claude uses its science tools, either choose <strong>Science</strong> from the <strong>+</strong> menu in the message box, or say "Use Claude Science" in your message.'),
              h('Try 1: a database question'),
              p('This uses only published data, so it is safe to try anywhere:'),
              code('Use Claude Science to look up TUG-891 in ChEMBL and summarise its reported activity at FFA4 (GPR120): assay types, potency values and the papers they come from. Make a table, and give me the ChEMBL and PubMed IDs so I can check them.', 'paste into a new chat'),
              h('Try 2: your own data'),
              p('Attach a file (a CSV of results, for example) from the <strong>+</strong> menu in the message box, then ask something like:'),
              code('Use Claude Science to test whether the treated and control groups in this file differ. Tell me which test you would use and why before you run it, then make a figure.', 'paste into a new chat, with a file attached'),
              h('What happens next'),
              ol([
                '<strong>Approve the code.</strong> In <strong>Manual</strong> mode (the setting in the message box) Claude shows you each piece of code before it runs. Read it and approve it. <strong>Auto</strong> asks less often; stay on Manual until you trust how it works.',
                '<strong>Open the results.</strong> Figures and tables appear in the chat. Click a part of a figure or table and write a comment to ask a question or request a change ("make the y-axis log scale", "why is this point excluded?").',
                '<strong>Check how it was made.</strong> Ask "show me the code that produced this figure", or download the analysis as a Jupyter notebook.'
              ]),
              co('note', 'Where the code runs', '<p>By default the code runs on Anthropic\'s cloud computers, not on your laptop. If you leave a chat idle, the data it had loaded may be cleared. Your files are not deleted; Claude just reloads them when you continue.</p>'),
              check('Checkpoint', ['I ran a database question and got IDs I could check', 'I attached a file and approved the code Claude ran on it', 'I commented on a figure to change it']),
              quiz('Claude gives you a potency value for a compound. What do you do before putting it in a report?', ['Nothing: it came from a database', 'Follow the ChEMBL or PubMed ID it gave and check the value in the source', 'Ask Claude if it is sure'], 1, 'Claude can make mistakes, including in what it reports from a database. The ID takes you to the source in a few seconds; asking Claude to re-assure you is not a check.')
            ]
          }
        ]
      },

      /* ============ 2. GET THE MOST OUT OF IT ============ */
      {
        id: 'tips', title: 'Module 2: Getting the most out of it', lessons: [
          {
            id: 'good-habits', title: 'Habits for trustworthy results', blocks: [
              p('Claude Science is fast, and it is confident even when it is wrong. These habits keep the speed and catch the errors.'),
              h('Asking'),
              ul([
                '<strong>Give the context a colleague would need.</strong> What the experiment was, what the columns mean, what you already know, and what the result is for. "These are IC<sub>50</sub> values in nM from a calcium assay in CHO-FFA4 cells, three biological repeats" beats "analyse this".',
                '<strong>Ask for the plan before the work.</strong> "Tell me which test you would use and why before you run it" lets you correct the approach before it produces a figure you might trust too quickly.',
                '<strong>Name the source you want.</strong> "Search PubMed", "check ChEMBL", "get the structure from the PDB". Claude then uses the database instead of what it remembers.',
                '<strong>One question per chat.</strong> Long chats that wander get harder for Claude to follow and harder for you to reread. Start a fresh chat for a new question.',
                '<strong>Use the skills directly.</strong> Type <code>/</code> in the message box to see the skills and pick one yourself.'
              ]),
              h('Checking'),
              ul([
                '<strong>Check every citation.</strong> Ask for PubMed IDs, DOIs or database IDs, and open them. Make sure the paper exists and says what Claude says it does.',
                '<strong>Ask how a number was made.</strong> "How did you get this mean? Show the code." Look at what was excluded, filtered or averaged.',
                '<strong>Run the Reviewer.</strong> After Claude has run code, open the chat\'s activity panel and run the <strong>Reviewer</strong>, which checks the work again.',
                '<strong>Keep the notebook.</strong> Download the Jupyter notebook for anything that goes in a thesis, paper or group meeting. It is your record of exactly what was done, and it runs without Claude.'
              ]),
              h('Good uses for this group'),
              table(['Task', 'Try asking'], [
                ['Literature catch-up', '"Use Claude Science to review what has been published on FFA4 biased agonism since 2022. List the key papers with PubMed IDs and one line on each."'],
                ['Compound background', '"Find TUG-891 analogues in ChEMBL with measured FFA4 activity and plot potency against molecular weight."'],
                ['Structures', '"Find the experimental structures of FFA4 in the PDB and tell me which ligands and resolutions each has."'],
                ['Your own results', '"Fit a dose-response curve to each compound in this file, report EC<sub>50</sub> with 95% confidence intervals, and make a figure ready for a paper."'],
                ['Writing', '"Draft a methods paragraph for the analysis we just did, describing exactly the tests and software versions used."']
              ]),
              co('mistake', 'Do not', '<ul><li>Paste a result into a paper or report without checking it.</li><li>Trust a reference you have not opened.</li><li>Use it for clinical or diagnostic decisions: it is a research tool.</li></ul>'),
              check('Checkpoint', ['I give context and ask for a plan before an analysis', 'I check citations and IDs myself', 'I know where the Reviewer is and how to download the notebook'])
            ]
          },
          {
            id: 'data-and-compute', title: 'Your data, and running on bigger computers', blocks: [
              h('What you put in'),
              p('Files you attach are uploaded to your Claude account, and by default code runs on Anthropic\'s cloud computers. Before you attach <strong>unpublished</strong> data, sequences or structures, check with your supervisor that this is allowed for that project, and follow the University\'s guidance on using AI tools with research data. Published data and public databases are always fine.'),
              co('safety', 'Never put in', '<p>Passwords, API keys, or anything identifying patients or other people. Claude Science is not approved for protected health information.</p>'),
              h('Running on your own computer'),
              p('In the Claude desktop app on an Apple silicon Mac or a Windows PC, <strong>Settings &gt; Capabilities &gt; Let Claude Science run code on this computer</strong> runs the code on your machine instead, inside a protected virtual machine (up to 4 cores and 4 to 8 GB of memory). On a Mac you can then give it a whole folder with <strong>+ &gt; Add folder</strong>. This keeps data loaded for longer, but it is no faster than the cloud for big jobs.'),
              h('Running on a server such as Woody'),
              p('Claude Science can also connect to a Linux server or cluster and run jobs there, including GPU models such as AlphaFold2 and Boltz-2. The setup is one command, copied from <strong>Add compute</strong> under <strong>Remote compute</strong> at ' + a(SCI) + ' and run on the server.'),
              co('safety', 'Woody: ask first', '<p>Connecting Woody to Claude Science <strong>has not been tried or approved yet</strong>. Woody is shared and has no job queue, so a Claude session that launches GPU jobs affects everyone. Do not connect Woody without agreeing it with whoever administers it. If it is agreed, keep the sandbox on (never use the <code>--dangerously-skip-sandbox</code> option), check <code>nvidia-smi</code> before asking for GPU work, and follow the etiquette in <a href="#/woody/what-is-woody">Using Woody</a>.</p>'),
              p('For AlphaFold3 and Boltz-2 on Woody today, use the <a href="#/alphafold3/what-is-af3">AlphaFold3</a> and <a href="#/boltz/before">Boltz-2</a> courses, which run them by hand. Claude Science is still useful around those runs: preparing inputs, looking up sequences and ligands, and making sense of the output files you download.'),
              check('Checkpoint', ['I know my attached files go to the cloud and I check before attaching unpublished data', 'I know not to connect Woody without agreement'])
            ]
          },
          {
            id: 'claude-science-cheatsheet', title: 'Cheat sheet', blocks: [
              p('Print it from <strong>Settings</strong> (the cog, bottom left).'),
              table(['Setting up', ''], [
                [a(SCI), 'turn on Claude Science, add plugins, add compute'],
                ['Research and analysis + Life sciences', 'the two plugin sets to add'],
                ['Settings &gt; Capabilities', 'Create and edit files; Allow plugin-listed web requests; Use the internet while making files'],
                ['Organization settings &gt; Claude Science', 'where a Team or Enterprise Owner switches it on']
              ]),
              table(['In a chat', ''], [
                ['<strong>+</strong> &gt; <strong>Science</strong>, or "Use Claude Science to..."', 'make sure it uses the science tools'],
                ['<code>/</code>', 'pick a skill yourself'],
                ['<strong>Manual</strong> / <strong>Auto</strong>', 'approve each piece of code, or fewer'],
                ['Click a figure, then comment', 'question or change part of a result'],
                ['Activity panel &gt; Reviewer', 'have the work checked again'],
                ['Download as Jupyter notebook', 'keep a record that runs without Claude']
              ]),
              table(['Habits', ''], [
                ['Context first', 'what the data is, what it is for'],
                ['Plan before work', '"tell me the approach before you run it"'],
                ['Name the database', 'PubMed, ChEMBL, PDB, UniProt'],
                ['Check every ID and citation', 'open them yourself'],
                ['New question, new chat', 'and a new chat after changing settings'],
                ['Unpublished data', 'ask your supervisor first']
              ]),
              p('Official documentation: ' + a(DOCS + 'get-started', 'getting started') + ', ' + a(DOCS + 'connectors-and-skills', 'connectors and skills') + ', ' + a(DOCS + 'your-own-compute', 'your own compute') + '.')
            ]
          }
        ]
      }
    ]
  });
})();
