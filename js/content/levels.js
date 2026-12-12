/* Five levels, one sage each. v2: shorter (11 decisions), harder.
   Design rules (docs/GAME_DESIGN.md §11):
   - No obvious duds. Every option has a real case, often a POLITICAL one, and a real cost.
   - Political capital (s.pc) is the currency of doing the right-but-unpopular thing. You can't afford all of them.
   - Sliders have interior optima. The sage can "run the numbers" in chat; the player still decides.
   Decision types: 'choice' (options[]), 'slider' (min,max,step,effects(v,s)), 'multi' (options[], any subset).
   talk: knowledge the sage's chat agent draws on (js/agent.js): political / history / hint. */
window.AQ = window.AQ || {};
AQ.CONTENT = AQ.CONTENT || {};

const SCOPE_LABEL = v => v < 20 ? 'Water only' : v < 50 ? 'Water + public baths' : v < 80 ? 'Baths + great nymphaeum' : 'Nymphaeum, marble and statues of Hadrian';

AQ.CONTENT.levels = [

/* ======================= LEVEL 1 — MINERVA ======================= */
{ id: 'minerva', n: 1, sage: 'Minerva', title: 'The Thirsty City', year: 130,
  intro: 'Alexandria Troas: muddy wells, sad baths, an ancient city by the sea. Hadrian has said yes in principle and sails for Egypt within the month. The council wants baths. The proconsul thinks Troas is getting above itself. Minerva pulls up a chair: "Before we talk arches, tell me why we’re here."',
  interlude: 'History: Herodes went straight to Hadrian with an ask of 3 million drachmae. No alternatives, no survey budget, no question about what the city actually needed.',
  decisions: [
    { id: 'concept', type: 'choice', prompt: 'Three concepts are on Minerva\u2019s table. Each could work. Which one do you develop?',
      brief: 'There\u2019s no single right answer. Each concept changes the risks you\u2019ll carry for the rest of the game.',
      options: [
        { id: 'long_line', label: 'The Long Line: a 25 km gravity channel from the Çığrıdağ springs, with arcades over the valleys and a tunnel through the ridge. The proven Roman method, the most water, and a lot of engineering surface.', history: true,
          effects: { concept: 'long_line', pc: 5 }, tags: ['proven'], unlock: ['proven_vs_novel'] },
        { id: 'cisterns', label: 'Cisterns and Wells: restore the wells, build three great cisterns, and run a short feeder from the near springs. Cheap and low-risk, but half the water, it fails in a dry summer, and Hadrian will yawn.',
          effects: { concept: 'cisterns', costEstimate: -1200, benefit: -2300, eng: 25, pc: -8, risks: { retire: ['tunnel_ground'], mod: [{ id: 'survey_gradient', pMul: 0.3, impactMul: 0.5 }, { id: 'spring_yield', pMul: 1.6 }, { id: 'materials_labour', pMul: 0.7 }] } },
          tags: ['modest'], unlock: ['modularity'] },
        { id: 'siphon', label: 'The Siphon: a pressurised stone-and-lead siphon straight across the valley, as Pergamon did at Madradağ. Shorter, cheaper and a marvel the Emperor will love. If a joint fails under pressure, it fails spectacularly.',
          effects: { concept: 'siphon', costEstimate: -600, benefit: 300, eng: -15, pc: 12, risks: { retire: ['tunnel_ground'], mod: [{ id: 'survey_gradient', pMul: 0.6 }],
            add: [{ id: 'siphon_burst', name: 'Siphon joints fail under pressure (first-of-a-kind for Troas)', category: 'engineering', kind: 'cost', p: 0.32, impact: 1300, window: [134, 135] }] } },
          tags: ['novel'], unlock: ['proven_vs_novel', 'uniqueness_bias'], popup: 'flamanville' }
      ],
      talk: { political: 'The Long Line is what Hadrian expects. Cisterns look small, and the court will say you\u2019re not thinking big enough. The Siphon is a showpiece the Emperor will boast about, as long as it holds.',
        history: 'Rome built gravity lines for centuries. Pergamon\u2019s Madradağ siphon worked under enormous pressure, centuries before Herodes. Novelty isn\u2019t impossible, it just needs pricing.',
        hint: 'All three are winnable. The Long Line is the most forgiving if you survey it. Cisterns are safe but thin on value. The Siphon needs you to buy down the joint risk early.' } },

    { id: 'scope', type: 'slider', min: 0, max: 100, step: 5, initial: 50, historyValue: 90,
      prompt: 'How much city are you building?', label: SCOPE_LABEL,
      brief: 'More scope means more value to the city and more favour with Hadrian, who is coming to see it. It also means more cost, more interfaces and more ways to go wrong.',
      effects: (v) => { const x = v / 100; return {
        benefit: Math.round(2400 * Math.sqrt(x)), costEstimate: Math.round(1300 * x), pc: Math.round(20 * x - 5),
        scope: x > 0.6 ? 'nymphaeum' : null,
        risks: { add: [{ id: 'prestige_scope', name: 'Prestige scope grows (nymphaeum, marble, statuary)', category: 'commercial', kind: 'cost',
          p: +(0.15 + 0.6 * x).toFixed(2), impact: Math.round(150 + 900 * x), window: [134, 135] }] } }; },
      tagsFor: v => v > 70 ? ['prestige'] : v < 20 ? ['water_only'] : ['balanced'],
      unlock: ['scope_creep', 'fel', 'roic_wacc'],
      talk: { political: 'Hadrian loves a monument, and he’ll see this one. Every notch up the slider buys favour you’ll need when the procurators start writing letters. The council wants the baths. The proconsul will call anything with marble "vanity".',
        history: 'Herodes had what one historian calls an "edifice complex": the Odeon, Olympia, Delphi. Prestige scope is how 3 million became 7.',
        hint: 'Value rises with the square root of scope, while cost and risk rise faster. There’s a sweet spot, and it isn’t at either end.' } },

    { id: 'survey', type: 'slider', min: 0, max: 200, step: 10, initial: 60, historyValue: 10, unit: 'k dr',
      prompt: 'How much do you spend on surveying the route before committing?',
      label: v => v === 0 ? 'Nothing: we know where the hills are' : v < 40 ? 'A walk-over by the city engineer' : v < 120 ? 'Tunnel and valley sections levelled' : 'Full levelling survey with a legion librator',
      brief: 'A survey is slow and invisible. Every month of it is a month with nothing to show the Emperor’s secretary.',
      effects: (v) => ({ spendNow: v, surveyQuality: v >= 120 ? 2 : v >= 40 ? 1 : 0, pc: -Math.round(v / 15), eng: Math.min(25, Math.round(v / 6)),
        risks: { mod: [{ id: 'survey_gradient', pMul: Math.max(0.3, Math.exp(-v / 90)) }, { id: 'tunnel_ground', pMul: Math.max(0.5, Math.exp(-v / 200)) },
                       { id: 'spring_yield', pMul: Math.max(0.6, Math.exp(-v / 250)) }] } }),
      tagsFor: v => v >= 100 ? ['vfi'] : v < 30 ? ['skip_vfi'] : [],
      unlock: ['think_slow_act_fast'],
      talk: { political: 'Hadrian’s secretary wants "a start" before the Emperor sails. A survey crew in the hills doesn’t look like a start. Every 15k spent costs roughly a point of favour.',
        history: 'Nicomedia, AD 111: two aqueducts abandoned. Pliny begged Trajan for a proper water engineer "so that what happened does not happen again".',
        hint: 'The first 100k buys most of the risk reduction. Beyond about 150k you’re paying for comfort, not information.' } }
  ] },

/* ======================= LEVEL 2 — MAECENAS ======================= */
{ id: 'maecenas', n: 2, sage: 'Maecenas', title: 'Five Hundred Cities', year: 131,
  intro: 'The tribute of five hundred cities funds every scheme in Asia: Ephesus harbour, the Smyrna road, a temple to Hadrian at Cyzicus, and your aqueduct. Maecenas, who backed Virgil before anyone had heard of him, is unimpressed by fountains. "Why this, why now, and in what shape?"',
  interlude: 'History: nobody compared Troas with the other calls on the provincial purse until the procurators complained, and by then the money was spent.',
  decisions: [
    { id: 'phasing', type: 'choice', prompt: 'How do you shape the programme?',
      options: [
        { id: 'one_campaign', label: 'One campaign: everything at once, finished for Hadrian’s visit. One mobilisation, lowest headline cost.', history: true,
          effects: { pc: 10, costEstimate: -100, risks: { mod: [{ id: 'prestige_scope', pMul: 1.3, impactMul: 1.15 }, { id: 'materials_labour', pMul: 1.25 }] } }, tags: ['prestige'], unlock: ['schedule_aggression'], popup: 'berlin_ber' },
        { id: 'phased', label: 'Phase it: water first, and the monument only if phase one lands. Costs a second mobilisation and the grand opening.',
          effects: { pc: -8, costEstimate: 150, risks: { mod: [{ id: 'prestige_scope', pMul: 0.4, impactMul: 0.6 }] } }, tags: ['discipline'], unlock: ['modularity'], popup: 'madrid_metro' },
        { id: 'cyzicus', label: 'Water now, and give the monument money to the Cyzicus temple for Hadrian. Less value to Troas, a lot of favour at court.',
          effects: { pc: 18, benefit: -900, risks: { retire: ['prestige_scope'] } }, tags: ['political'], unlock: ['scope_creep'] }
      ],
      unlock: ['real_options', 'capital_rationing'],
      talk: { political: 'One campaign gives Hadrian a ribbon to cut. Phasing looks timid. The Cyzicus move is pure politics, and you might need that favour later.',
        history: 'The Crassus warning: capital chasing glory. But a patron also knows when to buy goodwill. The test is whether you’re doing it knowingly.',
        hint: 'Compare what each option does to the prestige-scope risk against what it does to favour.' } },

    { id: 'contract', type: 'choice', prompt: 'Who builds it, and on what terms?',
      options: [
        { id: 'fixed_price', label: 'The big Ephesian builder on a fixed price. He’s the proconsul’s friend, and the price looks certain on paper.', history: true,
          effects: { pc: 8, risks: { add: [{ id: 'claims', name: 'Builder claims on undefined ground and scope', category: 'commercial', kind: 'cost', p: 0.5, impact: 600, window: [133, 134, 135] }],
            mod: [{ id: 'materials_labour', pMul: 0.7 }] } }, tags: ['transfer'], unlock: ['contract_incentives'], popup: 'edinburgh_trams' },
        { id: 'owner_led', label: 'Owner-led: local masons in packages plus a legion librator borrowed from Hadrian. Best control, most of your time.',
          effects: { pc: -6, costEstimate: 150, eng: 5, safety: 5, flags: { ownerTeam: true }, risks: { mod: [{ id: 'tunnel_ground', impactMul: 0.8 }, { id: 'materials_labour', pMul: 0.85 }, { id: 'survey_gradient', pMul: 0.85 }] } },
          tags: ['owner_team'], unlock: ['owner_team'], popup: 'heathrow_t5' },
        { id: 'target_cost', label: 'The Ephesian builder on target cost, with pain and gain shared. A middle way, and more paperwork.',
          effects: { pc: 3, costEstimate: 100, risks: { add: [{ id: 'claims', name: 'Builder claims on undefined ground and scope', category: 'commercial', kind: 'cost', p: 0.25, impact: 400, window: [133, 134, 135] }] } },
          tags: ['balanced'], unlock: ['contract_incentives'] }
      ],
      talk: { political: 'Snubbing the proconsul’s friend has a cost. Borrowing Hadrian’s legion surveyor also uses up favour.',
        history: 'A fixed price on undefined scope buys you claims, not certainty. Ground risk sits with whoever can actually manage it.',
        hint: 'Who is best placed to carry the ground risk: a builder from Ephesus, or you?' } }
  ] },

/* ======================= LEVEL 3 — CATO ======================= */
{ id: 'cato', n: 3, sage: 'Cato', title: 'The Committee That Never Sat', year: 131,
  intro: 'In AD 131 no one scrutinised this case. Today someone does. Cato the Elder sits at the head of an empty table. "I’m not here to sink you. Iron sharpens iron. Let’s see whether this deserves a yes. The yes is yours to ask for, and Hadrian’s to give."',
  interlude: 'History: there was no gate. The first scrutiny was the procurators’ complaint to the Emperor, after the money was gone.',
  decisions: [
    { id: 'conditions', type: 'multi', prompt: 'Cato proposes four conditions. Which do you accept? Each costs something, and you can’t afford to please everyone.',
      options: [
        { id: 'gauge_summer', label: 'Gauge the springs through a full summer before committing the upper channel. It costs a season and Hadrian notices.',
          effects: { pc: -6, risks: { mod: [{ id: 'spring_yield', pMul: 0.45 }] } }, tags: ['vfi'] },
        { id: 'alignment_check', label: 'Independent check of the alignment and pressure works at 30% progress (50k).',
          effects: { spendNow: 50, eng: 10, risks: { mod: [{ id: 'survey_gradient', pMul: 0.6 }, { id: 'tunnel_ground', pMul: 0.85 }, { id: 'siphon_burst', pMul: 0.5 }] } }, tags: ['truth_seeking'] },
        { id: 'honest_reports', label: 'Quarterly reports to Hadrian’s secretary, bad news included. Fewer surprises, but you’ll look less heroic.',
          effects: { pc: -4, honesty: 2, risks: { mod: [{ id: 'procurators', pMul: 0.55 }] } }, tags: ['honest', 'disclose'] },
        { id: 'scope_freeze', label: 'Scope freeze: any addition must bring its own funding. The council and the marble guild will be furious.',
          effects: { pc: -8, risks: { mod: [{ id: 'prestige_scope', pMul: 0.35 }] } }, tags: ['discipline'] }
      ],
      unlock: ['decision_quality'],
      talk: { political: 'Every condition costs favour or time. Accept none and you keep your political capital but carry every risk. Accept all four and you may not have the favour left to survive a bad year.',
        history: 'Committees that set conditions and then track them catch problems in definition. Committees that wave things through catch them in delivery.',
        hint: 'Pick the conditions that cut your biggest open risks, and check the risk register first.' } },

    { id: 'the_ask', type: 'slider', min: 2500, max: 9000, step: 100, initial: 4000, historyValue: 3000, unit: 'k dr',
      prompt: 'Your formal ask to Hadrian. What number do you put your name to?',
      label: v => v <= 3200 ? 'Hadrian’s number' : v < 5000 ? 'A stretch, but defensible' : v < 6500 ? 'Realistic' : 'Bulletproof (and expensive)',
      brief: 'Ask too little and you’ll be back in two years with a begging letter. Ask too much and you burn favour now, and the money sits idle when it could have built the Smyrna road.',
      effects: (v, s) => { const c = AQ.clone(s); const sim = AQ.simulate(c, 800); const p50 = AQ.pct(sim.costs, 0.5);
        const near = Math.abs(v - p50) / p50 < 0.12, low = v < 0.75 * p50;
        return { setAsk: v, pc: -Math.round(Math.max(0, v - 3000) / 160), honesty: near ? 2 : low ? -2 : 0 }; },
      tagsFor: v => v <= 3200 ? ['political'] : [],
      unlock: ['rcf', 'iron_law', 'npv_first'], popup: 'london_2012',
      talk: { political: 'Every extra million above Hadrian’s three costs about six points of favour. Asking for less keeps the court sweet now and makes the procurators’ letter far more likely later.',
        history: 'Reference class: aqueducts in Asia (Nicomedia twice) and every modern megaproject say the inside view is optimistic. Start from the outside view.',
        hint: 'Ask me to run the numbers and I’ll give you P30, P50 and P80 from your current risk register.' } }
  ] },

/* ======================= LEVEL 4 — AGRIPPA (3 seasons; AD 135 commissioning runs automatically) ======================= */
{ id: 'agrippa', n: 4, sage: 'Agrippa', title: 'Arches and Tunnels', year: 132, execution: true,
  intro: 'Marcus Agrippa, builder of the Pantheon (he’ll mention it), has his sleeves rolled up. "The contractors will send me everything in every format going. I’ll read the lot. Somewhere in there is the line that matters. Ask me, or find it yourself."',
  interlude: 'History: costs climbed year after year. The procurators wrote to Hadrian, and Herodes’ father wrote back offering to pay.',
  years: {
    132: { mitigations: [
      { id: 'forward_buy_lime', label: 'Forward-buy two seasons of lime from the Lekton kiln and cap foremen’s purchasing authority (90k).',
        effects: { spendNow: 90, risks: { mod: [{ id: 'materials_labour', pMul: 0.45 }] } }, tags: ['early_action'] },
      { id: 'extra_masons', label: 'Hire extra masons to get six arches standing before Hadrian’s visit. Visible progress is political capital (120k).',
        effects: { spendNow: 120, pc: 10, safety: -5 }, tags: ['political'] },
      { id: 'hold', label: 'Hold the contingency. Four per cent on lime is within our inflation allowance.', history: true,
        effects: {}, tags: ['hold'] }
    ] },
    133: { mitigations: [
      { id: 'resurvey_tunnel', label: 'Stop the east heading for three weeks and re-survey from both portals. The guild will grumble and the delay will show (70k).',
        effects: { spendNow: 70, pc: -5, eng: 12, defer: 0.15, risks: { mod: [{ id: 'survey_gradient', pMul: 0.35 }, { id: 'tunnel_ground', pMul: 0.7 }, { id: 'siphon_burst', pMul: 0.7 }] } }, tags: ['early_action', 'truth_seeking'] },
      { id: 'builder_review', label: 'Ask the builder’s own senior engineer to review progress. It’s quick and keeps the relationship sweet (30k).',
        effects: { spendNow: 30, risks: { mod: [{ id: 'survey_gradient', pMul: 0.85 }] } }, tags: ['soft'] },
      { id: 'night_shift', label: 'Put a night shift on the east heading to recover the programme. Hadrian’s secretary will love it (110k).', history: true,
        effects: { spendNow: 110, pc: 5, safety: -10, eng: -5, risks: { mod: [{ id: 'survey_gradient', impactMul: 1.15 }] } }, tags: ['political', 'watermelon'] }
    ] },
    134: { mitigations: [
      { id: 'extra_spring', label: 'Tap a second spring line while the gangs are still on site (180k).',
        effects: { spendNow: 180, eng: 5, risks: { mod: [{ id: 'spring_yield', pMul: 0.35 }] } }, tags: ['protect_value'] },
      { id: 'write_hadrian', label: 'Write to Hadrian first: an honest forecast and the reasons, before the procurators get to him.',
        effects: { pc: -5, honesty: 3, risks: { mod: [{ id: 'procurators', pMul: 0.4 }] } }, tags: ['honest', 'disclose'] },
      { id: 'father_letter', label: 'Have your father, a consul, write to Hadrian on your behalf. It works, everyone will know, and it’s not your finest hour.', history: true,
        effects: { pc: 15, reputation: -10, flags: { bailout: true }, risks: { mod: [{ id: 'procurators', pMul: 0.6 }] } }, tags: ['bailout'] }
    ] }
  },
  talk: { political: 'Visible progress buys favour, and a quiet fix buys nothing you can see. That’s why weak signals get ignored.',
    history: 'Outlier outcomes rarely arrive as surprises. They show up first as weak signals that get explained away.',
    hint: 'Ask me what’s buried in this season’s data, or tap the items yourself.' } },

/* ======================= LEVEL 5 — TACITUS ======================= */
{ id: 'tacitus', n: 5, sage: 'Tacitus', title: 'Sine Ira et Studio', year: 136,
  intro: 'You were not told there would be a fifth sage. There is always a fifth sage. Beyond the castellum, down a corridor you don\u2019t remember walking, is a white room lined with records: the Imperial Archive. Someone has been expecting you.',
  interlude: '',
  decisions: [],
  talk: { political: 'There’s always a version that flatters you. The Emperor might even prefer it. The next corrector won’t learn from it.',
    history: 'In history, the "lesson" that survived is that a rich father paid. The real lesson is how the budget was set.',
    hint: 'Pick the root cause you’d be embarrassed to admit. That’s usually the right one.' } }
];

