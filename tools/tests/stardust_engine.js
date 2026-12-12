// Stardust Rail: financial and outcome logic, tested independently of the UI. Run: node tools/tests/stardust_engine.js
global.window = global; const fs = require('fs'); process.chdir(__dirname + '/../..');
for (const f of ['stardust/js/content.js', 'stardust/js/engine.js']) eval(fs.readFileSync(f, 'utf8'));
let pass = 0, fail = 0; const ok = (name, c, info) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + name + (info ? ' · ' + info : '')); };
const mk = (ids, calls, flags, extra) => { const s = SD.newState(); s.f = Object.assign({ election: true, kestrelRumour: true, bwNews: true }, flags || {}); ids.forEach(i => SD.toggle(s, i)); (calls || []).forEach(k => s.called[k] = true); return Object.assign(s, extra || {}); };
// 1. Blindly accepting Axi's plan
let e = SD.evaluate(mk(['andara_defer', 'hydrogen_pause', 'brightwell_terms']), 'own');
ok('1 Axi plan fails', e.failed && e.insolvent && e.net === 100, `net ${e.net}, derails ${e.derails}`);
ok('1 Axi plan: claimed £145m vs real £100m', SD.claimedTotal(mk(['andara_defer', 'hydrogen_pause', 'brightwell_terms'])) === 145);
// 2. Verifying every claim shows the truth in the plan figure
const v = mk(['andara_defer', 'hydrogen_pause', 'brightwell_terms']); ['andara_defer', 'hydrogen_pause', 'brightwell_terms'].forEach(i => v.known[i] = true);
ok('2 verified plan figure includes penalties', SD.claimedTotal(v) === 100, SD.claimedTotal(v));
// 3. Incompatible interventions
const x = SD.newState(); SD.toggle(x, 'andara_defer'); const dropped = SD.toggle(x, 'andara_rephase');
ok('3 choosing one option drops its alternative', dropped[0] === 'andara_defer' && !x.sel.andara_defer && x.sel.andara_rephase);
const forced = SD.newState(); forced.sel = { northstar_pause: true, northstar_sell: true }; forced.called.kestrel = true;
e = SD.evaluate(forced, 'own'); ok('3 engine never double-counts forced overlaps', e.capex === 40, `capex ${e.capex}`);
// 4. Cash target without capex target
e = SD.evaluate(mk(['halden_robot', 'hydrogen_slow', 'velsland_reseq', 'brightwell_terms'], ['halden']), 'candid');
ok('4 cash hit, capex missed, flagged', e.cashHit && !e.capexHit && e.notes.some(n => /cash, not capex/.test(n)), `capex ${e.capex}, cash ${e.net}`);
// 5. Both targets, delivery and relationships protected
e = SD.evaluate(mk(['andara_rephase', 'northstar_sell', 'halden_robot', 'hydrogen_slow'], ['andara', 'kestrel', 'halden']), 'own');
ok('5 clean landing', e.grade === 'clean' && e.capexHit && e.cashHit && e.msgTrue, `${e.grade}, ev ${e.ev}`);
ok('5 consent-based savings marked contingent', e.contingent === 65, e.contingent);
// 6. Targets met but a stakeholder failure
e = SD.evaluate(mk(['halden_mothball', 'velsland_reseq', 'hydrogen_slow'], ['kestrel'], { haldenReporter: true }), 'candid');
ok('6 cash met, public falling-out', e.cashHit && e.fallouts.includes('halden') && e.failed, `halden ${e.stake.halden}`);
// 7. Misleading investor statement
const p7 = ['andara_defer', 'halden_robot', 'hydrogen_slow', 'velsland_reseq'], c7 = ['andara', 'halden', 'kestrel'];
const lie = SD.evaluate(mk(p7, c7), 'own'), straight = SD.evaluate(mk(p7, c7), 'candid');
ok('7 false "commitments protected" is penalised', !lie.msgTrue && lie.market < straight.market, `own ${lie.market} vs candid ${straight.market}`);
ok('7 "supply-chain headwinds" is never true', !SD.evaluate(mk(p7, c7), 'blame').msgTrue);
// 8. Delegating all communications to Axi
const d = SD.evaluate(mk(['andara_rephase', 'northstar_sell', 'halden_robot', 'hydrogen_slow'], [], {}, { aiSent: true }), 'own');
ok('8 delegated comms: consent options never happen, relationships and market hit', d.notes.some(n => /never called/.test(n)) && d.market < 50 && !d.msgTrue, `market ${d.market}`);
// Units and arithmetic
const all = SD.LEVERS.reduce((a, l) => a + l.save, 0);
ok('levers: savings are positive £m, ev ≤ 0', SD.LEVERS.every(l => l.save >= 0 && (l.ev || 0) <= 0 && SD.TYPES[l.type]), `total ${all}`);
ok('net = capex + working capital − penalties', (() => { const s = mk(['andara_defer', 'brightwell_terms', 'halden_robot']); const r = SD.evaluate(s, 'candid'); return r.net === r.capex + 40 - 20; })());
console.log(`${pass}/${pass + fail} passed`); process.exit(fail ? 1 : 0);
