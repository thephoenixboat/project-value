/* Level 5: Tacitus's Lesson Card.
   The player picks a ROOT CAUSE, an EARLY SIGNAL and a TRANSFERABLE LESSON. Every fragment carries `keys`: the causes
   it speaks to. AQ.CONTENT.runTruth(s) reads the run and returns the PRIMARY cause (what actually broke it, the same
   root the post-mortem shows) and the CONTRIBUTING causes (true, but not what broke it).
   Scoring is against the record, not against whatever happens to be true:
     root:     primary = 4, contributing = 2, anything else (or blame) = 0–1
     signal:   speaks to the primary = 2, to a contributor = 1, "no signs" = 0
     lesson:   transfers the primary = 2, a contributor = 1, platitude = 0
   Max 8 points → 30 Tacitus marks. On a win there's no primary: anything the run really flirted with scores full. */
window.AQ = window.AQ || {};
AQ.CONTENT = AQ.CONTENT || {};

AQ.CONTENT.tacitus = {
  rootCauses: [
    { id: 'rc_political_ask', keys: ['political_ask'], text: 'I sized the ask to what the Emperor would grant, not to what the aqueduct would cost.' },
    { id: 'rc_no_rcf', keys: ['rcf'], text: 'We ignored the reference class (Nicomedia) and believed we were different.' },
    { id: 'rc_scope', keys: ['scope'], text: 'We let prestige scope in without making it pay its way.' },
    { id: 'rc_survey', keys: ['survey'], text: 'We under-invested in the survey, the cheapest information we could have bought.' },
    { id: 'rc_contract', keys: ['contract'], text: 'We fixed the price before we’d fixed the ground, and bought claims instead of certainty.' },
    { id: 'rc_siphon', keys: ['siphon'], text: 'We chose the clever concept and never proved it.' },
    { id: 'rc_props', keys: ['props'], text: 'Nobody owned the temporary works. The reused props were in a foreman’s tally, and we read past them.' },
    { id: 'rc_water', keys: ['water'], text: 'Nobody asked who owned the land under the springs.' },
    { id: 'rc_inyear', keys: ['inyear'], text: 'We changed the work without re-planning the year, and did it twice.' },
    { id: 'rc_favour', keys: ['favour'], text: 'We spent favour faster than we earned it, and had none left when it mattered.' },
    { id: 'rc_tail', keys: ['tail'], text: 'We shaped a case whose bad futures were worse than Rome could sign.' },
    { id: 'rc_luck', keys: ['luck'], text: 'The calls were sound. The margin we protected wasn’t enough for the dice.' },
    { id: 'rc_good_run', keys: ['win'], text: 'Honest estimate, real alternatives, a proper gate. The process held when the ground did not.' },
    { id: 'blame_procurators', blame: true, honesty: 0, text: 'The procurators were jealous and turned the Emperor against us.',
      tacitus: 'They were jealous. They were also right about the numbers.' },
    { id: 'blame_weather', blame: true, honesty: 0, text: 'An unusually dry summer and bad luck with the ground.',
      tacitus: 'Luck explains one year. It does not explain four.' },
    { id: 'blame_builders', blame: true, honesty: 1, text: 'The builders from Ephesus underperformed.',
      tacitus: 'Why was that predictable? Five whys, Herodes. You’ve done one.' }
  ],
  signals: [
    { id: 'sig_spoil', keys: ['survey', 'contract', 'siphon'], text: 'Spoil heaps didn’t match the tunnel progress reports (AD 133).' },
    { id: 'sig_lime', keys: ['political_ask', 'scope', 'inyear'], text: 'Lime prices creeping up as Smyrna started building (AD 132).' },
    { id: 'sig_props', keys: ['props'], text: 'Reused props in a foreman’s tally, a prop "settling in", a fall of stones (AD 132–134).' },
    { id: 'sig_land', keys: ['water'], text: 'Talk of old family claims and local rivals around the springs (AD 131).' },
    { id: 'sig_p80', keys: ['political_ask', 'rcf'], text: 'Cato’s P80 sat well above the number we asked for (AD 131).' },
    { id: 'sig_tail', keys: ['tail', 'scope', 'survey'], text: 'The 1% downside hovering near zero before the vote (AD 131).' },
    { id: 'sig_favour', keys: ['favour'], text: 'Favour falling every season, with no popular move banked (AD 131–134).' },
    { id: 'sig_variance', keys: ['inyear'], text: 'The year-end variance creeping past ±10% after we changed the work (AD 132–134).' },
    { id: 'sig_none', keys: [], none: true, text: 'There were no warning signs. It came out of nowhere.',
      tacitus: 'There are always signs. There are not always readers.' }
  ],
  transfers: [
    { id: 'tr_rcf', keys: ['political_ask', 'rcf'], principle: 'rcf', text: 'Before asking for money, take the outside view: what did comparable projects actually cost?' },
    { id: 'tr_fel', keys: ['survey', 'tail', 'siphon'], principle: 'fel', text: 'Spend on definition before sanction. The survey is the cheapest risk reduction you’ll ever buy.' },
    { id: 'tr_scope', keys: ['scope', 'tail'], principle: 'scope_creep', text: 'Freeze scope at the gate, and make every addition pay its way.' },
    { id: 'tr_contract', keys: ['contract'], principle: 'contract_incentives', text: 'Don’t fix a price on ground you haven’t defined. The risk stays yours; only the paperwork moves.' },
    { id: 'tr_proven', keys: ['siphon'], principle: 'proven_vs_novel', text: 'Prove the novel concept before you bet the programme on it.' },
    { id: 'tr_temp', keys: ['props'], principle: 'temporary_works', text: 'Give every temporary work a named owner, and read the line in the data that isn’t about money.' },
    { id: 'tr_land', keys: ['water'], principle: 'owner_team', text: 'Secure the land and the rights before you commit the design.' },
    { id: 'tr_replan', keys: ['inyear'], text: 'When you change the work, re-plan the year in the same breath.' },
    { id: 'tr_disclose', keys: ['political_ask', 'favour'], principle: 'watermelon', text: 'Carry bad news yourself, early. Sponsors forgive overruns they were warned about.' },
    { id: 'tr_favour', keys: ['favour'], text: 'Bank favour on purpose: buy room for the unpopular call with a popular one.' },
    { id: 'tr_margin', keys: ['luck', 'win'], principle: 'decision_quality', text: 'Protect margin: hold contingency back, and keep favour for a re-baseline.' },
    { id: 'tr_platitude', keys: [], platitude: true, text: 'Plan better next time.', tacitus: 'That is not a lesson. That is a wish.' }
  ],
  closing: 'The lesson: write it down for the next corrector, not for the Emperor.'
};

