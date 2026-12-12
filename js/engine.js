/* Engine: state, effects and the three metrics. No story text in this file.
   Spec: docs/GAME_DESIGN.md §3. All money in k dr (thousands of drachmae). */
window.AQ = window.AQ || {};

AQ.MC_DRAWS = 2000;
/* Correlated risk: when a driver risk fires, the risks it drives become likelier (added probability). */
AQ.DRIVES = {
  tunnel_ground:   [{ id: 'claims', pAdd: 0.30 }, { id: 'quality_rework', pAdd: 0.35 }, { id: 'materials_labour', pAdd: 0.10 }],
  survey_gradient: [{ id: 'quality_rework', pAdd: 0.30 }, { id: 'claims', pAdd: 0.20 }],
  siphon_burst:    [{ id: 'quality_rework', pAdd: 0.30 }, { id: 'procurators', pAdd: 0.15 }],
  claims:          [{ id: 'quality_rework', pAdd: 0.20 }],
  materials_labour:[{ id: 'claims', pAdd: 0.10 }]
};
AQ.TAIL_SIGMA = 0.35;          // lognormal spread on risk impacts
AQ.EXEC_YEARS = [132, 133, 134, 135];

AQ.createState = function (seed) {
  const s = AQ._baseState(seed);
  AQ.varyRun(s);
  return s;
};
AQ._baseState = function (seed) {
  return {
    seed,
    rng: AQ.makeRng(seed),
    mcRng: AQ.makeRng(seed ^ 0x9E3779B9), // separate stream so the Monte Carlo doesn't shift the story rolls
    level: 0,
    year: 130,
    benefit: 9000,
    costEstimate: 3000,        // the political number: what Hadrian will grant
    ask: 3000,                 // what was asked of Hadrian (reset at the Cato gate)
    spentToDate: 0,
    risks: JSON.parse(JSON.stringify(AQ.CONTENT.startingRisks)),
    plan: {},                  // year -> k dr
    actual: {},                // year -> k dr
    phase: { 132: 0.25, 133: 0.30, 134: 0.30, 135: 0.15 }, // share of base scope by year (Cato can change)
    honesty: 0,
    eng: 60,                   // engineering integrity 0–100: will the water actually flow at commissioning?
    safety: 80,                // safety condition 0–100: below 40 with an open hazard = a major incident (game over)
    hazard: { unlocked: false, fixed: false }, // the reused-props thread in the tunnel (Agrippa)
    strikes: 0,                // consecutive years with in-year spend >10% off plan (either direction). 2 = lose
    carried: {},
    drawdown: {},              // risk hits funded from central contingency (count against OVERALL, not in-year)               // work deferred into a later year (k dr)
    deferNow: 0,               // fraction of this year's scheduled work deferred (set by choices)
    lost: null,                // { reason, year } once a fail condition trips
    pc: 60,                    // political capital: Hadrian's favour + local goodwill (0–100). Spent by unpopular-but-right moves
    reputation: 50,
    scopeCreep: [],
    surveyQuality: 0,
    flags: {},
    history: [],               // metric snapshots after each decision
    log: [],                   // choices taken, for Tacitus
    lessons: []
  };
};

/* ---------- Effects ---------- */
AQ.findRisk = (s, id) => s.risks.find(r => r.id === id);

AQ.applyEffects = function (s, fx) {
  if (!fx) return;
  if (fx.benefit) s.benefit += fx.benefit;
  if (fx.costEstimate) s.costEstimate += fx.costEstimate;
  if (fx.setAsk != null) s.ask = fx.setAsk;
  if (fx.honesty) s.honesty += fx.honesty;
  if (fx.pc) s.pc = Math.max(-20, Math.min(100, s.pc + fx.pc));
  if (fx.eng) s.eng = Math.max(0, Math.min(100, s.eng + fx.eng));
  if (fx.safety) s.safety = Math.max(0, Math.min(100, s.safety + fx.safety));
  if (fx.defer) s.deferNow += fx.defer;
  if (fx.fixHazard) s.hazard.fixed = true;
  if (fx.concept) s.concept = fx.concept;
  if (fx.reputation) s.reputation += fx.reputation;
  if (fx.surveyQuality != null) s.surveyQuality = fx.surveyQuality;
  if (fx.scope) s.scopeCreep.push(fx.scope);
  if (fx.flags) Object.assign(s.flags, fx.flags);
  if (fx.phase) Object.assign(s.phase, fx.phase);
  if (fx.spendNow) { AQ.spend(s, s.year, fx.spendNow); s.extraSpend = (s.extraSpend || 0) + fx.spendNow; } // surveys, checks, mitigations: real cost, outside the base estimate
  const r = fx.risks || {};
  (r.add || []).forEach(nr => { if (!AQ.findRisk(s, nr.id)) s.risks.push(Object.assign({ status: 'open' }, nr)); });
  (r.mod || []).forEach(m => {
    const k = AQ.findRisk(s, m.id); if (!k || k.status !== 'open') return;
    if (m.p != null) k.p = m.p;
    if (m.pMul != null) k.p = Math.min(0.99, k.p * m.pMul);
    if (m.impact != null) k.impact = m.impact;
    if (m.impactMul != null) k.impact *= m.impactMul;
  });
  (r.retire || []).forEach(id => { const k = AQ.findRisk(s, id); if (k && k.status === 'open') k.status = 'retired'; });
  (r.materialise || []).forEach(id => AQ.materialise(s, id, 1));
};

