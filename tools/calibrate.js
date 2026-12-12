// Calibration harness (v3): auto-plays paths over 300 seeds and reports outcomes, including loss reasons.
// Run: node tools/calibrate.js [--breakdown]
// Targets (GAME_DESIGN §4/§12):
//   HISTORY (3m ask, prestige, no survey, ignores props)  → loses almost always (overall budget / safety), spent ≈ 7–8m
//   GOOD-<concept> (sensible play)                        → wins ≥ 75% for each concept; Long Line or Cisterns easiest
//   NAIVE (sensible shaping but never asks about details) → loses to the props incident
global.window = global; global.location = { search: '' };
const fs = require('fs'); process.chdir(__dirname + '/..');
for (const f of ['js/rng.js','js/content/risks.js','js/content/principles.js','js/content/levels.js','js/content/tacitus.js','js/content/dispatches.js','js/content/rootcause.js','js/content/unlocks.js','js/engine.js']) eval(fs.readFileSync(f, 'utf8'));
AQ.fmt = k => Math.round(k) + 'k';
const L = AQ.CONTENT.levels;

function play(path, seed) {
  const s = AQ.createState(seed); AQ.snapshot(s, 'start');
  outer: for (const lv of L) {
    if (lv.n >= 2 && lv.n <= 4) { AQ.dispatch(s, lv.n - 2); if (AQ.checkLoss(s)) break outer; }
    s.level = lv.n; s.year = lv.year;
    const UN = id => AQ.CONTENT.unlocks.find(u => u.id === id);
    if (lv.id === 'maecenas' && path.asksWater) AQ.applyEffects(s, UN('water_rights').effects(s));
    if (lv.id === 'cato' && path.asksWaterLate && !s.flags.waterRights) AQ.applyEffects(s, UN('water_rights').effects(s));
    if (path.useUnlocks) { s.flags.u_smart_pull = true; }
    if (path.paysQuestions) { const Q = AQ.CONTENT.questions; const ids = { minerva: ['concept'], maecenas: ['phasing', 'contract'], cato: ['the_ask'] }[lv.id] || [];
      ids.forEach(k => (Q[k] || []).forEach(q => AQ.applyEffects(s, Object.assign({}, q.cost, q.effects || {})))); if (lv.id === 'agrippa') AQ.applyEffects(s, Q.close[0].cost); }
    if (lv.execution) {
      if (path.p1s) path.p1s.push(Math.round(AQ.downside(s, AQ.simulate(s, 4000)).p1));
      AQ.startExecution(s); let late = null;
      for (const y of [132, 133, 134]) {
        const opts = (late ? [late] : []).concat(lv.years[y].mitigations);
        if (path.asksProps && y >= path.asksProps) s.hazard.unlocked = true;
        const pick = path.season(y, opts, s);
        late = AQ.execSeason(s, lv, y, pick, { fixProps: s.hazard.unlocked && path.fixesProps }).lateFix;
        if (s.lost) break outer;
        const co = AQ.closeOptions(s, y);
        AQ.closeYear(s, y, co ? path.close(co, s) : null);
        if (AQ.checkLoss(s)) break outer;
      }
      AQ.commission(s);
      if (s.lost) break;
      const co = AQ.closeOptions(s, 135); AQ.closeYear(s, 135, co ? path.close(co, s) : null);
      if (AQ.checkLoss(s)) break;
      continue;
    }
    for (const d of lv.decisions) {
      let payload;
      if (d.type === 'slider') payload = path.slider(d, s);
      else if (d.type === 'multi') payload = d.options.filter(o => path.multi(d).includes(o.id));
      else {
        let opts = d.options;
        if (path.useUnlocks) { const u = AQ.CONTENT.unlocks.find(x => x.kind === 'option' && x.decision === d.id); if (u) opts = opts.concat(u.option); }
        payload = opts.find(o => o.id === path.choice[d.id]) || d.options[0];
      }
      AQ.commit(s, d, payload);
      if (path.useUnlocks && d.id === 'the_ask') AQ.applyEffects(s, AQ.CONTENT.unlocks.find(u => u.id === 'held_contingency').effects(s, payload));
      if (AQ.checkLoss(s)) break outer;
    }
  }
  if (path.agg) { s.risks.forEach(r => { if (r.status === 'materialised' && r.kind === 'cost') path.agg[r.id] = (path.agg[r.id] || 0) + r.realised; }); }
  if (path.showRoot && s.lost && path.shown < 2) { path.shown++; const rc = AQ.CONTENT.rootCause(s); console.log('   ['+s.lost.reason+'] '+(rc ? rc.line + ' ROOT: ' + rc.root.decision + ' | chain: ' + rc.chain.map(c => c.decision).join(' > ') : 'no root found')); }
  return { won: !s.lost, reason: s.lost ? s.lost.reason : 'won', ask: s.ask, spent: s.spentToDate, value: s.benefit - s.costEstimate - (s.extraSpend || 0),
    bp: AQ.budgetPredictability(s).value, pc: s.pc, eng: s.eng, safety: s.safety };
}

