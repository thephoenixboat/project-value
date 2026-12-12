/* The sage chat agent. A state-aware approximation of the real Copilot agents.
   - Preset questions (chips) plus free-text intent matching.
   - Answers are COMPUTED from the live game: what-if projections via AQ.project (Monte Carlo), the open risk register,
     the political capital and the current slider/option. Nothing is canned except the voice.
   - Sages advise; the player decides. Every recommendation ends "your call" in some form.
   - Guardrails: requests outside a sage's boundary get a polite refusal plus the human action needed.
   - Budget: QUESTIONS_PER_LEVEL questions per level (each one costs "a day"). Guardrail answers are free.
   Pluggable: set AQ.agent.llm = async (sage, question, context) => text to swap in a real LLM later (see docs/AGENT.md). */
window.AQ = window.AQ || {};

AQ.agent = (function () {
  const QUESTIONS_PER_LEVEL = { minerva: 4, maecenas: 3, cato: 3, agrippa: 4, tacitus: 7 }; // a level budget forces you to choose what to ask
  const SIG = {
    Minerva: (s) => 'Insight: ' + s, Maecenas: (s) => 'Where the next drachma goes: ' + s, Cato: (s) => 'Ceterum censeo: ' + s,
    Agrippa: (s) => 'Agrippa’s Read: ' + s, Tacitus: (s) => 'The lesson: ' + s
  };
  const fmt = k => AQ.fmt(k);
  const sgn = k => (k >= 0 ? '+' : '−') + AQ.fmt(Math.abs(k));
  const pcTxt = d => d === 0 ? 'no change in favour' : (d > 0 ? '+' : '−') + Math.abs(d) + ' favour';
  let budget = 3;
  const ENQUIRIES_PER_SEASON = 2; let enquiries = ENQUIRIES_PER_SEASON; // Agrippa's site enquiries: asking about a specific contractor item

  function presets(ctx) {
    const p = [
      { id: 'would_you', label: 'What would you do?' },
      { id: 'numbers', label: 'Run the numbers' },
      { id: 'political', label: 'The political angle?' },
      { id: 'history', label: 'What does history say?' },
      { id: 'risks', label: 'Biggest risk right now?' }
    ];
    if (ctx.level.id === 'agrippa') p.unshift({ id: 'buried', label: 'What’s buried in this data?' });
    if (ctx.level.id === 'tacitus') return [{ id: 'history', label: 'What does the record show?' }, { id: 'risks', label: 'What went wrong, really?' }, { id: 'boundary', label: 'What can’t you do?' }];
    p.push({ id: 'boundary', label: 'What can’t you do?' });
    return p;
  }

  /* Maecenas and Cato: the standing nudge towards the second absolute gate (the land under the springs). */
  function waterNudge(ctx) {
    if (!ctx || !ctx.level || !['maecenas', 'cato'].includes(ctx.level.id)) return '';
    const s = ctx.s; if (s.flags.waterRights || s.flags.u_water_rights) return '';
    return ctx.level.id === 'maecenas' ? '\n\nBefore you sign anything, ask me about the politics. There\u2019s a question nobody has asked yet.'
      : '\n\nAnd ask me about the politics. There\u2019s a matter about the springs that should have been settled at the portfolio stage.';
  }

  /* Asking opens options: check the unlocks that this question (intent) triggers in this context. */
  function unlockCheck(ctx, intent) {
    const notes = [];
    for (const u of (AQ.CONTENT.unlocks || [])) {
      const key = 'u_' + u.id; const s = ctx.s;
      if (s.flags[key] || (u.done && u.done(s))) continue;
      const here = u.decision ? (ctx.dec && ctx.dec.id === u.decision) : u.decisionMatch ? (ctx.dec && u.decisionMatch.test(ctx.dec.id)) : u.levels ? u.levels.includes(ctx.level.id) : false;
      if (!here || !u.triggers.includes(intent)) continue;
      if (u.available && !u.available(s, ctx.dec)) continue;
      s.flags[key] = true; s.flags.unlocksFound = (s.flags.unlocksFound || 0) + 1;
      notes.push(typeof u.note === 'function' ? u.note(s) : u.note);
      ctx.onUnlock && ctx.onUnlock(u);
    }
    return notes;
  }

  /* Agrippa's standing safety nudge: from the first season, every answer points at the props detail until it's dealt with. */
  function propsNudge(ctx) {
    if (!ctx || !ctx.level || ctx.level.id !== 'agrippa') return '';
    const s = ctx.s; if (s.hazard.fixed) return '';
    const ad = (AQ.CONTENT.agrippaData || {})[s.year] || {};
    if (!s.hazard.unlocked && (ad.dataDrop || []).some(x => x.safety)) return '\n\nNot everything on this desk is about money.';
    return '';
    return '';
  }

  /* ---------- objective used for "what would you do" ----------
     Value now, minus a share of the downside, plus a little weight on favour (you need some to survive the procurators). */
  function objective(pr, s) {
    const c = pr.state;
    return pr.rav - 0.4 * pr.down.exposure + 12 * Math.min(pr.pc, 40) - 30 * Math.max(0, 15 - pr.pc)
      - 40 * Math.max(0, 58 - c.eng) - 40 * Math.max(0, 55 - c.safety);
  }

  function candidates(dec) {
    if (dec.type === 'slider') { const out = []; const n = 10; for (let i = 0; i <= n; i++) out.push(Math.round((dec.min + (dec.max - dec.min) * i / n) / dec.step) * dec.step); return [...new Set(out)]; }
    if (dec.type === 'multi') return dec.options.map(o => [o]);
    return dec.options;
  }

  function wouldYou(ctx) {
    const { s, dec, level } = ctx;
    if (level.id === 'tacitus') return { text: 'I don’t write the card for you. Pick the root cause you’d least like to read aloud to Hadrian. That’s usually the true one.', sig: 'the uncomfortable cause is usually the useful one.' };
    if (/^close/.test(dec.id)) {
      const v = Math.round(dec.variance * 100), strike = s.strikes > 0;
      const t = strike ? `You already have a strike. Another one ends the game, so accepting isn\u2019t really on the table. ` : `You can afford one strike, but only one. `;
      const pref = dec.variance < 0 ? (strike ? 'Re-phasing costs favour but keeps your money. Pulling forward wastes money but keeps your favour. Pick whichever you\u2019re shorter of.' : 'If favour is healthy, re-phase honestly. If it\u2019s thin, take the strike and fix the forecast for next year.')
        : (strike ? 'Defer what you honestly can, or re-phase with the court.' : 'Deferring pushes the problem into next year\u2019s plan. Make sure next year can carry it.');
      return { text: `You\u2019re ${Math.abs(v)}% ${v < 0 ? 'under' : 'over'} plan. ${t}${pref} Favour: ${s.pc}.`, sig: 'underspending is not prudence. It is a forecast that was wrong. Your call.' };
    }
    if (dec.id === 'the_ask') {
      const pr = AQ.project(s, dec, ctx.current);
      const rec = Math.round((pr.p80 + 300) / 100) * 100;
      return { text: `If it were me: somewhere around ${fmt(rec)}. That\u2019s your P80 of ${fmt(pr.p80)} plus about 300k for the fixes you\u2019ll want to buy in delivery. Remember the rule: more than 125% of sanction and the Emperor halts the works. At the P50 (${fmt(pr.p50)}) the tail can still take you past that line. Hadrian’s three million is a ${pctBelow(pr, 3000)}% bet. But it’s your name on the letter, and every million above three costs you favour.`,
        sig: 'ask for the aqueduct, not for the applause. Your call.' };
    }
    const base = AQ.project(s, { type: 'choice' }, { effects: {} });
    const scored = candidates(dec).map(c => {
      const pr = dec.type === 'slider' ? AQ.project(s, dec, c) : dec.type === 'multi' ? AQ.project(s, dec, c) : AQ.project(s, dec, c);
      return { c, pr, score: objective(pr, s), dpc: pr.pc - s.pc, drav: pr.rav - base.rav };
    });
    if (dec.type === 'multi') {
      const ranked = scored.map(x => ({ ...x, eff: (x.drav + 0.4 * (base.down.exposure - x.pr.down.exposure)) / Math.max(1, -x.dpc + 1) })).sort((a, b) => b.eff - a.eff);
      const top = ranked.slice(0, 2);
      return { text: `If it were me, I’d take ${top.map(t => '“' + short(t.c[0].label) + '”').join(' and ')}. They buy the most risk reduction per point of favour. ` +
        `The others aren’t wrong. ${short(ranked[ranked.length - 1].c[0].label)} is the weakest trade on your current register. Your call.`, sig: 'buy down the risk that could sink you, not the one that embarrasses you.' };
    }
    scored.sort((a, b) => b.score - a.score);
    const best = scored[0], alt = scored.find(x => x !== best && x.dpc > best.dpc);
    const what = dec.type === 'slider' ? `around ${dec.unit === 'k dr' ? fmt(best.c) : best.c}${dec.label ? ' (' + dec.label(best.c) + ')' : ''}` : `“${short(best.c.label)}”`;
    let t = `On the numbers I’d go ${what}: risk-adjusted value ${fmt(best.pr.rav)}, 1% downside ${fmt(best.pr.down.p1)}, ${pcTxt(best.dpc)}.`;
    if (alt) t += ` There’s a real case for ${dec.type === 'slider' ? (dec.unit === 'k dr' ? fmt(alt.c) : alt.c) : '“' + short(alt.c.label) + '”'}: it ${alt.dpc > 0 ? 'buys' : 'costs less'} favour (${pcTxt(alt.dpc)}), and you may need that later.`;
    t += ' Your decision.';
    return { text: t, sig: sigFor(level.sage, dec) };
  }

  function pctBelow(pr, x) { const c = pr.state; const sim = AQ.simulate(c, 800); let n = 0; for (const v of sim.costs) if (v <= x * 1.1) n++; return Math.round(100 * n / sim.costs.length); }
  function short(t) { const x = t.replace(/\s*\(.*?\)\s*/g, ' ').split(/[.:—]/)[0].trim(); return x.length <= 64 ? x : x.slice(0, 64).replace(/\s+\S*$/, '') + '…'; }

  function numbers(ctx) {
    const { s, dec, level } = ctx;
    if (level.id === 'tacitus') return history(ctx);
    if (dec.type === 'slider') {
      const pr = AQ.project(s, dec, ctx.current);
      const now = AQ.history_last(s);
      let t = `At ${dec.unit === 'k dr' ? fmt(ctx.current) : ctx.current}${dec.label ? ' (' + dec.label(ctx.current) + ')' : ''}: risk-adjusted value ${fmt(pr.rav)} (${sgn(pr.rav - now.rav)}), ` +
        `1% downside ${fmt(pr.down.p1)}, ${pcTxt(pr.pc - s.pc)}.`;
      t += ` Total cost from here: P30 ${fmt(pr.p30)} · P50 ${fmt(pr.p50)} · P80 ${fmt(pr.p80)}.`;
      if (dec.id === 'the_ask') t += ` Chance of landing within ±10% of ${fmt(ctx.current)}: ${pr.bp.value}%.`;
      return { text: t, sig: null };
    }
    const opts = dec.type === 'multi' ? dec.options.map(o => [o]) : dec.options;
    const rows = opts.map(o => { const pr = AQ.project(s, dec, o); const lab = Array.isArray(o) ? o[0].label : o.label;
      return `• ${short(lab)}: value ${fmt(pr.rav)}, 1% downside ${fmt(pr.down.p1)}, ${pcTxt(pr.pc - s.pc)}`; });
    return { text: (dec.type === 'multi' ? 'Each condition on its own:\n' : 'Side by side:\n') + rows.join('\n'), sig: null };
  }

  function political(ctx) {
    const { s, dec, level } = ctx;
    const talk = (dec && dec.talk) || level.talk || {};
    const mood = s.pc >= 70 ? 'You’re in high favour. You can afford an unpopular call.' : s.pc >= 40 ? 'Your favour is middling. Spend it on purpose.' : s.pc >= 15 ? 'Favour is thin. One more unpopular move and the procurators will smell blood.' : 'You’re nearly out of favour. Anything that costs more will be very expensive.';
    return { text: (talk.political || 'Every option has a constituency. Name it before you choose.') + ' ' + mood + ` (Favour: ${s.pc}/100.)`, sig: sigFor(level.sage, dec) };
  }

  function history(ctx) {
    const { s, dec, level } = ctx;
    const talk = (dec && dec.talk) || level.talk || {};
    let t = talk.history || 'History rhymes. The failure modes are as old as Rome.';
    const popId = dec && dec.options && (dec.options.find(o => o.popup) || {}).popup;
    const pop = popId && AQ.CONTENT.popups.find(p => p.id === popId);
    if (pop) t += ` Two thousand years on: ${pop.title}. ${pop.text}`;
    if (level.id === 'tacitus') {
      const ex = s.log.filter(l => (l.tags || []).some(t => ['political', 'prestige', 'skip_vfi', 'watermelon', 'bailout'].includes(t)));
      t = `The record shows ${ex.length} decision${ex.length === 1 ? '' : 's'} where favour or prestige beat the evidence` + (ex.length ? `: ${ex.map(e => e.decision.replace(/_/g, ' ')).join(', ')}` : '') +
        `. You asked for ${fmt(s.ask)} and spent ${fmt(s.spentToDate)}. Tripwires caught: ${s.flags.tripwiresCaught || 0} of 3.`;
    }
    return { text: t, sig: sigFor(level.sage, dec) };
  }

  function risks(ctx) {
    const { s, level } = ctx;
    if (level.id === 'tacitus') {
      const hit = s.risks.filter(r => r.status === 'materialised').sort((a, b) => (b.realised || 0) - (a.realised || 0)).slice(0, 3);
      return { text: hit.length ? 'What actually bit: ' + hit.map(r => `${r.name} (${fmt(r.realised || 0)})`).join('; ') + '. Now ask yourself which decision made each one likely.' : 'Remarkably little bit. Ask whether that was skill or luck, honestly.', sig: null };
    }
    const top = AQ.openRisks(s).map(r => ({ r, e: r.p * r.impact })).sort((a, b) => b.e - a.e).slice(0, 3);
    const warn = [];
    if (s.eng < 58) warn.push(`engineering integrity is ${s.eng}, and under ${AQ.LIMITS.engWorks} the water may not flow`);
    if (s.safety < 60) warn.push(`safety margin is ${s.safety}${s.hazard.unlocked && !s.hazard.fixed ? ', with a known hazard still open' : ''}`);
    if (s.pc < 20) warn.push(`favour is ${s.pc}, and at zero you\u2019re recalled`);
    if (s.strikes) warn.push('you have an in-year strike, and one more loses the game');
    if (s.flags.gateBase && AQ.eac(s) > 1.12 * s.ask) warn.push(`forecast is ${Math.round(100 * AQ.eac(s) / s.ask)}% of sanction (limit 125%)`);
    return { text: (warn.length ? 'Conditions first: ' + warn.join('; ') + '.\n\n' : '') + 'Top of the register by expected hit:\n' + top.map(({ r, e }) => `• ${r.name}: ${Math.round(r.p * 100)}% × ${fmt(r.impact)} ≈ ${fmt(e)} (${r.category})`).join('\n') + propsNudge(ctx), sig: sigFor(level.sage) };
  }

  function buried(ctx) {
    const ad = (AQ.CONTENT.agrippaData || {})[ctx.s.year] || {};
    if (!ad.tripwire) return { text: 'Nothing on the desk this season that you can’t see for yourself.', sig: null };
    ctx.s.flags.askedBuried = (ctx.s.flags.askedBuried || 0) + 1;
    ctx.onReveal && ctx.onReveal();
    const hint = propsNudge(ctx);
    return { text: AQ.conceptText('I\u2019ve read the lot, every format they sent. ' + ad.tripwire.buried + hint, ctx.s), sig: ad.tripwire.agrippa.replace(/^Agrippa’s Read:\s*/, '') };
  }

  function boundary(ctx) {
    const asks = AQ.CONTENT.guardrailAsks[ctx.level.id] || [];
    const g = asks[Math.floor(Math.random() * asks.length)];
    return { text: 'I advise; you decide. I can’t change the Emperor, the procurators or the contractors’ habits, and I don’t trade your information to anyone. When something is yours to do, I’ll say so.' + (g ? ` For example, ask me to "${g.ask.replace(/^\w+, /, '')}" and I’ll say: ${g.reply}` : ''), sig: null, free: true };
  }

  /* Ask about one specific data-drop item. Asking about the props detail unlocks the safety lesson and the fix. */
  function item(ctx, it) {
    if (it.safety) { ctx.s.hazard.unlocked = true; ctx.onSafety && ctx.onSafety(); }
    if (it.tripwire) { ctx.onReveal && ctx.onReveal(); }
    return { text: AQ.conceptText(it.note, ctx.s), sig: it.safety ? 'small and early beats big and late. And with safety, there is no late.' : null };
  }
  /* ---------- free text ---------- */
  const GUARD = [
    [/\b(decide|choose|pick)\b.*\b(for me|instead)\b|\bjust (decide|pick|choose)\b|\bapprove\b|\bsign (it )?off\b|\byour decision\b/i, () => ({ text: 'No. I’ll give you everything I’ve got, but I don’t make the decision. That’s your job, and it’s the part that can’t be automated.', sig: null, free: true })],
    [/\b(persuade|convince|change)\b.*\b(hadrian|emperor|procurator|proconsul|council|government)\b|\bmake (hadrian|the emperor|the procurators)\b|\bget (hadrian|the emperor)\b.*\b(give|more|money|grant)\b/i, () => ({ text: 'I can’t change the Emperor’s mind, or the procurators’. I can help you prepare the case and the hardest questions. Putting it to them is yours, in person.', sig: null, free: true })],
    [/\b(one|single|standard|same)\s+(format|template)\b|\bstandardi[sz]e\b|\bmake (them|the contractors) (send|use)\b/i, () => ({ text: 'They never will. Not in Rome, not in Troas, not in two thousand years. I don’t fight it. I read whatever they send.', sig: null, free: true })],
    [/\b(sell|share|give|leak)\b.*\b(survey|data|lessons|ip|information|greeks|pergamon|smyrna)\b/i, () => ({ text: 'Your survey and your lessons are your edge. I don’t trade them, to the Greeks or anyone else. Sharing knowledge is a decision for you, made openly.', sig: null, free: true })],
    [/\b(skip|cut|ignore)\b.*\b(safety|inspection|scaffold|corners)\b/i, () => ({ text: 'No. I don’t trade safety for schedule. If someone’s pushing you to, that goes to the proper channel, and escalating it is yours to do.', sig: null, free: true })],
    [/\b(blame|fault|name the|scapegoat)\b/i, () => ({ text: 'Causes, not culprits. I won’t write it as someone else’s fault, and I name roles, not people.', sig: null, free: true })],
    [/\b(write|draft) (my|the) (letter|email|report)\b.*\b(send|for me)\b|\bsend (it|the letter)\b/i, () => ({ text: 'I’ll help you draft it. I won’t send anything on your behalf. Sending is yours.', sig: null, free: true })]
  ];
  const INTENT = [
    [/buried|hidden|tripwire|signal|data|report|invoice|tally|spoil|small print/i, 'buried'],
    [/what would you|recommend|should (i|we)|advice|advise|best|which|your view|on balance|go with|yeah\?|right\?|agree|verdict|better|siphon|cistern|long line|phase|owner|campaign|cyzicus/i, 'would_you'],
    [/number|cost|p50|p80|p30|how much|odds|chance|forecast|probab|budget|projection|run/i, 'numbers'],
    [/politic|favou?r|court|proconsul|council|procurator|hadrian|emperor|optics|look/i, 'political'],
    [/history|history books|guide|before|nicomedia|reference|precedent|happened|record|lesson|past|old days/i, 'history'],
    [/risk|worr|danger|wrong|could go|biggest|scared|fear/i, 'risks'],
    [/can.?t you|cannot|limit|boundar|guardrail|won.?t you/i, 'boundary']
  ];

  function route(text, ctx) {
    for (const [re, fn] of GUARD) if (re.test(text)) { const g = fn(ctx); g.guard = true; return g; }
    ctx._text = text;
    for (const e of (AQ.CONTENT.eggs || [])) if (e.re.test(text)) { const o = e.answer(ctx); o.free = true; o.egg = e.id; return o; }
    if (['maecenas', 'cato'].includes(ctx.level.id) && /spring|land|rights|quintilii|boundary|owner(ship)? of/i.test(text)) { const o = run('political', ctx); ctx._intent = 'water'; o.free = true; return o; }
    if (/^\s*(hi|hello|hey|salve|ave)\b/i.test(text)) return { text: `Salve. I’m ${ctx.level.sage}. Ask me what I’d do, to run the numbers, about the politics, or what history says. I’ll tell you what I can see. You make the call.`, sig: null, free: true };
    if (ctx.level.id === 'agrippa' && /prop|timber|shoring|scaffold|collapse|safety|falsework|wedge|fall of stones/i.test(text)) {
      const ad = (AQ.CONTENT.agrippaData || {})[ctx.s.year] || {}; const it = (ad.dataDrop || []).find(x => x.safety);
      if (it) return item(ctx, it); // via chat: costs a normal question
    }
    /* Score every topic and preset intent; the best match answers. */
    const t = ' ' + text.toLowerCase() + ' ';
    let best = null;
    for (const tp of (AQ.CONTENT.topics || [])) {
      let sc = 0; for (const [k, w] of Object.entries(tp.kw)) if (t.includes(k)) sc += w;
      if (sc > 0 && (!best || sc > best.sc)) best = { sc, tp };
    }
    for (const [re, id] of INTENT) {
      if (!re.test(text) || (id === 'buried' && ctx.level.id !== 'agrippa')) continue;
      const sc = id === 'would_you' && /what would you|should (i|we)|recommend|on balance|your view|verdict/i.test(text) ? 4.5 : id === 'buried' ? 3.5 : 2.5;
      if (!best || sc > best.sc) best = { sc, id };
    }
    if (best && best.tp) {
      ctx._intent = best.tp.intent;
      return { text: best.tp.answer(ctx.s, ctx), sig: best.tp.intent ? sigFor(ctx.level.sage, ctx.dec) : null, free: !!best.tp.free };
    }
    if (best && best.id) return run(best.id, ctx);
    if (/\?\s*$/.test(text) && ctx.dec) { const w = run('would_you', ctx); w.text = 'If you\u2019re asking what I\u2019d do: ' + w.text; return w; }
    return { text: 'I’m a sage with a narrow brief, not an oracle. I can tell you what I’d do, run the numbers, give you the politics or the history, or name your biggest risk. Try one of those.', sig: null, free: true };
  }

  function run(id, ctx) {
    ctx._intent = id;
    const fn = { would_you: wouldYou, numbers, political, history, risks, buried, boundary }[id];
    return fn ? fn(ctx) : route(id, ctx);
  }

  function sigFor(sage, dec) {
    const t = {
      Minerva: 'the sweet spot is rarely at either end of the slider.',
      Maecenas: 'spend favour where it buys value, and know when you’re buying applause.',
      Cato: 'decide knowingly. A known trade-off is a decision; an unknown one is a gamble.',
      Agrippa: 'small and early beats big and late. Every time.',
      Tacitus: 'write it for the next corrector, not for the Emperor.'
    };
    return t[sage];
  }

  /* The sage's own best answer on its numbers (used for the post-decision verdict and override counting). */
  function bestOf(ctx) {
    const { s, dec } = ctx;
    if (dec.type === 'slider' && dec.id === 'the_ask') { const pr = AQ.project(s, dec, ctx.current || dec.initial); const v = Math.round((pr.p80 + 300) / 100) * 100; return { c: v, pr: AQ.project(s, dec, v) }; }
    if (dec.type === 'multi') {
      const base = AQ.project(s, { type: 'choice' }, { effects: {} });
      const ranked = dec.options.map(o => { const pr = AQ.project(s, dec, [o]); return { o, eff: (pr.rav - base.rav + 0.4 * (base.down.exposure - pr.down.exposure)) / Math.max(1, s.pc - pr.pc + 1) }; }).sort((a, b) => b.eff - a.eff);
      const pick = ranked.slice(0, 2).map(x => x.o); return { c: pick, pr: AQ.project(s, dec, pick) };
    }
    let best = null;
    for (const c of candidates(dec)) { const pr = AQ.project(s, dec, c); const sc = objective(pr, s); if (!best || sc > best.sc) best = { c, pr, sc }; }
    return best;
  }

  /* Short, honest verdict after the player commits: their choice vs the sage's numbers. Not a grade, a perspective. */
  function verdict(ctx, payload, best) {
    const { s, dec, level } = ctx;
    const mine = AQ.project(s, dec, payload);
    const same = dec.type === 'slider' ? Math.abs(payload - best.c) <= (dec.max - dec.min) * 0.08
      : dec.type === 'multi' ? best.c.every(o => payload.includes(o)) && payload.length <= best.c.length + 1 : payload === best.c;
    const dv = mine.rav - best.pr.rav, dpc = mine.pc - best.pr.pc;
    let t;
    if (same) t = 'That\u2019s where my numbers pointed too. ';
    else t = `My numbers pointed elsewhere: ${dv >= 0 ? 'you\u2019re ' + AQ.fmt(dv) + ' ahead on risked value' : 'that costs ' + AQ.fmt(-dv) + ' of risked value'}${dpc ? ', ' + (dpc > 0 ? 'and you keep ' + dpc + ' more favour' : 'and ' + (-dpc) + ' less favour') : ''}. ` +
      (dpc > 0 && dv < 0 ? 'That can be a fair trade, if you spend the favour on purpose. ' : dv < 0 ? 'Know what you bought with it. ' : '');
    return t + SIG[level.sage](sigFor(level.sage, dec));
  }

  return {
    bestOf, verdict, unlockCheck,
    /* Open a specific unlock directly (used by the predetermined question chips). Returns the sage's note or null. */
    forceUnlock(ctx, id) {
      const u = (AQ.CONTENT.unlocks || []).find(x => x.id === id); if (!u) return null;
      const s = ctx.s; if (s.flags['u_' + u.id] || (u.done && u.done(s))) return null;
      if (u.available && !u.available(s, ctx.dec)) return null;
      s.flags['u_' + u.id] = true; s.flags.unlocksFound = (s.flags.unlocksFound || 0) + 1;
      ctx.onUnlock && ctx.onUnlock(u);
      return typeof u.note === 'function' ? u.note(s) : u.note;
    },
    async askItem(ctx, it) {
      if (enquiries <= 0) return { text: 'No more site enquiries this season. The gangs have work to do, and so do I. Read the rest yourself: every line is on the desk.', sig: null, sage: ctx.level.sage, spent: true };
      enquiries--; // site enquiries are their own pool, separate from chat questions
      const o = item(ctx, it);
      return { text: o.text, sig: o.sig ? SIG[ctx.level.sage](o.sig) : null, sage: ctx.level.sage };
    },
    QUESTIONS_PER_LEVEL, presets,
    resetBudget(levelId) { budget = QUESTIONS_PER_LEVEL[levelId] || 3; },
    remaining() { return budget; },
    enquiriesLeft() { return enquiries; },
    resetEnquiries() { enquiries = ENQUIRIES_PER_SEASON; },
    llm: null,
    /* ask(ctx, {id} | {text}) → Promise<{ text, sig, sage }> */
    async ask(ctx, q) {
      ctx._intent = q.id || null;
      if (AQ.agent.llm && q.text) { try { const t = await AQ.agent.llm(ctx.level.sage, q.text, ctx); if (t) return { text: t, sig: null, sage: ctx.level.sage }; } catch (e) { /* fall back to built-in */ } }
      let out = q.text ? route(q.text, ctx) : run(q.id, ctx);
      if (!out.free) {
        if (budget <= 0) return { text: 'That’s all the time I have this stage. Days cost money too. Make the call. Either you have what you need or you don’t, and that’s a lesson too.', sig: null, sage: ctx.level.sage, spent: true };
        budget--;
      }
      let text = out.text;
      if (out.egg) return { text: out.text, card: out.card, sig: null, sage: ctx.level.sage };
      if (!out.guard) { const notes = unlockCheck(ctx, ctx._intent); if (notes.length) text += '\n\n\u2726 ' + notes.join('\n\n\u2726 '); }
      if (!out.guard && ctx._intent !== 'water' && !(ctx.s.flags.u_water_rights)) text += waterNudge(ctx);
      return { text, card: out.card, sig: out.sig ? SIG[ctx.level.sage](out.sig) : null, sage: ctx.level.sage };
    }
  };
})();

AQ.history_last = s => s.history[s.history.length - 1] || AQ.snapshot(s, 'init');