AQ.materialise = function (s, id, mult) {
  const k = AQ.findRisk(s, id); if (!k || k.status !== 'open') return 0;
  const hit = Math.round(k.impact * (mult || 1));
  k.status = 'materialised'; k.realised = hit; k.year = s.year;
  if (k.kind === 'benefit') s.benefit -= hit; else s.costEstimate += hit;
  return hit;
};

AQ.spend = function (s, year, amt) {
  s.actual[year] = (s.actual[year] || 0) + amt;
  s.spentToDate += amt;
};

/* ---------- Metrics ---------- */
AQ.openRisks = s => s.risks.filter(r => r.status === 'open');

AQ.rav = s => s.benefit - s.costEstimate - (s.extraSpend || 0) -
  AQ.openRisks(s).reduce((t, r) => t + r.p * r.impact, 0);

AQ.sigma = s => Math.sqrt(AQ.openRisks(s).reduce((t, r) => t + r.p * (1 - r.p) * r.impact * r.impact, 0));

/* Monte Carlo over open risks. Returns value draws and cost draws. */
AQ.simulate = function (s, n) {
  n = n || AQ.MC_DRAWS;
  const rng = AQ.makeRng((s.seed + s.history.length * 7919) >>> 0); // stable per snapshot
  const open = AQ.openRisks(s);
  const values = new Float64Array(n), costs = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let ben = s.benefit, cost = s.costEstimate + (s.extraSpend || 0);
    const firedIds = new Set(), boost = {};
    // Risks compound: a driver that fires raises the odds of the risks it drives (ground -> contractor stress -> rework)
    for (const r of open) {
      if (rng.next() < Math.min(0.98, r.p + (boost[r.id] || 0))) {
        const hit = r.impact * Math.exp(AQ.TAIL_SIGMA * rng.normal() - AQ.TAIL_SIGMA * AQ.TAIL_SIGMA / 2);
        if (r.kind === 'benefit') ben -= hit; else cost += hit;
        firedIds.add(r.id);
        (AQ.DRIVES[r.id] || []).forEach(d => { boost[d.id] = (boost[d.id] || 0) + d.pAdd; });
      }
    }
    // dependants listed earlier in the register get a second chance once a later driver has fired
    for (const r of open) if (!firedIds.has(r.id) && boost[r.id] && rng.next() < boost[r.id]) {
      const hit = r.impact * Math.exp(AQ.TAIL_SIGMA * rng.normal() - AQ.TAIL_SIGMA * AQ.TAIL_SIGMA / 2);
      if (r.kind === 'benefit') ben -= hit; else cost += hit;
    }
    values[i] = ben - cost; costs[i] = cost;
  }
  values.sort(); costs.sort();
  return { values, costs };
};

/* Paired futures for the Decision Lab. Trial i draws the same luck for each risk whichever option was taken
   (common random numbers), so a gap between two options is the decision, not the dice. Unsorted, one entry per trial. */
