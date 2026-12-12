/* Unlocks: asking the sages opens options you can't see otherwise.
   Two are ABSOLUTE gates (miss them and you lose): the props (Agrippa, see agrippaData) and the water rights below.
   The rest just make things better: they let you play the odds.
   Each unlock: where it can fire (decision id or level ids), which questions trigger it (preset ids, which free text
   is routed to as well), what it adds (an option, an add-on toggle, or a flag), and the line the sage says when it opens. */
window.AQ = window.AQ || {};
AQ.CONTENT = AQ.CONTENT || {};

AQ.CONTENT.unlocks = [
  /* ---- ABSOLUTE GATE 2: the water rights (Maecenas, second chance with Cato at double the price) ---- */
  { id: 'water_rights', absolute: true, levels: ['maecenas', 'cato'], triggers: ['political', 'risks', 'would_you', 'water'], kind: 'addon', persist: true,
    done: s => s.flags.waterRights,
    note: s => `Before you sign anything: the Çığrıdağ springs sit on land the Quintilii family claim as theirs. Nobody has bought out that claim. If they go to the governor the week you open the channel, the water stops at their boundary stone. Buy the claim now, quietly, for ${s.level === 2 ? '150k' : '300k'}. I’ve added it to your options. It doesn’t use your decision.`,
    label: s => `Secure the spring water rights: buy out the Quintilii claim (${s.level === 2 ? '150k' : '300k, the price has gone up'}, −4 favour). Doesn’t use your decision.`,
    eyebrow: 'Unlocked by asking · the land under the springs',
    effects: s => ({ spendNow: s.level === 2 ? 150 : 300, pc: -4, flags: { waterRights: true }, risks: { retire: ['local_rivals'] } }) },

  /* ---- makes-it-better: Minerva, the proven siphon ---- */
  { id: 'siphon_tested', decision: 'concept', triggers: ['history', 'would_you', 'risks'], kind: 'option',
    note: () => 'There’s a fourth way you haven’t been shown. Build the siphon, but prove it first: one pressure-tested section across the narrowest valley before you commit the rest. It’s slower to the marvel and far less likely to burst. I’ve added it to your options.',
    option: { id: 'siphon_tested', label: 'The Siphon, proven first: build and pressure-test one section across the narrowest valley before committing the rest. Slower to the marvel, far less likely to burst. (Minerva’s idea)',
      effects: { concept: 'siphon', costEstimate: -450, benefit: 300, eng: -5, pc: 8, risks: { retire: ['tunnel_ground'], mod: [{ id: 'survey_gradient', pMul: 0.6 }],
        add: [{ id: 'siphon_burst', name: 'Siphon joints fail under pressure (tested section reduces the odds)', category: 'engineering', kind: 'cost', p: 0.12, impact: 1100, window: [134, 135] }] } },
      tags: ['novel', 'vfi', 'asked'], unlock: ['proven_vs_novel', 'think_slow_act_fast'] } },

  /* ---- makes-it-better: Maecenas, phasing with cover ---- */
  { id: 'phased_council', decision: 'phasing', triggers: ['political', 'would_you'], kind: 'option',
    note: () => 'If phasing worries you because of how it looks: get the council to pledge the baths publicly as phase two. Then the court sees a plan, not a retreat. I’ve added it to your options.',
    option: { id: 'phased_council', label: 'Phase it, with the council’s blessing: water first, and the council publicly pledges the baths as phase two, so the court sees a plan rather than a retreat. (Maecenas’s idea)',
      effects: { pc: -2, costEstimate: 150, risks: { mod: [{ id: 'prestige_scope', pMul: 0.4, impactMul: 0.6 }] } }, tags: ['discipline', 'asked'], unlock: ['modularity'] } },

  /* ---- makes-it-better: Cato, contingency held by Hadrian's office ---- */
  { id: 'held_contingency', decision: 'the_ask', triggers: ['numbers', 'would_you'], kind: 'addon',
    note: () => 'One more instrument. Ask Hadrian’s office to hold a named contingency, up to your P80 plus fixes, released only against named risks. It raises your hard ceiling, and because the money stays with him, it costs you little favour. I’ve added it as an option on the ask.',
    label: () => 'Also ask Hadrian’s office to hold a named contingency (up to P80 + fixes), released only against named risks. Raises your ceiling, −3 favour. (Cato’s idea)',
    eyebrow: 'Unlocked by asking Cato',
    effects: (s, payload) => { const c = AQ.clone(s); const sim = AQ.simulate(c, 1000); const target = AQ.pct(sim.costs, 0.8) + 300;
      return { pc: -3, flags: { held: Math.max(0, Math.round((target - payload) / 50) * 50) } }; } },

  /* ---- makes-it-better: Agrippa's year-end, the smart pull-forward ---- */
  { id: 'smart_pull', decisionMatch: /^close/, triggers: ['would_you', 'numbers', 'political', 'history'], kind: 'flag',
    note: () => 'If you’re under, don’t buy lime you’ll store for a year. Bring forward the phase-two pipe castings you’ll need anyway. It wastes a tenth of the money, not a third. I’ve added it to your options.',
    available: (s, dec) => dec.variance < 0 },

  /* ---- makes-it-better (costed question only): Maecenas, a legion engineering cohort ---- */
  { id: 'owner_legion', decision: 'contract', triggers: [], kind: 'option',
    note: () => 'The legate can lend more than a surveyor: a cohort of military engineers who build roads and bridges for a living. It costs you favour to ask Hadrian\u2019s army for help, but nobody delivers temporary works like a legion. Added to your options.',
    option: { id: 'owner_legion', label: 'Owner-led, with a legion engineering cohort on the tunnel and arches. Best control and best discipline on site, and the army\u2019s help costs favour. (Maecenas\u2019s idea)',
      effects: { pc: -4, costEstimate: 200, eng: 12, safety: 8, flags: { ownerTeam: true }, risks: { mod: [{ id: 'tunnel_ground', impactMul: 0.7 }, { id: 'materials_labour', pMul: 0.85 }, { id: 'survey_gradient', pMul: 0.7 }] } },
      tags: ['owner_team', 'asked'], unlock: ['owner_team'] } }
];

