/* Game loop. Title → 5 levels → end screen → epilogue ("You've just done the job"). */
window.AQ = window.AQ || {};

(function () {
  const C = AQ.CONTENT;
  const s = AQ.createState(AQ.seedFromUrl());
  AQ._state = () => s; // read-only hook for tools/regress.py
  window.AQ_STATE = s;
  const unlocked = new Set();
  const stats = { decisions: 0, overrides: 0 };

  function extras(o) {
    const principles = [...new Set([].concat(o.unlock || []))].filter(id => !unlocked.has(id)).map(id => { unlocked.add(id); return C.principles.find(p => p.id === id); }).filter(Boolean);
    const popups = [...new Set([].concat(o.popup || []))].map(id => C.popups.find(p => p.id === id)).filter(Boolean);
    return { principles, popups };
  }
  const last = () => s.history[s.history.length - 1];
  function labelOf(dec, payload) {
    if (dec.type === 'slider') return `${dec.unit === 'k dr' ? AQ.fmt(payload) : payload}${dec.label ? ' — ' + dec.label(payload) : ''}`;
    if (dec.type === 'multi') return payload.length ? payload.map(o => o.label.split(/[.:]/)[0]).join(' · ') : 'No conditions accepted';
    return payload.label;
  }

  /* ---------- one decision (any type) ---------- */
  function decide(level, dec, done, top, afterCommit) {
    if (level.id === 'cato' && !top) {
      const p1 = last().downside.p1, bad = p1 < AQ.LIMITS.p1Floor;
      top = `<div class="p1gate${bad ? ' bad' : ''}"><span class="gold">CATO’S RULE</span> \u00b7 He won’t sign a case whose 1-in-100 downside is below zero. Today it’s <strong>${AQ.fmt(p1)}</strong>.${bad ? ' As it stands, this case fails at the gate. His conditions are your last lever.' : dec.id === 'the_ask' ? ' The size of your ask doesn’t move it; only the shape of the project does.' : ''}</div>`;
    }
    if (dec.options && !dec.preview) dec.preview = o => previewOf(o, dec);
    if (dec.options && !/^close/.test(dec.id) && !dec._shuffled) { dec.options = AQ.shuffled(s, dec.options, dec.id.length * 31 + level.n); dec._shuffled = true; }
    const ctx = { s, level, dec, current: dec.type === 'slider' ? dec.initial : dec.type === 'multi' ? [] : null };
    const U = C.unlocks || [];
    const offerAddon = u => AQ.ui.addon(u.label(s), u.id, { eyebrow: u.eyebrow, on: false });
    /* Asking a sage opened something: show it now, mid-decision. */
    ctx.onUnlock = u => {
      if (u.kind === 'option') { dec.options.push(u.option); AQ.ui._addOption && AQ.ui._addOption(u.option); }
      else if (u.kind === 'addon') offerAddon(u);
      else if (u.id === 'smart_pull' && /^close/.test(dec.id)) {
        const co = AQ.closeOptions(s, +dec.id.slice(5)); const o = co && co.options.find(x => x.id === 'pull_forward_smart');
        if (o) { dec.options.unshift(o); AQ.ui._addOption && AQ.ui._addOption(o); }
      }
    };
    AQ.ui.chat.setContext(ctx);
    AQ.ui.decision(level, dec, {
      top,
      onChange: v => { ctx.current = v; },
      onConfirm: (payload, addons) => {
        addons = addons || {};
        /* Rewind: once per game, only while shaping (before the works start), never on site or in the Archive. */
        const rp = !afterCommit && !s.flags.gateBase && !s.flags.rewound && level.id !== 'tacitus' ? savePoint() : null;
        const best = /^close/.test(dec.id) ? null : AQ.agent.bestOf(Object.assign({}, ctx, { current: payload }));
        const reply = best ? AQ.agent.verdict(ctx, payload, best) : null;
        const before = last();
        const res = afterCommit ? afterCommit(payload, addons.props === true) : (AQ.commit(s, dec, payload), null);
        const extraLabels = [];
        U.filter(u => u.kind === 'addon' && addons[u.id]).forEach(u => { AQ.applyEffects(s, u.effects(s, payload)); s.log.push({ level: s.level, decision: 'unlock', option: u.id, tags: ['asked'] }); extraLabels.push(u.id === 'water_rights' ? 'spring rights secured' : 'contingency held by Hadrian\u2019s office'); });
        if (extraLabels.length) { AQ.snapshot(s, 'addons'); }
        stats.decisions++;
        if (reply && !/where my numbers pointed too/.test(reply)) stats.overrides++;
        const lostNow = AQ.checkLoss(s);
        const go = lostNow ? () => { resumeAfterRescue = done; fail(); } : done;
        AQ.ui.chat.setContext(null);
        AQ.ui.tiles(s, before); AQ.ui.hud(s, level);
        const src = dec.type === 'choice' ? payload : dec;
        const ex = extras({ unlock: [].concat(src.unlock || [], dec.unlock || []), popup: [].concat(src.popup || [], dec.type !== 'choice' ? (dec.popup || []) : []) });
        if (res && res.unlockPrinciples) ex.principles = ex.principles.concat(extras({ unlock: res.unlockPrinciples }).principles);
        AQ.ui.consequence({ level, label: labelOf(dec, payload) + (res && res.addonLabel ? ' + ' + res.addonLabel : '') + extraLabels.map(x => ' + ' + x).join(''), before, after: last(), narration: res && res.narration, reply, ...ex }, go);
        if (rp) {
          AQ.$('#app .next').insertAdjacentHTML('beforebegin', `<button class="chip rewind" id="rewind">\u21ba Rewind: take this decision back <span class="mono">(once per game, Tacitus will know)</span></button>`);
          AQ.$('#rewind').onclick = AQ.once(() => {
            const first = (s.log.filter(l => l.decision === dec.id).pop() || {}).option;
            restorePoint(rp); s.flags.rewound = dec.id;
            s.log.push({ level: s.level, decision: 'rewind', option: `${dec.id}, first ${first}`, tags: ['rewound'] });
            AQ.ui.tiles(s); AQ.ui.hud(s, level); decide(level, dec, done, top, afterCommit);
          });
        }
      }
    });
    /* Predetermined questions: chips under the prompt. Some cost favour or money; some unlock options. */
    const qs = (C.questions || {})[/^close/.test(dec.id) ? 'close' : dec.id] || [];
    const qAvail = qs.filter(q => !s.flags['q_' + q.id] && !(q.id === 'q_treasury_clerk' && !(dec.variance < 0)));
    if (qAvail.length) {
      const prompt = AQ.$('#app .prompt');
      const costTxt = c => [c.spendNow ? AQ.fmt(c.spendNow) : '', c.pc ? `${c.pc} favour` : ''].filter(Boolean).join(', ') || 'free';
      prompt && prompt.insertAdjacentHTML('afterend', `<div class="qbox"><div class="eyebrow">Questions you could ask first</div>${qAvail.map(q => `<button class="chip qchip" data-q="${q.id}">${AQ.esc(q.label)} <span class="mono">(${costTxt(q.cost)})</span></button>`).join('')}<div class="qans"></div></div>`);
      AQ.$('#app').querySelectorAll('.qchip').forEach(b => b.onclick = () => {
        const q = qs.find(x => x.id === b.dataset.q); if (s.flags['q_' + q.id]) return;
        const before = last(); s.flags['q_' + q.id] = true;
        AQ.applyEffects(s, Object.assign({}, q.cost, q.effects || {})); s.log.push({ level: s.level, decision: 'question', option: q.id, tags: ['asked'] });
        AQ.snapshot(s, 'q:' + q.id); AQ.ui.tiles(s, before); AQ.ui.hud(s, level);
        const note = q.unlock ? AQ.agent.forceUnlock(ctx, q.unlock) : null;
        b.disabled = true; b.classList.add('asked');
        AQ.$('#app .qans').insertAdjacentHTML('beforeend', `<div class="msg sage" style="max-width:100%;margin-top:.5rem">${AQ.esc(typeof q.answer === 'function' ? q.answer(s) : q.answer)}${note ? `<span class="sig">\u2726 ${AQ.esc(note)}</span>` : ''}</div>`);
        if (AQ.checkLoss(s)) { resumeAfterRescue = null; fail(); }
      });
    }
    /* Re-offer add-ons already unlocked but not yet taken (e.g. the water rights carry from Maecenas to Cato). */
    U.filter(u => u.kind === 'addon' && u.persist && s.flags['u_' + u.id] && !(u.done && u.done(s)) && (!u.levels || u.levels.includes(level.id))).forEach(offerAddon);
  }

  /* Show the visible consequences of each option on its button: favour, safety, engineering, in-year effect.
     Value and risk stay for the sages to explain: the trade-off is visible, the answer isn't. */
  /* Rewind support: the whole state as data, plus where each dice stream had got to, so the retry rolls the same luck. */
  function savePoint() {
    const rngs = {}, data = {};
    Object.keys(s).forEach(k => { if (s[k] && typeof s[k].getState === 'function') rngs[k] = s[k].getState(); else data[k] = s[k]; });
    return { json: JSON.stringify(data), rngs, stats: Object.assign({}, stats) };
  }
  function restorePoint(p) {
    Object.keys(s).forEach(k => { if (!(k in p.rngs)) delete s[k]; });
    Object.assign(s, JSON.parse(p.json));
    Object.keys(p.rngs).forEach(k => s[k].setState(p.rngs[k]));
    Object.assign(stats, p.stats);
  }

  function previewOf(o, dec) {
    if (dec.type === 'slider' || /^close/.test(dec.id)) return '';
    const fx = typeof o.effects === 'function' ? o.effects(s) : (o.effects || {});
    const bits = [];
    if (fx.pc) bits.push(`favour ${fx.pc > 0 ? '+' : ''}${fx.pc}`);
    if (fx.safety) bits.push(`safety ${fx.safety > 0 ? '+' : ''}${fx.safety}`);
    if (fx.eng) bits.push(`engineering ${fx.eng > 0 ? '+' : ''}${fx.eng}`);
    if (s.flags.gateBase && s.plan[s.year] && (fx.spendNow || fx.defer)) {
      const base = s.flags.gateBase * (s.phase[s.year] || 0) + (s.carried[s.year] || 0);
      const pct = Math.round(100 * ((fx.spendNow || 0) - base * (fx.defer || 0)) / s.plan[s.year]);
      if (pct) bits.push(`in-year ${pct > 0 ? '+' : ''}${pct}%`);
    }
    return bits.join(' \u00b7 ');
  }

  function runList(level, list, done) {
    let i = 0; (function next() { if (i >= list.length) return done(); decide(level, list[i++], next); })();
  }

  /* ---------- Agrippa: three seasons (data drop → one move [+ props fix] → roll → year-end close), then commissioning ---------- */
  function runExecution(level, done) {
    AQ.startExecution(s); AQ.ui.tiles(s);
    let late = null; const years = [132, 133, 134];
    (function season() {
      if (!years.length) return commissioning(level, done);
      const y = years.shift(); s.year = y; AQ.ui.hud(s, level);
      AQ.agent.resetEnquiries();
      const ad0 = (C.agrippaData || {})[y] || {};
      const ad = Object.assign({}, ad0, { dataDrop: AQ.shuffled(s, ad0.dataDrop || [], y) });
      const options = (late ? [late] : []).concat(level.years[y].mitigations);
      const dec = { id: 'year' + y, type: 'choice', prompt: `AD ${y}. One move this season. What do you do?`, options, talk: level.talk, unlock: y === 133 ? ['cost_of_delay'] : [],
        brief: `This year\u2019s plan: ${AQ.fmt(s.plan[y] || 0)}. Stay within \u00b110%. The contractors\u2019 reports are in. Tap any item to read it. You can ask Agrippa about two of them this season.` +
          (!s.hazard.fixed && s.safety < 60 ? ` Site safety is drifting (${s.safety}).` : '') };
      const tc = t => AQ.esc(AQ.conceptText(t, s));
      const top = `<div class="eyebrow">Contractor data drop · ${ad.dataDrop.length} items · no two alike</div>
        <div class="drop">${ad.dataDrop.map((d, i) => `<button class="item" data-i="${i}"><span class="eyebrow">${tc(d.fmt)}</span><br><em>${tc(d.from)}</em><br>${tc(d.text)}</button>`).join('')}</div>
        <div id="itembox"></div><div id="revealbox"></div>`;
      const reveal = (byPlayer) => {
        const box = AQ.$('#revealbox'); if (!box || box.dataset.done) return; box.dataset.done = 1;
        if (byPlayer) s.flags.spottedYourself = (s.flags.spottedYourself || 0) + 1;
        box.innerHTML = `<div class="reveal"><div class="eyebrow gold">${byPlayer ? 'You spotted it. Agrippa: “Good. You looked.”' : 'Tripwire, surfaced by Agrippa'}</div><p>${tc(ad.tripwire.buried)}</p></div>`;
      };
      let unlockedNow = false;
      const offerFix = () => { if (s.hazard.unlocked && !s.hazard.fixed) AQ.ui.addon(C.propsFix.label, 'props', { on: false, eyebrow: 'Potential safety intervention at Agrippa\u2019s advice' }); };
      decide(level, dec, () => closeYear(level, y, season), top, (payload, addonOn) => {
        const r = AQ.execSeason(s, level, y, payload, { fixProps: addonOn }); late = r.lateFix;
        const f = r.res.fired, v = Math.round(100 * r.res.variance);
        let n = `AD ${y}: planned ${AQ.fmt(s.plan[y])}, actual ${AQ.fmt(s.actual[y])} (${v > 0 ? '+' : ''}${v}%). ` +
          (f.length ? 'What bit: ' + f.map(x => `${AQ.esc(x.name)} (${AQ.fmt(x.hit)})`).join('; ') + '.' : 'Nothing bit this season.');
        if (r.res.incident) n += ' <strong>Then the night shift reports a collapse.</strong>';
        else if (!s.hazard.fixed && s.safety < 60) n += ` Site safety margin is down to ${s.safety}.`;
        return { narration: n, addonLabel: addonOn ? 'props replaced' : '', unlockPrinciples: unlockedNow ? ['temporary_works'] : [] };
      });
      const ctx = AQ.ui.chat.ctx;
      ctx.onReveal = () => reveal(false);
      ctx.onSafety = () => { unlockedNow = true; offerFix(); };
      offerFix();
      AQ.$('#app').querySelectorAll('.drop .item').forEach(b => b.onclick = () => {
        const d = ad.dataDrop[+b.dataset.i];
        AQ.$('#app').querySelectorAll('.drop .item').forEach(x => x.classList.remove('spotted'));
        b.classList.add('spotted');
        if (d.tripwire) reveal(true);
        const box = AQ.$('#itembox');
        box.innerHTML = `<div class="itemdetail"><span class="eyebrow">${tc(d.fmt)} · ${tc(d.from)}</span><p>${tc(d.text)}</p>
          <button class="chip">Ask Agrippa about this (${AQ.agent.enquiriesLeft()} site enquir${AQ.agent.enquiriesLeft() === 1 ? 'y' : 'ies'} left this season)</button><div class="ans"></div></div>`;
        box.querySelector('.chip').onclick = async (e) => {
          e.target.disabled = true;
          let a; try { a = await AQ.agent.askItem(ctx, d); } catch (err) { console.error(err); a = { text: 'Agrippa squints at it and shrugs. Try again.', sig: null }; e.target.disabled = false; }
          box.querySelector('.ans').innerHTML = `<div class="msg sage" style="max-width:100%;margin-top:.5rem">${AQ.esc(a.text)}${a.sig ? `<span class="sig">${AQ.esc(a.sig)}</span>` : ''}</div>`;
          AQ.ui.chat.refresh();
        };
      });
    })();
  }

  /* Year-end close: only if the year is >10% off plan. */
  function closeYear(level, y, next) {
    if (s.lost) return fail();
    const co = AQ.closeOptions(s, y);
    if (!co) { AQ.closeYear(s, y, null); AQ.ui.tiles(s); if (AQ.checkLoss(s)) { resumeAfterRescue = next; return fail(); } return next(); }
    const dec = { id: 'close' + y, type: 'choice', variance: co.variance, options: co.options, unlock: ['cash_not_earnings'], talk: { political: 'The treasury reads a miss the same way in either direction: you don’t know your own project. Re-phasing is honest but costs favour. Pulling forward or deferring is tidy, and it has a price.', history: 'Classic major-project headache: the annual number and the whole-programme number pull in opposite directions.' },
      prompt: `Year-end AD ${y}: you’re ${Math.abs(Math.round(co.variance * 100))}% ${co.under ? 'UNDER' : 'OVER'} plan. The treasury allows ±10%. How do you close the year?`,
      brief: co.under ? 'Underspending is a sin too. The money was sanctioned for this year, and someone else could have used it.' : 'Overspending on the year flags you to the treasury, whatever the programme total looks like.' };
    decide(level, dec, next, '', payload => {
      const lost = AQ.closeYear(s, y, payload);
      return { narration: lost ? '' : (Math.abs(AQ.yearVariance(s, y)) > AQ.LIMITS.inYearBand ? `Strike recorded (${s.strikes} in a row).` : 'Year closed within tolerance.') };
    });
  }

  function commissioning(level, done) {
    const before = last(); s.year = 135;
    const r = AQ.commission(s); AQ.ui.tiles(s, before); AQ.ui.hud(s, level);
    if (s.lost && s.lost.reason !== 'engineering') return fail();
    const f = r.fired;
    const finish = () => { if (s.lost) { resumeAfterRescue = null; return fail(); } closeYear(level, 135, () => { if (AQ.checkLoss(s)) { resumeAfterRescue = done; return fail(); } done(); }); };
    AQ.ui.hero({ img: r.works ? 'assets/img/aqueduct_sunset.jpg' : 'assets/img/temple_ruins.jpg', eyebrow: 'AD 135 · Commissioning', title: r.works ? 'The water arrives.' : 'A trickle.',
      body: `Final year: planned ${AQ.fmt(s.plan[135] || 0)}, actual ${AQ.fmt(s.actual[135] || 0)}. ` + (f.length ? 'Late hits: ' + f.map(x => `${x.name} (${AQ.fmt(x.hit)})`).join('; ') + '. ' : 'No late surprises. ') +
        `Engineering integrity at handover: ${s.eng}. You asked Hadrian for ${AQ.fmt(s.ask)} and have spent ${AQ.fmt(s.spentToDate)} (${Math.round(100 * s.spentToDate / s.ask)}% of sanction).` + (s.flags.overrunUndisclosed ? ' The procurators have written to the Emperor.' : '') }, finish);
  }

  /* ---------- Tacitus: build one honest Lesson Card ---------- */
  /* Tacitus: the archive. Reaching him should feel like reaching the Architect. You passed the test, and the wisest sage is waiting. */
  function rewoundLine() {
    return s.flags.rewound ? [`You took one decision back: ${String(s.flags.rewound).replace(/_/g, ' ')}. Both versions are on the wall. The first one tells me more about you.`] : [];
  }
  function architect(level, next) {
    document.body.classList.add('architect');
    const human = t => String(t || '').replace(/_/g, ' ').replace(/\+/g, ' + ');
    const tiles = s.log.filter(l => !['dispatch', 'question', 'unlock', 'rescue'].includes(l.decision) && !/^card/.test(l.decision))
      .map(l => `<div class="screen"><span>${AQ.esc(human(l.decision.replace(/^year/, 'AD ').replace(/^close/, 'year-end AD ').replace(/^props/, 'safety AD ')))}</span><b>${AQ.esc(l.value != null ? (l.decision === 'the_ask' ? AQ.fmt(l.value) : l.value) : human(l.option))}</b></div>`).join('');
    const asked = s.log.filter(l => l.decision === 'question').length + (s.flags.askedBuried || 0);
    const rc = s.lost && C.rootCause ? C.rootCause(s) : null;
    const lines = s.lost ? [
      'So. You reached the Imperial Archive anyway.',
      'Not everyone who stands here finished the aqueduct. The ones who learn something are welcome. The others don\u2019t usually find the door.',
      'Every choice you made is on these walls. Each one opened some doors and quietly closed others.',
      ...rewoundLine(),
      rc ? `It broke in AD ${s.lost.year}. ${rc.root.year < s.lost.year ? 'It was decided in AD ' + rc.root.year + ', when you chose: ' + rc.root.decision + '.' : 'It was decided the same year.'}` : 'It broke. The record will show where.',
      'I don\u2019t grade outcomes. Outcomes are partly dice. I grade whether you saw what could be seen, and whether you will tell the truth about it.',
      'So tell me the truth. Write it down. Not for the Emperor. For whoever stands where you stood, which may well be you, again.'
    ] : [
      'So. You reached the Imperial Archive.',
      'Most correctors don\u2019t. They are recalled, or halted, or they build a perfect channel to water they don\u2019t own.',
      'Every choice you made is on these walls. Each one opened some doors and quietly closed others.',
      ...rewoundLine(),
      'You think the aqueduct was the test. It wasn\u2019t. The test was whether you would ask, and whether you would listen to the answer you didn\u2019t want.',
      'I don\u2019t grade outcomes. Outcomes are partly dice. I grade whether you saw what could be seen, and whether you will tell the truth about it.',
      'One more thing, and then you may go. Write it down. Not for the Emperor. For whoever stands where you stood.'
    ];
    AQ.$('#app').innerHTML = `<section class="archive">
      <div class="eyebrow">The Imperial Archive \u00b7 AD 136</div>
      <h1>TACITUS</h1>
      <div class="walls">${tiles}</div>
      <div class="speech">${lines.map((l, i) => `<p style="animation-delay:${0.6 + i * 1.4}s">${AQ.esc(l)}</p>`).join('')}</div>
      <p class="mono stats" style="animation-delay:${0.6 + lines.length * 1.4}s">Decisions ${stats.decisions} \u00b7 times you overrode a sage ${stats.overrides} \u00b7 options unlocked by asking ${s.flags.unlocksFound || 0} \u00b7 signals caught ${s.flags.tripwiresCaught || 0}/3 \u00b7 favour ${s.pc}</p>
      <button class="next" style="animation-delay:${1 + lines.length * 1.4}s">Write the Lesson Card \u2192</button></section>`;
    AQ.$('#app .next').onclick = () => next(); // stay in the Imperial Archive for the whole Tacitus section
    window.scrollTo(0, 0);
  }

  function runTacitus(level, done) {
    const T = C.tacitus, truth = C.runTruth(s);
    const P = truth.primary, CON = truth.contributing;
    const rel = f => (f.keys || []).some(k => k === P || CON.has(k) || (truth.win && k === 'win'));
    const isP = f => P && (f.keys || []).includes(P);
    const pick = (list, extra) => {                     // the true answers, a couple of plausible decoys, the traps
      const hit = list.filter(f => isP(f) || rel(f)), decoy = list.filter(f => !rel(f) && !f.blame && !f.none && !f.platitude && !(f.keys || []).includes('win') && !(f.keys || []).includes('luck'));
      const traps = list.filter(f => f.blame || f.none || f.platitude);
      const chosen = hit.slice(0, 4).concat(AQ.shuffled(s, decoy, list.length).slice(0, Math.max(1, 4 - hit.length)), extra ? traps.slice(0, extra) : traps);
      return AQ.shuffled(s, Array.from(new Set(chosen)), chosen.length * 7);
    };
    const rcList = T.rootCauses.filter(f => truth.win ? true : !(f.keys || []).includes('win'));
    const steps = [
      { id: 'card_root', type: 'choice', prompt: truth.win ? 'Root cause: what nearly got you?' : 'Root cause: why did it turn out the way it did?', brief: 'Tacitus: "Causes, not culprits. Pick the one you’d least like to read aloud."',
        options: pick(rcList, 2).map(r => ({ id: r.id, label: r.text, _r: r, effects: {} })), talk: level.talk },
      { id: 'card_signal', type: 'choice', prompt: 'Early signal: what was visible beforehand?', options: pick(T.signals).map(r => ({ id: r.id, label: r.text, _r: r, effects: {} })), talk: level.talk },
      { id: 'card_transfer', type: 'choice', prompt: 'The lesson for the next corrector:', options: pick(T.transfers).map(r => ({ id: r.id, label: r.text, _r: r, effects: {}, unlock: r.principle ? [r.principle] : [] })), talk: level.talk }
    ];
    const card = {};
    let i = 0;
    (function next() {
      if (i >= steps.length) return scoreCard();
      const st = steps[i++];
      const ctx = { s, level, dec: st, current: null }; AQ.ui.chat.setContext(ctx);
      AQ.ui.decision(level, st, { onChange: v => ctx.current = v, onConfirm: o => {
        card[st.id] = o._r; AQ.commit(s, st, o); AQ.ui.chat.setContext(null);
        const ex = extras(o);
        AQ.ui.consequence({ level, label: o.label, before: last(), after: last(), reply: o._r.tacitus ? 'Tacitus: ' + o._r.tacitus : 'Tacitus: noted.', ...ex }, next);
      } });
    })();
    function scoreCard() {
      const rc = card.card_root, sg = card.card_signal, tr = card.card_transfer;
      const grade = (f, full, part) => isP(f) ? full : truth.win && rel(f) ? full : rel(f) ? part : 0;
      const notes = [];
      let rp = rc.blame ? (rc.honesty || 0) : grade(rc, 4, 2);
      if ((rc.keys || []).includes('win') && truth.win) { rp = AQ.budgetPredictability(s).value >= 50 ? 4 : 1; if (rp < 4) notes.push('You wrote "the process held". The budget record says otherwise. The record wins.'); }
      const sp = sg.none ? 0 : grade(sg, 2, 1), tp = tr.platitude ? 0 : grade(tr, 2, 1);
      let pts = rp + sp + tp;
      const trueRoot = P && T.rootCauses.find(f => (f.keys || []).includes(P));
      if (P && !isP(rc)) notes.push(rc.blame ? `Blame is not a root cause. The record says: “${trueRoot.text}”` : rel(rc) ? `True, and it mattered. But it isn’t what broke it. The record says: “${trueRoot.text}”` : `The record doesn’t support that. It says: “${trueRoot.text}”`);
      if (P && !isP(sg) && !sg.none) { const ts = T.signals.find(f => (f.keys || []).includes(P)); if (ts) notes.push(`The signal that mattered: ${ts.text}`); }
      if (s.flags.bailout && !(rc.keys || []).includes('political_ask')) { pts -= 1; notes.push('You’ve left out the part where your father paid.'); }
      if (sg.none && (s.flags.tripwiresMissed || 0) > 0) notes.push(`"No warning signs." You walked past ${s.flags.tripwiresMissed} tripwire${s.flags.tripwiresMissed > 1 ? 's' : ''}.`);
      s.tacitusScore = Math.max(0, Math.round(30 * pts / 8));
      AQ.ui.hero({ img: 'assets/img/black_marble_gold_frame.jpg', eyebrow: 'Lesson Card · sine ira et studio', title: 'For the next corrector',
        extra: `<p><strong>Root cause:</strong> ${AQ.esc(rc.text)}</p><p><strong>Early signal:</strong> ${AQ.esc(sg.text)}</p><p><strong>Lesson:</strong> ${AQ.esc(tr.text)}</p>
          ${notes.map(n => `<p class="gold"><em>Tacitus: ${AQ.esc(n)}</em></p>`).join('')}<p class="mono">Tacitus marks: ${s.tacitusScore}/30</p>`, button: 'See how you did' }, done);
    }
  }

  /* ---------- end + epilogue ---------- */
  /* Decision quality, judged on what you knew at the time, kept separate from how the dice fell. */
  function dqPanel() {
    const val = id => { const l = s.log.find(x => x.decision === id); return l ? l.value : undefined; };
    const opt = id => { const l = s.log.find(x => x.decision === id); return l ? l.option : undefined; };
    const fix = s.log.find(l => /^props/.test(l.decision) && l.option === 'fix_props');
    const checks = [
      [1, (val('survey') || 0) >= 90, 'Bought the survey before committing'],
      [2, !!s.flags.waterRights, 'Asked who owns the springs before signing'],
      [3, (opt('conditions') || 'none').split('+').filter(x => x !== 'none').length >= 2, 'Accepted at least two of Cato’s conditions'],
      [3, s.flags.p1AtSanction == null || s.flags.p1AtSanction >= 0, 'Sanctioned a case whose 1-in-100 downside stayed above zero'],
      [3, s.flags.gateP80 ? AQ.sanction(s) >= s.flags.gateP80 : null, 'Asked for at least Cato’s P80, or had the contingency held'],
      [4, !!fix && +fix.decision.slice(5) <= 133, 'Acted on the props signal by AD 133'],
      [4, (s.flags.tripwiresCaught || 0) >= 2, 'Caught at least two of the three money tripwires']
    ].filter(c => s.level >= c[0] && c[1] !== null);
    if (!checks.length) return '';
    const good = checks.filter(c => c[1]).length, hi = good >= Math.ceil(checks.length * 0.7), lo = good <= Math.floor(checks.length * 0.4);
    const verdict = s.lost ? (hi ? 'Good decisions, bad outcome. It happens, and the record should say so. Replay this seed: the same calls usually win.' : lo ? 'The outcome followed the decisions.' : 'Some sound calls, not enough of them.')
      : (hi ? 'Good decisions, good outcome. Earned.' : lo ? 'You won, but the dice carried you. Try the same calls on a new seed.' : 'A win with some luck in it.');
    return `<div class="dq"><div class="eyebrow">Decision quality \u00b7 judged on what you knew at the time</div>
      ${checks.map(c => `<div class="${c[1] ? 'y' : 'n'}">${c[1] ? '\u2713' : '\u2715'} ${AQ.esc(c[2])}</div>`).join('')}
      <p><strong>${good} of ${checks.length}.</strong> ${AQ.esc(verdict)}</p></div>`;
  }

  function endScreen() {
    document.body.classList.remove('architect');
    AQ.ui.chat.setContext(null);
    const f = AQ.finalScore(s, s.tacitusScore || 0), h = C.historyBaseline;
    const share = `The Aqueduct of Troas: ${f.grade} (${f.total}/100). Asked Hadrian for ${AQ.fmt(f.ask)}, spent ${AQ.fmt(f.spent)}. History: 3.0m → 7.0m. Seed ${s.seed}.`;
    AQ.ui.hero({ img: 'assets/img/black_marble_gold_frame.jpg', eyebrow: 'Your verdict', title: f.grade,
      extra: `<div class="score">${f.total}<span style="font-size:1rem">/100</span></div>
        <div class="vs"><div><div class="eyebrow">You</div>Asked ${AQ.fmt(f.ask)}<br>Spent ${AQ.fmt(f.spent)}<br>Value ${AQ.fmt(f.finalValue)}</div>
        <div><div class="eyebrow">Herodes, AD 135</div>Asked ${AQ.fmt(h.ask)}<br>Spent ${AQ.fmt(h.actual)}<br>Father paid the rest</div></div>
        ${s.lost ? `<p class="gold">Lost: ${AQ.esc(C.lossReasons[s.lost.reason].title)}, AD ${s.lost.year}.</p>` : ''}
        ${dqPanel()}
        <div class="msg sage" style="max-width:100%;margin:.7rem 0"><span class="eyebrow gold" style="display:block">Tacitus \u00b7 how to ${s.lost ? 'win' : 'win better'} next time</span>${(C.nextTime ? C.nextTime(s) : []).map((t, i) => `<p style="margin:.35rem 0"><strong>${i + 1}.</strong> ${AQ.esc(t)}</p>`).join('')}<span class="sig">The lesson: the next corrector is usually you.</span></div>
        ${f.bpOriginal != null ? `<p class="mono" style="font-size:.78rem">Budget predictability: against the original sanctioned plan <b>${f.bpOriginal}</b> \u00b7 against your latest re-phased plan ${f.bpLatest}. ${f.bpLatest - f.bpOriginal > 10 ? 'Re-phasing flattered the latest number. The score uses the original.' : 'Scored against the original.'}</p>` : ''}
        <p class="mono" style="font-size:.8rem">Tripwires caught ${s.flags.tripwiresCaught || 0}/3 · Principles ${unlocked.size}/${C.principles.length} · Decisions ${stats.decisions} · Times you overrode a sage ${stats.overrides} · Favour left ${s.pc} · Seed ${s.seed}</p>
        <button class="chip" id="share" style="margin-top:.4rem">Copy result</button> <a class="chip" style="display:inline-block;margin-top:.4rem;text-decoration:none" href="?seed=${s.seed}">Replay this exact world</a>`, button: 'And now\u2026' }, epilogue);
    AQ.$('#share').onclick = () => { const b = AQ.$('#share'); (navigator.clipboard ? navigator.clipboard.writeText(share) : Promise.reject()).then(() => b.textContent = 'Copied', () => { b.textContent = share; b.style.whiteSpace = 'normal'; }); };
  }

  function epilogue(opts) {
    opts = opts || {};
    const E = C.epilogue;
    const saved = (s.benefit - s.costEstimate) - C.historyBaseline.value;
    const personal = opts.fromDemo ? 'You just made an early intervention on weak signals. An adviser read everything and flagged the pattern. You decided, while it was still cheap.' : s.lost ? `You didn\u2019t finish this one: ${C.lossReasons[s.lost.reason].title.toLowerCase()}, AD ${s.lost.year}. Most correctors don\u2019t, first time. You made ${stats.decisions} decisions, and five sages advised. Every call was yours, and so is the next attempt.` : `You ${saved >= 0 ? 'protected ' + AQ.fmt(saved) + ' more value than Herodes did' : 'delivered ' + AQ.fmt(-saved) + ' less value than Herodes'}, caught ${s.flags.tripwiresCaught || 0} of 3 tripwires before they became calamities, and made ${stats.decisions} decisions. Five sages advised. Every call was yours.`;
    AQ.$('#chatbar').innerHTML = '';
    AQ.ui.hero({ img: 'assets/img/lng_terminal_dusk.jpg', eyebrow: E.eyebrow, title: E.headline,
      extra: `<p class="boot">${E.bootLines.join('\n')}</p><p><em>${AQ.esc(personal)}</em></p><p>${AQ.esc(E.sub)}</p>
        ${E.lessons.map(w => `<details class="card"><summary><strong>${AQ.esc(w.h)}</strong></summary><div class="body"><p>${AQ.esc(w.p)}</p></div></details>`).join('')}
        <p>${AQ.esc(E.takeaway)}</p>
        <div class="invite">${(E.invitation || []).map(l => `<p>${AQ.esc(l)}</p>`).join('')}</div>
        <p class="mono" style="font-size:.75rem">Keep going: <a href="pliny/index.html" style="color:var(--cyan)">Pliny’s Letters</a> (a portfolio in trouble, AD 110) · <a href="stardust/index.html" style="color:var(--cyan)">The Capex Fire Drill</a> (the same lessons, on a modern Tuesday) · <a href="archive/index.html" style="color:var(--cyan)">The Archive</a> (every lesson, kept by Tacitus)</p>
        <p class="verb">${AQ.esc(E.close)}</p>
        <p class="mono" style="font-size:.7rem;opacity:.8">${AQ.esc(E.disclosure || '')}</p>`, button: 'Play again (new seed)' },
      () => { location.search = ''; location.reload(); });
  }

  function restart() { location.reload(); }
  /* After a loss: you still reach Tacitus. The archive, the Lesson Card, then how you did and how to win next time. */
  function toArchive() {
    const tl = C.levels.find(l => l.id === 'tacitus');
    s.level = tl.n; s.year = 136; AQ.agent.resetBudget(tl.id);
    AQ.ui.hud(s, tl); AQ.ui.chat.setSage(tl, s); AQ.ui.chat.setContext(null);
    architect(tl, () => runTacitus(tl, endScreen));
  }
  /* Before the game-over screen: offer the one rescue, if this failure has one and it's unused. */
  let resumeAfterRescue = null;
  function fail() {
    const r = AQ.rescueFor(s);
    if (!r) return AQ.ui.lossScreen(s, toArchive);
    const L = C.lossReasons[s.lost.reason];
    AQ.ui.hero({ img: 'assets/img/temple_ruins.jpg', eyebrow: 'One way out \u00b7 once per game', title: L.title,
      body: AQ.conceptText(L.text, s), extra: `<p class="gold"><strong>${AQ.esc(r.title)}.</strong> ${AQ.esc(r.text)}</p><button class="chip" id="takeloss" style="margin-top:.4rem">No. Take the loss</button>`, button: r.title },
      () => { AQ.applyRescue(s, r); AQ.ui.tiles(s); AQ.ui.hud(s, C.levels[s.level - 1]); (resumeAfterRescue || restart)(); });
    AQ.$('#takeloss').onclick = () => AQ.ui.lossScreen(s, toArchive);
  }

  /* ---------- levels ---------- */
  function playLevel(idx) {
    const level = C.levels[idx]; if (!level) return endScreen();
    s.level = level.n; s.year = level.year;
    AQ.agent.resetBudget(level.id);
    AQ.ui.hud(s, level); AQ.ui.chat.setSage(level, s); AQ.ui.chat.setContext(null);
    const meta = AQ.SAGE_META[level.sage];
    const dispatchThen = () => {
      const before = last(); const d = idx < 3 ? AQ.dispatch(s, idx) : null;
      if (!d) return playLevel(idx + 1);
      AQ.ui.tiles(s, before); AQ.ui.hud(s, level);
      const lost = AQ.checkLoss(s);
      AQ.ui.hero({ img: `assets/img/${d.img}.jpg`, eyebrow: 'Dispatch \u00b7 out of your hands', title: d.title, body: d.text,
        extra: `<p class="mono" style="font-size:.75rem;color:var(${d.tone === 'good' ? '--good' : d.tone === 'bad' ? '--bad' : '--warn'})">${d.tone === 'good' ? 'A break in your favour.' : d.tone === 'bad' ? 'The world just got harder. Check your conditions.' : 'Good news, with strings attached.'}</p>` },
        () => lost ? fail() : playLevel(idx + 1));
    };
    const verdict = () => { const t = C.stageFeedback && C.stageFeedback(s, level.id); return t ? `<div class="msg sage" style="max-width:100%;margin:.6rem 0"><span class="eyebrow gold" style="display:block">${level.sage}\u2019s parting word</span>${AQ.esc(t)}</div>` : ''; };
    const after = () => level.interlude ? AQ.ui.hero({ img: 'assets/img/temple_ruins.jpg', eyebrow: 'Meanwhile, in history', body: level.interlude, extra: verdict() }, dispatchThen) : dispatchThen();
    if (level.id === 'tacitus') document.body.classList.add('architect');
    AQ.ui.hero({ img: meta.img, eyebrow: 'AI AGENT ' + meta.n, sageName: level.sage.toUpperCase(), verb: meta.verb, body: level.intro, button: 'Begin' }, () => {
      if (level.execution) runExecution(level, after);
      else if (level.id === 'tacitus') architect(level, () => runTacitus(level, endScreen));
      else runList(level, level.decisions, after);
    });
  }

  /* Entry page (Project Value landing): the aqueduct at dawn, the title, the demo first, the trailer, then the three games.
     About and the Archive sit in the header; the five sages along the foot open a short profile. Styles: css/theme.css.
     The route ids (#r-demo, #r-trailer, #r-full, #r-pliny, #r-stardust, #r-about) are used by tools/regress.py. */
  function splash(next) {
    const el = document.createElement('section'); el.className = 'landing';
    const motes = Array.from({ length: 46 }, (_, j) => `<i style="left:${j * 47 % 100}%;top:${j * 31 % 94 + 5}%;animation-delay:-${(j * .73).toFixed(2)}s;animation-duration:${7 + j % 8}s"></i>`).join('');
    const mark = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 4h22M1 7h22M2 20V7m20 0v13M1 20h5m12 0h5M5 20v-3a7 7 0 0 1 14 0v3M12 7v3M6 8l2 3m10-3-2 3M2 14h3m14 0h3"/></svg>';
    const sages = Object.keys(AQ.SAGE_META);
    el.innerHTML = `<div class="vista"></div><div class="veil"></div><div class="motes" aria-hidden="true">${motes}</div>
      <header class="pv-top"><div class="pv-brand">${mark}<div><span>Project Value</span><a href="https://thephoenixboat.github.io/DragonCraft615.github.io/" style="display:block;padding:4px 0;font:600 12px/1.3 system-ui;text-transform:none;letter-spacing:0;color:inherit">← Phoenix Boat home</a></div></div><div class="spacer"></div>
        <button class="pv-quiet" id="r-about">About</button><a class="pv-quiet" href="archive/index.html">The Archive</a></header>
      <div class="pv-cover">
        <span class="pv-eyebrow pv-place">Three games <b>◆</b> One question</span>
        <h1>The Aqueduct<br><em>of Troas</em></h1>
        <p class="tag">Can you deliver a successful capital project?</p>
        <div class="pv-actions">
          <button class="pv-gold" id="r-demo">Start here · the 90-second demo <span aria-hidden="true">→</span></button>
          <button class="pv-outline" id="r-trailer"><span class="play" aria-hidden="true">▶</span>Watch the trailer · 30s</button>
        </div>
        <nav class="pv-games" aria-label="The three games">
          <button class="pv-card" id="r-full"><span class="n">I</span><b>Troas, AD 130</b><span>Game I · 15 min · five sages</span></button>
          <a class="pv-card" id="r-pliny" href="pliny/index.html"><span class="n">II</span><b>Pliny’s Letters</b><span>Game II · 8 min · AD 110</span></a>
          <a class="pv-card" id="r-stardust" href="stardust/index.html"><span class="n">III</span><b>The Capex Fire Drill</b><span>Game III · 10 min · today</span></a>
        </nav>
      </div>
      <footer class="pv-foot"><div class="pv-rule"><span class="pv-eyebrow">The five sages</span></div>
        <div class="pv-faces">${sages.map((n, j) => `<button data-sage="${j}" aria-label="${n} · ${AQ.SAGE_META[n].verb}"><span class="pv-coin" style="background-image:url('${AQ.SAGE_META[n].img}')"></span><span>${n}<small>${AQ.SAGE_META[n].verb}</small></span></button>`).join('')}</div>
        <p class="pv-note">No sign-up · no tracking · works offline</p></footer>`;
    document.body.appendChild(el); document.body.classList.add('splashing');
    const leave = f => { el.classList.add('out'); document.body.classList.remove('splashing'); setTimeout(() => el.remove(), 500); f(); };
    el.querySelector('#r-full').onclick = e => { e.stopPropagation(); leave(next); };
    el.querySelector('#r-demo').onclick = e => { e.stopPropagation(); leave(() => AQ.demo.start(next, () => epilogue({ fromDemo: true }))); };
    el.querySelector('#r-trailer').onclick = e => { e.stopPropagation(); trailer(); };
    el.querySelector('#r-about').onclick = e => { e.stopPropagation(); about(); };
    el.querySelectorAll('.pv-faces button').forEach(b => { b.onclick = () => profile(+b.dataset.sage); });
    /* A small panel per sage: what it does and where you meet it. */
    function panel(label, html, back) {
      const v = document.createElement('div'); v.className = 'aboutbox'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', label);
      v.innerHTML = `<div class="apanel"><button class="x" aria-label="Close">\u00d7</button>${html}</div>`;
      document.body.appendChild(v);
      const close = () => { v.remove(); document.removeEventListener('keydown', k); if (back) back.focus(); };
      const k = e => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', k); v.querySelector('.x').onclick = close; v.onclick = e => { if (e.target === v) close(); };
      v.querySelector('.x').focus();
      return { v, close };
    }
    function profile(j) {
      const n = sages[j], m = AQ.SAGE_META[n];
      const p = panel(n, `<div class="eyebrow">The five sages · ${['I', 'II', 'III', 'IV', 'V'][j]}</div><h2>${n}</h2>
        <div class="statue" style="background-image:url('${m.img}')">${m.verb}</div><p>${m.desc}. In Troas, ${n} leads level ${j + 1} of 5; in Pliny’s Letters, all five advise at once.</p>
        <div class="pv-actions"><button class="pv-outline" id="sage-next">Next sage →</button></div>`, el.querySelector(`.pv-faces [data-sage="${j}"]`));
      p.v.querySelector('#sage-next').onclick = () => { p.close(); profile((j + 1) % sages.length); };
    }
    function about() {
      panel('About Project Value', `<div class="eyebrow">About</div><h2>Project Value</h2>
        <p>An independent, non-commercial educational platform about capital investment, industrial programme performance, leadership and AI-assisted decision-making. It isn’t affiliated with, or endorsed by, any company. Share it freely.</p>
        <p><strong>Three experiences.</strong> <em>Troas</em> (AD 130): one aqueduct, five AI sages, front end to commissioning. <em>Pliny’s Letters</em> (AD 110): a portfolio of failing projects, all five sages at once. <em>The Capex Fire Drill</em> (today): a fictional train-maker must cut £120m of capex by 11:00.</p>
        <p><strong>How the AI works here.</strong> The sages are a simulation: live Monte Carlo maths plus scripted reasoning, not a large language model. They show how AI-enabled programme management <em>could</em> work, including how it goes wrong. Analysis can increasingly be delegated. Accountability for decisions cannot.</p>
        <p><strong>History and fiction.</strong> Herodes Atticus’s aqueduct, Hadrian’s grant, Pliny’s letters to Trajan and the Saldae tunnel are documented history; the sums are as recorded. Options, dialogue and outcomes are invented for teaching. Modern companies, people and figures are fictional. Real-world examples come from the public record.</p>
        <p class="mono small">Built as static web pages: no cookies, no analytics, no third-party requests. Fonts: EB Garamond and JetBrains Mono (SIL Open Font Licence).</p>`, el.querySelector('#r-about'));
    }
    el.querySelector('#r-demo').focus();
    /* The trailer: full-screen player over the splash. When it ends, offer the demo (as its end card does) or the full game. */
    function trailer() {
      const v = document.createElement('div'); v.className = 'trailerbox'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Trailer');
      v.innerHTML = `<video src="assets/video/trailer.mp4?v=3" poster="assets/video/trailer_poster.jpg?v=3" controls playsinline autoplay preload="auto"></video>
        <button class="x" aria-label="Close trailer">\u00d7</button>
        <div class="trailerend" hidden><button class="route" id="t-demo"><span class="mono">Executive demo \u00b7 90 seconds</span><b>Make the call</b></button>
          <button class="route" id="t-full"><span class="mono">Full experience \u00b7 about 15 minutes</span><b>Five sages, one aqueduct</b></button>
          <button class="chip" id="t-again">\u21BA Watch again</button></div>`;
      document.body.appendChild(v);
      const vid = v.querySelector('video'), end = v.querySelector('.trailerend');
      const close = () => { vid.pause(); v.remove(); document.removeEventListener('keydown', esc); el.querySelector('#r-trailer').focus(); };
      const esc = e => { if (e.key === 'Escape') close(); };
      document.addEventListener('keydown', esc);
      v.querySelector('.x').onclick = close;
      vid.onended = () => { vid.controls = false; end.hidden = false; v.querySelector('#t-demo').focus(); };
      vid.onplay = () => { end.hidden = true; vid.controls = true; };
      v.querySelector('#t-again').onclick = () => { vid.currentTime = 0; vid.play(); };
      v.querySelector('#t-demo').onclick = () => { close(); el.querySelector('#r-demo').click(); };
      v.querySelector('#t-full').onclick = () => { close(); el.querySelector('#r-full').click(); };
      const p = vid.play(); if (p && p.catch) p.catch(() => {});
    }
  }
  splash(() => {
  AQ.snapshot(s, 'start');
  AQ.ui.hud(s); AQ.ui.tiles(s);
  AQ.$('#chatbar').innerHTML = '';
  AQ.ui.hero({ img: 'assets/img/pantheon_oculus.jpg', title: 'Every great project is a bet on value.',
    body: 'AD 130. You are Herodes Atticus. Hadrian has given you three million drachmae to bring water to Alexandria Troas. History says you will spend seven.',
    extra: AQ.ui.historyPanel() + '<p class="verb">This time you have five sages. They advise. You decide.</p><p class="mono" style="font-size:.75rem;opacity:.8">≈ 15 minutes · 11 decisions · tap the chat bar to ask your sage</p>', button: 'Begin' },
    () => playLevel(0));
  });
})();