AQ.pairedTrials = function (states, n) {
  n = n || 100;
  const luck = (i, id, k) => {
    let x = (states[0].seed ^ Math.imul(i + 1, 0x9E3779B1) ^ Math.imul(k + 1, 0x85EBCA77)) >>> 0;
    for (let j = 0; j < id.length; j++) x = Math.imul(x ^ id.charCodeAt(j), 16777619) >>> 0;
    const g = AQ.makeRng(x); return { u: g.next(), z: g.normal() };
  };
  return states.map(s => {
    const open = AQ.openRisks(s), out = [];
    for (let i = 0; i < n; i++) {
      let ben = s.benefit, cost = s.costEstimate + (s.extraSpend || 0);
      const boost = {}, fired = new Set();
      const hit = (r, z) => { const h = r.impact * Math.exp(AQ.TAIL_SIGMA * z - AQ.TAIL_SIGMA * AQ.TAIL_SIGMA / 2); if (r.kind === 'benefit') ben -= h; else cost += h; };
      for (const r of open) {
        const d = luck(i, r.id, 0);
        if (d.u < Math.min(0.98, r.p + (boost[r.id] || 0))) { hit(r, d.z); fired.add(r.id); (AQ.DRIVES[r.id] || []).forEach(x => { boost[x.id] = (boost[x.id] || 0) + x.pAdd; }); }
      }
      for (const r of open) if (!fired.has(r.id) && boost[r.id]) { const d = luck(i, r.id, 1); if (d.u < boost[r.id]) hit(r, d.z); }
      out.push({ cost: Math.round(cost), value: Math.round(ben - cost) });
    }
    return out;
  });
};

AQ.pct = (arr, q) => arr[Math.min(arr.length - 1, Math.floor(q * arr.length))];

AQ.downside = function (s, sim) {
  sim = sim || AQ.simulate(s);
  const p10 = AQ.pct(sim.values, 0.10), p1 = AQ.pct(sim.values, 0.01);
  const n = Math.max(1, Math.floor(sim.values.length * 0.10));
  let t = 0; for (let i = 0; i < n; i++) t += sim.values[i];
  const es = t / n; // expected shortfall: the average of the worst 10% of outcomes (the tail, not just its edge)
  return { p1, p10, es, exposure: AQ.rav(s) - p1 };
};

/* Budget predictability. Pre-execution: forecast P(total cost within ±10% of ask).
   In execution: 100 × mean(max(0, 1 − |actual−plan|/plan)) over completed years. */
AQ.budgetPredictability = function (s, sim) {
  const done = AQ.EXEC_YEARS.filter(y => s.plan[y] != null && s.actual[y] != null && y < s.year + (s.flags.yearClosed ? 1 : 0));
  if (!done.length) {
    sim = sim || AQ.simulate(s);
    let hits = 0;
    for (const c of sim.costs) if (Math.abs(c - s.ask) <= 0.10 * s.ask) hits++;
    return { mode: 'forecast', value: Math.round(100 * hits / sim.costs.length) };
  }
  const scores = done.map(y => Math.max(0, 1 - Math.abs(s.actual[y] - s.plan[y]) / s.plan[y]));
  return { mode: 'actual', value: Math.round(100 * scores.reduce((a, b) => a + b, 0) / scores.length) };
};

/* Performance against the ORIGINAL sanctioned plan: re-phasing can't flatter this one. */
AQ.originalPredictability = function (s) {
  if (!s.originalPlan) return null;
  const ys = AQ.EXEC_YEARS.filter(y => s.actual[y] != null && s.originalPlan[y]);
  if (!ys.length) return null;
  const sc = ys.map(y => Math.max(0, 1 - Math.abs(AQ.ctrl(s, y) - s.originalPlan[y]) / s.originalPlan[y]));
  return Math.round(100 * sc.reduce((a, b) => a + b, 0) / sc.length);
};
AQ.snapshot = function (s, label) {
  const sim = AQ.simulate(s);
  const m = {
    label, level: s.level, year: s.year,
    rav: Math.round(AQ.rav(s)), sigma: Math.round(AQ.sigma(s)),
    downside: AQ.downside(s, sim), bp: AQ.budgetPredictability(s, sim),
    costEstimate: s.costEstimate, ask: s.ask, spent: s.spentToDate, pc: s.pc, eng: s.eng, safety: s.safety, strikes: s.strikes
  };
  m.downside.p1 = Math.round(m.downside.p1); m.downside.p10 = Math.round(m.downside.p10); m.downside.es = Math.round(m.downside.es); m.downside.exposure = Math.round(m.downside.exposure);
  s.history.push(m);
  return m;
};

/* ---------- Choices ----------
   Three decision types (content in js/content/levels.js):
     choice: pick one option            payload = option object
     slider: pick a number              payload = number; effects = dec.effects(v, s)
     multi:  pick any subset (checkbox) payload = array of option objects */
AQ.effectsFor = function (s, dec, payload) {
  if (dec.type === 'slider') return [dec.effects(payload, s)];
  if (dec.type === 'multi') return payload.map(o => o.effects).concat(dec.baseEffects ? [dec.baseEffects] : []);
  return [typeof payload.effects === 'function' ? payload.effects(s) : payload.effects];
};

