/* Field guide: how to read the screen and use the tools. Numbers come from the engine's limits (L = AQ.LIMITS). */
window.AQ = window.AQ || {};
AQ.CONTENT = AQ.CONTENT || {};

AQ.CONTENT.guide = {
  eyebrow: 'Field guide · about 15 minutes',
  title: 'Your commission',
  sections: L => [
    { h: null, p: [
      'Bring water to Alexandria Troas by AD 135. Each sage leads one stage: shape it, fund it, judge it, build it, remember it. Pick an option, look at what it does to the numbers, then decide. Ask the sage at the foot of the screen anything. Every choice is yours.' ] },
    { h: 'When Rome steps in', p: [
      `Favour at zero and you are recalled. Spend above ${Math.round(L.overallCap * 100)}% of the sanctioned budget and the Emperor halts the works. Two years in a row more than ${Math.round(L.inYearBand * 100)}% off plan, over or under, and the treasury freezes funding.`,
      `With a known hazard open, safety below ${L.safetyIncident} means a major incident. At commissioning, engineering below ${L.engFails} fails, and between ${L.engFails} and ${L.engWorks} it is a coin-toss.` ] },
    { h: 'Read the numbers', p: [
      'All money is in drachmae: 1m is 1,000k. Value (risked) is the benefit less the cost less every open risk weighted by its odds. The 1% downside is the outcome only one future in a hundred falls below. Cato will not sign a case whose 1% downside is under zero.',
      'P50 cost is the coin-toss estimate. P80 is enough in about eight futures out of ten. The forecast under each decision runs 1,200 futures per option and assumes you make no further moves. These are teaching assumptions: no discounting, no cost of cancelling.' ] },
    { h: 'The tools', p: [
      '<strong>Forecast.</strong> Under each decision, a bar per option from P50 to P80 against the ask. The one you have selected is marked.',
      '<strong>Call the council.</strong> All five sages read the same projections through their own lens: value, funding, downside, the site, surprise. They will often disagree. That is the point.',
      '<strong>Decision Lab.</strong> Two options run through the same 100 futures, the same luck for each risk, so any gap is the decision, not the dice. Model runs, not success rates.',
      '<strong>Rewind.</strong> Once per game, before the works start, you can take back a decision you have just seen the result of. Tacitus will know.',
      '<strong>Presenter mode.</strong> Larger type for a room. Press P, or use the button below.' ] },
    { h: 'The history', p: [
      'Philostratus records that Hadrian granted three million drachmae for Troas’ water and that the works cost about seven; Herodes’ father paid the difference after the governors complained. The sages, options, numbers and year-by-year events are dramatised. The History vs Game panel on the first screen says what is real.' ] }
  ]
};
