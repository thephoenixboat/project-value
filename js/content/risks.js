/* Starting risk register, AD 130. Calibrated so the historical path lands ≈ 7,000k actual vs a 3,000k ask.
   kind: 'cost' adds to cost when it bites; 'benefit' reduces benefit.
   window: execution years in which the risk can bite (Agrippa level). */
window.AQ = window.AQ || {};
AQ.CONTENT = AQ.CONTENT || {};

AQ.CONTENT.startingRisks = [
  { id: 'political_estimate', name: 'The estimate is political, not engineered (3m = what Hadrian will grant)',
    category: 'commercial', kind: 'cost', p: 0.85, impact: 300, window: [132, 133], status: 'open' },
  { id: 'spring_yield', name: 'Çığrıdağ springs yield less than claimed in summer',
    category: 'subsurface', kind: 'benefit', p: 0.35, impact: 1800, window: [134, 135], status: 'open' },
  { id: 'survey_gradient', name: 'Survey error: the gradient fails over 20+ km',
    category: 'engineering', kind: 'cost', p: 0.40, impact: 850, window: [132, 133, 134], status: 'open' },
  { id: 'tunnel_ground', name: 'Tunnel ground worse than expected (fractured rock, water ingress)',
    category: 'subsurface', kind: 'cost', p: 0.30, impact: 650, window: [133, 134], status: 'open' },
  { id: 'materials_labour', name: 'Lime, timber and skilled-mason prices spike (other cities building too)',
    category: 'commercial', kind: 'cost', p: 0.50, impact: 600, window: [132, 133, 134, 135], status: 'open' },
  { id: 'procurators', name: 'Procurators of Asia complain to Hadrian; funding is questioned',
    category: 'political', kind: 'cost', p: 0.45, impact: 500, window: [134, 135], status: 'open' },
  { id: 'quality_rework', name: 'Rework after ground and contractor trouble (quality slips under pressure)',
    category: 'engineering', kind: 'cost', p: 0.05, impact: 450, window: [133, 134, 135], status: 'open' },
  { id: 'local_rivals', name: 'Local rivals (the Quintilii faction) stall wayleaves and water rights',
    category: 'political', kind: 'cost', p: 0.25, impact: 500, window: [132, 133], status: 'open' }
];

/* What history did, for the end-screen comparison. */
AQ.CONTENT.historyBaseline = { ask: 3000, actual: 7000, value: 2100, bp: 13, // value + bp = calibrated history-path averages (node tools/calibrate.js)
  note: 'Hadrian granted 3m dr. It cost 7m. The procurators complained; Herodes’ father paid the difference.' };

/* Fail states (GAME_DESIGN §12). Shown on the loss screen with Tacitus' verdict. */
AQ.CONTENT.lossReasons = {
  engineering: { title: 'The Water Did Not Come', img: 'temple_ruins',
    text: 'Commissioning day. The council is assembled, the castellum gates are opened, and a trickle arrives. The gradient, the joints or the springs were wrong, and no amount of marble fixes a channel that doesn\u2019t flow.',
    tacitus: 'Engineering integrity is not a line in the budget. It is the product.' },
  safety: { title: 'Major Incident', img: 'temple_ruins',
    text: 'A section of the east tunnel collapses on the night shift. Men are hurt. Work stops by order of the governor, and the inquiry finds the props were reused, cracked and known about.',
    tacitus: 'Nobody owned the temporary works. The signal was in the foreman\u2019s report for two seasons.' },
  unsanctionable: { title: 'Cato Will Not Sign', img: 'temple_ruins',
    text: 'The committee that never sat in history sits here. Cato reads the case, turns to the last page and stops: in one future in a hundred, this aqueduct destroys value. “I won’t put Rome’s name to a project that can lose money even when everything is priced. Bring me a better case.” He doesn’t. The springs stay where they are.',
    tacitus: 'A gate is only worth having if it can say no. This one did. The case was lost long before the vote, in the choices that fattened the tail.' },
  fired: { title: 'Recalled to Athens', img: 'temple_ruins',
    text: 'You spent your favour faster than you earned it. The proconsul\u2019s friends, the procurators and the council found their moment, and the Emperor quietly gives Troas to someone else.',
    tacitus: 'Political capital is a condition of the project, not a vanity metric. Spend it on purpose and earn it back on purpose.' },
  inyear: { title: 'The Treasury Loses Patience', img: 'temple_ruins',
    text: 'Two years running your annual spend has missed plan by more than 10%. Whether it was over or under, the treasury reads it the same way: you don\u2019t know what your own project is doing. Funding is frozen.',
    tacitus: 'Underspending is not prudence. It is a forecast that was wrong, and money that someone else could have used.' },
  injunction: { title: 'Injunction at the Springs', img: 'temple_ruins',
    text: 'Commissioning day. The channel is perfect, and the water stops at a boundary stone. The Quintilii have gone to the governor: the springs are on their land and nobody bought their claim. The castellum stays dry while the lawyers talk.',
    tacitus: 'The risk wasn\u2019t in the engineering. It was in the land registry, and only someone who asked about the politics would have found it.' },
  overall: { title: 'Halted by Imperial Order', img: 'temple_ruins',
    text: 'Spend has passed 125% of what Hadrian sanctioned. The procurators\u2019 letter arrives, the works are halted, and the Emperor asks why the tribute of five hundred cities has vanished into one fountain.',
    tacitus: 'In history, his father paid. You don\u2019t have Herodes\u2019 father.' }
};

/* The props fix: unlocked by asking Agrippa about the tunnel props detail (see agrippaData). Doesn't use the season's move. */
AQ.CONTENT.propsFix = { id: 'fix_props', label: 'Also: replace the reused tunnel props and brief the gangs (40k, one week).',
  effects: { spendNow: 40, safety: 30, fixHazard: true, defer: 0.03 } };
