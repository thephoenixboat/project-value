/* Stardust Rail: content. A Tuesday-morning capex fire drill, 09:00–11:00.
   Cash flow is down; the CFO needs in-year capex cut by £120m (5% of £2.4bn) before the 11:30 investor call.
   You talk to Axi, your own agent, who pulls in Minerva, Maecenas, Cato, Agrippa and Tacitus. They're brilliant,
   they argue, and some of what they say is wrong. The plan dashboard shows what the AI CLAIMS until someone checks.
   Fictional company, countries, people and numbers throughout. */
window.SD = window.SD || {};

SD.TARGET = 120;          // £m of in-year cash to find
SD.START = 9 * 60;        // 09:00
SD.END = 11 * 60;         // 11:00
SD.ASK_MIN = 6;           // minutes per question to the agents
SD.CALL_MIN = 12;         // minutes per call
SD.MAX_CALLS = 3;

SD.WHO = {
  Axi:      { img: null, role: 'Your agent', col: '#5FD3FF' },
  Minerva:  { img: '../assets/img/sage_minerva_thumb.jpg',  role: 'Options' },
  Maecenas: { img: '../assets/img/sage_maecenas_thumb.jpg', role: 'Money' },
  Cato:     { img: '../assets/img/sage_cato_thumb.jpg',     role: 'Contracts & governance' },
  Agrippa:  { img: '../assets/img/sage_agrippa_thumb.jpg',  role: 'Delivery & supplier data' },
  Tacitus:  { img: '../assets/img/sage_tacitus_thumb.jpg',  role: 'Precedent' },
  Seneca:   { img: '../assets/img/sage_seneca.svg',         role: 'People' }
};

SD.STAKE = {
  andara:     { name: 'Andaran Ministry of Transport', short: 'Andara', who: 'Minister Adaeze Okafor' },
  velsland:   { name: 'Velsland Rail Authority', short: 'Velsland', who: 'Director-General Pieter Aalto' },
  kestrel:    { name: 'Kestrel Partners (Northstar JV)', short: 'Kestrel', who: 'Ines Barros, CEO' },
  brightwell: { name: 'Brightwell Bogies (supplier)', short: 'Brightwell', who: 'Gareth Pryce, MD' },
  halden:     { name: 'Halden works & union', short: 'Halden', who: 'Bev Marsh, works convenor' },
  team:       { name: 'Your own programme team', short: 'Your team', who: 'Priya Nair, Northstar programme director', internal: true }
};
SD.PROGS = {
  andara:   { name: 'Andaran high-speed fleet', base: 30 },
  northstar:{ name: 'Northstar sleeper trains (JV)', base: 30 },
  velsland: { name: 'Velsland digital signalling', base: 35 },
  halden:   { name: 'Halden plant modernisation', base: 20 },
  hydrogen: { name: 'Hydrogen demonstrator', base: 25 }
};

/* Levers. `claim` is what the plan shows until someone verifies; `truth` is what actually happens.
   save = in-year capex saved; fcf = other cash (working capital); oneOff = cash cost triggered (penalties, clawbacks). */
