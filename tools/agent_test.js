// Quick check that every sage answers every preset without errors: node tools/agent_test.js
global.window = global; global.location = { search: '' };
const fs = require('fs'); process.chdir(__dirname + '/..');
for (const f of ['js/rng.js','js/content/risks.js','js/content/principles.js','js/content/levels.js','js/content/tacitus.js','js/content/dispatches.js','js/content/rootcause.js','js/content/unlocks.js','js/content/topics.js','js/engine.js','js/ui.js','js/agent.js']) { try { eval(fs.readFileSync(f, 'utf8')); } catch (e) { if (!/document|querySelector/.test(e.message)) throw e; } }
(async () => {
  const s = AQ.createState(7); AQ.snapshot(s, 'start');
  for (const lv of AQ.CONTENT.levels) {
    s.level = lv.n; s.year = lv.year;
    const decs = lv.execution ? [{ id: 'year132', type: 'choice', options: lv.years[132].mitigations }] : lv.decisions.length ? lv.decisions : [{ id: 'card', type: 'choice', options: [] }];
    if (lv.execution) { AQ.startExecution(s); s.year = 132; }
    for (const d of decs) {
      const ctx = { s, level: lv, dec: d, current: d.type === 'slider' ? d.initial : null };
      AQ.agent.resetBudget();
      for (const q of AQ.agent.presets(ctx).slice(0, 3)) { const a = await AQ.agent.ask(ctx, { id: q.id }); console.log(`[${lv.sage}/${d.id}] ${q.label}\n   ${a.text.replace(/\n/g, '\n   ')}${a.sig ? '\n   ' + a.sig : ''}`); }
      for (const t of ['just decide for me', 'how much will this cost?', 'are we going to be late?', 'what dont we know yet', 'is it safe?', 'what about the contractor', 'is it worth it', 'which concept should I pick?']) { const a = await AQ.agent.ask(ctx, { text: t }); console.log(`[${lv.sage}] "${t}" -> ${a.text.slice(0, 110)}`); }
      if (d.type === 'slider') AQ.commit(s, d, d.initial); else if (d.type === 'multi') AQ.commit(s, d, []); else if (d.options.length) AQ.commit(s, d, d.options[0]);
      break;
    }
  }
})();