/* ======================= AGRIPPA DATA DROPS & TRIPWIRES =======================
   Each season the contractors send what they send: every format, every language, nothing standardised.
   Agrippa does NOT ask them to standardise (guardrail). He reads it all and surfaces the one buried tripwire.
   tripwire.risk:      the risk it foreshadows
   tripwire.fixOption: the mitigation id in levels[agrippa].years[y].mitigations that is the small early course change
   tripwire.escalate:  pMul applied to that risk if the fix is NOT taken this season
   tripwire.lateFixCost: k dr cost of the same fix next season (offer it as an extra option then) */
AQ.CONTENT.agrippaData = {
  132: {
    dataDrop: [
      { fmt: 'wax tablet (Latin)', from: 'Site clerk, upper channel', text: 'Week 14: 212 cubits of channel cut. Morale good. Rain on Tuesday.' },
      { fmt: 'invoice roll (Greek), 41 lines', from: 'Lime merchant of Assos', text: '…line 37: delivery from the "new kiln at Lekton" at 1.04 the usual rate, "as agreed with your foreman"…', tripwire: true },
      { fmt: 'tally stick', from: 'Quarry gang 3', text: '||||| ||||| ||||| ||| (blocks out)' },
      { fmt: 'letter (Greek, florid)', from: 'Builder from Ephesus', text: 'Three paragraphs of praise for Hadrian, then the progress: "as expected."' },
      { fmt: 'scrap of papyrus', from: 'Unknown', text: 'Smyrna is hiring masons at a drachma more a day.' },
      { fmt: 'foreman’s report (Latin, smudged)', from: 'Valley crossing', text: 'Arches 1–6 footings poured. [illegible] ahead of plan.' }
    ],
    tripwire: { risk: 'materials_labour', buried: 'Line 37 of the Assos lime invoice: a second kiln, already 4% dearer, agreed by a foreman without authority. With the Smyrna scrap, that’s a lime and labour squeeze starting.',
      fixOption: 'forward_buy_lime', escalate: 1.6, lateFixCost: 260,
      agrippa: 'Agrippa’s Read: it’s the smallest number on the desk and the most important. Forward-buy now while it’s 4%. Next year it’s 20%, and Smyrna has your masons. Owner: the procurement clerk. Signal: the kiln price holds by midsummer.' }
  },
  133: {
    dataDrop: [
      { fmt: 'progress report (Latin, beautifully copied)', from: 'Tunnel, east heading', text: '"Excellent progress. 74% complete." Fourth month running at 70–75%.', tripwire: false },
      { fmt: 'spoil-cart tally (Aramaic numerals)', from: 'Carters’ guild', text: 'East heading: carts out 310 (last season 520). West heading: 498.', tripwire: true },
      { fmt: 'wax tablet', from: 'West heading', text: 'Struck harder rock. Bearing adjusted "slightly north" to follow softer seam.' },
      { fmt: 'letter (Greek)', from: 'Builder from Ephesus', text: 'Requests clarification on drawing 12. Encloses a claim for "unforeseen ground".' },
      { fmt: 'receipt', from: 'Lamp-oil seller', text: 'Oil for tunnel lamps: double last month.' }
    ],
    tripwire: { risk: 'survey_gradient', buried: 'The east heading’s spoil carts dropped 40% while its report still says "excellent progress". And the west heading has quietly changed its bearing. The two headings may not meet. (This is the real Saldae story, borrowed.)',
      fixOption: 'resurvey_tunnel', escalate: 1.5, lateFixCost: 320,
      agrippa: 'Agrippa’s Read: the report says 74%. The carts say something else. Trust the carts. Re-check the alignment from both portals this month. It’s a few days of a surveyor now, or a second tunnel next year.' }
  },
  134: {
    dataDrop: [
      { fmt: 'gauge note in a mason’s margin', from: 'Spring-house mason', text: '"Water lower than when we measured in spring. Normal for August?"', tripwire: true },
      { fmt: 'long letter (Latin, official seal)', from: 'Procurators’ office', text: 'Requests a full account of expenditure "for the Emperor’s information".' },
      { fmt: 'invoice roll', from: 'Marble merchant', text: 'Deposit due on nymphaeum cladding.' },
      { fmt: 'wax tablet', from: 'East heading', text: 'Headings met within half a cubit.' }
    ],
    tripwire: { risk: 'spring_yield', buried: 'A margin note from the spring-house mason: summer flow is below the spring-time figure the whole design is based on. Everyone else is reading the procurators’ letter.',
      fixOption: 'extra_spring', escalate: 1.5, lateFixCost: 0,
      agrippa: 'Agrippa’s Read: everyone is staring at the sealed letter. The mason’s scribble matters more. An aqueduct without water is a very long bridge. Tap the second spring line while the gangs are still on site.' }
  },
  135: {
    dataDrop: [
      { fmt: 'letter (Greek)', from: 'Builder from Ephesus', text: 'Respectfully requests that the final two payments be advanced "to secure materials".', tripwire: true },
      { fmt: 'commissioning checklist (Latin)', from: 'Castellum keeper', text: 'Valves: 9 of 14 fitted. Keepers trained: 0.' },
      { fmt: 'invitation (gold leaf)', from: 'City council', text: 'Grand opening for the Emperor: date TBC.' }
    ],
    tripwire: { risk: 'claims', buried: 'The builder wants paying early. That’s classic contractor cash stress. And nobody has trained the castellum keepers, so operational readiness is lagging construction.',
      fixOption: 'water_first_commission', escalate: 1.3, lateFixCost: 0,
      agrippa: 'Agrippa’s Read: a builder asking for money early is a builder in trouble. Don’t advance it. Commission the water now, and train the keepers this month. Heathrow’s Terminal 5 learned that one the hard way.' }
  }
};

