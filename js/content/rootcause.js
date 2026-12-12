/* Root-cause post-mortem, shown on the loss screen (and on a win, as "what nearly got you").
   The point: poor calls don't show when you make them; they show later. This traces the failure back to the
   EARLIEST decisions that set it up, so the player sees where the game was really lost.
   Each rule inspects the run and, if it applies, returns { year, decision, what, consequence, weight }.
   The earliest qualifying cause with real weight is flagged as THE ROOT. */
window.AQ = window.AQ || {};
AQ.CONTENT = AQ.CONTENT || {};

(function () {
  const logOf = (s, id) => s.log.find(l => l.decision === id);
  const val = (s, id) => { const l = logOf(s, id); return l ? l.value : undefined; };
  const opt = (s, id) => { const l = logOf(s, id); return l ? l.option : undefined; };
  const hit = (s, id) => { const r = s.risks.find(x => x.id === id); return r && r.status === 'materialised' ? (r.realised || 0) : 0; };
  const F = k => AQ.fmt(k);

  const RULES = [
    /* ---- the sanction gate: the 1-in-100 downside was below zero ---- */
    { reasons: ['unsanctionable'], year: 130, sage: 'Minerva', test: s => { const v = val(s, 'survey'); return v != null && v < 90
      ? { decision: `Survey: ${F(v)}`, what: 'A thin survey left gradient and ground risk wide open.', consequence: 'That fattened the tail more than any other single call.', weight: v < 40 ? 4 : 3 } : null; } },
    { reasons: ['unsanctionable'], year: 130, sage: 'Minerva', test: s => { const v = val(s, 'scope'); return v != null && v >= 70
      ? { decision: `Scope: ${v}`, what: 'Prestige scope added cost and risk faster than it added value.', consequence: 'The marble sat in the bad futures as well as the good ones.', weight: 3 } : null; } },
    { reasons: ['unsanctionable'], year: 131, sage: 'Maecenas', test: s => opt(s, 'contract') === 'fixed_price'
      ? { decision: 'Contract: fixed price', what: 'A fixed price on undefined ground invites claims.', consequence: 'The claims tail landed in the 1-in-100 future.', weight: 3 } : null },
    { reasons: ['unsanctionable'], year: 131, sage: 'Maecenas', test: s => opt(s, 'phasing') === 'one_campaign'
      ? { decision: 'Programme: one campaign', what: 'Everything at once left nothing to defer.', consequence: 'Every risk peaked together.', weight: 2 } : null },
    { reasons: ['unsanctionable'], year: 131, sage: 'Cato', test: s => { const c = opt(s, 'conditions') || 'none'; const n = c === 'none' ? 0 : c.split('+').length;
      return n < 3 ? { decision: `Cato’s conditions: ${n ? n + ' of 4' : 'none'}`, what: 'His conditions were the last way to buy the tail back.', consequence: n ? 'You took some, but not enough.' : 'You declined them all.', weight: 2 } : null; } },
    /* ---- shaping (AD 130) ---- */
    { reasons: ['overall', 'engineering', 'inyear'], year: 130, sage: 'Minerva', test: s => {
      const c = opt(s, 'concept'); if (c !== 'siphon') return null;
      const checked = (opt(s, 'conditions') || '').includes('alignment_check');
      const h = hit(s, 'siphon_burst');
      return (!checked || h) ? { decision: 'Concept: the Siphon', what: checked ? 'You chose the novel concept and checked it, but the joints still failed.' : 'You chose the novel concept and never bought down its joint risk.', consequence: h ? `Joint failures cost ${F(h)} and engineering integrity.` : 'You carried a fat tail all the way to commissioning.', weight: 2 + (h ? 2 : 0) + (checked ? 0 : 1) } : null; } },
    { reasons: ['overall', 'inyear', 'fired'], year: 130, sage: 'Minerva', test: s => {
      const v = val(s, 'scope'); if (v == null || v < 60) return null; const h = hit(s, 'prestige_scope');
      return { decision: `Scope: ${v} (${v >= 80 ? 'nymphaeum, marble and statues' : 'baths and a great nymphaeum'})`, what: 'You bought prestige scope, and the favour that came with it.', consequence: h ? `Prestige scope bit for ${F(h)} in delivery.` : 'It carried a big prestige-scope risk all the way through.', weight: 2 + (h ? 2 : 0) }; } },
    { reasons: ['overall', 'engineering'], year: 130, sage: 'Minerva', test: s => {
      const v = val(s, 'survey'); if (v == null || v >= 90) return null; const h = hit(s, 'survey_gradient') + hit(s, 'tunnel_ground');
      return { decision: `Survey: ${F(v)}`, what: 'You saved on the cheapest information you could have bought.', consequence: h ? `Gradient and ground surprises cost ${F(h)} and knocked engineering integrity.` : 'You went into delivery with gradient and ground risk barely touched.', weight: 2 + (h ? 3 : 0) + (v < 40 ? 1 : 0) }; } },
    /* ---- portfolio (AD 131) ---- */
    { reasons: ['overall', 'inyear'], year: 131, sage: 'Maecenas', test: s => opt(s, 'phasing') === 'one_campaign' && (val(s, 'scope') || 0) >= 45
      ? { decision: 'Programme: one campaign', what: 'Everything at once, for the ribbon-cutting.', consequence: 'Prestige and materials risk peaked together, with nothing you could defer.', weight: 2 } : null },
    { reasons: ['overall'], year: 131, sage: 'Maecenas', test: s => opt(s, 'contract') === 'fixed_price' && hit(s, 'claims')
      ? { decision: 'Contract: fixed price with the Ephesian builder', what: 'A fixed price on ground that wasn’t defined.', consequence: `Claims cost ${F(hit(s, 'claims'))}. You transferred the paperwork, not the risk.`, weight: 3 } : null },
    /* ---- the gate (AD 131) ---- */
    { reasons: ['overall'], year: 131, sage: 'Cato', test: s => {
      const ask = AQ.sanction(s), p80 = s.flags.gateP80; if (!p80 || ask >= p80) return null;
      return { decision: `The ask: ${F(ask)}`, what: `Cato’s P80 at the gate was ${F(p80)}${s.flags.gateP50 ? ' (P50 ' + F(s.flags.gateP50) + ')' : ''}. You asked for less.`,
        consequence: `That left ${F(Math.round(1.25 * ask))} as your hard ceiling, with no room for the fixes you’d need to buy.`, weight: ask < (s.flags.gateP50 || 0) ? 5 : 3 }; } },
    { reasons: ['overall', 'engineering', 'fired'], year: 131, sage: 'Cato', test: s => {
      const c = opt(s, 'conditions'); if (!c || c !== 'none') return null;
      return { decision: 'Conditions: none accepted', what: 'You kept your favour and carried every risk Cato named.', consequence: 'Nothing was bought down at the gate, so delivery had to absorb it all.', weight: 2 }; } },
    { reasons: ['injunction'], year: 131, sage: 'Maecenas', test: s => !s.flags.waterRights
      ? { decision: 'The land under the springs: never asked about', what: 'Maecenas told you to ask about the politics before you signed anything. The Quintilii claim was there all along.', consequence: 'You built a perfect channel to water you didn\u2019t own.', weight: 6 } : null },
    /* ---- execution (AD 132–134) ---- */
    { reasons: ['safety'], year: 132, sage: 'Agrippa', test: s => !s.hazard.unlocked
      ? { decision: 'The props: never asked about', what: 'A foreman’s tally in AD 132 said the tunnel props were "good timbers from the Smyrna baths job". Agrippa told you there was a detail to ask about.', consequence: 'Nobody owned the temporary works. Safety wore down each season until something gave.', weight: 6 } : null },
    { reasons: ['safety'], year: 132, sage: 'Agrippa', test: s => s.hazard.unlocked && !s.hazard.fixed
      ? { decision: 'The props: known, not fixed', what: 'You found the reused props and didn’t replace them.', consequence: 'A known hazard left open is worse than an unknown one.', weight: 6 } : null },
    { reasons: ['safety', 'engineering'], year: 133, sage: 'Agrippa', test: s => opt(s, 'year133') === 'night_shift'
      ? { decision: 'AD 133: night shift on the east heading', what: 'You recovered the programme on paper.', consequence: 'Rushing wore down safety and engineering, and pushed the alignment error further.', weight: 3 } : null },
    { reasons: ['overall', 'engineering'], year: 132, sage: 'Agrippa', test: s => (s.flags.tripwiresMissed || 0) >= 2
      ? { decision: `Tripwires missed: ${s.flags.tripwiresMissed} of 3`, what: 'The signals were in the contractor data: a lime invoice line, the spoil-cart tallies, a mason’s margin note.', consequence: 'Each one you walked past got dearer and likelier the next season.', weight: 2 + s.flags.tripwiresMissed } : null },
    { reasons: ['inyear'], year: 133, sage: 'Agrippa', test: s => {
      const acc = s.log.filter(l => /^close/.test(l.decision) && l.option === 'accept').map(l => l.decision.slice(5));
      return acc.length ? { decision: `Year-end: accepted the variance in AD ${acc.join(' and AD ')}`, what: 'You took the strike rather than re-phasing or moving spend.', consequence: 'Once you have one strike, the next year’s miss ends you, over OR under.', weight: 4 + acc.length } : null; } },
    { reasons: ['inyear'], year: 133, sage: 'Agrippa', test: s => opt(s, 'year133') === 'resurvey_tunnel' && s.log.some(l => l.decision === 'close133' && l.option === 'accept')
      ? { decision: 'AD 133: stopped the east heading, then kept the old plan', what: 'Stopping to re-survey was the right call, but the work it deferred landed in next year\u2019s number.', consequence: 'A stoppage is a re-plan. Re-phase the year when you make it, not after the treasury notices.', weight: 5 } : null },
    { reasons: ['fired'], year: 131, sage: 'Maecenas', test: s => {
      const costly = s.log.filter(l => (l.tags || []).some(t => ['honest', 'discipline', 'owner_team', 'vfi'].includes(t))).length;
      return costly >= 4 ? { decision: 'Spending favour on every right answer', what: `${costly} unpopular-but-right calls, and too little earned back.`, consequence: 'Favour is a condition, not a scoreboard. Some right answers have to wait, or be paid for with a popular one.', weight: 3 } : null; } }
  ];

  /* Fallbacks: when no decision explains it, say so honestly. Decision quality is not outcome quality. */
  const FALLBACK = {
    overall: s => { const top = s.risks.filter(r => r.status === 'materialised' && r.kind !== 'benefit').sort((a, b) => (b.realised || 0) - (a.realised || 0))[0];
      return { year: (top && top.year) || 134, sage: 'Tacitus', decision: 'The dice' + (top ? `: ${top.name}` : ''), what: `Your calls were sound. ${top ? 'This bit for ' + F(top.realised) + '.' : ''} The question is how much margin you left for it.`, consequence: 'Decision quality isn\u2019t outcome quality. The defence against bad luck is contingency you protected, and favour you kept for a re-baseline.', weight: 1 }; },
    fired: s => { const d = s.log.filter(l => l.decision === 'dispatch').map(l => l.option); return { year: 131, sage: 'Tacitus', decision: 'Favour ran out', what: `Right-but-unpopular calls cost favour${d.length ? ', and the dispatches (' + d.join(', ').replace(/_/g, ' ') + ') didn\u2019t help' : ''}.`, consequence: 'Keep a reserve. A popular move made on purpose can buy room for the unpopular one that matters.', weight: 1 }; },
    engineering: s => ({ year: 130, sage: 'Tacitus', decision: 'Integrity eroded', what: `Engineering integrity ended at ${s.eng}.`, consequence: 'Surveys, independent checks and owner control build it. Rushing and missed signals spend it.', weight: 1 }),
    inyear: s => ({ year: 133, sage: 'Tacitus', decision: 'The annual number', what: 'Two years running outside \u00b110%.', consequence: 'Every stoppage, deferral and late fix moves the in-year number. Re-plan when you change the work.', weight: 1 }),
    unsanctionable: s => ({ year: 131, sage: 'Tacitus', decision: 'A thin case', what: `The 1-in-100 downside stood at ${F(s.flags.p1AtSanction || 0)} at the vote.`, consequence: 'Several small choices fattened the tail together. Each one looked reasonable on its own.', weight: 1 }),
    safety: s => ({ year: 132, sage: 'Tacitus', decision: 'The safety margin', what: `Safety ended at ${s.safety}.`, consequence: 'Rushing wears it down. Temporary works need an owner.', weight: 1 })
  };

  AQ.CONTENT.rootCause = function (s) {
    const reason = s.lost ? s.lost.reason : null;
    const found = RULES.filter(r => !reason || r.reasons.includes(reason)).map(r => { const x = r.test(s); return x ? Object.assign({ year: r.year, sage: r.sage }, x) : null; }).filter(Boolean);
    if (!found.length) { if (!reason || !FALLBACK[reason]) return null; found.push(FALLBACK[reason](s)); }
    const heavy = found.filter(f => f.weight >= 3);
    const root = (heavy.length ? heavy : found).slice().sort((a, b) => a.year - b.year || b.weight - a.weight)[0];
    const chain = found.sort((a, b) => a.year - b.year || b.weight - a.weight).slice(0, 4);
    if (!chain.includes(root)) chain.unshift(root);
    const lossYear = s.lost ? s.lost.year : 136;
    return { root, chain, gap: lossYear - root.year,
      line: root.year < lossYear ? `It broke in AD ${lossYear}. It was decided in AD ${root.year}.` : 'It broke, and was decided, in the same year.' };
  };
})();

