/* Pliny's Letters: engine. Deterministic: the same three choices always give the same outcome, so all 125 can be
   enumerated (the outcome map at the end does exactly that). The sages' advice changes what you KNOW, not what happens. */
window.PL = window.PL || {};

PL.newState = () => ({ value: 0, trust: 50, temper: 50, f: {}, path: [], log: [], known: {}, asked: [], lonely: [] });
PL.clamp = v => Math.max(0, Math.min(100, v));

/* Apply choice `opt` (0–4) for letter `li` (0–2). Returns the record shown to the player. */
PL.choose = function (s, li, opt) {
  const L = PL.LETTERS[li], r = L.apply[opt](s);
  const before = { value: s.value, trust: s.trust, temper: s.temper };
  s.value += r.d.value || 0; s.trust = PL.clamp(s.trust + (r.d.trust || 0)); s.temper = PL.clamp(s.temper + (r.d.temper || 0));
  Object.assign(s.f, r.f || {});
  (r.reveal || []).forEach(id => s.known[id] = true);
  s.path.push(opt);
  const rec = { li, opt, before, after: { value: s.value, trust: s.trust, temper: s.temper }, text: r.text, trajan: r.trajan };
  s.log.push(rec);
  return rec;
};

PL.score = s => Math.round(s.value * 3 + (s.trust - 50) + (s.temper - 50));
PL.ending = s => PL.ENDINGS.find(e => e.test(s));

PL.run = function (path) { const s = PL.newState(); path.forEach((o, i) => PL.choose(s, i, o)); return s; };

/* All 125 outcomes, ranked best first. */
PL.all = function () {
  if (PL._all) return PL._all;
  const out = [];
  for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) for (let c = 0; c < 5; c++) {
    const s = PL.run([a, b, c]); const e = PL.ending(s);
    out.push({ path: [a, b, c], key: a * 25 + b * 5 + c, value: s.value, trust: s.trust, temper: s.temper, score: PL.score(s), ending: e });
  }
  const failed = o => ['recalled', 'riots'].includes(o.ending.id);
  const ranked = out.slice().sort((x, y) => (failed(x) - failed(y)) || (y.score - x.score));
  ranked.forEach((o, i) => o.rank = i + 1);
  return (PL._all = out);
};
PL.pathName = p => p.map(i => PL.NUM[i]).join(' · ');