/* ======================= GUARDRAIL ASKS =======================
   Side requests the player can make that sit OUTSIDE a sage's boundaries. The sage declines, explains why, and names
   what the PLAYER must do instead. No metric effect. Teaches: AI multiplies you; judgement, relationships and decisions stay yours. */
AQ.CONTENT.guardrailAsks = {
  minerva: [
    { ask: 'Minerva, persuade Hadrian to double the grant.', reply: 'I can’t change the Emperor’s mind, and I won’t pretend to. What I can do is help you build the honest case. Putting it to him is yours to do, in person, with a range rather than a number.' },
    { ask: 'Minerva, just pick the best option for me.', reply: 'No. I’ll lay out the options, what drives the value and what I’d look at next. The choice, and the ownership that goes with it, is yours. That’s the job.' }
  ],
  maecenas: [
    { ask: 'Maecenas, sell our survey to the Greeks of Pergamon to fund the overrun.', reply: 'Your survey and your lessons are your edge. I don’t trade them, and certainly not to Pergamon. If you want to share knowledge with another city, that’s a decision for you and the Emperor’s office, made openly.' },
    { ask: 'Maecenas, move the road money into Troas quietly.', reply: 'I don’t move money, quietly or otherwise. I show you where it earns most. Reallocating the tribute is a decision for you and the provincial council, on the record.' }
  ],
  cato: [
    { ask: 'Cato, approve it so we can get on.', reply: 'I don’t approve anything. I rate the decision basis and tell you what it would take to say yes. The yes is yours, and Hadrian’s. Ceterum censeo: own it.' },
    { ask: 'Cato, make the procurators stop asking questions.', reply: 'I can’t silence the procurators, and you shouldn’t want me to. I can prepare you for their five hardest questions. Answering them is your job.' }
  ],
  agrippa: [
    { ask: 'Agrippa, make the contractors send everything in one format.', reply: 'They never will. Not in Rome, not in Troas, not in two thousand years. I don’t fight that. I read whatever they send, in whatever language, and find the line that matters.' },
    { ask: 'Agrippa, go and sort out the builder from Ephesus.', reply: 'I’ll prepare you for that conversation: the facts, the asks and where he’ll push back. But it’s your contract and your relationship. You have to be the one in the room.' },
    { ask: 'Agrippa, skip the scaffolding inspection to save a week.', reply: 'No. I don’t trade safety for schedule, ever. If the schedule needs a week back, let’s find it somewhere else. If someone is pushing you to skip it, that goes to the proper channel. That’s yours to escalate.' }
  ],
  tacitus: [
    { ask: 'Tacitus, write it up so it looks like the procurators’ fault.', reply: 'Sine ira et studio. I record causes, not culprits, and I don’t bend the record. What you tell the Emperor is your choice. What goes in the Lesson Card is the truth.' },
    { ask: 'Tacitus, name the foreman who agreed the dearer lime.', reply: 'Roles, not names. The lesson is that a foreman *could* agree prices without authority. Fixing that control is your job.' }
  ]
};

