/* The Archive: browse the lessons, or ask Tacitus. Scripted retrieval over the principles, not a language model. */
(function () {
  const $ = q => document.querySelector(q), $$ = q => Array.from(document.querySelectorAll(q));
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const P = AQ.CONTENT.principles, POP = AQ.CONTENT.popups || [], A = AQ.ARCHIVE;
  const SUCCESS = ['empire_state', 'madrid_metro', 'london_2012', 'heathrow_t5', 'guggenheim'];
  const examples = p => { const ex = POP.filter(x => x.principle === p.id).map(x => ({ title: x.title, text: x.text, img: `../assets/img/projects/${x.id}.svg` }));
    if (A.extra[p.id]) ex.push({ title: A.extra[p.id].title, text: A.extra[p.id].text, img: null }); return ex; };
  let lens = 'all', query = '';

  /* ---------- cards ---------- */
  function cards() {
    const q = query.toLowerCase();
    const list = P.filter(p => (lens === 'all' || p.sage === lens) && (!q || (p.title + ' ' + p.gist + ' ' + (A.from[p.id] || '') + ' ' + examples(p).map(e => e.title + ' ' + e.text).join(' ')).toLowerCase().includes(q)));
    $('#cards').innerHTML = list.length ? list.map(p => { const ex = examples(p);
      return `<article class="card2" id="c-${p.id}">
        <img src="../assets/img/principles/${p.id}.svg" alt="Sketch: ${esc(p.title)}" loading="lazy">
        <div class="cb"><div class="lens">${esc(A.lens[p.sage] || '')} · ${esc(p.sage[0].toUpperCase() + p.sage.slice(1))}</div>
          <h2>${esc(p.title)}</h2><p class="gist">${esc(p.gist)}</p>
          <div class="src"><b>Where it comes from</b>${esc(A.from[p.id] || p.who)}</div>
          ${ex.length ? `<div class="ex"><b>${ex.length > 1 ? 'Examples' : 'Example'}</b>${ex.slice(0, 2).map(e => `<div class="exrow${e.img ? '' : ' noimg'}">${e.img ? `<img src="${e.img}" alt="">` : ''}<div><strong>${esc(e.title)}.</strong> ${esc(e.text)}</div></div>`).join('')}</div>` : ''}
          <button class="ask1" data-id="${p.id}">Ask Tacitus about this</button></div></article>`; }).join('')
      : '<p class="empty">Nothing in the archive matches that. Try fewer words, or ask Tacitus.</p>';
    $$('.ask1').forEach(b => b.onclick = () => { const p = P.find(x => x.id === b.dataset.id); user('Tell me about ' + p.title.toLowerCase() + '.'); reply(about(p, true)); $('#arc .ask').scrollIntoView({ behavior: 'smooth' }); });
  }
  function filters() {
    const opts = [['all', 'All ' + P.length]].concat(Object.entries(A.lens).map(([k, v]) => [k, v]));
    $('#filters').innerHTML = opts.map(([k, v]) => `<button data-k="${k}" aria-pressed="${k === lens}">${esc(v)}</button>`).join('') + `<input id="fq" placeholder="Search the archive" aria-label="Search the archive" value="${esc(query)}">`;
    $$('#filters button').forEach(b => b.onclick = () => { lens = b.dataset.k; filters(); cards(); });
    $('#fq').oninput = e => { query = e.target.value; cards(); };
  }

  /* ---------- Tacitus ---------- */
  function user(t) { const d = document.createElement('div'); d.className = 'm u'; d.textContent = t; $('#alog').appendChild(d); }
  function reply(html, focusId) { const d = document.createElement('div'); d.className = 'm t'; d.innerHTML = html; $('#alog').appendChild(d); $('#alog').scrollTop = 1e6;
    if (focusId) { lens = 'all'; query = ''; filters(); cards(); const c = $('#c-' + focusId); if (c) { c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1800); } }
    chips(); }
  const link = id => `<a href="#c-${id}" data-go="${id}">${esc(P.find(p => p.id === id).title)}</a>`;
  function about(p, short) {
    const ex = examples(p)[0];
    return `<strong>${esc(p.title)}.</strong> ${esc(p.gist)} It comes from ${esc((A.from[p.id] || p.who).replace(/\.$/, ''))}.${ex ? ` For an example: ${esc(ex.title)}. ${esc(ex.text)}` : ''}${short ? '' : ` The card is below.`}`;
  }
  function score(text) {
    const t = text.toLowerCase(); let best = null, bs = 0;
    P.forEach(p => { const re = new RegExp('(' + (A.kw[p.id] || p.id) + ')', 'gi'); const n = (t.match(re) || []).length * 2 + (t.includes(p.title.toLowerCase()) ? 5 : 0);
      if (n > bs) { bs = n; best = p; } });
    return best;
  }
  function answer(text) {
    const t = text.trim();
    if (/are you (real|human|an? ai)|turing|are you a bot|sentient/i.test(t)) return [`Whether I am real will be decided by the record. I’m a few hundred lines of script over ${P.length} index cards, which is more than most archives can say.`];
    if (/^\s*(hi|hello|hey|salve|ave|good (morning|evening))\b/i.test(t)) return ['Salve. Sit. Ask me about a lesson by name, or ask a question you’re actually facing: why budgets lie, whether your project is special, what a fat tail is.'];
    if (/most important|matter(s)? most|one lesson|if you could keep|single|where (do i|should i) start/i.test(t)) return [`If I could keep one card it would be ${link('fel')}: most of a project’s fate is decided before anyone builds anything. If I could keep two, the second would be ${link('rcf')}, because it’s the cheapest honesty there is. And a third, for the finance side: ${link('roic_wacc')}. Building something on time and on budget is no use if it never earns its cost of capital.`, 'fel'];
    if (/success|went (well|right)|good (news|example)|on time|on budget|got it right/i.test(t)) return ['The archive isn’t only failures. ' + SUCCESS.map(id => { const x = POP.find(e => e.id === id); return x ? `<strong>${esc(x.title)}</strong>: ${esc(x.text.split('. ')[0])}.` : ''; }).join(' ') + ' Notice what they share: the hard thinking happened before the digging.'];
    const p = score(t);
    if (p) return [about(p), p.id];
    if (/random|surprise|anything|teach me|something/i.test(t)) { const r = P[Math.floor(Math.random() * P.length)]; return [about(r), r.id]; }
    if (/\bai\b|agent|sage|machine|model|llm/i.test(t)) return ['The sages in these games are scripted simulations, and they say so. What they show is real enough: an adviser can read everything and still be wrong, and the decision stays with whoever signs. Analysis can be delegated. Accountability can’t.'];
    if (/game|play|troas|pliny|stardust|fire drill|demo/i.test(t)) return ['Three rooms down the corridor: <a href="../index.html">Troas</a>, where one aqueduct goes wrong in five instalments; <a href="../pliny/index.html">Pliny’s Letters</a>, where a whole province goes wrong at once; and <a href="../stardust/index.html">the Capex Fire Drill</a>, where it all happens again on a Tuesday.'];
    return [`I keep ${P.length} drawers, and none of them is labelled with that. Try a name (${link('iron_law')}, ${link('fat_tails')}, ${link('watermelon')}), or a question you’re actually facing.`];
  }
  function ask(text) { user(text); const [html, id] = answer(text); reply(html, id); }
  function chips() {
    const c = ['Why do budgets lie?', 'What’s a fat tail?', 'Should capex be below depreciation?', 'NPV or IRR?', 'A difficult conversation?', 'Is my project special?', 'Which lesson matters most?', 'Give me a success story', 'Surprise me', 'Are you real?'];
    $('#achips').innerHTML = c.map(x => `<button>${esc(x)}</button>`).join('');
    $$('#achips button').forEach(b => b.onclick = () => ask(b.textContent));
  }
  document.addEventListener('click', e => { const a = e.target.closest('a[data-go]'); if (!a) return; e.preventDefault(); const id = a.dataset.go; lens = 'all'; query = ''; filters(); cards(); const c = $('#c-' + id); if (c) { c.scrollIntoView({ behavior: 'smooth' }); c.classList.add('flash'); setTimeout(() => c.classList.remove('flash'), 1800); } });
  $('#aform').onsubmit = e => { e.preventDefault(); const v = $('#ain').value.trim(); if (v) { $('#ain').value = ''; ask(v); } };

  reply(`Welcome to the archive. ${P.length} lessons, on building big things and on paying for them, each with where it came from and who learned it the hard way. Ask me anything, or browse below.`);
  filters(); cards();
  if (location.hash.startsWith('#c-')) setTimeout(() => { const c = $(location.hash); if (c) c.scrollIntoView(); }, 50);
})();