AQ.commit = function (s, dec, payload) {
  AQ.effectsFor(s, dec, payload).forEach(fx => AQ.applyEffects(s, fx));
  const id = dec.type === 'slider' ? String(payload) : dec.type === 'multi' ? payload.map(o => o.id).join('+') || 'none' : payload.id;
  const tags = dec.type === 'slider' ? (dec.tagsFor ? dec.tagsFor(payload, s) : []) : dec.type === 'multi' ? [].concat(...payload.map(o => o.tags || [])) : (payload.tags || []);
  if (tags.includes('disclose')) s.flags.disclosed = true;
  s.log.push({ level: s.level, decision: dec.id, option: id, value: dec.type === 'slider' ? payload : undefined, tags });
  const snap = AQ.snapshot(s, dec.id + ':' + id);
  // The sanction moment: Cato's committee looks at the 1-in-100 downside of the case you're asking them to sign.
  if (dec.id === 'the_ask') { s.flags.sanctioned = true; s.flags.p1AtSanction = snap.downside.p1; }
  return snap;
};
AQ.choose = (s, dec, option) => AQ.commit(s, Object.assign({ type: 'choice' }, dec), option); // backwards compat

/* Clone without RNG objects — used for what-if projections (sage "run the numbers") */
AQ.clone = function (s) {
  const { rng, mcRng, ...rest } = s;
  const c = JSON.parse(JSON.stringify(rest));
  c.rng = AQ.makeRng(s.seed); c.mcRng = AQ.makeRng(s.seed ^ 0x9E3779B9);
  return c;
};
AQ.project = function (s, dec, payload) {
  const c = AQ.clone(s);
  AQ.effectsFor(c, dec, payload).forEach(fx => AQ.applyEffects(c, fx));
  const sim = AQ.simulate(c, 1200);
  return { rav: Math.round(AQ.rav(c)), down: AQ.downside(c, sim), bp: AQ.budgetPredictability(c, sim), pc: c.pc,
    p50: Math.round(AQ.pct(sim.costs, 0.5)), p80: Math.round(AQ.pct(sim.costs, 0.8)), p30: Math.round(AQ.pct(sim.costs, 0.3)), state: c };
};
/* Political capital feeds the procurators risk at the gate: low favour = louder complaints */
AQ.applyPoliticalCapital = function (s) {
  const r = AQ.findRisk(s, 'procurators'); if (!r || r.status !== 'open') return;
  r.p = Math.max(0.05, Math.min(0.95, r.p * (1 + (50 - s.pc) / 80)));
};

/* ---------- Conditions & loss (GAME_DESIGN §12) ----------
   You LOSE if: engineering fails at commissioning · a major safety incident · favour hits 0 (fired / cancelled) ·
   in-year spend >10% off plan (either direction) two years running · total spend >125% of the sanctioned ask. */
AQ.LIMITS = { p1Floor: 0, inYearBand: 0.10, strikesToLose: 2, overallCap: 1.25, safetyIncident: 40, engWorks: 50, engFails: 35 };
AQ.ENG_HIT = { survey_gradient: 22, tunnel_ground: 12, spring_yield: 15, fat_tail_novelty: 25, siphon_burst: 28 };
AQ.HAZARD_DECAY = { 132: 12, 133: 16, 134: 22, 135: 22 };   // safety lost per season while the props hazard is open

AQ.lose = (s, reason) => { if (!s.lost) s.lost = { reason, year: s.year }; return s.lost; };
AQ.checkLoss = function (s) {
  if (s.lost) return s.lost;
  if (s.flags.sanctioned && !s.flags.overruled && s.flags.p1AtSanction < AQ.LIMITS.p1Floor) return AQ.lose(s, 'unsanctionable');
  if (s.pc <= 0) return AQ.lose(s, 'fired');
  if (s.strikes >= AQ.LIMITS.strikesToLose) return AQ.lose(s, 'inyear');
  if (s.flags.gateBase && !s.flags.fatherCover && s.spentToDate > (s.flags.capOverride || AQ.LIMITS.overallCap) * AQ.sanction(s)) return AQ.lose(s, 'overall');
  return null;
};
/* Sanction = the ask, plus any contingency Hadrian's office holds for you (unlocked by asking Cato). */
AQ.sanction = s => (s.ask || 0) + (s.flags.held || 0);
/* Estimate at completion vs sanction */
AQ.eac = function (s) {
  const openExp = AQ.openRisks(s).filter(r => r.kind !== 'benefit').reduce((t, r) => t + r.p * r.impact, 0);
  if (!s.flags.gateBase) return Math.round(s.costEstimate + (s.extraSpend || 0) + openExp);
  const remaining = AQ.EXEC_YEARS.filter(y => s.actual[y] == null).reduce((t, y) => t + s.flags.gateBase * (s.phase[y] || 0) + (s.carried[y] || 0), 0);
  return Math.round(s.spentToDate + remaining + openExp);
};
AQ.ctrl = (s, y) => (s.actual[y] || 0) - (s.drawdown[y] || 0);  // controllable in-year spend
AQ.yearVariance = (s, y) => s.plan[y] ? (AQ.ctrl(s, y) - s.plan[y]) / s.plan[y] : 0;