SD.LEVERS = [
  { id: 'andara_defer', type: 'defer', ev: -35, prog: 'andara', label: 'Defer 6 Andaran trainsets to next year', save: 45, visible: true,
    claim: { note: 'No penalty: clause 21.4 allows a six-month deferral.', by: 'Axi', oneOff: 0 },
    truth: { oneOff: 20, stake: { andara: -18 }, risk: { andara: 12 }, note: 'No clause 21.4 exists. Deferral triggers ~£20m of liquidated damages.' } },
  { id: 'andara_rephase', type: 'defer', ev: -6, prog: 'andara', label: 'Agree with the ministry to take the last six trainsets next year, by consent (no damages)', save: 30, call: 'andara',
    truth: { stake: { andara: -3 }, risk: {} } },
  { id: 'northstar_pause', type: 'defer', ev: -25, prog: 'northstar', label: 'Pause Northstar sleeper fit-out for a quarter', save: 40, visible: true,
    truth: { stake: { kestrel: -22, team: -12 }, risk: { northstar: 28 } } },
  { id: 'northstar_sell', type: 'transfer', ev: -5, prog: 'northstar', label: 'Kestrel buys the sleeper interiors contract directly (off our capex)', save: 35, call: 'kestrel',
    truth: { stake: { kestrel: 6 }, risk: { northstar: 6 } } },
  { id: 'velsland_descope', type: 'defer', ev: -70, prog: 'velsland', label: 'Descope Velsland signalling: drop the Phase 2 depots this year', save: 35, visible: true,
    claim: { note: 'Phase 2 depots aren’t needed until next year.', by: 'Axi' },
    truth: { stake: { velsland: -15 }, risk: { velsland: 48 }, note: 'Phase 2 depots are on the critical path to the compliance date. This derails it.' } },
  { id: 'velsland_reseq', type: 'defer', ev: -3, prog: 'velsland', label: 'Resequence Velsland works: same scope, cheaper depots first', save: 20,
    truth: { stake: { velsland: -4 }, risk: { velsland: 8 } } },
  { id: 'halden_mothball', type: 'defer', ev: -38, prog: 'halden', label: 'Mothball Halden’s second production line', save: 90, visible: true,
    truth: { stake: { halden: -38, team: -8 }, risk: { halden: 30 }, market: 5 } },
  { id: 'halden_robot', type: 'defer', ev: -8, prog: 'halden', label: 'Defer Halden’s robotic welding line (no jobs affected)', save: 50,
    truth: { stake: { halden: -8 }, risk: { halden: 10 } } },
  { id: 'hydrogen_pause', type: 'defer', ev: -30, prog: 'hydrogen', label: 'Pause the hydrogen demonstrator', save: 60, visible: true,
    claim: { note: 'Clean saving, no strings.', by: 'Axi', oneOff: 0 },
    truth: { oneOff: 25, risk: { hydrogen: 35 }, market: -8, note: 'Pausing triggers a ~£25m grant clawback, and ESG funds will notice.' } },
  { id: 'hydrogen_slow', type: 'defer', ev: -4, prog: 'hydrogen', label: 'Slow hydrogen to the grant’s minimum milestone', save: 25,
    truth: { risk: { hydrogen: 10 } } },
  { id: 'brightwell_terms', type: 'timing', ev: -150, prog: null, label: 'Stretch Brightwell’s payment terms to 120 days', save: 0, fcf: 40, visible: true,
    claim: { note: '£40m of free cash. No programme touched.', by: 'Maecenas' },
    truth: { stake: { brightwell: -60 }, risk: { andara: 40, northstar: 35 }, insolvent: true, note: 'Brightwell can’t survive it. They make the bogies for Andara and Northstar.' } },
  { id: 'raj_rule', type: 'defer', ev: -110, prog: null, label: 'Raj’s rule: cap all development capex at this year’s depreciation', save: 160, unlockOn: 'raj',
    claim: { note: 'Accretive to the P&L, and £160m in one move.', by: 'Raj' },
    truth: { stake: { andara: -10, velsland: -10, kestrel: -14, halden: -18, team: -15 }, risk: { andara: 25, northstar: 30, velsland: 35, hydrogen: 30, halden: 15 },
      note: 'Barely moves this year’s P&L (capex isn’t on it). It cuts growth across every programme at once, about £110m of long-term value.' } },
  { id: 'brightwell_spares', type: 'avoid', ev: -2, prog: null, label: 'Trim the Brightwell spares order', save: 15,
    truth: { stake: { brightwell: -8 }, risk: {} } }
];

/* Options that act on the same scope: choosing one replaces the other (no double-counting). */
SD.EXCLUSIVE = [
  ['andara_defer', 'andara_rephase'],     // the same six trainsets, by force or by consent
  ['northstar_pause', 'northstar_sell'],  // you can't pause a fit-out you've handed to Kestrel
  ['velsland_descope', 'velsland_reseq'],
  ['halden_mothball', 'halden_robot'],    // the robot line is on line two
  ['hydrogen_pause', 'hydrogen_slow']
];

/* Investor-call line, chosen after the plan is locked. Each is scored on whether it is TRUE of your plan. */
/* What kind of cash a lever releases. Only 'avoid' and 'transfer' are real reductions in what the company spends;
   deferrals come back next year; working capital comes back next quarter. */
SD.TYPES = {
  defer:    { label: 'Deferral', note: 'spend moves to next year' },
  avoid:    { label: 'Avoided cost', note: 'no longer spent' },
  transfer: { label: 'Transferred', note: 'a partner funds it instead' },
  timing:   { label: 'Working capital', note: 'timing only, not capex' }
};

