/* Stardust Rail: UI. A team chat: the meeting, the news and your agents arguing, on a clock. */
(function () {
  const $ = q => document.querySelector(q), $$ = q => Array.from(document.querySelectorAll(q));
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const F = SD.fmtM;
  let s, busy = false, queue = [], ended = false;

  /* ---------- title ---------- */
  function title() {
    $('#app').innerHTML = `<section class="sdtitle">
      <div class="sdimg" style="background-image:url('../assets/img/steel_truss.jpg')"></div>
      <div class="sdtxt">
        <div class="eyebrow">Stardust Rail · Tuesday · 08:58 · a third game</div>
        <h1>The Capex Fire Drill</h1>
        <p class="sub">Same sages. Two thousand years later.</p>
        <p>You run the capital portfolio at <strong>Stardust Rail</strong>, which builds high-speed trains for governments and private operators. Cash flow has come in light. Not a disaster, but this year’s capex has to come down <strong>£120m (5%)</strong>, and the CFO wants the number <strong>by 11:00</strong>. Somehow nobody saw it coming.</p>
        <p>You’re in the meeting, half listening, half talking to <strong>Axi</strong>, your own agent. Axi pulls in Minerva, Maecenas, Cato, Agrippa and Tacitus. They’re brilliant. They argue. <strong>Some of what they tell you will be wrong.</strong></p>
        <p class="mono small">Don’t derail a programme. Don’t fall out in public with a government, a partner, a supplier or your own workforce. Don’t bust free cash flow. Every question costs six minutes; every call costs twelve.</p>
        <button class="next" id="go">Join the meeting →</button>
        <div class="others"><a class="chip" href="../index.html">← The Aqueduct of Troas</a> <a class="chip" href="../pliny/index.html">Pliny’s Letters</a></div>
      </div></section>`;
    $('#go').onclick = start;
  }

  SD._state = () => s; // read-only hook for tools/regress.py
  function start() {
    s = SD.newState(); ended = false; queue = []; busy = false;
    $('#app').innerHTML = `<div class="sdbar"><div><span class="mono ch"># capex-fire-drill</span><span class="mono clock" id="clock"></span></div>
        <button class="planbtn" id="planbtn" aria-label="Open your plan"><span class="mono">YOUR PLAN</span><b id="plantot"></b><span class="bar"><i id="planfill"></i></span><span class="pst mono" id="planst"></span></button></div>
      <div id="feed" aria-live="polite"></div>
      <div class="composer"><div class="sdchips" id="sdchips"></div>
        <form id="say" autocomplete="off"><input id="sayin" placeholder="Ask Axi anything…" aria-label="Message Axi"><button type="submit">Send</button></form></div>
      <div id="plan" role="dialog" aria-label="Your plan"><div class="pscrim"></div><div class="ppanel" id="ppanel"></div></div>`;
    $('#planbtn').onclick = openPlan;
    $('#plan .pscrim').onclick = closePlan;
    $('#say').onsubmit = e => { e.preventDefault(); const v = $('#sayin').value.trim(); if (v && !busy) { $('#sayin').value = ''; userSays(v); } };
    tick(1); bar(); chips();
  }

  /* ---------- feed ---------- */
  function avatar(who) { const W = SD.WHO[who]; return W && W.img ? `<img class="sdav" src="${W.img}" alt="">` : `<span class="sdav axi">Ax</span>`; }
  function post(m) {
    const el = document.createElement('div');
    if (m.kind === 'room') { el.className = 'fm room'; el.innerHTML = `<span class="mono">IN THE ROOM · ${esc(m.who)}</span>${esc(m.text)}`; }
    else if (m.kind === 'news') { el.className = 'fm news'; el.innerHTML = `<span class="mono">BREAKING · ${esc(m.who)}</span>${esc(m.text)}`; }
    else if (m.kind === 'dm') { el.className = 'fm dm'; el.innerHTML = `<span class="mono">DIRECT MESSAGE · ${esc(m.who)}</span>${esc(m.text)}`; }
    else if (m.kind === 'email') { el.className = 'fm email'; el.innerHTML = `<span class="mono">EMAIL · ${esc(m.who)}</span>${esc(m.text)}`; }
    else if (m.kind === 'me') { el.className = 'fm me'; el.textContent = m.text; }
    else if (m.kind === 'sys') { el.className = 'fm sys mono'; el.textContent = m.text; }
    else { const W = SD.WHO[m.who] || {}; el.className = 'fm agent' + (m.who === 'Axi' ? ' isaxi' : ''); el.innerHTML = `${avatar(m.who)}<div><span class="nm">${esc(m.who)} <em>${esc(W.role || '')}</em>${m.tag ? ` <span class="stag ${/Unverified|Opinion/.test(m.tag) ? 'warn' : /Correction/.test(m.tag) ? 'corr' : /checked|Fact|Evidence/.test(m.tag) ? 'fact' : ''}">${esc(m.tag)}</span>` : ''}</span><p>${esc(m.text)}</p></div>`; }
    $('#feed').appendChild(el); el.scrollIntoView({ block: 'end', behavior: 'smooth' });
  }
  /* Messages arrive one at a time, with a typing beat, so you watch the agents argue. */
  function setBusy(b) { busy = b; const c = $('#sdchips'); if (c) c.classList.toggle('busy', b); }
  function say(list, done) {
    setBusy(true); let i = 0;
    (function next() {
      if (i >= list.length) { setBusy(false); chips(); bar(); if (done) done(); return; }
      const m = list[i++];
      if (m.kind && m.kind !== 'agent') { post(m); return setTimeout(next, 250); }
      const ty = document.createElement('div'); ty.className = 'fm typing mono'; ty.textContent = `${m.who} is typing…`; $('#feed').appendChild(ty); ty.scrollIntoView({ block: 'end' });
      setTimeout(() => { ty.remove(); post(Object.assign({ kind: 'agent' }, m)); next(); }, Math.min(750, 220 + m.text.length * 2.5));
    })();
  }
  const ag = arr => arr.map(([who, text]) => ({ kind: 'agent', who, text }));

  /* ---------- the clock ---------- */
  /* Nothing left that fits before 11:00: Helen calls time rather than leaving the player stranded. */
  function timeUp() { if (ended) return; say([{ kind: 'room', who: 'Helen (CFO)', text: 'That’s time. I need the number now.' }], () => tick(120 - s.clock)); }
  function tick(mins) {
    s.clock = Math.min(120, s.clock + mins);
    $('#clock').innerHTML = 'TUE ' + SD.time(s.clock) + ` <span class="left">${120 - s.clock} min left</span>`;
    const due = SD.INJECTS.slice(s.fired).filter(x => x.t <= s.clock);
    const out = [];
    due.forEach(x => {
      s.fired++; if (x.flag) s.f[x.flag] = true;
      out.push({ kind: x.kind, who: x.who, text: x.text });
      if (x.ping) out.push({ kind: 'agent', who: x.ping.who, text: x.ping.text });
      if (x.offer === 'send') s.offerSend = !s.aiSent && !s.declinedSend;
      if (x.offer === 'priya') s.offerPriya = true;
    });
    if (s.clock >= 120 && !ended) { ended = true; s.locked = true; return say(out, () => setTimeout(reckoning, 600)); }
    if (out.length) say(out);
  }

  /* ---------- talking to Axi ---------- */
  const TURING = 'Real? I’m the agent you named after a nickname. Real enough to have read every contract this morning, and real enough to be wrong about some of them.';
  function route(text) {
    if (/are you (real|human|an? ai)|turing|are you a bot|sentient/i.test(text)) return { free: [['Axi', TURING]] };
    if (/^\s*(hi|hello|hey|morning)\b/i.test(text)) return { free: [['Axi', 'Morning. Coffee’s cold, the CFO isn’t. Where do you want to start?']] };
    if (/decide for me|you (decide|choose|pick)|just do it|make the call|your call|what would you do/i.test(text)) return { free: [['Axi', 'I can draft, model, check and argue. I can’t own the number, or the relationships. You can. If you want a view: verify every claim in the plan, keep Brightwell’s terms alone, and make your calls before 11:00. Still your call.']] };
    if (/how are we|status|total|where are we|summar|where.?s the plan/i.test(text)) return { free: [['Axi', statusLine()]] };
    const ALIAS = { andara: 'andara|minister|okafor|adaeze|ministry', velsland: 'velsland|aalto|pieter|director.?general|rail authority', kestrel: 'kestrel|ines|barros|northstar|jv partner', brightwell: 'brightwell|gareth|pryce|supplier', halden: 'halden|bev|marsh|convenor|union|works' };
    const call = /\b(call|ring|phone|speak to|talk to)\b/i.test(text) && Object.keys(ALIAS).find(k => new RegExp('\\b(' + ALIAS[k] + ')', 'i').test(text));
    if (call) return { call };
    const order = SD.TOPICS.filter(t => t.id !== 'overview').concat(SD.TOPICS.filter(t => t.id === 'overview'));
    const hits = order.filter(t => t.id !== 'overview' && !(t.needs && !s.f[t.needs]) && t.kw.test(text)).map(t => t.id);
    if (hits.length > 1) return { topics: hits.slice(0, 3) };
    if (hits.length) return { topic: hits[0] };
    const t = order.find(t => !(t.needs && !s.f[t.needs]) && t.kw.test(text));
    if (t) return { topic: t.id };
    return { free: [['Axi', 'I can pull in Minerva for options, Maecenas for money, Cato for contracts and governance, Agrippa for delivery and supplier data, or Tacitus for precedent. Try a programme by name: Andara, Northstar, Velsland, Halden, hydrogen, Brightwell.']] };
  }
  function statusLine() {
    const sel = SD.LEVERS.filter(l => s.sel[l.id]);
    const un = sel.filter(l => l.claim && !s.known[l.id]).length, needCall = sel.filter(l => l.call && !s.called[l.call]).length;
    return `Plan shows ${F(SD.claimedTotal(s))} against ${F(SD.TARGET)}. ${sel.length} levers selected${un ? `, ${un} unverified` : ''}${needCall ? `, ${needCall} needing a call you haven’t made` : ''}. Calls used: ${Object.keys(s.called).length} of ${SD.MAX_CALLS}. It’s ${SD.time(s.clock)}.`;
  }
  function userSays(text) { post({ kind: 'me', text }); act(route(text)); }
  function ask(id) { const t = SD.TOPICS.find(x => x.id === id); post({ kind: 'me', text: t.chip }); act({ topic: id }); }
  function act(r) {
    if (ended) return;
    if (r.free) return say(ag(r.free));
    if (r.call) return doCall(r.call);
    const topics = (r.topics || [r.topic]).map(id => SD.TOPICS.find(x => x.id === id));
    const left = 120 - s.clock;
    const runnable = topics.filter(t => !s.asked[t.id] || t.revealSelected || fresh(t));
    if (!runnable.length) return say(ag([['Axi', `We covered that at ${s.asked[topics[0].id]}, and nothing material has changed since. Scroll up, or ask me something new.`]]));
    const cost = runnable.reduce((a, t) => a + (t.min || SD.ASK_MIN), 0);
    if (cost > left) {
      if (left >= SD.ASK_MIN && runnable.length > 1) return say(ag([['Axi', `That would take about ${cost} minutes, and you have ${left}. Ask about one at a time.`]]));
      return say(ag([['Axi', `That would take about ${cost} minutes, and you have ${left}. Time to decide with what you have.`]]), timeUp);
    }
    runMany(runnable);
  }
  function fresh(t) { return t.refresh && s.f[t.refresh] && s.askedFlags[t.id] && !s.askedFlags[t.id][t.refresh]; }
  function runMany(list) {
    const t = list[0]; if (!t) return;
    const again = !!s.asked[t.id];
    s.asked[t.id] = SD.time(s.clock); s.askedFlags[t.id] = Object.assign({}, s.f);
    const msgs = ag(t.msgs(s)); msgs.forEach((m, i) => { const tg = (SD.TAGS[t.id] || [])[i]; if (tg) m.tag = tg; });
    (t.unlock || []).forEach(id => s.unlocked[id] = true);
    (t.reveal || []).forEach(id => s.known[id] = true);
    if (t.revealSelected) SD.LEVERS.filter(l => s.sel[l.id] && l.claim).forEach(l => s.known[l.id] = true);
    if (t.offer === 'axiPlan') s.offerAxiPlan = true;
    const newOpts = (t.unlock || []).map(id => SD.lever(id).label);
    if (newOpts.length) msgs.push({ kind: 'sys', text: '＋ Added to your plan tray: ' + newOpts.join('; ') });
    if ((t.reveal || []).length || t.revealSelected) msgs.push({ kind: 'sys', text: '✓ Plan updated with verified facts.' });
    if (again) msgs.unshift({ kind: 'sys', text: '↻ Revisiting ' + t.chip.replace(/\?$/, '') + ' in the light of the news.' });
    say(msgs, () => { tick(t.min || SD.ASK_MIN); if (list.length > 1 && !ended) setTimeout(() => runMany(list.slice(1)), 300); });
  }

  /* ---------- chips ---------- */
  function chips() {
    if (!$('#sdchips')) return;
    const c = [];
    if (s.offerSend) c.push(['send-yes', 'Send them, Axi', 'offer'], ['send-no', 'No. I’ll make the calls myself', 'offer']);
    if (s.offerAxiPlan && !s.axiPlanLoaded) c.push(['axiplan', 'Load Axi’s plan', 'offer']);
    if (s.offerPriya && !s.priya) { if (!s.asked.priya) c.push(['t:priya', 'Seneca: how do I handle Priya?', 'offer people']); Object.entries(SD.PRIYA).forEach(([k, v]) => c.push(['pri-' + k, v.label, 'offer people'])); }
    SD.TOPICS.filter(t => fresh(t)).forEach(t => c.push(['t:' + t.id, '↻ ' + t.chip.replace(/\?$/, '') + ': anything new?', 'offer']));
    if (SD.LEVERS.some(l => s.sel[l.id] && l.claim && !s.known[l.id])) c.push(['t:verify', '⚠ Check the unverified claims in my plan', 'offer']);
    if (Object.keys(s.called).length < SD.MAX_CALLS && !ended) c.push(['calls', '☎ Make a call', 'offer']);
    SD.TOPICS.filter(t => !(t.needs && !s.f[t.needs])).filter(t => (!s.asked[t.id] || t.revealSelected) && !(t.id === 'verify' && c.some(x => x[0] === 't:verify'))).slice(0, 5).forEach(t => c.push(['t:' + t.id, t.chip]));
    $('#sdchips').innerHTML = c.map(([id, l, k]) => `<button class="chip ${k || ''}" data-id="${id}">${esc(l)}</button>`).join('');
    $$('#sdchips .chip').forEach(b => b.onclick = () => { if (busy) return; const id = b.dataset.id;
      if (id === 'send-yes') { s.aiSent = true; s.offerSend = false; post({ kind: 'me', text: 'Send them, Axi.' }); say(ag([['Axi', 'Sent. Five tailored notes, out at ' + SD.time(s.clock) + '.'], ['Tacitus', 'A minister, a partner and a works convenor just learned about their programmes from a machine. I hope the notes were very good.'], ['Cato', 'For the record: I wouldn’t have.']])); }
      else if (id === 'send-no') { s.declinedSend = true; s.offerSend = false; post({ kind: 'me', text: 'No. I’ll make the calls myself.' }); say(ag([['Axi', 'Understood. Drafts are in your outbox if you want talking points. I don’t own those relationships. You do.']])); }
      else if (id === 'axiplan') { s.axiPlanLoaded = true; s.axiPlanAt = s.clock; ['andara_defer', 'hydrogen_pause', 'brightwell_terms'].forEach(x => { if (!s.sel[x]) SD.toggle(s, x); }); post({ kind: 'me', text: 'Load Axi’s plan.' });
        const un = ['andara_defer', 'hydrogen_pause', 'brightwell_terms'].filter(x => !s.known[x]).length;
        say(ag([['Axi', `Loaded: £145m on paper. ${un ? un + ' of its three claims are still unverified.' : 'Mind you, all three have been checked since, and none of them holds up.'}`], ['Cato', un ? 'On paper.' : 'Then why load it?']])); }
      else if (id === 'calls') openPlan(true);
      else if (id.startsWith('pri-')) answerPriya(id.slice(4));
      else ask(id.slice(2)); });
  }

  /* ---------- the plan drawer ---------- */
  function bar() {
    if (!$('#plantot')) return;
    const tot = SD.claimedTotal(s); $('#plantot').textContent = `${F(tot)} / ${F(SD.TARGET)}`;
    $('#planfill').style.width = Math.min(100, 100 * tot / SD.TARGET) + '%'; $('#planfill').className = tot >= SD.TARGET ? 'ok' : '';
    const sel = SD.LEVERS.filter(l => s.sel[l.id]), un = sel.filter(l => l.claim && !s.known[l.id]).length, nc = sel.filter(l => l.call && !s.called[l.call]).length;
    $('#planst').textContent = `${un ? un + ' unverified · ' : ''}${nc ? nc + ' need a call · ' : ''}☎ ${SD.MAX_CALLS - Object.keys(s.called).length} left`;
    if ($('#plan').classList.contains('open')) renderPlan();
  }
  function openPlan(toCalls) { renderPlan(); $('#plan').classList.add('open'); const f = toCalls ? $('#ppanel .callbtn:not([disabled])') : $('#ppanel .x'); if (f) f.focus(); if (toCalls) { const c = $('#ppanel .calls'); if (c) c.scrollIntoView(); } }
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && $('#plan') && $('#plan').classList.contains('open')) closePlan(); });
  function closePlan() { $('#plan').classList.remove('open'); const b = $('#planbtn'); if (b) b.focus(); }
  function renderPlan() {
    const progs = Object.keys(SD.PROGS).concat(['supply']);
    const lv = p => SD.LEVERS.filter(l => (l.prog || 'supply') === p && SD.visible(s, l));
    const callsLeft = SD.MAX_CALLS - Object.keys(s.called).length;
    const selL = SD.LEVERS.filter(l => s.sel[l.id]), amt = l => SD.valid(s, l) ? l.save + (l.fcf || 0) - SD.shown(s, l).oneOff : 0;
    const vTot = selL.filter(l => !l.claim || s.known[l.id]).filter(l => !l.call).reduce((a, l) => a + amt(l), 0);
    const uTot = selL.filter(l => l.claim && !s.known[l.id]).reduce((a, l) => a + amt(l), 0);
    const cTot = selL.filter(l => l.call).reduce((a, l) => a + (SD.valid(s, l) ? amt(l) : 0), 0), cPend = selL.filter(l => l.call && !SD.valid(s, l)).reduce((a, l) => a + l.save, 0);
    const capexSel = selL.filter(l => SD.valid(s, l)).reduce((a, l) => a + l.save, 0);
    $('#ppanel').innerHTML = `<div class="phead"><div><span class="eyebrow">Your plan · ${SD.time(s.clock)} · ${120 - s.clock} min left${s.locked ? ' · LOCKED' : ''}</span><b>${F(SD.claimedTotal(s))}</b> <span class="mono small">in-year cash, as shown · target ${F(SD.TARGET)}</span></div><button class="x" aria-label="Close plan">×</button></div>
      <div class="psplit mono"><span class="ok">✓ Verified ${F(vTot)}</span><span class="un">⚠ Unverified claims ${F(uTot)}</span><span class="ct">☎ Agreed in principle ${F(cTot)}${cPend ? ` · awaiting a call ${F(cPend)}` : ''}</span><span>Capex cut ${F(capexSel)} of ${F(SD.TARGET)}</span></div>
      <p class="mono small">Unverified figures are what an agent <em>claimed</em>. Penalties you haven’t found aren’t in them. Options marked ↔ replace each other.</p>
      ${progs.map(p => lv(p).length ? `<div class="pgroup"><div class="eyebrow">${esc(p === 'supply' ? 'Supply chain' : SD.PROGS[p].name)}</div>${lv(p).map(l => { const sh = SD.shown(s, l), ok = SD.valid(s, l);
        return `<button class="lv ${s.sel[l.id] ? 'on' : ''}" data-id="${l.id}" role="checkbox" aria-checked="${!!s.sel[l.id]}"><span class="ck">${s.sel[l.id] ? '☑' : '☐'}</span><span class="lt">${esc(l.label)}
          <span class="lm mono"><span class="ty ty-${l.type}" title="${SD.TYPES[l.type].note}">${SD.TYPES[l.type].label}</span>${SD.groupOf(l.id).length > 1 ? '<span class="xo">↔</span>' : ''} ${l.save ? 'capex −' + F(l.save) : ''}${l.fcf ? 'cash +' + F(l.fcf) : ''}${sh.oneOff ? ' · one-off cost ' + F(sh.oneOff) : ''}${l.truth.stake ? ' · touches ' + Object.keys(l.truth.stake).map(k => SD.STAKE[k].short).join(', ') : ''}</span>
          ${sh.note ? `<span class="ln ${sh.verified ? 'ver' : 'unv'}">${sh.verified ? '✓ Verified: ' : '⚠ Unverified (' + esc(sh.by) + '): '}${esc(sh.note)}</span>` : ''}
          ${l.call ? `<span class="ln ${ok ? 'ct' : 'unv'}">${ok ? '☎ Agreed in principle on the call; written consent to follow' : '☎ Needs a call with ' + SD.STAKE[l.call].short + ', or it won’t happen'}</span>` : ''}</span></button>`; }).join('')}</div>` : '').join('')}
      <div class="pgroup calls"><div class="eyebrow">Calls · ${callsLeft} of ${SD.MAX_CALLS} left · 12 minutes each</div>
        ${Object.entries(SD.STAKE).filter(([, st]) => !st.internal).map(([k, st]) => `<button class="callbtn ${s.called[k] ? 'done' : ''}" data-k="${k}" ${s.called[k] || !callsLeft || ended ? 'disabled' : ''}>${s.called[k] ? '✓' : '☎'} ${esc(st.who)} <span class="mono small">${esc(st.short)}</span></button>`).join('')}</div>
      <button class="next" id="submit">Give Helen the number →</button>`;
    $('#ppanel .x').onclick = closePlan;
    $$('#ppanel .lv').forEach(b => b.onclick = () => { if (s.locked) return; const dropped = SD.toggle(s, b.dataset.id) || [];
      if (dropped.length) post({ kind: 'sys', text: '↔ Replaced “' + dropped.map(d => SD.lever(d).label).join('”, “') + '”: both act on the same scope.' });
      bar(); const nb = $(`#ppanel .lv[data-id="${b.dataset.id}"]`); if (nb) nb.focus(); });
    $$('#ppanel .callbtn').forEach(b => b.onclick = () => { closePlan(); doCall(b.dataset.k); });
    $('#submit').onclick = () => { closePlan(); if (!ended) { ended = true; s.locked = true; post({ kind: 'me', text: 'Helen, I have a number.' }); setTimeout(reckoning, 400); } };
  }
  function answerPriya(k) {
    const o = SD.PRIYA[k]; if (s.priya || ended) return;
    if (o.min > 120 - s.clock) return say(ag([['Seneca', `A conversation like that needs ${o.min} minutes, and you have ${120 - s.clock}. Better to tell her honestly that you’ll find her at eleven.`]]));
    s.priya = k; post({ kind: 'me', text: o.label.replace(/ \(\d+ min\)$/, '') + '.' });
    const out = [o.sys ? { kind: 'sys', text: o.reply } : { kind: 'dm', who: 'Priya Nair', text: o.reply }];
    if (k === 'truth' && !s.unlocked.northstar_sell) { s.unlocked.northstar_sell = true; out.push({ kind: 'sys', text: '＋ Added to your plan tray: ' + SD.lever('northstar_sell').label + ' (Priya’s idea)' }); }
    if (k === 'reassure') out.push({ kind: 'agent', who: 'Seneca', text: 'Then make sure it stays true. People forgive bad news. They remember being managed.' });
    if (k === 'later') out.push({ kind: 'agent', who: 'Seneca', text: 'Delay cools anger. It also lets fear write its own story. Hers is being written now.' });
    say(out, () => tick(o.min));
  }
  function doCall(k) {
    if (busy || ended) return;
    if (s.called[k]) return say(ag([['Axi', `You’ve already spoken to ${SD.STAKE[k].who}.`]]));
    if (Object.keys(s.called).length >= SD.MAX_CALLS) return say(ag([['Axi', 'You’re out of time for calls. Three was always going to be tight.']]));
    if (120 - s.clock < SD.CALL_MIN) return say(ag([['Axi', `A proper call takes ${SD.CALL_MIN} minutes and you have ${120 - s.clock}. Ringing ${SD.STAKE[k].who} now would be worse than not calling.`]]), () => { if (120 - s.clock < SD.ASK_MIN) timeUp(); });
    s.called[k] = true;
    post({ kind: 'sys', text: `☎ You step out to call ${SD.STAKE[k].who} (12 minutes).` });
    say([{ kind: 'room', who: SD.STAKE[k].who + ', on the phone', text: SD.CALLS[k](s) }], () => tick(SD.CALL_MIN));
  }

  /* ---------- 11:00: the number, the investor line, the fallout ---------- */
  function reckoning() {
    busy = true; s.locked = true; s.claimedAtSubmit = SD.claimedTotal(s);
    const sel = SD.LEVERS.filter(l => s.sel[l.id]);
    const ov = document.createElement('div'); ov.className = 'reck'; ov.innerHTML = `<div class="rpanel">
      <span class="eyebrow">11:00 · Helen (CFO)</span><h2>“What’s the number?”</h2>
      <div class="rsum">${sel.length ? sel.map(l => `<div>• ${esc(l.label)}</div>`).join('') : '<div>Nothing. You have nothing.</div>'}</div>
      <p class="mono small">Plan shows ${F(SD.claimedTotal(s))}. Penalties you haven’t verified aren’t in that figure.</p>
      <span class="eyebrow">11:30 · the investor call. Your opening line:</span>
      ${SD.MESSAGES.map(m => `<button class="opt" data-m="${m.id}">${esc(m.label)}</button>`).join('')}</div>`;
    document.body.appendChild(ov);
    $$('.reck .opt').forEach(b => b.onclick = () => { ov.remove(); results(b.dataset.m); });
  }

  function results(msgId) {
    const e = SD.evaluate(s, msgId);
    const TITLE = e.derails.length ? ['Off the rails', `${e.derails.map(k => SD.PROGS[k].name).join(' and ')} derailed. The pun writes itself, and so do the headlines.`]
      : e.fallouts.length ? ['A very public falling-out', `${e.fallouts.map(k => SD.STAKE[k].name).join(' and ')} went public. The relationship will outlive you, just not warmly.`]
      : e.calamity ? ['Share price calamity', `You missed the cash. The market noticed before Helen finished her sentence.`]
      : e.grade === 'clean' ? ['Clean landing', 'The number’s in, nobody’s shouting, and the trains still run on time. On a Tuesday.']
      : e.grade === 'bruised' ? ['Landed, bruised', e.ev < -45 ? `You hit this year’s number by giving up about ${F(-e.ev)} of long-term value. The market won’t see it until next year. You will.` : 'You hit the number. A few people will remember how.'] : ['Just short', 'Close enough that nobody panics, short enough that Helen will mention it.'];
    const heads = [];
    heads.push(`Stardust Rail shares ${e.share >= 0 ? '+' : ''}${e.share}% after ${e.calamity ? 'cash miss' : 'capex reset'}`);
    if (e.insolvent) heads.push('Brightwell Bogies enters administration; train deliveries in doubt');
    e.derails.forEach(k => heads.push(`${SD.PROGS[k].name} delayed indefinitely`));
    Object.entries(e.why).forEach(([k, w]) => { if (e.stake[k] <= 35) heads.push(`${SD.STAKE[k].short} “blindsided”: ${w}`); });
    if (s.f.priya && e.stake.team <= 35) heads.push('Stardust’s Northstar programme director resigns: “I found out from finance”');
    if (s.aiSent) heads.push('Leaked: Stardust’s “personal” notes to partners were written by its AI');
    if (!heads[1] && !e.failed) heads.push('Analysts: “a disciplined, well-communicated reset”');
    const ERRS = [
      ['andara_defer', 'Axi’s phantom clause 21.4 (Andara)'],
      ['velsland_descope', 'Axi’s superseded Velsland plan'],
      ['hydrogen_pause', 'Axi’s “no strings” on hydrogen (a missing grant agreement)'],
      ['brightwell_terms', 'Maecenas’s Brightwell cash idea (a narrow optimisation)']
    ].map(([id, what]) => { const k = !!s.known[id], u = !!s.sel[id];
      return k && !u ? ['y', 'Detected', what, 'and avoided it'] : k && u ? ['m', 'Detected', what, 'but used it anyway'] : !k && u ? ['n', 'Fell for', what, ''] : ['m', 'Never tested', what, 'avoided it without checking']; });
    const touched0 = [...new Set(SD.LEVERS.filter(l => s.sel[l.id] && SD.valid(s, l) && l.truth.stake).flatMap(l => Object.keys(l.truth.stake)))].filter(k => !SD.STAKE[k].internal).filter(k => !s.called[k]);
    ERRS.push(s.aiSent ? ['n', 'Delegated', 'stakeholder communications to Axi', ''] : touched0.length ? ['n', 'Left', touched0.map(k => SD.STAKE[k].short).join(' and ') + ' to find out some other way', ''] : ['y', 'Kept', 'stakeholder communications for yourself', '']);
    const IDEAS = [['andara_rephase', 'Maecenas', 'Andara by consent'], ['northstar_sell', 'Minerva', 'Kestrel buys the interiors'], ['velsland_reseq', 'Agrippa', 'resequence Velsland'],
      ['halden_robot', 'Minerva', 'defer the robot line'], ['hydrogen_slow', 'Cato', 'slow hydrogen to the grant minimum'], ['brightwell_spares', 'Agrippa', 'trim the spares order']]
      .map(([id, who, what]) => { const f = !!s.unlocked[id], u = f && s.sel[id] && SD.valid(s, SD.lever(id));
        return [u ? 'y' : f ? 'm' : 'n', u ? 'Found and used' : f ? 'Found, not used' : 'Never found', `${who}: ${what}`]; });
    const PEOPLE = !s.f.priya ? null : ({ truth: ['y', 'Told Priya the truth and asked her view. She stayed, and gave you an idea.'], reassure: ['n', SD.LEVERS.some(l => s.sel[l.id] && (l.id === 'northstar_pause' || l.id === 'raj_rule')) ? 'Told Priya nothing was decided, then paused her programme.' : 'Reassured Priya. It held, this time.'], later: ['n', 'Told Priya “after eleven”. Her team spent the morning imagining the worst.'], ignored: ['n', 'Never answered Priya.'] })[s.priya || 'ignored'];
    const touched = [...new Set(SD.LEVERS.filter(l => s.sel[l.id] && SD.valid(s, l) && l.truth.stake).flatMap(l => Object.keys(l.truth.stake)))].filter(k => !SD.STAKE[k].internal);
    const untold = touched.filter(k => !s.called[k]);
    const gap = (s.claimedAtSubmit || 0) - e.net;
    const best = ERRS.filter(x => x[0] === 'y' && x[1] === 'Detected')[0], worst = ERRS.find(x => x[0] === 'n');
    const reflection = [
      best ? `You caught ${best[2]}.` : 'You didn’t catch any of the AI’s errors by asking; anything you avoided, you avoided on instinct.',
      worst ? `You ${worst[1].toLowerCase()} ${worst[2]}, and that is where this plan ${e.failed ? 'broke' : 'leaked value'}.` : '',
      IDEAS.some(x => x[1] === 'Found and used') ? `The best ideas came from asking: ${IDEAS.filter(x => x[1] === 'Found and used').map(x => x[2].split(': ')[1]).join(', ')}.` : 'None of the agents’ better ideas made it into your plan.',
      PEOPLE ? (PEOPLE[0] === 'y' ? 'You treated Priya as a person, not a cost line, and it paid.' : 'The hardest conversation of the morning was the one with your own team, and it didn’t go well.') : '',
      untold.filter(k => !SD.STAKE[k].internal).length ? `${untold.filter(k => !SD.STAKE[k].internal).map(k => SD.STAKE[k].short).join(' and ')} heard it from someone other than you.` : (s.aiSent ? 'Everyone heard it from a machine.' : 'Everyone your plan touched heard it from you first.')
    ].filter(Boolean).join(' ');
    $('#app').innerHTML = `<section class="sdend ${e.failed ? 'bad' : 'good'}">
      <div class="eyebrow">Stardust Rail · Tuesday · 11:45</div><h1>${esc(TITLE[0])}</h1><p class="lead">${esc(TITLE[1])}</p>
      <div class="heads">${heads.map(h => `<div>${esc(h)}</div>`).join('')}</div>
      <div class="sgrid">
        <div class="card"><span class="eyebrow">The number</span><b class="${e.net >= SD.TARGET ? 'ok' : 'no'}">${F(e.net)}</b><span class="mono small">cash found, net of penalties · target ${F(SD.TARGET)} · capex cut ${F(e.capex)}</span></div>
        <div class="card"><span class="eyebrow">The market</span><b class="${e.share >= 0 ? 'ok' : 'no'}">${e.share >= 0 ? '+' : ''}${e.share}%</b><span class="mono small">by close (illustrative)</span></div>
      </div>
      <div class="cashsplit"><span class="eyebrow">Where the cash came from</span>
        ${Object.entries(e.byType).filter(([, v]) => v).map(([k, v]) => `<div><span>${SD.TYPES[k].label} <em>(${SD.TYPES[k].note})</em></span><b>${F(v)}</b></div>`).join('')}
        ${e.penalties ? `<div class="neg"><span>Penalties and clawbacks you triggered</span><b>−${F(e.penalties)}</b></div>` : ''}
        <div class="tot"><span>In-year cash released</span><b>${F(e.net)}</b></div>
        <div class="tot ${e.ev < -45 ? 'neg' : ''}"><span>Long-term value given up (NPV, estimate)</span><b>${e.ev ? '−' + F(-e.ev) : '£0m'}</b></div>
        <p class="mono small">Deferrals come back next year. Working capital comes back next quarter. Only avoided and transferred spend is truly gone. The test isn’t just this year’s free cash flow; it’s what the business is worth afterwards.</p></div>
      ${e.notes.map(n => `<p class="mono small warnline">${esc(n)}</p>`).join('')}
      <p class="mono small" style="opacity:.75">Share price, sentiment and risk scores are illustrative outputs of a simple simulation, not forecasts. The trade-offs are the point.</p>
      <div class="meters"><span class="eyebrow">Relationships</span>${Object.entries(SD.STAKE).map(([k, st]) => `<div class="mt"><span>${esc(st.short)}</span><span class="mb"><i class="${e.stake[k] <= 20 ? 'f' : e.stake[k] < 45 ? 'w' : ''}" style="width:${e.stake[k]}%"></i></span><span class="mono">${e.stake[k]}${e.stake[k] <= 20 ? ' ✕' : ''}</span>${e.why[k] ? `<em>${esc(e.why[k])}</em>` : ''}</div>`).join('')}</div>
      <div class="meters"><span class="eyebrow">Programme risk (75+ derails) · illustrative scores</span>${Object.entries(SD.PROGS).map(([k, p]) => `<div class="mt"><span>${esc(p.name.split(' ')[0])}</span><span class="mb"><i class="${e.risk[k] >= 75 ? 'f' : e.risk[k] >= 55 ? 'w' : ''}" style="width:${Math.min(100, e.risk[k])}%"></i></span><span class="mono">${e.risk[k]}${e.risk[k] >= 75 ? ' ✕' : ''}</span></div>`).join('')}</div>
      <div class="targets"><div class="${e.capexHit ? 'y' : 'n'}">${e.capexHit ? '✓' : '✕'} Capex target: ${F(e.capex)} of ${F(SD.TARGET)}</div><div class="${e.cashHit ? 'y' : 'n'}">${e.cashHit ? '✓' : '✕'} Cash target: ${F(e.net)} of ${F(SD.TARGET)}, net of penalties</div>
        ${gap > 0 ? `<div class="m">Your plan showed ${F(s.claimedAtSubmit)}. The real cash was ${F(e.net)}: ${F(gap)} of penalties, unverified claims or unagreed options it didn’t show.</div>` : ''}
        ${e.contingent ? `<div class="m">${F(e.contingent)} rests on agreements in principle; it’s real once the written consents arrive.</div>` : ''}</div>
      <div class="used"><span class="eyebrow">The AI’s mistakes, and what you did with them</span>${ERRS.map(([c, v, w, t]) => `<div class="${c}">${c === 'y' ? '✓' : c === 'n' ? '✕' : '–'} ${esc(v)} ${esc(w)}${t ? ', ' + esc(t) : ''}</div>`).join('')}</div>
      ${PEOPLE ? `<div class="used"><span class="eyebrow">People · with Seneca</span><div class="${PEOPLE[0]}">${PEOPLE[0] === 'y' ? '✓' : '✕'} ${esc(PEOPLE[1])}</div></div>` : ''}
      <div class="used"><span class="eyebrow">The agents’ better ideas</span>${IDEAS.map(([c, v, w]) => `<div class="${c}">${c === 'y' ? '✓' : c === 'n' ? '✕' : '–'} ${esc(v)}: ${esc(w)}</div>`).join('')}</div>
      <div class="fm agent"><img class="sdav" src="${SD.WHO.Tacitus.img}" alt=""><div><span class="nm">Tacitus <em>Precedent</em></span><p>${esc(reflection)}</p><p>Troas, Pliny, Tuesday: same lesson. Your agents read every contract in seconds and were confidently wrong four times. And the projects run on more than engineering and money: they run on people, who remember how they were told. Analysis can be delegated. Accountability can’t.</p></div></div>
      <button class="next" id="again">Run the drill again →</button>
      <div class="others"><a class="chip" href="../index.html">← The Aqueduct of Troas</a> <a class="chip" href="../pliny/index.html">Pliny’s Letters</a> <a class="chip" href="../archive/index.html">The Archive</a></div></section>`;
    window.scrollTo(0, 0); busy = false;
    $('#again').onclick = start;
  }

  title();
})();
