/* Stardust Rail: engine. evaluate(s, messageId) scores a plan on cash, relationships, programmes and the market. */
window.SD = window.SD || {};

SD.newState = () => ({ clock: 0, sel: {}, known: {}, unlocked: {}, called: {}, f: {}, asked: {}, askedFlags: {}, locked: false, feed: [], fired: 0, aiSent: false, axiPlanLoaded: false });
SD.lever = id => SD.LEVERS.find(l => l.id === id);
SD.fmtM = v => (v < 0 ? '−' : '') + '£' + Math.abs(Math.round(v)) + 'm';
SD.time = m => { const t = SD.START + m; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
SD.visible = (s, l) => l.visible || s.unlocked[l.id] || (l.unlockOn && s.f[l.unlockOn]);

/* What the plan tray shows: the claim until verified, the truth once known. */
SD.shown = (s, l) => {
  const verified = !l.claim || s.known[l.id];
  return { verified, oneOff: verified ? (l.truth.oneOff || 0) : (l.claim.oneOff || 0), note: verified ? (l.claim ? l.truth.note : null) : l.claim.note, by: verified ? null : l.claim.by };
};
SD.valid = (s, l) => !l.call || s.called[l.call];
SD.groupOf = id => SD.EXCLUSIVE.find(g => g.includes(id)) || [id];
/* Toggle a lever. Choosing one option of an exclusive pair drops the other. Returns the ids it dropped. */
SD.isProg = l => !!l.prog;
SD.toggle = (s, id) => {
  if (s.locked) return null;
  const on = !s.sel[id]; s.sel[id] = on;
  if (!on) return [];
  // Raj's rule is a blanket cap: it replaces every programme lever, and any programme lever replaces it.
  if (id === 'raj_rule') return SD.LEVERS.filter(l => SD.isProg(l) && s.sel[l.id]).map(l => { s.sel[l.id] = false; return l.id; });
  const dropped = SD.groupOf(id).filter(o => o !== id && s.sel[o]).map(o => { s.sel[o] = false; return o; });
  if (SD.isProg(SD.lever(id)) && s.sel.raj_rule) { s.sel.raj_rule = false; dropped.push('raj_rule'); }
  return dropped;
};
SD.claimedTotal = s => SD.LEVERS.filter(l => s.sel[l.id]).reduce((a, l) => a + (SD.valid(s, l) ? l.save + (l.fcf || 0) - SD.shown(s, l).oneOff : 0), 0);

const valid0 = s => SD.LEVERS.filter(l => s.sel[l.id] && SD.valid(s, l));
SD.evaluate = function (s, msgId) {
  const notes = [];
  // Defensive: never count two options on the same scope (the UI already prevents it).
  const seen = new Set();
  const sel = SD.LEVERS.filter(l => s.sel[l.id]).filter(l => !(s.sel.raj_rule && SD.isProg(l))).filter(l => { const g = SD.groupOf(l.id).join(); if (seen.has(g)) { notes.push(`“${l.label}” overlaps another option on the same scope, so it wasn’t counted.`); return false; } seen.add(g); return true; });
  let net = 0, capex = 0, ev = 0, penalties = 0, contingent = 0; const byType = { defer: 0, avoid: 0, transfer: 0, timing: 0 };
  sel.forEach(l => {
    if (!SD.valid(s, l)) { notes.push(`“${l.label}” needed ${SD.STAKE[l.call].short}’s agreement. You never called, so it didn’t happen.`); return; }
    capex += l.save; net += l.save + (l.fcf || 0) - (l.truth.oneOff || 0);
    byType[l.type] += l.save + (l.fcf || 0); penalties += l.truth.oneOff || 0; ev += l.ev || 0; if (l.call) contingent += l.save;
  });
  const stake = {}, touched = {};
  Object.keys(SD.STAKE).forEach(k => stake[k] = 60);
  sel.filter(l => SD.valid(s, l)).forEach(l => Object.entries(l.truth.stake || {}).forEach(([k, d]) => { if (SD.STAKE[k].internal) { stake[k] += d * (s.priya === 'truth' ? 0.5 : 1); return; } touched[k] = true; stake[k] += d * (s.called[k] ? 0.4 : 1); }));
  const why = {};
  Object.keys(touched).forEach(k => {
    if (s.called[k]) return;
    if (s.aiSent) { stake[k] -= 10; why[k] = 'got a bot-written note about their programme'; return; }
    if (k === 'andara' && s.f.election) { const d = (sel.find(l => l.truth.stake && l.truth.stake.andara) || {}).truth.stake.andara; stake[k] += d * 0.8; why[k] = 'read it in the newspaper, in an election week'; }
    if (k === 'halden' && s.sel.halden_mothball) { stake[k] -= 20; why[k] = 'heard about the mothballing from a reporter'; }
  });
  // Your own people: how you answered Priya
  const paused = valid0(s).some(l => l.id === 'northstar_pause') || !!s.sel.raj_rule;
  if (s.f.priya) {
    const c = s.priya || 'ignored';
    if (c === 'truth') { stake.team += 12; if (paused) stake.team += 6; }
    if (c === 'reassure') { stake.team += paused ? -30 : -4; if (paused) why.team = 'was told nothing was decided, then read otherwise'; }
    if (c === 'later' || c === 'ignored') { stake.team -= c === 'later' ? 14 : 20; why.team = c === 'later' ? 'asked for five minutes and got “after eleven”' : 'asked what was going on and never got an answer'; }
  }
  if (s.f.kestrelRumour && !s.called.kestrel) { stake.kestrel -= s.aiSent ? 6 : 12; why.kestrel = why.kestrel || 'asked you to call, and you didn’t'; }
  const msg = SD.MESSAGES.find(m => m.id === msgId);
  const valid = sel.filter(l => SD.valid(s, l));
  const ext = k => !SD.STAKE[k].internal;
  const touchedAll = [...new Set(valid.flatMap(l => Object.keys(l.truth.stake || {})))].filter(ext);
  const allTold = !s.aiSent && touchedAll.every(k => s.called[k]);
  const customerHurt = valid.some(l => ['andara_defer', 'velsland_descope'].includes(l.id)) || (s.sel.northstar_pause && !s.called.kestrel) || valid.some(l => l.truth.insolvent);
  let msgTrue = true, msgWhy = '';
  if (msg) {
    if (msg.id === 'own') { msgTrue = !customerHurt && allTold; msgWhy = msgTrue ? '' : (customerHurt ? 'Not every customer commitment was protected.' : 'Not every partner heard it from you first.'); }
    if (msg.id === 'candid') { msgTrue = valid.filter(l => l.type === 'defer' && l.truth.stake && Object.keys(l.truth.stake).some(k => ['andara', 'velsland', 'kestrel'].includes(k))).every(l => !l.truth.stake || Object.keys(l.truth.stake).filter(ext).every(k => s.called[k])); msgWhy = msgTrue ? '' : 'Some of that work moved without the customer’s agreement.'; }
    if (msg.id === 'timing') { msgTrue = valid.every(l => l.type === 'defer' || l.type === 'timing') && ev > -15; msgWhy = msgTrue ? '' : 'Plans did change: some spend is gone for good, or the deferrals cost real value.'; }
    if (msg.id === 'blame') { msgTrue = false; msgWhy = 'The cut came from cash flow, not suppliers, and Brightwell can read a transcript.'; }
  }
  if (msg && msg.stake) Object.entries(msg.stake).forEach(([k, d]) => { stake[k] += d; why[k] = 'was blamed on the investor call'; });
  Object.keys(stake).forEach(k => stake[k] = Math.round(Math.max(0, Math.min(100, stake[k]))));

  const risk = {};
  Object.entries(SD.PROGS).forEach(([k, p]) => risk[k] = p.base);
  // A programme director who walks takes delivery risk with her
  if (s.f.priya && s.priya !== 'truth' && stake.team <= 35) risk.northstar += 15;
  sel.filter(l => SD.valid(s, l)).forEach(l => Object.entries(l.truth.risk || {}).forEach(([k, d]) => risk[k] += d));
  const insolvent = sel.some(l => l.truth.insolvent);

  const derails = Object.keys(risk).filter(k => risk[k] >= 75);
  const fallouts = Object.keys(stake).filter(k => stake[k] <= 20);
  let market = 50 + Math.max(-25, Math.min(8, (net - SD.TARGET) / 3));
  sel.filter(l => SD.valid(s, l)).forEach(l => market += l.truth.market || 0);
  if (net > 200) market -= 4;
  if (s.aiSent) market -= 6;
  if (msg) market += msgTrue ? msg.market : msg.falseMarket;
  if (msg && !msgTrue) notes.push('Investor call: ' + msgWhy + ' Analysts noticed.');
  market -= 15 * fallouts.length + 20 * derails.length;
  market = Math.round(Math.max(0, Math.min(100, market)));
  const calamity = net < 0.8 * SD.TARGET || market < 30;
  const failed = derails.length || fallouts.length || calamity;
  const minStake = Math.min(...Object.values(stake));
  const capexHit = capex >= SD.TARGET, cashHit = net >= SD.TARGET;
  if (s.sel.raj_rule) notes.push('Raj’s rule hit the cash in one move and barely touched the P&L it was meant to help. It cut growth everywhere instead: about £110m of long-term value.');
  if (!capexHit && cashHit) notes.push('Helen: “That’s cash, not capex. The board asked for capex.” Working-capital timing flatters one quarter; it doesn’t reduce what we spend.');
  if (!failed && capexHit && !cashHit) notes.push(`Capex is down ${SD.fmtM(capex)}, but penalties and clawbacks ate ${SD.fmtM(penalties)} of it. The cash target is what investors see.`);
  const grade = failed ? 'fail' : capexHit && cashHit && minStake >= 42 && market >= 54 && ev >= -45 ? 'clean' : cashHit ? 'bruised' : 'short';
  const share = Math.round((market - 50) / 3 * 10) / 10;
  return { net, capex, ev, penalties, contingent, capexHit, cashHit, msgTrue, byType, stake, why, risk, insolvent, derails, fallouts, calamity, market, share, grade, failed, notes, minStake };
};