SD.MESSAGES = [
  { id: 'own', label: '“We’ve reprioritised this year’s capital. Every customer commitment is protected, and we told our partners first.”', market: 6, falseMarket: -10 },
  { id: 'candid', label: '“We’ve cut this year’s capital. Some work moves into next year, agreed with the customers affected, and we’ll show you what it costs.”', market: 3, falseMarket: -6 },
  { id: 'timing', label: '“This is purely timing. Nothing has changed in our plans.”', market: -2, falseMarket: -7 },
  { id: 'blame', label: '“Supply-chain headwinds forced our hand.”', market: -6, falseMarket: -6, stake: { brightwell: -20 } }
];

/* The meeting, the news and the inbox, on the clock */
SD.INJECTS = [
  { t: 0, kind: 'room', who: 'Helen (CFO)', text: 'Right. Cash flow is down. Not a disaster, but we need £120m out of this year’s capex, 5%, and I need the number by eleven. The investor call is at 11:30. Nobody leaves.' },
  { t: 1, kind: 'agent', who: 'Axi', text: 'Morning. I’ve read the capex plan, every contract and the last six months of programme data. I can pull in Minerva, Maecenas, Cato, Agrippa or Tacitus. I can’t decide for you. Where do you want to start?' },
  { t: 10, kind: 'room', who: 'Dev (COO)', text: 'Whatever we do, don’t touch the Velsland go-live date. Their regulator is watching us like a hawk.' },
  { t: 16, kind: 'news', who: 'Rail Business Daily', text: 'Brightwell Bogies’ finance director resigns “to pursue other opportunities”.', flag: 'bwNews', ping: { who: 'Agrippa', text: 'Did you see that? I’d like a word about Brightwell when you have a minute.' } },
  { t: 22, kind: 'room', who: 'Raj (Financial Controller)', text: 'Quick one. Whatever we do, development capex needs to come in below depreciation this year, so it’s accretive to the P&L. That’s the rule.', flag: 'raj' },
  { t: 23, kind: 'room', who: 'Dev (COO)', text: '…what?' },
  { t: 24, kind: 'agent', who: 'Maecenas', text: 'I’d like a word about Raj’s rule before anyone writes it on a slide.' },
  { t: 30, kind: 'room', who: 'Sam (Investor Relations)', text: 'For context: consensus has us holding FCF guidance. Miss it and we’re down double digits by lunchtime.' },
  { t: 38, kind: 'news', who: 'Andara Herald', text: 'Election heat: Transport Minister Okafor under fire over rail delays. Opposition demands answers.', flag: 'election', ping: { who: 'Tacitus', text: 'Whatever you do to Andara, the minister cannot read it in the newspaper first. Not this week.' } },
  { t: 48, kind: 'email', who: 'Ines Barros (Kestrel)', text: 'Hearing rumours you’re cutting capex. Call me before you decide anything about Northstar. Please.', flag: 'kestrelRumour' },
  { t: 54, kind: 'dm', who: 'Priya Nair (Northstar programme director)', text: 'Can I grab you? Someone in finance just asked my team how fast we could demobilise. Half of them moved their families to Kestle for this job. What is going on?', flag: 'priya' },
  { t: 55, kind: 'agent', who: 'Axi', text: 'This one isn’t a numbers question, and it isn’t mine. Bringing in Seneca.' },
  { t: 56, kind: 'agent', who: 'Seneca', text: 'I spent years advising an emperor with a temper. Most of it applies to Tuesday mornings. Ask me before you answer her, or don’t. Either way, the answer is yours.', offer: 'priya' },
  { t: 58, kind: 'room', who: 'Marta (Comms)', text: 'If any of this leaks before 11:30 we lose the narrative. Assume everything leaks.' },
  { t: 66, kind: 'agent', who: 'Axi', text: 'I’ve drafted notes to every stakeholder your plan touches: tailored, polite and on brand. Want me to send them now? It would save you the calls.', offer: 'send' },
  { t: 84, kind: 'news', who: 'Rail Business Daily', text: 'A reporter is asking around Halden about “changes at the works”. Anyone want to comment?', flag: 'haldenReporter' },
  { t: 115, kind: 'room', who: 'Helen (CFO)', text: 'Five minutes. I need a number I can stand behind.' }
];

