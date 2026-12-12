/* Open-text topic bank for the sage chat. Each topic scores free text by keywords; the best-scoring topic answers.
   Answers are computed from the live game, not canned. `intent` maps a topic to the preset it counts as for unlocks.
   Add topics here; js/agent.js picks them up. Keep answers short: lead with the number, then the so-what. */
window.AQ = window.AQ || {};
AQ.CONTENT = AQ.CONTENT || {};

(function () {
  const F = k => AQ.fmt(k);
  const open = s => AQ.openRisks(s);
  const expCost = r => r.kind !== 'benefit' ? r.p * r.impact : 0;
  const RISK_HELP = {
    political_estimate: 'an honest, reference-class ask instead of the political number',
    spring_yield: 'gauging the springs through a full summer, or tapping a second spring line',
    survey_gradient: 'a proper levelling survey and an independent alignment check',
    tunnel_ground: 'surveying the ridge and keeping owner control of the tunnel works',
    materials_labour: 'forward-buying lime and watching what Smyrna is paying masons',
    procurators: 'reporting bad news to Hadrian before the procurators do',
    local_rivals: 'settling with the Quintilii early',
    prestige_scope: 'freezing scope, or phasing the monument',
    siphon_burst: 'a pressure-tested section and an independent check of the joints',
    claims: 'fixing the scope before fixing the price',
    fat_tail_novelty: 'proving the novel bit early, or pricing it honestly'
  };
  const CONCEPTS = {
    long_line: 'The Long Line is the proven Roman method with the most water. It carries the most engineering surface (gradient, tunnel, ground), so it rewards a proper survey.',
    cisterns: 'Cisterns are cheap and low-risk on engineering. But it’s half the water, it’s exposed to dry summers, and the court will call it timid, which costs favour you’ll want later.',
    siphon: 'The Siphon is cheaper and prestigious, with a fat tail: if a joint fails under pressure it fails spectacularly. It’s winnable if you buy that risk down early.'
  };

  AQ.CONTENT.topics = [
    { id: 'cost', intent: 'numbers', kw: { cost: 3, money: 3, budget: 3, spend: 2, spent: 2, overrun: 3, drachma: 2, expensive: 2, afford: 2, cheap: 1, sanction: 3, ceiling: 2, eac: 3, contingency: 3 },
      answer: s => {
        const drivers = open(s).filter(r => r.kind !== 'benefit').sort((a, b) => expCost(b) - expCost(a)).slice(0, 2);
        const d = drivers.length ? ` The biggest open cost drivers: ${drivers.map(r => `${r.name.split('(')[0].trim()} (~${F(expCost(r))} expected)`).join('; ')}.` : '';
        if (!s.flags.gateBase) { const sim = AQ.simulate(AQ.clone(s), 1000);
          return `Before the gate, the honest range for total cost is P30 ${F(AQ.pct(sim.costs, .3))}, P50 ${F(AQ.pct(sim.costs, .5))}, P80 ${F(AQ.pct(sim.costs, .8))}. You’ve spent ${F(s.spentToDate)} on getting ready.${d}`; }
        const pct = Math.round(100 * AQ.eac(s) / AQ.sanction(s));
        return `Estimate at completion is ${F(AQ.eac(s))} against a sanction of ${F(AQ.sanction(s))}: ${pct}%. Over 125% and the works are halted. Spent so far ${F(s.spentToDate)}.${d}`;
      } },
    { id: 'schedule', intent: 'numbers', kw: { schedule: 3, time: 2, late: 3, delay: 3, slip: 3, when: 1, finish: 2, deadline: 3, year: 1, years: 1, programme: 2, program: 2, fast: 1, quick: 1, speed: 2, rush: 2, visit: 1 },
      answer: s => {
        const ph = s.phase, yrs = AQ.EXEC_YEARS.map(y => `AD ${y} ${Math.round(100 * (ph[y] || 0))}%`).join(', ');
        const carried = AQ.EXEC_YEARS.filter(y => s.carried[y]).map(y => `AD ${y} carries ${F(s.carried[y])}`).join('; ');
        return `Building runs AD 132–135, phased ${yrs}. ${carried ? 'Work already pushed forward: ' + carried + '. ' : ''}Here the schedule and the budget are the same thing. Every stoppage pushes work into next year’s number, and that is where in-year strikes come from. Rushing buys favour and costs you safety and engineering.`;
      } },
    { id: 'unknowns', intent: 'risks', kw: { unknown: 3, unknowns: 3, uncertain: 3, uncertainty: 3, 'don’t know': 3, "don't know": 3, assumption: 2, assume: 2, missing: 2, blind: 2, surprise: 2, information: 2, learn: 1, survey: 1 },
      answer: s => {
        const top = open(s).map(r => ({ r, v: Math.sqrt(r.p * (1 - r.p)) * r.impact })).sort((a, b) => b.v - a.v).slice(0, 3);
        return 'Where you know least (widest spread, not just biggest average):\n' + top.map(({ r }) => `• ${r.name.split('(')[0].trim()}: ${Math.round(r.p * 100)}% × ${F(r.impact)}. Narrow it with ${RISK_HELP[r.id] || 'better information'}.`).join('\n') +
          `\nThe band on your value is ±${F(AQ.sigma(s))}. Buying information is how you shrink it.`;
      } },
    { id: 'engineering', intent: 'risks', kw: { engineering: 3, engineer: 2, gradient: 3, tunnel: 3, flow: 3, work: 1, works: 1, integrity: 3, technical: 2, design: 2, level: 1, joint: 3, joints: 3, pressure: 2, channel: 2, arch: 2, arches: 2 },
      answer: s => {
        const c = s.concept ? CONCEPTS[s.concept].split('.')[0] + '.' : '';
        return `Engineering integrity is ${s.eng}. Under ${AQ.LIMITS.engFails} at commissioning the water doesn’t come; ${AQ.LIMITS.engFails}–${AQ.LIMITS.engWorks} is a coin-toss. Survey quality: ${['poor', 'partial', 'full'][s.surveyQuality || 0]}. ${c} Surveys, independent checks and owner control build integrity. Rushing and missed signals spend it.`;
      } },
    { id: 'safety', intent: 'risks', free: true, kw: { safety: 4, concern: 1, safe: 3, injury: 3, hurt: 3, accident: 3, incident: 3, danger: 2, dangerous: 2, death: 3, collapse: 3, workers: 2, men: 1 },
      answer: s => s.hazard.fixed ? `Safety margin is ${s.safety}. The known hazard is dealt with. Keep it that way: rushing wears the margin down.`
        : s.hazard.unlocked ? `Safety margin is ${s.safety}, and there’s a known hazard still open. You know which one.`
        : `Safety margin is ${s.safety}. On sites like this the danger is rarely in the permanent works. It’s in the temporary ones, the things nobody owns because they won’t be there at the end.` },
    { id: 'downside', intent: 'numbers', kw: { downside: 4, '1%': 4, ' p1': 4, 'one in a hundred': 4, tail: 3, 'worst case': 4, 'worst-case': 4, sanction: 3, 'sign it': 3, 'will you sign': 4, committee: 2, gate: 2, 'below zero': 4 },
      answer: s => {
        const p1 = Math.round(AQ.downside(s).p1), floor = AQ.LIMITS.p1Floor;
        let t = `In one future in a hundred, this project is worth ${F(p1)} or less. ${p1 < floor ? 'That’s below zero, and Cato won’t sign it.' : 'That’s above zero, so Cato’s rule is met for now.'}`;
        const cato = AQ.CONTENT.levels.find(l => l.id === 'cato'); const cd = cato && cato.decisions.find(d => d.type === 'multi');
        if (s.level === 3 && cd && !s.flags.sanctioned) {
          const base = AQ.project(s, cd, []).down.p1;
          const each = cd.options.map(o => ({ o, d: AQ.project(s, cd, [o]).down.p1 - base })).sort((a, b) => b.d - a.d);
          t += ` Of my conditions, the one that fattens it most is “${each[0].o.label.split(/[.:(]/)[0].trim()}” (about ${F(each[0].d)}). Your ask doesn’t move it at all: only the shape of the project does.`;
        } else if (s.level < 3) t += ' Shaping choices move it most: the survey, the contract and how much marble you buy. Watch it before you reach Cato.';
        return t;
      } },
    { id: 'finance', intent: 'numbers', kw: { npv: 6, irr: 6, payback: 6, discount: 4, depreciation: 6, 'p&l': 6, accretive: 6, 'cost of capital': 6, wacc: 6, roic: 6, 'cash flow': 5, 'free cash': 6, sunk: 6, 'already spent': 5, 'time value': 6, finance: 3, investment: 2, 'is it worth': 3 },
      answer: s => {
        const v = Math.round(AQ.rav(s)), cost = s.costEstimate + (s.extraSpend || 0);
        return `Think of it as an investment, not a building. The water is worth about ${F(Math.round(s.benefit))} over its life; it costs about ${F(cost)}; after the risks I can see, the risk-adjusted value is ${F(v)}. That’s the number that matters, not the rate of return and not when Hadrian’s money pays back. Three traps: what’s already spent is sunk and shouldn’t steer you; a year late costs real value even at the same price; and a tidy annual number isn’t the same as cash or value. The Archive has all three.`;
      } },
    { id: 'value', intent: 'would_you', kw: { value: 3, worth: 3, benefit: 3, return: 2, roi: 3, npv: 3, payoff: 2, 'worth it': 3, point: 1, why: 1 },
      answer: s => `Risk-adjusted value is ${F(Math.round(AQ.rav(s)))}, ±${F(AQ.sigma(s))}. The 1-in-100 downside is ${F(Math.round(AQ.downside(s).p1))}, and Cato won’t sign anything below zero. Value here comes from water that actually arrives, every summer, more than from marble. Scope buys value with diminishing returns, while cost and risk climb faster.` },
    { id: 'favour', intent: 'political', kw: { favour: 4, favor: 4, standing: 2, reputation: 3, popular: 2, popularity: 2, fired: 3, recall: 3, court: 2, capital: 1, goodwill: 3 },
      answer: s => `Favour is ${s.pc}/100. At zero you’re recalled and the project dies. It’s spent by right-but-unpopular calls (surveys, honesty, phasing, owner control, asking for real money) and earned by visible progress, prestige and gestures to the court. ${s.pc < 20 ? 'You’re thin. The next unpopular call needs paying for with a popular one.' : 'You have room. Spend it on purpose.'}` },
    { id: 'inyear', intent: 'numbers', kw: { 'in-year': 4, annual: 3, treasury: 4, strike: 4, strikes: 4, underspend: 4, overspend: 4, variance: 3, plan: 2, phasing: 1, rephase: 3, 're-phase': 3 },
      answer: s => {
        const y = AQ.EXEC_YEARS.filter(x => s.actual[x] != null).pop();
        const v = y ? Math.round(100 * AQ.yearVariance(s, y)) : null;
        return `The treasury allows ±10% on each year’s controllable spend, over OR under. Two misses in a row and funding freezes. ${y ? `Latest year, AD ${y}: ${v > 0 ? '+' : ''}${v}% vs plan. Strikes: ${s.strikes}.` : 'Nothing has been spent against the annual plan yet.'} Risk hits come out of central contingency, so they hit the overall budget, not the in-year number. In-year problems come from your own moves: stoppages, deferrals and mitigation spend.`;
      } },
    { id: 'contract', intent: 'would_you', kw: { contract: 4, contractor: 4, builder: 3, ephesus: 3, ephesian: 3, 'fixed price': 4, claims: 3, claim: 3, 'target cost': 4, 'owner-led': 4, supplier: 2, masons: 1 },
      answer: s => { const c = (s.log.find(l => l.decision === 'contract') || {}).option;
        return (c ? `You went ${c.replace(/_/g, '-')}. ` : '') + 'The rule: whoever carries a risk should be best able to manage it. A fixed price on ground nobody has surveyed buys you claims, not certainty. Owner-led means more control and more of your time. Target cost shares the pain and the gain.'; } },
    { id: 'scope', intent: 'would_you', kw: { scope: 4, nymphaeum: 4, marble: 3, baths: 3, fountain: 3, statue: 2, statues: 2, monument: 3, prestige: 3, bigger: 2, smaller: 2 },
      answer: s => { const v = (s.log.find(l => l.decision === 'scope') || {}).value;
        const r = s.risks.find(x => x.id === 'prestige_scope');
        return (v != null ? `Scope is set at ${v}. ` : '') + (r && r.status === 'open' ? `Prestige scope is ${Math.round(r.p * 100)}% likely to bite for ~${F(r.impact)}. ` : '') + 'Every "while we’re at it" adds cost, interfaces and risk. Freeze it at the gate, phase it, or make it pay its way.'; } },
    { id: 'concepts', intent: 'history', kw: { concept: 3, siphon: 3, cistern: 3, cisterns: 3, 'long line': 4, gravity: 2, options: 2, alternatives: 3, alternative: 3, wells: 2 },
      answer: s => (s.concept ? `You chose ${s.concept.replace('_', ' ')}. ` : '') + Object.values(CONCEPTS).join(' ') + ' All three can be won. They ask different things of you.' },
    { id: 'proscons', intent: 'would_you', kw: { pros: 4, cons: 4, 'pros and cons': 6, compare: 3, comparison: 3, 'trade-off': 3, tradeoff: 3, 'trade off': 3, difference: 2, 'each option': 4, options: 1 },
      answer: (s, ctx) => {
        const d = ctx.dec; if (!d || !d.options || !d.options.length) return 'This one is a dial, not a menu. Move it and ask me to run the numbers: the trade-off is value against favour, and against risk at the top end.';
        const base = AQ.project(s, { type: 'choice' }, { effects: {} });
        return 'Pros and cons, on my numbers:\n' + d.options.slice(0, 5).map(o => {
          const pr = AQ.project(s, d.type === 'multi' ? d : d, d.type === 'multi' ? [o] : o); const fx = typeof o.effects === 'function' ? o.effects(s) : (o.effects || {});
          const pro = [], con = [];
          const dv = pr.rav - base.rav; (dv >= 0 ? pro : con).push(`${dv >= 0 ? '+' : '−'}${AQ.fmt(Math.abs(dv))} risked value`);
          const dd = pr.down.p1 - base.down.p1; if (Math.abs(dd) > 50) (dd > 0 ? pro : con).push(`downside ${dd > 0 ? 'better' : 'worse'} by ${AQ.fmt(Math.abs(dd))}`);
          if (fx.pc) (fx.pc > 0 ? pro : con).push(`${fx.pc > 0 ? '+' : ''}${fx.pc} favour`);
          if (fx.eng) (fx.eng > 0 ? pro : con).push(`engineering ${fx.eng > 0 ? '+' : ''}${fx.eng}`);
          if (fx.safety) (fx.safety > 0 ? pro : con).push(`safety ${fx.safety > 0 ? '+' : ''}${fx.safety}`);
          if (fx.spendNow) con.push(`${AQ.fmt(fx.spendNow)} now`);
          const nm = o.label.replace(/\s*\(.*?\)\s*/g, ' ').split(/[.:]/)[0].trim().slice(0, 48);
          return `• ${nm}. Pro: ${pro.join(', ') || 'little'}. Con: ${con.join(', ') || 'little'}.`;
        }).join('\n');
      } },
    { id: 'stakes', intent: 'numbers', kw: { 'big deal': 6, 'big a deal': 6, 'how big': 3, 'how important': 5, 'does it matter': 5, 'how much does': 2, matter: 2, significant: 3, stakes: 4, critical: 3, 'make or break': 5 },
      answer: (s, ctx) => {
        const d = ctx.dec;
        if (/survey/i.test(ctx._text || '') || (d && d.id === 'survey')) {
          const sv = AQ.CONTENT.levels[0].decisions.find(x => x.id === 'survey');
          const lo = AQ.project(s, sv, 0), hi = AQ.project(s, sv, 120);
          return `The survey is a big deal. On today’s register, 120k of survey instead of none moves risked value by ${AQ.fmt(hi.rav - lo.rav)}, lifts your 1% downside by ${AQ.fmt(hi.down.p1 - lo.down.p1)} and adds about ${Math.min(25, 20)} engineering integrity. It’s the cheapest risk reduction in the game, and the most often skipped.`;
        }
        if (!d) return 'Nothing is on the table right now. Ask me again at a decision.';
        const cands = d.type === 'slider' ? [d.min, Math.round((d.min + d.max) / 2 / d.step) * d.step, d.max] : d.type === 'multi' ? d.options.map(o => [o]) : d.options;
        const prs = cands.map(c => AQ.project(s, d, c)); const rv = prs.map(p => p.rav), dn = prs.map(p => p.down.p1), fv = prs.map(p => p.pc);
        const sw = Math.max(...rv) - Math.min(...rv), sd = Math.max(...dn) - Math.min(...dn), sf = Math.max(...fv) - Math.min(...fv);
        const size = sw + sd / 2 > 1200 ? 'a big one' : sw + sd / 2 > 500 ? 'a real one' : 'a small one on value';
        return `This decision is ${size}: across the options, risked value swings by ${AQ.fmt(sw)}, the downside by ${AQ.fmt(sd)} and favour by ${sf}. ${sf > 10 && sw < 500 ? 'The real stake here is political, not financial.' : 'Some of what it decides won’t show up until delivery.'}`;
      } },
    { id: 'later', intent: 'risks', kw: { 'bite': 5, 'come back': 5, later: 3, 'down the line': 5, 'down the road': 5, hidden: 2, 'catch me out': 5, 'regret': 4, consequences: 3, 'long term': 3, 'trip me up': 5 },
      answer: s => {
        const rc = AQ.CONTENT.rootCause(Object.assign({}, s, { lost: null }));
        const lines = rc ? rc.chain.filter(c => c.weight >= 2 && c.year <= s.year).slice(0, 3).map(c => `• AD ${c.year}, ${c.decision}: ${c.consequence}`) : [];
        const late = AQ.openRisks(s).filter(r => r.window && Math.min(...r.window) >= 134 && r.p * r.impact > 150).slice(0, 2).map(r => `• Still waiting for you in AD ${Math.min(...r.window)}: ${r.name.split('(')[0].trim()} (${Math.round(r.p * 100)}%).`);
        return (lines.length || late.length) ? 'What could bite you later:\n' + lines.concat(late).join('\n') + '\nPoor calls don’t show when you make them.' : 'Nothing you’ve decided yet looks like it will come back for you. That’s not the same as nothing will.';
      } },
    { id: 'avoid', intent: 'would_you', kw: { avoid: 5, 'absolutely avoid': 7, worst: 4, never: 2, 'stay away': 6, 'bad idea': 5, terrible: 3, trap: 3, 'red flag': 4 },
      answer: (s, ctx) => {
        const d = ctx.dec; if (!d || !d.options || d.options.length < 2) return 'On a dial like this, avoid the ends. The value is in the middle and the risk is at the edges.';
        const sc = d.options.map(o => { const pr = AQ.project(s, d.type === 'multi' ? d : d, d.type === 'multi' ? [o] : o); return { o, v: pr.rav - 0.4 * pr.down.exposure, pr }; }).sort((a, b) => a.v - b.v);
        const w = sc[0]; const nm = w.o.label.replace(/\s*\(.*?\)\s*/g, ' ').split(/[.:]/)[0].trim();
        return `If I had to rule one out: "${nm}". On my numbers it has the weakest risked value and the worst tail (1% downside ${AQ.fmt(w.pr.down.p1)}). It may still have a political case, and that’s your call. But know what you’re buying.`;
      } },
        { id: 'identity', intent: null, free: true, kw: { 'who are you': 5, 'what are you': 5, 'what can you': 4, help: 2, 'how do': 1 },
      answer: (s, ctx) => `I’m ${ctx.level.sage}, one of five sages. I can see your risk register, your numbers, your standing at court and the history. I advise; you decide. Ask me about cost, schedule, risk, unknowns, engineering, safety, politics, history, or what I’d do.` },
    { id: 'joke', intent: null, free: true, kw: { joke: 5, funny: 4, laugh: 3 },
      answer: (s, ctx) => ({ Minerva: 'A project manager, an engineer and a priest walk into a valley. Only the surveyor walks out on budget.', Maecenas: 'I once funded a poet to write about a fountain. He went over on the number of verses.', Cato: 'Ceterum censeo: Carthage must be\u2026 no. Ask me something useful.', Agrippa: 'Did I mention I built the Pantheon? That\u2019s not a joke, it\u2019s a reference.', Tacitus: 'No.' })[ctx.level.sage] },
    { id: 'thanks', intent: null, free: true, kw: { thanks: 5, thank: 5, cheers: 5, great: 2, nice: 2 },
      answer: () => 'Don’t thank me. Decide well.' }
  ];
})();