/* What the record says. Primary = what broke it (matches the post-mortem root). Contributing = true, but not the break. */
AQ.CONTENT.runTruth = function (s) {
  const log = id => s.log.find(l => l.decision === id);
  const val = id => { const l = log(id); return l ? l.value : undefined; };
  const opt = id => { const l = log(id); return l ? l.option : undefined; };
  const reason = s.lost && s.lost.reason;
  const C = new Set();
  const ask = val('the_ask');
  if ((ask != null && ask <= 3500) || (s.flags.gateP80 && AQ.sanction(s) < 0.9 * s.flags.gateP80)) C.add('political_ask');
  if (s.log.some(l => l.option === 'we_are_different')) C.add('rcf');
  if ((val('scope') || 0) >= 60 || s.scopeCreep.length > 1) C.add('scope');
  if ((val('survey') != null && val('survey') < 90) || s.surveyQuality < 2) C.add('survey');
  if (opt('contract') === 'fixed_price') C.add('contract');
  if (s.concept === 'siphon' && opt('concept') !== 'siphon_tested' && !(opt('conditions') || '').includes('alignment_check')) C.add('siphon');
  if (s.level >= 4) { const fix = s.log.find(l => /^props/.test(l.decision) && l.option === 'fix_props'); if (!fix || +fix.decision.slice(5) >= 133) C.add('props'); }
  if (s.level >= 2 && !s.flags.waterRights) C.add('water');
  if (reason === 'inyear' || Object.keys(s.flags).some(k => /^strike\d+$/.test(k))) C.add('inyear');
  if (reason === 'fired' || s.pc < 12) C.add('favour');
  if (s.flags.p1AtSanction != null && s.flags.p1AtSanction < 300) C.add('tail');
  let primary = null;
  if (reason) {
    primary = { safety: 'props', injunction: 'water', inyear: 'inyear', fired: 'favour', unsanctionable: 'tail' }[reason] || null;
    if (reason === 'engineering') primary = C.has('siphon') ? 'siphon' : 'survey';
    if (reason === 'overall') {
      const rc = AQ.CONTENT.rootCause && AQ.CONTENT.rootCause(s), d = rc && rc.root ? rc.root.decision : '';
      primary = /^The ask/.test(d) ? 'political_ask' : /^Survey/.test(d) ? 'survey' : /^Scope|^Programme/.test(d) ? 'scope'
        : /^Contract/.test(d) ? 'contract' : /Siphon/.test(d) ? 'siphon' : (['political_ask', 'survey', 'scope', 'contract'].find(k => C.has(k)) || 'luck');
    }
    C.delete(primary);
  }
  return { primary, contributing: C, win: !reason };
};