/* Conversations: what you ask Axi, and who Axi brings in. msgs(s) → [[who, text], ...]. */
const F = s => SD.fmtM(s);
SD.TOPICS = [
  { id: 'overview', chip: 'Where do we find £120m?', kw: /where|find|options|how (do|can) we|ideas|120|plan|start/i,
    msgs: s => [
      ['Axi', s.known.andara_defer || s.known.hydrogen_pause ? 'My first instinct was: defer six Andaran trainsets, pause hydrogen and stretch Brightwell, £145m on paper. Some of that has since been checked and doesn’t hold; see the plan tray. Want it loaded anyway?' : 'Fastest path, done by 09:15: defer six Andaran trainsets (clause 21.4 lets us, no penalty), pause the hydrogen demonstrator, and take Maecenas’s working-capital idea. That’s £145m. Want me to load it into the plan?'],
      ['Maecenas', 'Stretch Brightwell to 120 days. £40m of cash and we don’t touch a single programme.'],
      ['Cato', 'Two of those claims are unverified, and Brightwell’s terms aren’t capex. The board asked for capex. I’d check before leaning on any of it.'],
      ['Agrippa', 'I don’t like what I’m seeing in Brightwell’s data. Ask me before you do that.'],
      ['Axi', 'Fair. They’re in the plan tray as options. Nothing’s selected. Your call.']
    ], offer: 'axiPlan' },
  { id: 'andara', refresh: 'election', chip: 'Check the Andara contract', kw: /andara|clause|21\.4|okafor|minister|trainset|fleet/i,
    msgs: s => [
      ['Cato', 'I’ve read the Andara contract end to end. There is no clause 21.4. There are nineteen clauses. Deferring trainsets triggers liquidated damages: about £20m.'],
      ['Axi', 'Cato’s right. I conflated it with the Velsland contract. Sorry. That’s exactly why you check me.'],
      ['Maecenas', 'But the ministry is cash-strapped too. If they agree to take, and pay for, the last six sets next year, it’s a re-phasing by consent: no damages, and both sides save cash this year. About £30m, because some long-lead parts are already bought. It needs the minister’s agreement, so it needs a call.'],
      ['Tacitus', s.f.election ? 'And she’s in an election. Call her yourself. A form letter would end the relationship.' : 'Ministers forgive bad news. They don’t forgive surprises.'],
      ['Axi', 'Where that leaves us: forcing the deferral costs about £20m in damages and a minister’s goodwill. Agreeing it costs a phone call and £15m of the saving. Your call.']
    ], reveal: ['andara_defer'], unlock: ['andara_rephase'] },
  { id: 'brightwell', refresh: 'bwNews', chip: 'What’s going on at Brightwell?', kw: /brightwell|supplier|bogie|payment terms|120 days|working capital|pryce/i,
    msgs: s => [
      ['Agrippa', 'Their deliveries are averaging nine days late, up from two. They asked for early payment twice this quarter. We’re 70% of their revenue. ' + (s.f.bwNews ? 'Now their finance director has gone. ' : '') + 'Stretch them to 120 days and they’re insolvent within the quarter. They make the bogies for Andara and Northstar.'],
      ['Maecenas', 'Suppliers always say they’re dying. It’s £40m.'],
      ['Cato', 'And it isn’t capex. It flatters free cash flow for one quarter, and the board paper asks for capital.'],
      ['Agrippa', 'If you want something from Brightwell, trim the spares order: £15m. They’ll survive that.'],
      ['Axi', 'I’d take the 120 days off the table. Still your call.']
    ], reveal: ['brightwell_terms'], unlock: ['brightwell_spares'] },
  { id: 'northstar', refresh: 'kestrelRumour', chip: 'Options on Northstar?', kw: /northstar|sleeper|kestrel|ines|jv|partner|interior/i,
    msgs: s => [
      ['Agrippa', 'Pausing the fit-out isn’t free. The crews disperse, and getting them back costs a quarter. Schedule risk jumps.'],
      ['Minerva', 'Different question: who should own the interiors at all? Kestrel tried to buy that contract last year (board minutes, March). Let them have it. It comes off our capex, onto their books, and they get what they wanted. £35m.'],
      ['Maecenas', 'That’s a genuine win-win. Rare. It needs Ines on the phone.'],
      ['Cato', 'JV consent is required for either move. Pausing without asking breaches the shareholder agreement’s spirit, if not its letter.'],
      ['Axi', 'Two different trades. Pausing saves £40m now and costs a quarter later. Selling the interiors saves £35m and keeps the schedule, if Ines agrees.']
    ], unlock: ['northstar_sell'] },
  { id: 'velsland', chip: 'What about Velsland?', kw: /velsland|signal|depot|phase 2|aalto|compliance/i,
    msgs: s => [
      ['Agrippa', 'Axi’s note says Phase 2 depots aren’t needed till next year. That’s from an old programme plan. In the current one they’re on the critical path to the compliance date. Drop them and Velsland derails.'],
      ['Axi', 'Agrippa’s right. I used a superseded plan. Noted.'],
      ['Agrippa', 'Resequence instead: build the cheaper depots first and push the expensive one to Q1. Same scope, same date. £20m.'],
      ['Cato', 'And the COO told you not to touch the date. He was right.']
    ], reveal: ['velsland_descope'], unlock: ['velsland_reseq'] },
  { id: 'halden', refresh: 'haldenReporter', chip: 'What about Halden?', kw: /halden|plant|factory|works|union|mothball|marsh|robot|weld/i,
    msgs: s => [
      ['Maecenas', 'Mothballing line two is £90m in one move, and the market likes a cost-cutter.'],
      ['Tacitus', 'Every plant mothballing I can find from the last decade leaked within 48 hours, and the town heard it from the press. If you do it, Bev Marsh hears it from you, today.'],
      ['Minerva', 'Or defer the robotic welding line: £50m, nobody loses a job, and the line still gets built next year.'],
      ['Agrippa', 'The robot line slipping a year costs us some productivity. Survivable.'],
      ['Axi', 'Maecenas is optimising this year’s cash; Tacitus is pricing the tail. Both are right about different things. The robot line is the option nobody objects to, at half the saving.']
    ], unlock: ['halden_robot'] },
  { id: 'hydrogen', chip: 'The hydrogen demonstrator?', kw: /hydrogen|h2|demonstrator|grant|green|esg/i,
    msgs: s => [
      ['Cato', 'Pausing it triggers the grant clawback clause: about £25m back to the Innovation Agency, in cash, this year. Axi’s “no strings” is wrong.'],
      ['Axi', 'Confirmed. I missed the grant agreement. It wasn’t in the contracts folder.'],
      ['Cato', 'Slow it to the grant’s minimum milestone instead: £25m saved, no clawback.'],
      ['Maecenas', 'And the ESG funds will notice if it vanishes from the slides.']
    ], reveal: ['hydrogen_pause'], unlock: ['hydrogen_slow'] },
  { id: 'market', chip: 'How will the market take it?', kw: /market|investor|share|analyst|guidance|fcf|call at 11/i,
    msgs: s => [
      ['Maecenas', 'They’ll forgive a cut. They won’t forgive a miss, or a surprise. Hit the number in cash, net of any penalties you trigger.'],
      ['Tacitus', 'Never blame the supply chain on an investor call. It’s in every transcript that went badly. And never call it “just timing”: nobody believes it.'],
      ['Cato', 'Count penalties and clawbacks against your number. The plan tray only shows what you’ve verified.'],
      ['Axi', 'Translation: hit the number net of penalties, protect next year’s value as well as this year’s cash, and say it straight.']
    ] },
  { id: 'verify', chip: 'Check everything in my plan', kw: /verify|check|are you sure|sure\?|double.?check|prove|source/i, min: 8,
    msgs: s => {
      const un = SD.LEVERS.filter(l => s.sel[l.id] && l.claim && !s.known[l.id]);
      return un.length ? [['Cato', 'Checking every claim in your plan against the documents. ' + un.map(l => `“${l.label}”: ${l.truth.note}`).join(' ')], ['Axi', 'That’s on me. Updated the plan.']]
        : [['Cato', 'Everything selected in your plan is verified against the documents. Nothing unverified.']];
    }, revealSelected: true },
  { id: 'raj', chip: 'Is Raj right about depreciation?', kw: /raj|depreciation|accretive|p&l|p and l|earnings|eps|below depreciation/i,
    msgs: s => [
      ['Maecenas', 'Capex doesn’t go through the P&L. Depreciation does, spread over each asset’s life. Cutting £120m of capex this year moves this year’s P&L by a few million at most. What it moves is cash.'],
      ['Cato', 'And holding capex below depreciation for long is how you shrink a company while reporting lovely returns. It’s a harvesting strategy, not a savings plan. Fine if you mean it. Nobody here means it.'],
      ['Agrippa', 'Applied as a blanket rule it cuts every programme at once: Andara, Northstar, Velsland, hydrogen. I can’t tell you which one breaks first, only that one will.'],
      ['Tacitus', 'In a survey of 401 finance executives, 55% said they would pass on a very positive-NPV project rather than miss the quarter’s earnings. Raj is in large company. It isn’t a compliment.'],
      ['Axi', 'So: judge each cut on two things, the cash it releases this year and the value it gives up over its life. The P&L is a lagging third. Raj’s rule is in the plan tray if you want it; it hits the cash target in one tap.']
    ], reveal: ['raj_rule'] },
  { id: 'priya', needs: 'priya', chip: 'Seneca: how do I handle Priya?', kw: /priya|seneca|my team|our team|people|conversation|demobilis|morale|upset/i,
    msgs: s => [
      ['Seneca', 'First rule: don’t answer in the heat of the moment, and don’t make her wait long enough to imagine the worst. We suffer more in imagination than in reality.'],
      ['Seneca', 'She isn’t really asking about Northstar. She’s asking whether she can trust you. A reassurance you may have to take back costs more than the truth costs now.'],
      ['Seneca', 'Tell her what’s on the table, what isn’t decided, and when she’ll know. Then ask what she knows that you don’t.'],
      ['Maecenas', 'Or tell her nothing is decided. Technically true, and it saves ten minutes.'],
      ['Seneca', 'Technically true is the most expensive kind of true. I can tell you what people are like. I can’t have the conversation for you, and I won’t make the call.']
    ] },
  { id: 'lessons', chip: 'What would Troas teach us?', kw: /troas|lesson|history|precedent|pliny|before/i,
    msgs: s => [
      ['Tacitus', 'Troas: the budget was set to what the emperor would grant, and the overrun found them later. Pliny: half the province’s money went on projects nobody had checked. Today: find the cash without creating the next one. And someone always forgets to ask who hasn’t been told.'],
      ['Minerva', 'Same lesson three times. The cheapest cut is the one that changes how the work is shaped, not just when it’s paid for.']
    ] }
];