/* Predetermined questions: chips under a decision's prompt. Some are free, some cost favour or money.
   They don't use the sage's question budget. Some unlock options (by unlock id); all answer something useful.
   Keyed by decision id ('close' covers every year-end). */
AQ.CONTENT.questions = {
  concept: [
    { id: 'q_siphon_history', label: 'Has anyone built a siphon like this before?', cost: {}, unlock: 'siphon_tested',
      answer: () => 'Pergamon, at Madradağ, centuries ago: lead pipes under enormous pressure, and it worked. They didn\u2019t build it all at once, though.' },
    { id: 'q_walk_routes', label: 'Send a surveyor to walk all three routes first', cost: { spendNow: 40, pc: -2 },
      answer: () => 'He comes back with dusty boots and one firm view: the springs\u2019 summer flow is the number nobody has measured. Every concept depends on it.', effects: { risks: { mod: [{ id: 'spring_yield', pMul: 0.85 }] } } }
  ],
  phasing: [
    { id: 'q_council', label: 'Ask the council what they would publicly back', cost: {}, unlock: 'phased_council',
      answer: () => 'The council would back baths as a pledged second phase. They\u2019d rather have a promise they can announce than a monument they can\u2019t afford to maintain.' },
    { id: 'q_springs_land', label: 'Who actually owns the land under the springs?', cost: { pc: -2 }, unlock: 'water_rights',
      answer: () => 'A week of quiet enquiries in the record office, and a few raised eyebrows. The answer isn\u2019t "the city".' }
  ],
  contract: [
    { id: 'q_legate', label: 'Ask the legion\u2019s legate what he could lend you', cost: { pc: -3 }, unlock: 'owner_legion',
      answer: () => 'The legate is flattered to be asked and less flattered to be asked by a Greek. He can spare a cohort. It will be remembered.' },
    { id: 'q_builder_refs', label: 'Check the Ephesian builder\u2019s last three jobs', cost: { spendNow: 15 },
      answer: () => 'Three jobs: two finished late and one went to arbitration over "unforeseen ground". He wins work on a fixed price and makes his money on claims.' }
  ],
  the_ask: [
    { id: 'q_ref_class', label: 'Commission a reference-class review of Asian aqueducts', cost: { spendNow: 40 }, unlock: 'held_contingency',
      answer: s => { const sim = AQ.simulate(AQ.clone(s), 1000); return `The scribes go through every aqueduct in Asia they can find. Your own register says P50 ${AQ.fmt(AQ.pct(sim.costs, .5))} and P80 ${AQ.fmt(AQ.pct(sim.costs, .8))}, and the comparables say the overruns cluster at the top end. Cato has an instrument for that.`; } }
  ],
  close: [
    { id: 'q_treasury_clerk', label: 'Ask the treasury clerk what the rules really allow', cost: { pc: -2 }, unlock: 'smart_pull',
      answer: () => 'The clerk, quietly: "Castings you\u2019ll need next year count as this year\u2019s spend if they\u2019re delivered and paid. Lime in a shed doesn\u2019t."' }
  ]
};