/* One-line verdict from the sage at the end of each stage. Good or bad: a missed question, where your route sits
   on a measure, or a lesson from a past major project. First matching rule wins. */
(function () {
  const opt = (s, id) => { const l = s.log.find(x => x.decision === id); return l ? l.option : undefined; };
  const val = (s, id) => { const l = s.log.find(x => x.decision === id); return l ? l.value : undefined; };
  const lesson = s => { const P = (AQ.CONTENT.popups || []).filter(p => !p.verify || true); const p = P[(s.seed + s.history.length) % P.length]; return p ? `A lesson from ${p.title}: ${p.text}` : ''; };
  const R = {
    minerva: [
      s => s.concept === 'siphon' && opt(s, 'concept') !== 'siphon_tested' && !s.flags.q_q_siphon_history ? 'You chose the novel concept without asking whether anyone had built one. Somebody had.' : null,
      s => (val(s, 'survey') || 0) < 60 ? 'You saved on the survey. The ground will send the invoice, probably around AD 133.' : null,
      s => (val(s, 'scope') || 0) >= 70 ? 'You\u2019ve chosen a route that\u2019s high on favour and high on prestige risk. Enjoy the favour while it lasts.' : null,
      s => s.concept === 'cisterns' ? 'Low engineering risk, low value, and a court that thinks you\u2019re timid. Winnable, but the margins are thin.' : null,
      s => 'Proven concept, a proper survey, sensible scope. That\u2019s front-end loading. It won\u2019t feel like it paid off until AD 134.'
    ],
    maecenas: [
      s => !s.flags.waterRights ? 'You never asked who owns the land under the springs. Cato may still let you fix that, at twice the price.' : null,
      s => opt(s, 'phasing') === 'one_campaign' ? 'High on favour, high on concentration: everything peaks at once, and nothing can be deferred.' : null,
      s => opt(s, 'contract') === 'fixed_price' ? 'A lesson from the Edinburgh trams: a fixed price on undefined ground buys you claims, not certainty.' : null,
      s => opt(s, 'contract') === 'owner_legion' ? 'A legion cohort on your site. Most people never think to ask. That\u2019s the point.' : null,
      s => 'Water first, risk where it can be managed. Virgil would approve. He liked a good structure.'
    ],
    cato: [
      s => { const c = AQ.clone(s); const sim = AQ.simulate(c, 800); const p50 = AQ.pct(sim.costs, .5), p80 = AQ.pct(sim.costs, .8);
        if (AQ.sanction(s) < p50) return `You asked for less than your own P50 (${AQ.fmt(Math.round(p50))}). In my experience, the begging letter follows within three years.`;
        if (AQ.sanction(s) < p80 && !s.flags.held) return 'Between the P50 and the P80, with no contingency held. You\u2019re playing the odds, and they aren\u2019t great.'; return null; },
      s => opt(s, 'conditions') === 'none' ? 'No conditions accepted. My verdict, for the record: not decision-ready.' : null,
      s => s.flags.held ? 'A contingency held by Hadrian\u2019s office. You found the instrument most people never ask for.' : null,
      s => 'Decision-ready with conditions. Iron sharpened. Now go and build it.'
    ],
    agrippa: [
      s => (s.flags.tripwiresCaught || 0) === 3 && s.hazard.fixed ? 'Three tripwires caught and the props replaced. That\u2019s Execute done properly. I\u2019d have hired you for the Pantheon.' : null,
      s => (s.flags.tripwiresMissed || 0) > 0 ? `You missed ${s.flags.tripwiresMissed} tripwire${s.flags.tripwiresMissed > 1 ? 's' : ''}. The signals were in the data. They always are.` : null,
      s => s.strikes ? 'An in-year strike on the books. The treasury remembers, even when the Emperor forgets.' : null,
      s => lesson(s)
    ]
  };
  AQ.CONTENT.stageFeedback = function (s, levelId) {
    for (const r of (R[levelId] || [])) { const t = r(s); if (t) return t; }
    return null;
  };
})();

