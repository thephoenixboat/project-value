/* Executive demo: one decision, about 90 seconds.
   1. Read four reports and make a first call. 2. Ask Agrippa. Asking reveals a fourth option that isn't on the
   list, and it's the best one. 3. Stick or switch. 4. See what each choice really cost.
   Based on the Roman tunnel at Saldae (c. AD 150), where the two headings passed each other. Expected values use the game engine. */
window.AQ = window.AQ || {};

AQ.demo = (function () {
  const ITEMS = [
    { fmt: 'Progress report', from: 'East crew', text: '“74% complete.” The fourth month in a row at 70–75%.',
      note: 'Stuck at 74% for four months. The report has stopped describing the ground.' },
    { fmt: 'Spoil-cart tally', from: 'Carters’ guild', text: 'East crew: 310 carts out, down from 520.',
      note: 'Spoil down 40% while the report says “excellent progress”. Something is wrong at the face.' },
    { fmt: 'Wax tablet', from: 'West crew foreman', text: 'Hit harder rock. Turned “slightly north” to follow the softer seam.', key: true,
      note: 'That’s the one. Sensible for one crew, fatal for a tunnel dug from both ends. The west crew is off the line.' },
    { fmt: 'Letter', from: 'The builder', text: 'Encloses a claim for “unforeseen ground”.',
      note: 'The contractor is telling you the ground isn’t what the plan assumed. Read it next to the other three.' }
  ];
  const OPTIONS = [
    { id: 'resurvey', bar: 'Re-survey both', label: 'Stop both crews for three weeks and re-survey from both portals.', cost: 70, pc: -5,
      fx: { spendNow: 70, risks: { mod: [{ id: 'survey_gradient', pMul: 0.25 }, { id: 'tunnel_ground', pMul: 0.7 }] } },
      actual: { cost: 180, time: '3 weeks', text: 'The survey finds the headings four cubits apart. Both crews correct. They meet, after three weeks and 180k.' } },
    { id: 'review', bar: 'Builder’s review', label: 'Ask the builder’s own engineer to review progress.', cost: 30, pc: 0,
      fx: { spendNow: 30, risks: { mod: [{ id: 'survey_gradient', pMul: 0.8 }] } },
      actual: { cost: 450, time: '4 months', text: '“Within tolerance,” says the builder’s engineer. Two months later it isn’t. Re-driving costs 450k and four months.' } },
    { id: 'nightshift', bar: 'Night shift', label: 'Add a night shift to recover the programme.', cost: 110, pc: 5,
      fx: { spendNow: 110, risks: { mod: [{ id: 'survey_gradient', impactMul: 1.2 }, { id: 'claims', pMul: 1.3 }] } },
      actual: { cost: 1260, time: '8 months', text: 'Faster, on the wrong line. The headings pass each other in the dark: 1.26m and eight months. This really happened.' } },
    { id: 'realign', bar: 'Re-align west crew', hidden: true, label: 'Hold only the west crew for a week and re-fix its bearing. The east crew keeps digging.', cost: 25, pc: -1,
      fx: { spendNow: 25, risks: { mod: [{ id: 'survey_gradient', pMul: 0.2 }, { id: 'tunnel_ground', pMul: 0.8 }] } },
      actual: { cost: 60, time: '1 week', text: 'The west crew was four cubits off. Fixed in a week; the east crew never stopped. The headings meet: 60k all in.' } }
  ];

  let s, enquiries, asked, choice, first, found;
  const $ = AQ.$, F = AQ.fmt, esc = AQ.esc;
  const short = o => o.label.split('.')[0];

  function baseState() {
    const st = AQ.createState(4242);
    st.year = 133; st.level = 4; st.concept = 'long_line'; st.ask = 5500; st.flags.gateBase = 4300; st.pc = 40;
    const set = (id, p, impact) => { const r = AQ.findRisk(st, id); if (r) { r.p = p; r.impact = impact; r.window = [133, 134]; r.status = 'open'; } };
    st.risks.forEach(r => { if (!['survey_gradient', 'tunnel_ground', 'claims', 'quality_rework', 'materials_labour'].includes(r.id)) r.status = 'retired'; });
    if (!AQ.findRisk(st, 'claims')) st.risks.push({ id: 'claims', name: 'Builder claims on undefined ground', category: 'commercial', kind: 'cost', p: 0.25, impact: 400, window: [133, 134], status: 'open' });
    set('survey_gradient', 0.55, 950); set('tunnel_ground', 0.35, 650); set('claims', 0.25, 400); set('quality_rework', 0.05, 450); set('materials_labour', 0.2, 300);
    AQ.snapshot(st, 'demo');
    return st;
  }
  const proj = o => { const pr = AQ.project(s, { type: 'choice' }, { effects: o.fx }); return { rav: pr.rav, p1: Math.round(pr.down.p1) }; };
  const visible = () => OPTIONS.filter(o => !o.hidden || found);
  function frame(html) { $('#app').innerHTML = `<section class="demo">${html}</section>`; window.scrollTo(0, 0); }

  function intro(onFull) {
    document.body.classList.add('demo-mode');
    frame(`<div class="hero"><div class="img" style="background-image:url('assets/img/sage_agrippa.jpg')"></div><div class="txt">
      <div class="eyebrow">Executive demo · 90 seconds</div>
      <h1>The tunnel that missed itself</h1>
      <p>AD 133. Two crews dig towards each other through a hill. They must meet in the middle.</p>
      <p class="mono" style="font-size:.8rem">Read four reports. Make your call. Then ask Agrippa, your AI adviser.</p>
      <button class="next" id="go">Open the reports →</button>
      <button class="chip" id="full" style="margin-top:.6rem">Skip to the full game</button></div></div>`);
    $('#go').onclick = () => { first = null; found = false; desk(); };
    $('#full').onclick = () => { document.body.classList.remove('demo-mode'); onFull(); };
  }

  function desk() {
    const p2 = !!first;
    frame(`<div class="p1gate">${p2 ? `<span class="gold">YOUR FIRST CALL</span> · ${esc(short(first))}. Now ask Agrippa.` : `<span class="gold">STEP 1 OF 2</span> · Your call first. Agrippa is listening.`}</div>
      <div class="drop demodrop">${ITEMS.map((d, i) => `<button class="item" data-i="${i}"><span class="eyebrow">${esc(d.fmt)} · ${esc(d.from)}</span><br>${esc(d.text)}</button>`).join('')}</div>
      <div id="itembox"></div>
      ${p2 ? `<div class="qbox"><div class="eyebrow">Ask Agrippa · or tap a report to ask about it</div>
        <button class="chip qchip" data-q="buried">What’s going on?</button>
        <button class="chip qchip" data-q="options">Price the options</button>
        <button class="chip qchip" data-q="would">What would you do?</button><div class="qans"></div></div>` : ''}
      <p class="prompt">${p2 ? 'Stick or switch?' : 'What do you do?'}</p>
      <div class="opts" id="opts"></div>
      <button class="confirm" disabled>${p2 ? 'Final decision →' : 'Lock in my first call →'}</button>`);
    enquiries = 2; asked = [];
    const confirm = $('.confirm');
    const drawOpts = () => {
      $('#opts').innerHTML = visible().map(o => `<button class="opt${o.hidden ? ' unlocked' : ''}" data-o="${o.id}" role="radio" aria-pressed="${o === choice}">${o.hidden ? '<span class="eyebrow gold" style="display:block">✦ Found by asking</span>' : ''}${esc(o.label)}<span class="pv">${F(o.cost)} now${o === first ? ' · your first call' : ''}</span></button>`).join('');
      $('#app').querySelectorAll('#opts .opt').forEach(btn => btn.onclick = () => {
        $('#app').querySelectorAll('#opts .opt').forEach(x => x.setAttribute('aria-pressed', 'false')); btn.setAttribute('aria-pressed', 'true');
        choice = OPTIONS.find(o => o.id === btn.dataset.o); confirm.disabled = false; });
    };
    /* The fourth option only surfaces once you've asked Agrippa three things: persistence is part of the lesson. */
    const unlock = () => { if (found || asked.length < 3) return ''; found = true; drawOpts(); return '\n\n✦ Put together, that suggests an option nobody listed. Added below.'; };
    const say = (t) => $('.qans').insertAdjacentHTML('beforeend', `<div class="msg sage" style="max-width:100%;margin-top:.5rem"><span class="eyebrow gold" style="display:block">Agrippa</span>${esc(t)}</div>`);
    choice = p2 ? first : null; drawOpts(); confirm.disabled = !choice;
    $('#app').querySelectorAll('.drop .item').forEach(btn => btn.onclick = () => {
      if (!p2) return; // step 1: the reports are already in front of you
      const d = ITEMS[+btn.dataset.i];
      $('#app').querySelectorAll('.drop .item').forEach(x => x.classList.remove('spotted')); btn.classList.add('spotted');
      $('#itembox').innerHTML = `<div class="itemdetail"><span class="eyebrow">${esc(d.from)}</span> <button class="chip">Ask Agrippa about this (${enquiries} left)</button><div class="ans"></div></div>`;
      $('#itembox .chip').onclick = e => {
        e.target.disabled = true;
        const t = enquiries > 0 ? (enquiries--, asked.push('item'), d.note + unlock()) : 'No enquiries left. Decide.';
        $('#itembox .ans').innerHTML = `<div class="msg sage" style="max-width:100%;margin-top:.5rem">${esc(t)}</div>`;
      };
    });
    if (p2) $('#app').querySelectorAll('.qchip').forEach(btn => btn.onclick = () => {
      btn.disabled = true; btn.classList.add('asked'); const q = btn.dataset.q; asked.push(q);
      if (q === 'buried') say('Stuck progress, falling spoil, a claim for bad ground, and the west crew has turned north. The headings will miss. But only the west crew is off the line.' + unlock());
      if (q === 'options') say('From 2,000 simulated futures:\n' + visible().map(o => { const p = proj(o); return `• ${short(o)}: expected value ${F(p.rav)}`; }).join('\n') + '\nThe cheapest today isn’t the cheapest.' + unlock());
      if (q === 'would') say((asked.length >= 3 ? 'Don’t stop both crews. Hold the west crew for a week and re-fix its bearing against the east line: 25k.' : 'Of what’s on the list, the re-survey. But I’m not sure the list is right yet. Ask me more.') + ' Your call.' + unlock());
    });
    confirm.onclick = () => { if (confirm.disabled) return; confirm.disabled = true; if (!p2) { first = choice; desk(); } else outcome(); };
  }

  function outcome() {
    const best = OPTIONS.find(o => o.id === 'realign'), worst = OPTIONS.find(o => o.id === 'nightshift');
    const maxBad = worst.actual.cost;
    const bars = OPTIONS.map(o => `<div class="barrow ${o === choice ? 'mine' : ''}"><div class="bl">${esc(o.bar)}${o === choice ? ' <em>(you)</em>' : ''}${o === first && o !== choice ? ' <em>(first call)</em>' : ''}${o.hidden && !found ? ' <em>(never found)</em>' : ''}</div>
      <div class="bt"><div class="bf" style="width:${Math.max(4, 100 * o.actual.cost / maxBad)}%"></div><span>${F(o.actual.cost)} · ${o.actual.time}</span></div></div>`).join('');
    const delta = first.actual.cost - choice.actual.cost;
    const shift = choice === best ? `<strong>The best call wasn’t on the list.</strong> You found it by asking. It saved ${F(first.actual.cost - best.actual.cost)} against your first instinct.`
      : !found ? `<strong>The best option only appeared if you asked the right question.</strong> ${asked.length ? 'You asked, but not that one.' : 'You never asked.'} It would have cost ${F(best.actual.cost)}.`
      : first !== choice && delta > 0 ? `<strong>Agrippa changed your mind</strong> and saved ${F(delta)}, but you passed on the option he found.`
      : first !== choice ? `<strong>You switched, and it cost you ${F(-delta)}.</strong> Advice is an input, not an instruction.`
      : `<strong>You held your call.</strong> The adviser found a better one; he can’t make you take it.`;
    frame(`<div class="eyebrow">What actually happened</div><h1>${choice === best || choice.id === 'resurvey' ? 'The headings met.' : choice === worst ? 'The headings missed.' : 'Caught, but late.'}</h1>
      <p>${esc(choice.actual.text)}</p>
      <div class="p1gate">${shift}</div>
      <div class="bars"><div class="eyebrow">Real cost of each choice</div>${bars}</div>
      <div class="msg sage" style="max-width:100%"><span class="eyebrow gold" style="display:block">What just happened</span>
        Four reports, each true on its own. The adviser connected them and found an option nobody had listed. <strong>It couldn’t make the call, or own it.</strong> You did.</div>
      <p class="mono" style="font-size:.72rem;opacity:.8">The Saldae tunnel (c. AD 150) really did miss itself. The adviser is a simulation, not a large language model.</p>
      <button class="next" id="full">Play the full game →</button>
      <button class="chip" id="again" style="margin-top:.6rem">Replay</button> <button class="chip" id="why" style="margin-top:.6rem">Why this matters</button>`);
    $('#again').onclick = () => { first = null; found = false; choice = null; desk(); };
    $('#full').onclick = () => { document.body.classList.remove('demo-mode'); AQ.demo._full(); };
    $('#why').onclick = () => { document.body.classList.remove('demo-mode'); AQ.demo._epilogue ? AQ.demo._epilogue() : AQ.demo._full(); };
  }

  return { start(onFull, onEpilogue) { s = baseState(); AQ.demo._full = onFull; AQ.demo._epilogue = onEpilogue; intro(onFull); } };
})();