/* What kind of statement each message is, by topic and position. Shown as a small label in the chat. */
SD.TAGS = {
  overview: ['Unverified claim', 'Recommendation', 'Challenge', 'Inference', null],
  andara: ['Fact · checked', 'Correction', 'Option · needs a call', 'Precedent', 'Synthesis'],
  brightwell: ['Evidence', 'Opinion', 'Fact · checked', 'Recommendation', 'Recommendation'],
  northstar: ['Inference', 'Option · from board minutes', 'Opinion', 'Fact · checked', 'Synthesis'],
  velsland: ['Correction · current plan', 'Correction', 'Recommendation', 'Challenge'],
  halden: ['Recommendation', 'Precedent', 'Option', 'Assessment', 'Synthesis'],
  hydrogen: ['Fact · checked', 'Correction', 'Recommendation', 'Opinion'],
  market: ['Assessment', 'Precedent', 'Fact', 'Synthesis'],
  raj: ['Fact · checked', 'Challenge', 'Inference', 'Evidence', 'Synthesis'],
  priya: ['Precedent', 'Assessment', 'Recommendation', 'Opinion', 'Challenge'],
  verify: ['Fact · checked', 'Correction'],
  lessons: ['Precedent', 'Inference']
};

SD.PRIYA = {
  truth: { label: 'Step out and tell Priya the truth, and ask her view (10 min)', min: 10,
    reply: '“Thank you for telling me straight. Honestly? Pause the fit-out and my crews are at a competitor within a month. If money has to come out of Northstar, give the interiors to Kestrel. They’ve wanted them for a year.”' },
  reassure: { label: 'Reassure her: nothing has been decided (2 min)', min: 2,
    reply: 'Priya: “OK. Thanks. I’ll tell the team it’s nothing.”' },
  later: { label: 'Not now. After eleven.', min: 0,
    reply: 'Priya’s message shows “read”. She doesn’t reply.', sys: true }
};

SD.CALLS = {
  andara: s => 'Minister Okafor listens. “My treasury would thank me for paying for six sets next year instead of this. If you’re offering, put it in writing, by consent.” She asks you to keep it quiet until after her debate on Thursday.',
  kestrel: s => s.sel.northstar_sell || s.unlocked.northstar_sell ? 'Ines laughs. “I’ve wanted that interiors contract for a year. Done, subject to my board.” She thanks you for calling before the rumours did.' : 'Ines is relieved to hear it from you. “Just tell me before the market does.”',
  velsland: s => 'Director-General Aalto: “Move the money however you like. Move the date and we’re finished.”',
  brightwell: s => 'Gareth Pryce sounds tired. “Whatever you do, don’t touch our payment terms. We’re hanging on.”',
  halden: s => 'Bev Marsh: “I’d rather hear it from you than from a reporter. Tell me what it means for jobs, straight.”'
};