/* ---------- Agrippa execution year ----------
   1. Scheduled work = base scope at the gate × phase share, + work carried in, − work deferred out
   2. Open risks whose window includes this year roll; hits are booked into cost, this year's spend and engineering
   3. Safety decays while the props hazard is open; an incident ends the game */
AQ.runExecYear = function (s, year) {
  s.year = year;
  const next = AQ.EXEC_YEARS[AQ.EXEC_YEARS.indexOf(year) + 1];
  let scheduled = Math.round(s.flags.gateBase * (s.phase[year] || 0) + (s.carried[year] || 0));
  if (s.deferNow && next) { const d = Math.round(scheduled * Math.min(0.5, s.deferNow)); scheduled -= d; s.carried[next] = (s.carried[next] || 0) + d; }
  s.deferNow = 0;
  AQ.spend(s, year, scheduled);
  // Overruns the Emperor wasn't warned about make the procurators' letter near-certain, whatever your favour.
  const cumPlan = AQ.EXEC_YEARS.filter(x => x <= year).reduce((t, x) => t + (s.plan[x] || 0), 0);
  const cumAct = AQ.EXEC_YEARS.filter(x => x <= year).reduce((t, x) => t + (s.actual[x] || 0), 0);
  const proc = AQ.findRisk(s, 'procurators');
  if (proc && proc.status === 'open' && cumAct > 1.3 * cumPlan && !s.flags.disclosed) { proc.p = Math.max(proc.p, 0.8); s.flags.overrunUndisclosed = true; }
  const fired = [];
  for (const r of AQ.openRisks(s)) {
    if (!r.window || r.window.indexOf(year) === -1) continue;
    const lastWindow = r.window[r.window.length - 1] === year;
    const pYear = lastWindow ? r.p : 1 - Math.pow(1 - r.p, 1 / r.window.length);
    if (s.rng.chance(pYear)) {
      const mult = Math.exp(AQ.TAIL_SIGMA * s.rng.normal() - AQ.TAIL_SIGMA * AQ.TAIL_SIGMA / 2);
      const hit = AQ.materialise(s, r.id, mult);
      if (r.kind !== 'benefit') { AQ.spend(s, year, hit); s.drawdown[year] = (s.drawdown[year] || 0) + hit; }
      if (AQ.ENG_HIT[r.id]) s.eng = Math.max(0, s.eng - AQ.ENG_HIT[r.id]);
      (AQ.DRIVES[r.id] || []).forEach(d => {
        if (d.id === 'quality_rework' && !AQ.findRisk(s, 'quality_rework')) s.risks.push({ id: 'quality_rework', name: 'Rework after ground and contractor trouble (quality slips under pressure)', category: 'engineering', kind: 'cost', p: 0, impact: 450, window: AQ.EXEC_YEARS.filter(x => x > year), status: 'open' });
        const k = AQ.findRisk(s, d.id); if (k && k.status === 'open' && k.window && k.window.some(x => x > year)) { k.p = Math.min(0.95, k.p + d.pAdd); s.flags.cascades = (s.flags.cascades || 0) + 1; }
      });
      if (r.id === 'local_rivals' && next) { const d = Math.round(scheduled * 0.15); s.actual[year] -= d; s.spentToDate -= d; s.carried[next] = (s.carried[next] || 0) + d; }
      fired.push({ id: r.id, name: r.name, hit, kind: r.kind });
    } else if (lastWindow) r.status = 'retired';
  }
  // Safety: the open hazard wears the margin down each season, faster under pressure
  let incident = false;
  if (!s.hazard.fixed) {
    s.safety = Math.max(0, s.safety - (AQ.HAZARD_DECAY[year] || 0));
    if (s.safety < AQ.LIMITS.safetyIncident) { incident = true; AQ.lose(s, 'safety'); }
  } else if (s.safety < 25) { incident = true; AQ.lose(s, 'safety'); }
  // Commissioning: does the water flow?
  let works = null;
  if (year === 135 && !s.lost && !s.flags.waterRights) { works = false; AQ.lose(s, 'injunction'); }
  else if (year === 135) {
    works = s.eng >= AQ.LIMITS.engWorks ? true : s.eng < AQ.LIMITS.engFails ? false : !s.rng.chance((AQ.LIMITS.engWorks - s.eng) / (AQ.LIMITS.engWorks - AQ.LIMITS.engFails));
    if (!works) AQ.lose(s, 'engineering');
  }
  s.flags.yearClosed = true;
  return { scheduled, fired, incident, works, variance: AQ.yearVariance(s, year), snapshot: AQ.snapshot(s, 'year:' + year) };
};

