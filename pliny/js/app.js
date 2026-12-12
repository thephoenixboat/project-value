/* Pliny's Letters: UI. Read the letter, consult any sages (shared time), choose one of five, read Trajan's reply. ×3. */
(function () {
  const $ = q => document.querySelector(q), $$ = q => Array.from(document.querySelectorAll(q));
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const val = (f, s) => typeof f === 'function' ? f(s) : f;
  const fmtV = v => (v > 0 ? '+' : v < 0 ? '−' : '') + 'HS ' + Math.abs(v) + 'm';
  let s, li, hours, current, choice;

  /* ---------- HUD ---------- */
  function hud(prev) {
    const h = $('#plhud'); h.hidden = false;
    const d = (k, unit) => prev && s[k] !== prev[k] ? `<span class="dl ${s[k] > prev[k] ? 'up' : 'dn'}">${s[k] > prev[k] ? '▲' : '▼'}${Math.abs(s[k] - prev[k])}${unit || ''}</span>` : '';
    h.innerHTML = `<div class="plrow"><span class="mono">PLINY’S LETTERS</span><span class="mono">${li < 3 ? 'Letter ' + PL.NUM[li] + ' of III' : 'The record'}</span></div>
      <div class="pltiles">
        <button class="pltile" data-t="value"><span class="k">Value recovered</span><b>${fmtV(s.value)}</b>${d('value', 'm')}</button>
        <button class="pltile ${s.trust < 30 ? 'warn' : ''}" data-t="trust"><span class="k">Trajan’s trust</span><b>${s.trust}</b>${d('trust')}</button>
        <button class="pltile ${s.temper < 30 ? 'warn' : ''}" data-t="temper"><span class="k">Cities’ temper</span><b>${s.temper}</b>${d('temper')}</button>
      </div><div id="tiledetail" class="mono"></div>`;
    const info = { value: 'Value recovered for the province: waste stopped and useful works delivered, against doing nothing. In millions of sesterces.',
      trust: 'Trajan’s confidence in you. Below 30 at the end and you are recalled to Rome.', temper: 'The goodwill of the cities’ councils and donors. Below 30 at the end and there are riots.' };
    $$('.pltile').forEach(b => b.onclick = () => { const t = $('#tiledetail'); t.textContent = t.dataset.k === b.dataset.t ? '' : info[b.dataset.t]; t.dataset.k = t.textContent ? b.dataset.t : ''; });
  }

  /* ---------- title ---------- */
  function title() {
    $('#plhud').hidden = true;
    $('#app').innerHTML = `<section class="pltitle">
      <div class="plimg" style="background-image:url('../assets/img/temple_ruins.jpg')"></div>
      <div class="pltxt">
        <div class="eyebrow">Bithynia · AD 110 · a second game</div>
        <h1>Pliny’s Letters</h1>
        <p class="sub">Five sages. Three letters. 125 ways it can end.</p>
        <p>You are <strong>Pliny the Younger</strong>. Trajan has sent you to a province whose cities have been pouring money into buildings that don’t work. The letters you are about to read are real. So is the money.</p>
        <p>This time the sages don’t take turns. <strong>All five are at the table, and they disagree.</strong> For each letter you have <strong>${PL.HOURS} questions</strong> to spend however you like, on whichever sages you like. Then you choose one of five courses and write to the Emperor.</p>
        <p class="mono small">Each sage holds a different piece of the truth. None of them decides.</p>
        <button class="next" id="go">Open the first letter →</button>
        <a class="chip back" href="../index.html">← The Aqueduct of Troas</a>
      </div></section>`;
    $('#go').onclick = () => { if (s && s.path.length === 0 && $('.letter')) return; s = PL.newState(); li = 0; letter(); };
  }

  /* ---------- a letter ---------- */
  function board() {
    return `<details class="board" open><summary><span class="eyebrow">The province · what the cities report</span></summary>
      ${PL.PROJECTS.map(p => `<div class="proj ${s.known[p.id] ? 'known' : ''}"><div class="pn">${esc(p.name)}</div>
        <div class="pr"><span class="tag">Reported</span> ${esc(p.reported)}</div>
        <div class="pt">${s.known[p.id] ? `<span class="tag t">The sages</span> ${esc(p.truth)}` : '<span class="tag q">Unverified</span> Nobody has checked.'}</div></div>`).join('')}</details>`;
  }
  function letter() {
    const L = PL.LETTERS[li]; hours = PL.HOURS; choice = null;
    hud();
    $('#app').innerHTML = `<section class="letter">
      <div class="lhead" style="background-image:url('${L.img}')"><div><span class="eyebrow">Letter ${PL.NUM[li]} · ${esc(L.date)}</span><h2>${esc(L.title)}</h2></div></div>
      <article class="parch"><div class="from">From ${esc(L.from)}</div><p>${esc(L.text)}</p><div class="pnote">${esc(L.note)}</div></article>
      ${board()}
      <div class="council"><div class="crow"><span class="eyebrow">Your council · all five at the table</span><span class="mono hrs" id="hrs"></span></div>
        <div class="sages">${PL.SAGE_ORDER.map(n => `<button class="sage" data-n="${n}"><img src="${PL.SAGES[n].img.replace('.jpg', '_thumb.jpg')}" alt=""><b>${n}</b><span>${PL.SAGES[n].lens}</span></button>`).join('')}</div></div>
      <p class="prompt">What do you do? <span class="eyebrow">One of five</span></p>
      <div class="opts">${L.options.map((o, i) => `<button class="opt" data-i="${i}" role="radio" aria-pressed="false"><span class="num">${PL.NUM[i]}</span>${esc(o.label)}</button>`).join('')}</div>
      <button class="confirm" disabled>Seal your letter to Trajan →</button></section>`;
    window.scrollTo(0, 0);
    hrs();
    $$('.sage').forEach(b => b.onclick = () => openSage(b.dataset.n));
    $$('.opts .opt').forEach(b => b.onclick = () => { $$('.opts .opt').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); choice = +b.dataset.i; $('.confirm').disabled = false; });
    $('.confirm').onclick = () => { if (choice == null || $('.confirm').disabled) return; $('.confirm').disabled = true; reply(); };
  }
  function hrs() { const h = $('#hrs'); if (h) h.textContent = hours > 0 ? `${hours} question${hours === 1 ? '' : 's'} left` : 'The courier is waiting'; $$('.sage').forEach(b => b.classList.toggle('consulted', s.asked.some(a => a.li === li && a.sage === b.dataset.n))); }

  /* ---------- talking to a sage ---------- */
  function openSage(n) {
    current = n; const M = PL.SAGES[n];
    $('#sheethead').innerHTML = `<img class="av" src="${M.img.replace('.jpg', '_thumb.jpg')}" alt=""><div><div class="eyebrow">${M.lens.toUpperCase()}</div><strong style="letter-spacing:.18em">${n.toUpperCase()}</strong><div class="mono small">${esc(M.role)}</div></div><button class="x" aria-label="Close">×</button>`;
    $('#sheethead .x').onclick = close; $('#sheet .scrim').onclick = close;
    const mine = s.asked.filter(a => a.li === li && a.sage === n);
    $('#log').innerHTML = mine.length ? mine.map(a => `<div class="msg me">${esc(a.shown)}</div><div class="msg sage">${esc(a.answer)}</div>`).join('') : `<div class="msg sage">${esc(intro(n))}</div>`;
    chips();
    $('#ask').onsubmit = e => { e.preventDefault(); const v = $('#askinput').value.trim(); if (v) { $('#askinput').value = ''; ask({ text: v }, v); } };
    $('#sheet').classList.add('open'); setTimeout(() => $('#log').scrollTop = 1e6, 30);
  }
  function intro(n) { return { Minerva: 'Before we argue about answers, let’s be sure we have the right question.', Maecenas: 'Show me the money and I’ll show you the problem.', Cato: 'Bring me evidence. Opinions are cheap, and so is the council of Nicomedia.', Agrippa: 'I’ve read every site report in the province. Ask me what the stones say.', Tacitus: 'I’ve read every letter Trajan has ever sent. Ask me how this will read in Rome.' }[n] + ` (${hours} question${hours === 1 ? '' : 's'} left for this letter, shared across the whole council.)`; }
  function chips() {
    const done = q => s.asked.some(a => a.li === li && a.sage === current && a.q === q);
    const c = [['see', 'What do you see?'], ['fear', 'What worries you?'], ['would', 'What would you do?']].filter(([q]) => !done(q));
    $('#chips').innerHTML = c.map(([q, l]) => `<button class="chip" data-q="${q}">${l}</button>`).join('') +
      PL.NUM.map((r, i) => done('opt' + i) ? '' : `<button class="chip small" data-q="opt${i}">On ${r}?</button>`).join('');
    $$('#chips .chip').forEach(b => b.onclick = () => ask({ q: b.dataset.q }, b.textContent));
  }
  function close() { $('#sheet').classList.remove('open'); hrs(); refreshBoard(); }
  function refreshBoard() { const b = $('.board'); if (b) { const open = b.open; b.outerHTML = board(); $('.board').open = open || true; } }
  function push(cls, t) { const el = document.createElement('div'); el.className = 'msg ' + cls; el.textContent = t; $('#log').appendChild(el); $('#log').scrollTop = 1e6; return el; }

  function route(text) {
    const L = PL.LETTERS[li];
    if (/are you (real|an? ai|human)|real ai|turing|are you a bot/i.test(text)) return { free: true, a: PL.TURING[current] };
    if (/^\s*(hi|hello|hey|salve|ave)\b/i.test(text)) return { free: true, a: `Salve, Pliny. Ask me what I see, what worries me, what I’d do, or about any of the five courses.` };
    const m = text.match(/\b(option|course)?\s*\b(i{1,3}|iv|v|[1-5])\b/i);
    const byKw = L.options.findIndex(o => o.kw.test(text));
    if (byKw >= 0) return { q: 'opt' + byKw };   // a named course beats a generic question: "should I prosecute?" → his view on IV
    if (/worr|fear|risk|danger|concern|scare/i.test(text)) return { q: 'fear' };
    if (/would you|recommend|should i|what do i|your call|advise|best/i.test(text)) return { q: 'would' };
    if (m && /option|course|\bon\b|about|think/i.test(text)) { const r = m[2].toUpperCase(); const i = /\d/.test(r) ? +r - 1 : PL.NUM.indexOf(r); if (i >= 0) return { q: 'opt' + i }; }
    if (/see|think|read|view|what.?s (going on|happening)|tell me|truth|really/i.test(text)) return { q: 'see' };
    const asked = q => s.asked.some(a => a.li === li && a.sage === current && a.q === q);
    if (!asked('see')) return { q: 'see' };   // an open question gets the sage's honest reading of the letter
    if (!asked('would')) return { q: 'would' };
    return { free: true, a: 'Put it to me plainly: ask what worries me, or what I think of one of the five courses by number.' };
  }
  function answer(q) {
    const C = PL.LETTERS[li].council[current];
    if (q === 'see') return { a: C.see(s), reveal: C.reveal };
    if (q === 'fear') return { a: C.fear(s), reveal: C.fearReveal };
    if (q === 'would') return { a: C.would(s) + ' Your call.' };
    const i = +q.slice(3); return { a: `On ${PL.NUM[i]}: ${val(C.takes[i], s)}` };
  }
  function ask(req, shown) {
    let q = req.q, a;
    if (req.text) { const r = route(req.text); if (r.free) { push('me', shown); push('sage', r.a); return; } q = r.q; }
    push('me', shown);
    if (hours <= 0) { push('sage', 'The courier is waiting, Pliny. You have what you have. Make the call.'); return; }
    if (s.asked.some(x => x.li === li && x.sage === current && x.q === q)) { push('sage', 'I’ve told you what I think about that. Ask me something else, or ask someone else.'); return; }
    const r = answer(q); hours--;
    (r.reveal || []).forEach(id => s.known[id] = true);
    s.asked.push({ li, sage: current, q, shown, answer: r.a });
    const t = push('typing', '… thinking');
    setTimeout(() => { t.remove(); push('sage', r.a); chips(); hrs(); }, 380);
  }

  /* ---------- Trajan replies ---------- */
  function leanOf(n) { const w = PL.LETTERS[li].council[n].would(s); const m = w.match(/towards ([IV]+)(?: or ([IV]+))?/); return m ? [m[1], m[2]].filter(Boolean).map(r => PL.NUM.indexOf(r)) : []; }
  function reply() {
    const leans = {}; PL.SAGE_ORDER.forEach(n => leans[n] = leanOf(n));
    const prev = { value: s.value, trust: s.trust, temper: s.temper };
    const rec = PL.choose(s, li, choice);
    hud(prev);
    const withYou0 = PL.SAGE_ORDER.filter(n => leans[n].includes(choice)); if (!withYou0.length) s.lonely.push(li);
    const withYou = withYou0, against = PL.SAGE_ORDER.filter(n => !leans[n].includes(choice));
    const L = PL.LETTERS[li];
    $('#app').innerHTML = `<section class="reply">
      <div class="decided"><div class="eyebrow">You wrote · Letter ${PL.NUM[li]}</div><p><span class="num">${PL.NUM[choice]}</span> ${esc(L.options[choice].label)}</p></div>
      <p>${esc(rec.text)}</p>
      <article class="parch trajan"><div class="from">Trajan to Pliny</div><p>${esc(rec.trajan)}</p></article>
      <div class="deltas"><div>Value ${fmtV(rec.after.value - rec.before.value)}</div><div>Trust ${rec.after.trust - rec.before.trust >= 0 ? '+' : ''}${rec.after.trust - rec.before.trust}</div><div>Temper ${rec.after.temper - rec.before.temper >= 0 ? '+' : ''}${rec.after.temper - rec.before.temper}</div></div>
      <div class="leans"><span class="eyebrow">How the council leaned</span>${PL.SAGE_ORDER.map(n => `<span class="ln ${leans[n].includes(choice) ? 'yes' : ''}">${n} → ${leans[n].map(i => PL.NUM[i]).join('/')}</span>`).join('')}</div>
      <p class="mono small">${withYou.length ? (withYou.length === 5 ? 'All five agreed with you.' : `${withYou.join(', ')} ${withYou.length === 1 ? 'was' : 'were'} with you.`) : 'No sage recommended this course outright. That can be insight, or a mistake. Trajan’s reply is the first clue.'} ${s.asked.filter(a => a.li === li).length ? '' : 'You didn’t consult them.'}</p>
      <button class="next" id="nx">${li < 2 ? 'The next letter →' : 'The record →'}</button></section>`;
    window.scrollTo(0, 0);
    const nxb = $('#nx'); nxb.disabled = true; setTimeout(() => { nxb.disabled = false; }, 350);
    $('#nx').onclick = () => { if ($('#nx').disabled) return; $('#nx').disabled = true; li++; li < 3 ? letter() : ending(); };
  }

  /* ---------- the ending: the record, and the map of all 125 ---------- */
  function cellSym(o) { const id = o.ending.id; return id === 'builder' ? '★' : id === 'fixer' ? '●' : ['recalled', 'riots'].includes(id) ? '✕' : id === 'spent' ? '▽' : '○'; }
  function cellCls(o) { const id = o.ending.id; return id === 'builder' ? 'c-best' : id === 'fixer' ? 'c-good' : ['recalled', 'riots'].includes(id) ? 'c-fail' : id === 'spent' ? 'c-bad' : 'c-mid'; }
  function ending() {
    document.body.classList.add('plarchive');
    hud();
    const all = PL.all(), key = s.path[0] * 25 + s.path[1] * 5 + s.path[2], me = all[key], E = me.ending;
    const H = PL.HISTORY_PATH, hk = H[0] * 25 + H[1] * 5 + H[2], hist = all[hk];
    const missed = [0, 1, 2].map(i => { const L = PL.LETTERS[i]; const keys = PL.SAGE_ORDER.filter(n => L.council[n].key); const heard = keys.filter(n => s.asked.some(a => a.li === i && a.sage === n && a.q === 'see'));
      return { i, miss: keys.filter(n => !heard.includes(n)) }; }).filter(x => x.miss.length);
    const asked = s.asked.length, sagesUsed = new Set(s.asked.map(a => a.sage)).size;
    const block = a => `<div class="mblock"><div class="mh">Letter I: ${PL.NUM[a]}</div><div class="mgrid">${[0, 1, 2, 3, 4].map(b => [0, 1, 2, 3, 4].map(c => { const o = all[a * 25 + b * 5 + c];
      return `<button class="mc ${cellCls(o)}${o.key === key ? ' me' : ''}${o.key === hk ? ' hist' : ''}" data-k="${o.key}" aria-label="${PL.pathName(o.path)}: ${esc(o.ending.title)}">${o.key === key ? '◆' : o.key === hk ? 'P' : cellSym(o)}</button>`; }).join('')).join('')}</div></div>`;
    $('#app').innerHTML = `<section class="ending">
      <div class="eyebrow">The record · sine ira et studio</div>
      <h1>${esc(E.title)}</h1>
      <p class="grade"><span>${esc(E.grade)}</span> · outcome ${PL.pathName(s.path)} · <strong>#${me.rank} of 125</strong></p>
      <p class="lead">${esc(E.line)}</p>
      <div class="deltas"><div>Value ${fmtV(s.value)}</div><div>Trust ${s.trust}</div><div>Temper ${s.temper}</div></div>
      <div class="dossier">${s.log.map(r => `<div class="dr"><span class="num">${PL.NUM[r.opt]}</span><div><b>${esc(PL.LETTERS[r.li].title)}</b><br>${esc(r.text)}</div></div>`).join('')}</div>
      <div class="tac msg sage"><span class="eyebrow">Tacitus</span>
        You asked ${asked} question${asked === 1 ? '' : 's'} of ${sagesUsed} sage${sagesUsed === 1 ? '' : 's'}.
        ${missed.length ? missed.map(m => `In letter ${PL.NUM[m.i]}, you never asked ${m.miss.join(' or ')} what ${m.miss.length > 1 ? 'they' : m.miss[0] === 'Minerva' ? 'she' : 'he'} saw. ${m.miss.length > 1 ? 'They' : m.miss[0] === 'Minerva' ? 'She' : 'He'} held the fact that mattered.`).join(' ') : 'You heard every sage who held the fact that mattered. What you did with it was yours.'}
        ${s.lonely.length && me.rank <= 25 ? ` In letter${s.lonely.length > 1 ? 's' : ''} ${s.lonely.map(i => PL.NUM[i]).join(' and ')}, you chose a course no single sage recommended, and it paid off. You put it together from what they each saw. That is the job.` : ''}
        ${me.rank <= 10 ? ' Few correctors do better.' : ''}</div>
      <div class="real"><span class="eyebrow">The real Pliny</span><p>As far as his letters show, Pliny asked Trajan for an engineer (I: ${PL.NUM[H[0]]}), asked him what to do about the theatre (II: ${PL.NUM[H[1]]}), and asked permission for a fire brigade (III: ${PL.NUM[H[2]]}). Trajan sent back, more or less: you’re on the spot, you decide. In this game that path ends as <em>${esc(hist.ending.title)}</em>, #${hist.rank} of 125. ${me.rank < hist.rank ? 'You beat Pliny.' : me.rank === hist.rank ? 'You are Pliny.' : 'Pliny beat you. He was a lawyer, not a builder.'}</p><p class="mono small">The letters, sums and Trajan’s positions are real (Pliny, Letters, Book 10). Dates are compressed, the options are invented, and the outcomes are a simulation.</p></div>
      <div class="map"><div class="eyebrow">All 125 outcomes · ◆ you · P the real Pliny</div>
        <p class="mono small">Each block is your first letter; rows are the second, columns the third. ★ Laurels · ● Commended · ○ Pass or mixed · ▽ Censured · ✕ Recalled or riots. Tap any square.</p>
        <div class="mblocks">${[0, 1, 2, 3, 4].map(block).join('')}</div><div id="mcell" class="mono small"></div></div>
      <div class="why"><span class="eyebrow">The lessons in these letters</span><p>${[['sunk_cost', 'Sunk costs are sunk'], ['capital_rationing', 'Capital is a portfolio, not a queue'], ['real_options', 'Flexibility is worth money'], ['psych_safety', 'The truth needs a safe place to land'], ['decision_quality', 'Decision quality is not outcome quality']].map(([id, t]) => `<a class="chip back" href="../archive/index.html#c-${id}">${t}</a>`).join(' ')}</p></div>
      <div class="why"><span class="eyebrow">Why this game</span><p>Pliny had one adviser at a time and a month’s wait for every answer from Rome. You had five, at once, each reading a different part of the record, and none of them deciding. That is what an AI-enabled portfolio function looks like: not one oracle, but several lenses on the same mess, and a human who has to synthesise them and own the call.</p></div>
      <button class="next" id="again">Write the letters again →</button>
      <a class="chip back" href="../index.html">← The Aqueduct of Troas</a> <a class="chip back" href="../stardust/index.html">Game III: The Capex Fire Drill →</a> <a class="chip back" href="../archive/index.html">The Archive</a></section>`;
    window.scrollTo(0, 0);
    $$('.mc').forEach(b => b.onclick = () => { const o = all[+b.dataset.k]; $('#mcell').innerHTML = `<b>${PL.pathName(o.path)}</b> · ${esc(o.ending.title)} (#${o.rank}) · value ${fmtV(o.value)}, trust ${o.trust}, temper ${o.temper}`; });
    $('#again').disabled = true; setTimeout(() => { const a = $('#again'); if (a) a.disabled = false; }, 350);
    $('#again').onclick = () => { document.body.classList.remove('plarchive'); s = PL.newState(); li = 0; letter(); };
  }

  title();
})();