const closeSensible = (co, s) => {
  const by = id => co.options.find(o => o.id === id);
  if (s.strikes === 0 && Math.abs(co.variance) < 0.2) return s.pc > 30 ? by('rephase') : by('accept');
  return s.pc > 20 ? by('rephase') : (by('pull_forward') || by('defer') || by('rephase'));
};
const HISTORY = {
  slider: d => d.historyValue, multi: () => [],
  choice: { concept: 'long_line', phasing: 'one_campaign', contract: 'fixed_price' },
  season: (y, opts) => opts.find(o => ({ 132: 'hold', 133: 'night_shift', 134: 'father_letter' })[y] === o.id) || opts[0],
  close: co => co.options.find(o => o.id === 'accept'), asksProps: 0, fixesProps: false
};
function good(concept) {
  return { asksWater: true,
    slider: (d, s) => d.id === 'scope' ? 30 : d.id === 'survey' ? (concept === 'cisterns' ? 60 : 120) : (pr => Math.round((pr.p80 + 300) / 100) * 100)(AQ.project(s, d, 5000)),
    multi: () => concept === 'siphon' ? ['alignment_check', 'honest_reports'] : concept === 'cisterns' ? ['gauge_summer', 'honest_reports'] : ['alignment_check', 'honest_reports'],
    choice: { concept, phasing: 'phased', contract: 'owner_led' },
    season: (y, opts) => opts.find(o => ['forward_buy_lime', 'resurvey_tunnel', 'extra_spring'].includes(o.id) || /_late$/.test(o.id)) || opts[0],
    close: closeSensible, asksProps: 132, fixesProps: true
  };
}
const NAIVE = Object.assign(good('long_line'), { asksProps: 0, fixesProps: false, asksWater: false });
const NOWATER = Object.assign(good('long_line'), { asksWater: false });
const WATERLATE = Object.assign(good('long_line'), { asksWater: false, asksWaterLate: true });
// SAGE: asks everything, uses the unlocks, and asks at the P50 + held contingency (cheaper in favour)
function sage(concept) {
  return Object.assign(good(concept), { useUnlocks: true,
    choice: { concept: concept === 'siphon' ? 'siphon_tested' : concept, phasing: 'phased_council', contract: 'owner_led' },
    slider: (d, s) => d.id === 'scope' ? 30 : d.id === 'survey' ? (concept === 'cisterns' ? 60 : 120) : (pr => Math.round(pr.p50 / 100) * 100)(AQ.project(s, d, 5000)),
    close: (co, s) => co.options.find(o => o.id === 'pull_forward_smart') || closeSensible(co, s) });
}
const MID = Object.assign(good('long_line'), {
  slider: (d, s) => d.id === 'scope' ? 55 : d.id === 'survey' ? 60 : (pr => Math.round(pr.p50 / 100) * 100)(AQ.project(s, d, 5000)),
  choice: { concept: 'long_line', phasing: 'one_campaign', contract: 'target_cost' },
  season: (y, opts) => opts.find(o => ({ 132: 'extra_masons', 133: 'resurvey_tunnel', 134: 'write_hadrian' })[y] === o.id) || opts[0],
  close: (co) => co.options.find(o => o.id === 'accept'), asksProps: 133 });
const SLOPPY = Object.assign(good('cisterns'), { slider: (d, s) => d.id === 'scope' ? 80 : d.id === 'survey' ? 0 : (pr => Math.round((pr.p80 + 300) / 100) * 100)(AQ.project(s, d, 5000)),
  choice: { concept: 'cisterns', phasing: 'one_campaign', contract: 'fixed_price' }, multi: () => [] });
const SLOPPY_SAVED = Object.assign({}, SLOPPY, { multi: () => ['gauge_summer', 'alignment_check', 'honest_reports', 'scope_freeze'] });
const LATE_PROPS = Object.assign(good('long_line'), { asksProps: 134, fixesProps: true });

const N = 300;
for (const [name, path] of [['ASKALL-long', Object.assign(sage('long_line'), { paysQuestions: true })], ['ASKALL-cist', Object.assign(sage('cisterns'), { paysQuestions: true })], ['SAGE-long', sage('long_line')], ['SAGE-cist', sage('cisterns')], ['SAGE-siph', sage('siphon')], ['NOWATER', NOWATER], ['WATERLATE', WATERLATE], ['HISTORY', HISTORY], ['GOOD-long', good('long_line')], ['GOOD-cist', good('cisterns')], ['GOOD-siph', good('siphon')], ['NAIVE', NAIVE], ['MID', MID], ['LATEPROP', LATE_PROPS], ['SLOPPY', SLOPPY], ['SLOPPY+C', SLOPPY_SAVED]]) {
  if (process.argv.includes('--breakdown')) path.agg = {};
  if (process.argv.includes('--roots')) { path.showRoot = true; path.shown = 0; }
  path.p1s = []; const rs = []; for (let sd = 1; sd <= N; sd++) rs.push(play(path, sd));
  const avg = k => Math.round(rs.reduce((a, r) => a + r[k], 0) / rs.length);
  const reasons = {}; rs.forEach(r => reasons[r.reason] = (reasons[r.reason] || 0) + 1);
  const wins = rs.filter(r => r.won);
  console.log(name.padEnd(9), `win ${Math.round(100 * wins.length / N)}%`.padEnd(9), 'ask', avg('ask'), 'spent', avg('spent'), 'value', avg('value'), 'PC', avg('pc'), 'eng', avg('eng'), 'safety', avg('safety'),
    '|', Object.entries(reasons).map(([k, v]) => `${k} ${Math.round(100 * v / N)}%`).join(', '));
  if (path.p1s.length) { const a = path.p1s.slice().sort((x, y) => x - y); console.log('   P1 at gate: min', a[0], 'p10', a[Math.floor(a.length*.1)], 'med', a[Math.floor(a.length/2)], 'max', a[a.length-1], '| <0:', Math.round(100*a.filter(x=>x<0).length/a.length)+'%'); }
  if (path.agg) console.log('   cost breakdown (avg k dr):', Object.entries(path.agg).map(([k, v]) => k + ' ' + Math.round(v / N)).join(', '));
}