/* ---------- Year-end close: the in-year vs overall headache ----------
   If this year is >10% off plan, the player chooses how to close it. Actions:
     accept       — take the variance (a strike if >10%)
     pull_forward — (underspend) buy next year's materials now to hit the number: in-year fixed, overall cost +30% of the amount pulled (early commitment, storage, waste)
     defer        — (overspend) push invoices/work into next year: in-year fixed, next year +5% on the moved amount
     rephase      — formally re-phase the plan with Hadrian's office: no strike, but −6 favour */
AQ.closeOptions = function (s, y) {
  const v = AQ.yearVariance(s, y);
  if (Math.abs(v) <= AQ.LIMITS.inYearBand) return null;
  const under = v < 0, gap = Math.round(Math.abs(AQ.ctrl(s, y) - s.plan[y] * (under ? 0.93 : 1.07)));
  const hasNext = !!AQ.EXEC_YEARS[AQ.EXEC_YEARS.indexOf(y) + 1];
  const opts = [];
  if (under && hasNext && s.flags.u_smart_pull) opts.push({ id: 'pull_forward_smart', amount: gap, label: `Bring forward ${AQ.fmt(gap)} of phase-two pipe castings you\u2019ll need anyway. In-year fixed, about ${AQ.fmt(Math.round(gap * 0.1))} wasted. (Agrippa\u2019s idea)` });
  if (under && hasNext) opts.push({ id: 'pull_forward', amount: gap, label: `Pull forward ${AQ.fmt(gap)} of next year’s purchases to hit the number. In-year fixed, but about ${AQ.fmt(Math.round(gap * 0.3))} wasted on early commitment and storage.` });
  if (!under && hasNext) opts.push({ id: 'defer', amount: gap, label: `Defer ${AQ.fmt(gap)} of invoices and work into next year. In-year fixed; next year gets heavier (+5%).` });
  opts.push({ id: 'rephase', label: 'Formally re-phase the plan with Hadrian’s office. No strike, but it costs 6 favour and the court will notice.' });
  opts.push({ id: 'accept', label: `Accept a ${Math.round(v * 100)}% ${under ? 'underspend' : 'overspend'}. Honest, but it’s a strike${s.strikes ? ', your second in a row, and that loses the game' : ''}.` });
  return { variance: v, under, options: opts };
};
AQ.closeYear = function (s, y, action) {
  const next = AQ.EXEC_YEARS[AQ.EXEC_YEARS.indexOf(y) + 1];
  if (action && action.id === 'pull_forward_smart') {
    AQ.spend(s, y, action.amount); s.costEstimate += Math.round(action.amount * 0.1);
    s.carried[next] = (s.carried[next] || 0) - Math.round(action.amount * 0.9);
  } else if (action && action.id === 'pull_forward') {
    AQ.spend(s, y, action.amount); s.costEstimate += Math.round(action.amount * 0.3);
    s.carried[next] = (s.carried[next] || 0) - Math.round(action.amount * 0.7);
  } else if (action && action.id === 'defer') {
    s.actual[y] -= action.amount; s.spentToDate -= action.amount;
    s.carried[next] = (s.carried[next] || 0) + Math.round(action.amount * 1.05); s.costEstimate += Math.round(action.amount * 0.05);
  } else if (action && action.id === 'rephase') {
    const diff = AQ.ctrl(s, y) - s.plan[y]; s.plan[y] = AQ.ctrl(s, y); if (next) s.plan[next] = Math.max(0, s.plan[next] - diff);
    s.pc -= 6; s.flags.rephased = (s.flags.rephased || 0) + 1;
  }
  const v = AQ.yearVariance(s, y);
  if (Math.abs(v) > AQ.LIMITS.inYearBand + 1e-9) { s.strikes++; s.flags['strike' + y] = true; } else s.strikes = 0;
  if (action) s.log.push({ level: s.level, decision: 'close' + y, option: action.id, tags: action.id === 'accept' ? ['honest'] : [action.id] });
  AQ.snapshot(s, 'close:' + y);
  return AQ.checkLoss(s);
};