/* Tacitus' advice for next time: concrete, ranked, drawn from what this run did and didn't do. Up to three. */
AQ.CONTENT.nextTime = function (s) {
  const opt = id => { const l = s.log.find(x => x.decision === id); return l ? l.option : undefined; };
  const val = id => { const l = s.log.find(x => x.decision === id); return l ? l.value : undefined; };
  const reason = s.lost && s.lost.reason;
  const A = [];
  const add = (w, t) => A.push({ w, t });
  if (!s.flags.waterRights && s.level >= 2) add(reason === 'injunction' ? 10 : 6, 'Before you sign anything with Maecenas, ask who owns the land under the springs. Ask him about the politics, or ask the question outright.');
  if (!s.hazard.unlocked && s.level >= 4) add(reason === 'safety' ? 10 : 6, 'In Agrippa’s seasons, read the whole desk and spend a site enquiry on the line that isn’t about money.');
  if (s.hazard.unlocked && !s.hazard.fixed) add(reason === 'safety' ? 10 : 5, 'When Agrippa offers a safety intervention, take it. A known hazard left open is worse than an unknown one.');
  if (s.flags.gateP80 && AQ.sanction(s) < s.flags.gateP80) add(reason === 'overall' ? 9 : 5, 'Ask Cato to run the numbers before you name your figure. Ask near the P80 plus room for fixes, or find the instrument that lets Hadrian’s office hold the contingency.');
  if (reason === 'unsanctionable') add(10, 'Watch the 1% downside from the first decision. Cato won’t sign below zero, and only the shape of the project moves it: buy the survey, skip the fixed price on undefined ground, go light on marble, and take his conditions.');
  if ((val('survey') || 999) < 90) add(reason === 'engineering' || reason === 'overall' ? 7 : 4, 'Buy the survey. The first hundred thousand is the cheapest risk reduction you will ever be offered.');
  if (s.log.some(l => /^close/.test(l.decision) && l.option === 'accept') || reason === 'inyear') add(reason === 'inyear' ? 9 : 3, 'At year-end, if you’re outside ±10%, re-phase or move spend. One strike is survivable. Two in a row is not. And when you stop work, re-plan the year at the same time.');
  if (reason === 'fired' || s.pc < 10) add(reason === 'fired' ? 9 : 3, 'Keep a favour reserve. Pay for each unpopular-but-right call with a popular one you chose on purpose, and don’t buy every question.');
  if (s.concept === 'siphon' && opt('concept') !== 'siphon_tested') add(4, 'If you go novel, ask Minerva whether anyone has built one before. There’s a way to prove it first.');
  if ((s.flags.tripwiresMissed || 0) > 0) add(4, 'Ask Agrippa what’s buried in each season’s data. The money signals are always there, and they get dearer every season you wait.');
  if (opt('contract') === 'fixed_price') add(3, 'Don’t fix the price before you’ve fixed the scope and surveyed the ground. Ask what the legion could lend you.');
  if ((val('scope') || 0) >= 70) add(3, 'Go lighter on prestige scope, or phase it. Value rises slowly with marble, while cost and risk rise fast.');
  if ((s.flags.unlocksFound || 0) < 2) add(2, 'Ask more questions. Some of the best options only appear when you ask a sage the right one.');
  if (!A.length) add(1, s.lost ? 'Your calls were sound and the dice were not. Next time, protect more margin: contingency held back, and favour kept for a re-baseline.' : 'You won. Next time, win with more margin: more favour in reserve, more contingency held back, and every option the sages can unlock.');
  return A.sort((a, b) => b.w - a.w).slice(0, 3).map(a => a.t);
};
