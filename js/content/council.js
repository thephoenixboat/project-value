/* Call the council: all five sages look at the same decision through their own lens.
   Each lens reads the engine's projection of every option (AQ.project: risked value, 1% downside, P50/P80 cost,
   engineering, safety, favour) and names the option it would lean to, with the number that drives it.
   They advise; the player decides. When the lenses disagree, that disagreement is the lesson. */
window.AQ = window.AQ || {};
AQ.CONTENT = AQ.CONTENT || {};

AQ.CONTENT.council = {
  intro: 'Five lenses on the same choice, from the same model. None of them decides.',
  lenses: [
    { sage: 'Minerva', lens: 'Value',
      score: r => r.p.rav,
      say: (b, rows, f) => `On value I lean to ${b.letter}. Risked value ${f(b.p.rav)}${rows.length > 1 ? `, ${f(b.p.rav - rows[1].p.rav)} ahead of the next best` : ''}. Shape the thing that is worth building.` },
    { sage: 'Maecenas', lens: 'Funding',
      score: r => -r.p.p80,
      say: (b, rows, f, s) => `For the treasury, ${b.letter}. I could fund its P80 of ${f(b.p.p80)} with a straight face${s.ask ? `; against an ask of ${f(s.ask)} that is ${Math.round(100 * b.p.p80 / s.ask)}%` : ''}. Fund the eight-in-ten case, not the hopeful one.` },
    { sage: 'Cato', lens: 'Downside',
      score: r => r.p.down.p1,
      say: (b, rows, f) => `${b.letter}. Its 1-in-100 outcome is ${f(b.p.down.p1)}${b.p.down.p1 < 0 ? ', and even that is below zero: I would not sign it as it stands' : ''}. Judge a case by how it fails, not how it shines.` },
    { sage: 'Agrippa', lens: 'The site',
      score: r => r.p.state.eng + r.p.state.safety,
      say: (b, rows, f) => `${b.letter} keeps the works soundest: engineering ${b.p.state.eng}, safety ${b.p.state.safety}. Whatever the ledger says, I have to build it and nobody gets hurt.` },
    { sage: 'Tacitus', lens: 'Surprise',
      score: r => -(r.p.p80 - r.p.p50),
      say: (b, rows, f) => `History remembers surprises. ${b.letter} has the narrowest gap between its P50 and P80: ${f(b.p.p80 - b.p.p50)}. Fewer surprises, fewer chapters about you.` }
  ],
  agree: 'All five lenses point the same way. That is rare: ask what none of them can see.',
  split: n => `The council splits ${n} ways. Each lens is right about its own number. Which number matters most here is your call.`,
  limits: 'The model assumes no further interventions and knows only the register. It cannot see a buried line in a contractor report or a bad mood at court.'
};