/* ---------- Final score (GAME_DESIGN §5) ---------- */
AQ.finalScore = function (s, tacitusScore) {
  const finalValue = s.benefit - s.costEstimate - (s.extraSpend || 0);
  const histValue = AQ.CONTENT.historyBaseline.value;
  const valuePts = Math.max(0, Math.min(30, 15 + 15 * (finalValue - histValue) / Math.abs(histValue || 1)));
  const exposures = s.history.map(h => h.downside.exposure);
  const avgExp = exposures.reduce((a, b) => a + b, 0) / (exposures.length || 1);
  const downsidePts = Math.max(0, Math.min(15, 15 * (1 - avgExp / 6000)));
  const bp = AQ.budgetPredictability(s); const orig = AQ.originalPredictability(s);
  const bpPts = 25 * (orig != null ? Math.min(orig, bp.mode === 'actual' ? bp.value : orig) : (bp.mode === 'actual' ? bp.value : 0)) / 100;
  const total = s.lost ? 0 : Math.round(valuePts + downsidePts + bpPts + (tacitusScore || 0));
  let grade = 'Survived the Procurators';
  if (s.lost) grade = AQ.CONTENT.lossReasons[s.lost.reason].title;
  else if (s.flags.bailout) grade = 'Daddy Paid';
  else if (total >= 85) grade = 'Triumph';
  else if (total >= 70) grade = 'Ovation';
  return { total, grade, parts: { valuePts, downsidePts, bpPts, tacitusScore }, finalValue, spent: s.spentToDate, ask: s.ask, bpLatest: bp.mode === 'actual' ? bp.value : null, bpOriginal: orig };
};

/* ---------- Execution phase (shared by the game and tools/calibrate.js) ---------- */
AQ.startExecution = function (s) {
  s.flags.gateBase = s.costEstimate;
  if (!s.ask) s.ask = s.costEstimate;
  AQ.applyPoliticalCapital(s);
  { const sim = AQ.simulate(s, 1500); s.flags.gateP50 = Math.round(AQ.pct(sim.costs, 0.5)); s.flags.gateP80 = Math.round(AQ.pct(sim.costs, 0.8)); s.flags.gateEng = s.eng; s.flags.gatePc = s.pc; }
  // Annual plan = the base work phased by year, plus a 5% in-year allowance. Risk hits are drawn from central contingency
  // (the rest of the sanction), so they hit the OVERALL budget, not the in-year number. In-year variance comes from what you control.
  AQ.EXEC_YEARS.forEach(y => { s.plan[y] = Math.round(s.flags.gateBase * (s.phase[y] || 0) * 1.05); });
  s.originalPlan = Object.assign({}, s.plan); // permanent record of the sanctioned case: re-phasing never rewrites this
};

/* One Agrippa season: apply the player's option (+ optional props fix), tripwire bookkeeping, roll the year.
   Returns { res, lateFix }. */
AQ.execSeason = function (s, level, y, opt, extra) {
  s.year = y; s.flags.yearClosed = false;
  const ad = (AQ.CONTENT.agrippaData || {})[y] || {};
  AQ.commit(s, { id: 'year' + y, type: 'choice' }, opt);
  if (extra && extra.fixProps && !s.hazard.fixed) { AQ.applyEffects(s, AQ.CONTENT.propsFix.effects); s.log.push({ level: s.level, decision: 'props' + y, option: 'fix_props', tags: ['safety'] }); }
  let lateFix = null;
  if (ad.tripwire) {
    if (opt.id === ad.tripwire.fixOption || opt.id === ad.tripwire.fixOption + '_late') s.flags.tripwiresCaught = (s.flags.tripwiresCaught || 0) + 1;
    else {
      s.flags.tripwiresMissed = (s.flags.tripwiresMissed || 0) + 1;
      AQ.applyEffects(s, { risks: { mod: [{ id: ad.tripwire.risk, pMul: ad.tripwire.escalate }] } });
      const orig = level.years[y].mitigations.find(m => m.id === ad.tripwire.fixOption);
      if (orig && ad.tripwire.lateFixCost) lateFix = { id: orig.id + '_late',
        label: 'Late fix: ' + orig.label.replace(/\(\d+k\)/, '(' + ad.tripwire.lateFixCost + 'k; it was cheaper last season)'),
        effects: Object.assign({}, orig.effects, { spendNow: ad.tripwire.lateFixCost }), tags: ['late_fix'] };
    }
  }
  return { res: AQ.runExecYear(s, y), lateFix };
};