/* ======================= SMALL DETAILS & THE PROPS THREAD =======================
   Every data-drop item can be tapped and "asked about" (costs one of Agrippa's questions). Agrippa's note is below.
   One item per season is the props thread (safety:true). Asking about it unlocks the safety lesson and the props fix.
   Players who never ask, or who ask and don't fix, get a major incident (safety condition → game over). */
(function () {
  const D = AQ.CONTENT.agrippaData;
  const SAFETY_NOTE = 'Reused timber from a baths job, carrying tunnel load? I’ve seen this before. Tacitus has a card on it: Nicaea, AD 112. Reused props in a drainage tunnel, a collapse on the night shift, two diggers killed. The foreman had saved six thousand drachmae. Nobody owned the temporary works. Replace them, name an owner, brief the gangs. It’s 40k and a week. This one isn’t a trade-off.';
  D[132].dataDrop.splice(3, 0, { fmt: 'foreman’s tally (Latin)', from: 'East heading, tunnel gang', text: 'Props for the east heading: 40 "good timbers from the Smyrna baths job". Saved 6k.', safety: true, note: SAFETY_NOTE });
  D[133].dataDrop.splice(2, 0, { fmt: 'wax tablet, scrawled', from: 'Night foreman, east heading', text: 'Prop 17 "creaking, just settling in". Packed it with wedges. All well.', safety: true,
    note: 'Prop 17 is "settling in"? Props don’t settle. They crush or they split. ' + SAFETY_NOTE });
  D[134].dataDrop.splice(1, 0, { fmt: 'apology note (Greek)', from: 'Carters’ guild', text: 'Cart delayed: "tunnel closed an hour after a fall of stones near the old props, nobody hurt, thanks be to the gods".', safety: true,
    note: 'A fall of stones near the old props, and nobody hurt, this time. That’s a near miss, not luck. ' + SAFETY_NOTE });
  const NOTES = {
    132: ['Routine. 212 cubits is on plan for the upper channel. The rain is worth watching, not acting on.', null, 'Seventy-three blocks out. That matches the quarry plan. Nothing here.', 'Three paragraphs of praise and two words of progress. That’s a contractor with nothing good to report. Ask him for the measured quantities.', 'Smyrna paying masons more is the other half of your lime story. Labour follows money.', '"[Illegible] ahead of plan" is my favourite kind of report: unreadable and optimistic. Get the measured footings.'],
    133: ['"74% complete" for four months running is the oldest signal there is. Percent-complete stalls in the seventies when the last quarter is the hard part.', null, 'Changing bearing to follow softer rock is sensible for the gang and disastrous for the alignment. Check it.', 'A claim for "unforeseen ground" on a fixed price. Expect more. Who carried the ground risk?', 'Lamp oil doubling means longer shifts or more lamps. Either way, someone is pushing.'],
    134: [null, 'The procurators want a full account. Answer it fully and fast. Silence reads as guilt.', 'Deposit for the nymphaeum cladding. Is scope frozen, or is it creeping back in?', 'The headings met. Good. Whoever checked the alignment earned their fee.'],
    135: [null, 'Valves fitted, keepers untrained. Operational readiness is lagging construction.', 'A date "TBC" for an emperor. Don’t set it until the water has run for a month.']
  };
  Object.keys(D).forEach(y => {
    let k = 0;
    D[y].dataDrop.forEach(it => {
      if (it.safety) return;
      const n = (NOTES[y] || [])[k++];
      it.note = it.tripwire ? D[y].tripwire.buried : (n || 'Nothing in this one I’d act on. Not every line is a signal. That’s why the ones that are get missed.');
    });
  });
})();