/* AD 135 commissioning: no decision, just the roll (and the flow test). */
AQ.commission = function (s) { s.flags.yearClosed = false; return AQ.runExecYear(s, 135); };

/* ---------- Variety: every seed plays a little differently ----------
   Separate RNG stream (seed ^ 0x5EED) so variety never shifts the story rolls. */
AQ.varyRun = function (s) {
  const v = AQ.makeRng((s.seed ^ 0x5EED) >>> 0);
  s.vrng = v;
  s.pc = 55 + Math.floor(v.next() * 11);                               // starting favour 55–65
  s.risks.forEach(r => { r.p = +(r.p * (0.85 + 0.3 * v.next())).toFixed(2); r.impact = Math.round(r.impact * (0.9 + 0.2 * v.next())); });
  const pool = (AQ.CONTENT.dispatches || []).map((d, i) => i);
  for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(v.next() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
  s.dispatchOrder = pool.slice(0, 3);                                   // one after Minerva, Maecenas and Cato
  s.shuffleSeed = Math.floor(v.next() * 1e9);
};
/* Apply the dispatch due after level index k (0..2). Returns it, or null. */
AQ.dispatch = function (s, k) {
  const id = (s.dispatchOrder || [])[k]; if (id == null) return null;
  const d = AQ.CONTENT.dispatches[id]; AQ.applyEffects(s, d.effects); s.log.push({ level: s.level, decision: 'dispatch', option: d.id, tags: [] });
  AQ.snapshot(s, 'dispatch:' + d.id); return d;
};
/* Deterministic shuffle of a list for this run (options, data-drop items). */
AQ.shuffled = function (s, list, salt) {
  const r = AQ.makeRng(((s.shuffleSeed || 1) + salt * 7919) >>> 0), a = list.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

/* ---------- Rescues: one per game, and they hurt (GAME_DESIGN §14) ----------
   Infuriating but winnable: the first time you trip the in-year or overall rule you get ONE way out.
     inyear  → plead with the treasury: −15 favour, strikes back to 1 (only if favour ≥ 16)
     overall → write to your father (as Herodes really did): survive, but your grade is capped at "Daddy Paid"
   Safety, engineering and being fired have no rescue. */
AQ.rescueFor = function (s) {
  if (!s.lost) return null;
  if (s.lost.reason === 'inyear' && !s.flags.pleaUsed && s.pc >= 16) return { id: 'plea', title: 'Plead with the treasury',
    text: 'You can go to Rome, hat in hand, and promise it won\u2019t happen again. It costs 15 favour, and it only works once.' };
  if (s.lost.reason === 'unsanctionable' && s.pc >= 26) return { id: 'overrule', title: 'Go over Cato’s head',
    text: 'You can take the case straight to Hadrian and sign it yourself. It costs 25 favour, Cato minutes his dissent, and every overrun from here is yours alone: your overall budget ceiling drops from 125% to 115% of sanction.' };
  if (s.lost.reason === 'overall' && !s.flags.bailout) return { id: 'father', title: 'Write to your father',
    text: 'Your father, a consul and one of the richest men in the empire, can cover the overrun, as he really did in AD 135. You\u2019ll finish, but the best grade you can get is "Daddy Paid".' };
  return null;
};
AQ.applyRescue = function (s, r) {
  if (r.id === 'plea') { s.pc -= 15; s.strikes = 1; s.flags.pleaUsed = true; }
  if (r.id === 'overrule') { s.pc -= 25; s.flags.overruled = true; s.flags.capOverride = 1.15; s.honesty = (s.honesty || 0) - 2; }
  if (r.id === 'father') { s.flags.bailout = true; s.flags.fatherCover = true; s.reputation -= 15; }
  s.log.push({ level: s.level, decision: 'rescue', option: r.id, tags: r.id === 'father' ? ['bailout'] : r.id === 'overrule' ? ['overruled'] : ['plea'] });
  s.lost = null; AQ.snapshot(s, 'rescue:' + r.id);
};
