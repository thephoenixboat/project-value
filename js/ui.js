/* UI rendering, mobile-first. Decisions are select-then-confirm (no accidental taps on phones). */
window.AQ = window.AQ || {};

AQ.SAGE_META = {
  Minerva:  { n: '01', verb: 'Shape it',    img: 'assets/img/sage_minerva.jpg',  desc: 'An AI system for project shaping, modelled on the Roman goddess of wisdom' },
  Maecenas: { n: '02', verb: 'Fund it',     img: 'assets/img/sage_maecenas.jpg', desc: 'An AI system for capital allocation, modelled on Rome’s great patron of the arts' },
  Cato:     { n: '03', verb: 'Judge it',    img: 'assets/img/sage_cato.jpg',     desc: 'An AI system for decision review, modelled on Cato the Elder, Rome’s censor' },
  Agrippa:  { n: '04', verb: 'Build it',    img: 'assets/img/sage_agrippa.jpg',  desc: 'An AI system for delivery and risk, modelled on Rome’s master builder' },
  Tacitus:  { n: '05', verb: 'Remember it', img: 'assets/img/sage_tacitus.jpg',  desc: 'An AI system for lessons learned, modelled on the historian of imperial Rome' }
};
AQ.POPUP_IMG = { nicomedia: 'temple_ruins', kashagan: 'offshore_platform', flamanville: 'steel_truss', empire_state: 'steel_truss', madrid_metro: 'steel_truss',
  sydney_opera: 'lng_terminal_dusk', default: 'lng_terminal_dusk' };

AQ.$ = sel => document.querySelector(sel);
/* Concept-specific wording: the props thread lives in the tunnel (Long Line), the trench (Siphon) or the excavation (Cisterns). */
AQ.conceptText = (t, s) => !t || !s || !s.concept || s.concept === 'long_line' ? t
  : s.concept === 'siphon' ? t.replace(/east heading/gi, 'siphon trench').replace(/headings met/gi, 'pipe runs met').replace(/\btunnel\b/gi, 'trench')
  : t.replace(/east heading/gi, 'north cistern dig').replace(/headings met/gi, 'cistern walls closed').replace(/\btunnel\b/gi, 'excavation');
AQ.esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
AQ.fmt = k => { const a = Math.abs(k); return (k < 0 ? '−' : '') + (a >= 1000 ? (a / 1000).toFixed(1) + 'm' : Math.round(a) + 'k') + ' dr'; };
AQ.dfmt = (x, inv) => { if (!x) return ''; const good = inv ? x < 0 : x > 0; return `<span class="d ${good ? 'up' : 'down'}">${x > 0 ? '▲' : '▼'} ${AQ.fmt(Math.abs(x))}</span>`; };
AQ.sign = t => AQ.esc(t).replace(/(Insight:|Idea:|Encouragement:|Where the next drachma goes:|Ceterum censeo:|Agrippa’s Read:|The lesson:)(.*)$/s, '<span class="sig">$1$2</span>');

AQ.ui = {
  /* Header: the five stages (one per sage), the year and favour. */
  hud(s, level) {
    const names = Object.keys(AQ.SAGE_META), at = level ? level.n : 0;
    const stages = names.map((n, j) => `<span class="${j + 1 === at ? 'now' : j + 1 < at ? 'done' : ''}" title="${n}">${['I', 'II', 'III', 'IV', 'V'][j]}<b>${AQ.SAGE_META[n].verb.replace(/ it$/, '')}</b></span>`).join('');
    AQ.$('#hudrow').innerHTML = `<div class="stages" aria-label="Stage ${at || 0} of 5${level ? ': ' + level.sage : ''}">${stages}</div>`
      + `<span class="yr">AD ${s.year}</span><span class="favour" title="Political capital">⚖ Favour ${s.pc}</span>`
      + `<button class="hudbtn" id="guidebtn" aria-label="Field guide" title="Field guide (?)"><span>Guide</span></button>`;
    AQ.$('#guidebtn').onclick = () => AQ.ui.tools.guide();
  },

  /* The aqueduct as an engineering section: the chosen concept's route, built arch by arch through the delivery years.
     concept: 'long_line' | 'cisterns' | 'siphon' | undefined (design study). */
  section(s, concept) {
    if (!s || document.body.classList.contains('architect')) return '';
    const c = concept || s.concept, route = { long_line: 0, cisterns: 1, siphon: 2 }[c];
    const name = { long_line: 'The Long Line', cisterns: 'Cisterns and wells', siphon: 'The siphon' }[c] || 'Design study';
    const built = Math.min(10, Math.max(0, (s.year - 131) * 2.5)), stone = '#d0b07d';
    const water = route === 1 ? 'M15 36H105V70H195V38H310V71H395V38H512V70H590V38H668' : route === 2 ? 'M15 28H110L220 78H465L555 33H668' : 'M15 30L668 34';
    const works = route === 1 ? [90, 295, 497].map(x => `<path d="M${x} 36v46h120V36l-60 -16zM${x + 8} 38h104v37h-104z"/>`).join('')
      : route === 2 ? '<path d="M15 34H109L219 84H466L556 39H668M209 80v12h20v-8M455 84v8h20V79"/>'
      : Array.from({ length: 10 }, (_, j) => `<g transform="translate(${42 + 60 * j} ${31 + j * .35})" opacity="${built > j ? 1 : .6}"><path d="M0 0H60V60H56V38A26 26 0 0 0 4 38V60H0ZM0 6H60M0 38h6m48 0h6" fill="${built > j ? '#ccb17e30' : 'url(#hatch)'}"/></g>`).join('');
    return `<svg viewBox="0 0 685 110" class="section" role="img" aria-label="Section of the aqueduct: ${name}${route === 0 ? ', ' + Math.floor(built) + ' of 10 arches built' : ''}"><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse"><path d="M0 6L6 0" stroke="#c9ad773b"/></pattern></defs>
      <g fill="none" stroke="#b69e7259"><path d="M18 17H665M18 50H665M18 83H665" stroke-dasharray="2 5"/>${Array.from({ length: 11 }, (_, j) => `<path d="M${42 + 60 * j} 14v82" stroke-dasharray="1 5"/>`).join('')}</g>
      <g fill="none" stroke="${stone}" stroke-width="1.4">${works}<path d="M8 33Q48 27 97 55T245 81Q358 105 522 79T675 37V96H8Z" fill="url(#hatch)" stroke="#958668"/></g>
      ${route == null ? '' : `<path d="${water}" fill="none" stroke="#9cded4" stroke-width="3" stroke-dasharray="8 5" class="water"/>`}
      <g font-family="JetBrains Mono, monospace" fill="#dcc79c" font-size="11" letter-spacing="1.8"><text x="14" y="13">SPRINGS</text><text x="670" y="13" text-anchor="end">TROAS</text><text x="342" y="13" text-anchor="middle">${name.toUpperCase()}</text></g></svg>`;
  },

  tiles(s, prev) {
    const m = s.history[s.history.length - 1]; if (!m) return;
    const bpv = m.bp.mode === 'forecast' ? m.bp.value + '%' : m.bp.value;
    const bpk = m.bp.mode === 'forecast' ? 'On-budget odds' : 'Budget score';
    AQ.$('#tiles').innerHTML = `
      <button class="tile ${prev ? 'flash' : ''}" data-t="rav"><div class="k">Value (risked)</div><div class="v">${AQ.fmt(m.rav)}</div>${prev ? AQ.dfmt(m.rav - prev.rav) : '<div class="d"></div>'}</button>
      <button class="tile${m.downside.p1 < AQ.LIMITS.p1Floor ? ' redline' : ''}" data-t="down"><div class="k">Downside value (1% chance)</div><div class="v">${AQ.fmt(m.downside.p1)}</div>${m.downside.p1 < AQ.LIMITS.p1Floor && !s.flags.sanctioned ? '<div class="d" style="color:var(--bad)">Below zero: Cato won’t sign</div>' : prev && prev.downside.p1 != null ? AQ.dfmt(m.downside.p1 - prev.downside.p1) : ''}</button>
      ${s.flags.gateBase ? (() => { const pct = Math.round(100 * AQ.eac(s) / AQ.sanction(s)); return `<button class="tile ${pct > 115 ? 'warn' : ''}" data-t="overall"><div class="k">Overall vs sanction</div><div class="v">${pct}%</div><div class="d">limit 125% \u00b7 ${AQ.fmt(AQ.sanction(s))}</div></button>`; })()
        : `<button class="tile" data-t="bp"><div class="k">${bpk}</div><div class="v">${bpv}</div><div class="d">ask ${AQ.fmt(s.ask || 0)}</div></button>`}`;
    const iy = AQ.EXEC_YEARS.filter(y => s.actual[y] != null).pop();
    const iyv = iy ? Math.round(100 * AQ.yearVariance(s, iy)) : null;
    const cls = (v, warn, bad) => v <= bad ? 'bad' : v <= warn ? 'warn' : '';
    AQ.$('#conds').innerHTML = `
      <button class="cond ${cls(s.eng, 55, 40)}" data-t="eng"><span>Engineering</span><b>${s.eng}</b></button>
      <button class="cond ${cls(s.safety, 60, 45)}" data-t="safety"><span>Safety</span><b>${s.safety}</b></button>
      <button class="cond ${cls(s.pc, 20, 8)}" data-t="pc"><span>Favour</span><b>${s.pc}</b></button>
      <button class="cond ${iyv == null ? '' : Math.abs(iyv) > 10 ? 'bad' : Math.abs(iyv) > 6 ? 'warn' : ''}" data-t="iy"><span>In-year</span><b>${iyv == null ? '\u2014' : (iyv > 0 ? '+' : '') + iyv + '%'}${s.strikes ? ' \u2716'.repeat(s.strikes) : ''}</b></button>`;
    const det = AQ.$('#tiledetail');
    AQ.$('#hud').querySelectorAll('.tile, .cond').forEach(b => b.onclick = () => {
      const t = b.dataset.t, open = det.classList.contains('open') && det.dataset.t === t;
      det.dataset.t = t; det.classList.toggle('open', !open);
      det.innerHTML = t === 'rav' ? `Risk-adjusted value = benefit − cost − Σ(p × impact) of open risks. Band ±${AQ.fmt(m.sigma)}. It narrows to actual value as risks close.`
        : t === 'down' ? `Downside value (P1): across ${AQ.MC_DRAWS} Monte Carlo futures, only 1 in 100 comes out worse than ${AQ.fmt(m.downside.p1)}. The average of the worst 10% is ${AQ.fmt(m.downside.es)}. Risks here compound: bad ground drives contractor stress, which drives rework. The rule: at sanction, Cato will not sign a case whose 1% downside is below zero. Shaping choices move it most, and Cato’s conditions are the last chance to pull it back.`
        : t === 'overall' ? `Estimate at completion ${AQ.fmt(AQ.eac(s))} against a sanction of ${AQ.fmt(AQ.sanction(s))}${s.flags.held ? ' (incl. ' + AQ.fmt(s.flags.held) + ' held by Hadrian\u2019s office)' : ''}. Spent so far ${AQ.fmt(s.spentToDate)}. Over 125% of sanction and the Emperor halts the works.`
        : t === 'eng' ? `Engineering integrity: will the water actually flow? Under ${AQ.LIMITS.engFails} at commissioning it fails; ${AQ.LIMITS.engFails}\u2013${AQ.LIMITS.engWorks} is a coin-toss. Surveys, checks and owner control raise it. Gradient, ground and joint failures cut it.`
        : t === 'safety' ? `Safety margin. Under ${AQ.LIMITS.safetyIncident} with an open hazard means a major incident, and the game ends. Rushing (night shifts, extra gangs) wears it down.${s.hazard.unlocked && !s.hazard.fixed ? ' Known hazard: the reused props. Fix it.' : ''}`
        : t === 'pc' ? 'Political capital: Hadrian\u2019s favour and local goodwill. At zero you\u2019re recalled and the project dies. Spend it on purpose, and earn it back on purpose.'
        : t === 'iy' ? `In-year: actual vs plan for the latest year. More than 10% off, over OR under, is a strike. Two strikes in a row and the treasury freezes funding. Strikes: ${s.strikes}.`
        : m.bp.mode === 'forecast' ? `Chance that total cost lands within ±10% of your ask (${AQ.fmt(s.ask || 0)}). Hadrian’s 3m starts near zero.`
        : 'Plan vs actual: ' + AQ.EXEC_YEARS.filter(y => s.actual[y] != null).map(y => `AD${y} ${AQ.fmt(s.plan[y] || 0)}→${AQ.fmt(s.actual[y])}`).join(' · ');
    });
  },

  hero({ img, eyebrow, title, sageName, verb, body, button, extra }, onNext) {
    AQ.$('#app').innerHTML = `<section class="hero"><div class="img" style="background-image:url('${img}')" role="img" aria-label=""></div><div class="txt">
      ${eyebrow ? `<div class="eyebrow">${eyebrow}</div>` : ''}
      ${sageName ? `<h1 class="sage-name">${AQ.esc(sageName)}</h1>` : ''}${verb ? `<div class="verb">${AQ.esc(verb)}</div>` : ''}
      ${title ? `<h1>${AQ.esc(title)}</h1>` : ''}${body ? `<p>${AQ.esc(body)}</p>` : ''}${extra || ''}
      <button class="next">${button || 'Continue'} →</button></div></section>`;
    AQ.$('#app .next').onclick = AQ.once(onNext); AQ.arm(AQ.$('#app .next')); window.scrollTo(0, 0);
  },

  /* Renders any decision type. onConfirm(payload). onChange(current) keeps the chat agent aware of the live selection. */
  decision(level, dec, { onConfirm, onChange, top }) {
    let current = dec.type === 'slider' ? dec.initial : dec.type === 'multi' ? [] : null;
    const app = AQ.$('#app');
    let body = '';
    if (dec.type === 'slider') {
      body = `<div class="slider"><div class="val" id="sv"></div><div class="lab" id="sl"></div><div class="mono pvline" id="sn"></div>
        <input type="range" id="sr" min="${dec.min}" max="${dec.max}" step="${dec.step}" value="${dec.initial}" aria-label="${AQ.esc(dec.prompt)}">
        <div class="ticks"><span>${dec.unit === 'k dr' ? AQ.fmt(dec.min) : dec.min}</span><span>${dec.unit === 'k dr' ? AQ.fmt(dec.max) : dec.max}</span></div></div>`;
    } else {
      body = `<div class="opts" role="${dec.type === 'multi' ? 'group' : 'radiogroup'}">${dec.options.map((o, i) =>
        `<button class="opt" data-i="${i}" ${dec.type === 'multi' ? 'role="checkbox" aria-checked="false"' : 'role="radio" aria-pressed="false"'}>${dec.type === 'multi' ? '<span class="chk">[ ]</span>' : ''}${AQ.esc(o.label)}${dec.preview && dec.preview(o) ? `<span class="pv">${AQ.esc(dec.preview(o))}</span>` : ''}</button>`).join('')}</div>`;
    }
    app.innerHTML = `${AQ.ui.section(AQ._state && AQ._state())}${top || ''}
      ${dec.brief ? `<p class="brief">${AQ.esc(dec.brief)}</p>` : ''}
      <p class="prompt">${AQ.esc(dec.prompt)}</p>${body}
      <div id="tools"></div><div id="addon"></div>
      <button class="confirm" ${dec.type === 'choice' ? 'disabled' : ''}>Decide →</button>
      <p class="eyebrow" style="text-align:center;margin-top:.6rem">Your decision · ${level.sage} advises, you decide</p>`;
    const confirm = app.querySelector('.confirm');
    if (dec.type === 'slider') {
      const r = app.querySelector('#sr');
      let tmr = null;
      const upd = () => { current = +r.value; app.querySelector('#sv').textContent = dec.unit === 'k dr' ? AQ.fmt(current) : current;
        app.querySelector('#sl').textContent = dec.label ? dec.label(current) : ''; onChange && onChange(current); AQ.ui.tools.slide(current);
        if (dec.liveNote) { clearTimeout(tmr); tmr = setTimeout(() => { const n = app.querySelector('#sn'); if (n) n.innerHTML = dec.liveNote(current); }, 120); } };
      r.oninput = upd; upd();
      AQ.ui.tools.render(level, dec, () => current);
    } else {
      const bind = b => b.onclick = () => {
        const o = dec.options[+b.dataset.i];
        if (dec.type === 'multi') {
          const on = b.getAttribute('aria-checked') !== 'true'; b.setAttribute('aria-checked', on); b.querySelector('.chk').textContent = on ? '[✓]' : '[ ]';
          current = on ? current.concat(o) : current.filter(x => x !== o);
          confirm.textContent = current.length ? `Accept ${current.length} condition${current.length > 1 ? 's' : ''} →` : 'Accept none →';
        } else {
          app.querySelectorAll('.opt').forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true');
          current = o; confirm.disabled = false;
        }
        onChange && onChange(current); AQ.ui.tools.mark();
      };
      app.querySelectorAll('.opts .opt').forEach(bind);
      /* Options unlocked by asking a sage appear here, mid-decision. */
      AQ.ui._addOption = (o) => {
        const i = dec.options.indexOf(o); const box = app.querySelector('.opts'); if (!box || i < 0) return;
        box.insertAdjacentHTML('beforeend', `<button class="opt unlocked" data-i="${i}" role="radio" aria-pressed="false"><span class="eyebrow gold" style="display:block">\u2726 Unlocked by asking</span>${AQ.esc(o.label)}${dec.preview && dec.preview(o) ? `<span class="pv">${AQ.esc(dec.preview(o))}</span>` : ''}</button>`);
        bind(box.lastElementChild); AQ.ui.tools.render(level, dec);
      };
      if (dec.type === 'multi') confirm.textContent = 'Accept none →';
      AQ.ui.tools.render(level, dec);
    }
    AQ.ui.addons = {};
    confirm.onclick = AQ.once(() => { confirm.disabled = true; onConfirm(current, Object.assign({}, AQ.ui.addons)); });
    window.scrollTo(0, 0);
  },

  consequence({ level, label, before, after, narration, principles, popups, reply }, onNext) {
    const d = (a, b, inv) => { const x = a - b; return x ? `${x > 0 ? '▲' : '▼'} ${AQ.fmt(Math.abs(x))}` : 'no change'; };
    const pcd = after.pc - before.pc;
    AQ.$('#app').innerHTML = `
      <div class="decided"><div class="eyebrow">You decided</div><p>${AQ.esc(label)}</p></div>
      <div class="deltas"><div>Value ${d(after.rav, before.rav)}</div><div>1% downside ${d(after.downside.p1, before.downside.p1)}</div>
        <div>Favour ${pcd ? (pcd > 0 ? '▲ ' : '▼ ') + Math.abs(pcd) : 'no change'}</div><div>Spent ${AQ.fmt(after.spent)}</div></div>
      ${narration ? `<p>${narration}</p>` : ''}
      ${reply ? `<div class="msg sage" style="max-width:100%">${AQ.sign(reply)}</div>` : ''}
      ${(principles || []).map(p => `<details class="card"><summary><span class="eyebrow gold">Principle unlocked</span><br><strong>${AQ.esc(p.title)}</strong></summary><div class="body"><p>${AQ.esc(p.gist)}</p><p class="eyebrow">${AQ.esc(p.who)}</p></div></details>`).join('')}
      ${(popups || []).map(p => `<details class="card"><summary><span class="eyebrow">Two thousand years on…</span><br><strong>${AQ.esc(p.title)}</strong></summary>
        <img src="assets/img/projects/${p.id}.${(AQ.OWN_PHOTOS || []).includes(p.id) ? 'jpg' : 'svg'}" alt="${AQ.esc(p.title)}" data-fallback="assets/img/projects/${p.id}.svg|assets/img/${AQ.POPUP_IMG[p.id] || AQ.POPUP_IMG.default}_thumb.jpg" onerror="const f=(this.dataset.fallback||'').split('|').filter(Boolean);if(f.length){this.src=f.shift();this.dataset.fallback=f.join('|');if(!f.length)this.dataset.own='no'}"><div class="credit"></div><div class="body"><p>${AQ.esc(p.text)}</p>
        <p class="eyebrow gold">→ ${AQ.esc((AQ.CONTENT.principles.find(x => x.id === p.principle) || {}).title || '')}</p></div></details>`).join('')}
      <button class="next">Continue →</button>`;
    AQ.$('#app .next').onclick = AQ.once(onNext); AQ.arm(AQ.$('#app .next')); window.scrollTo(0, 0);
    AQ.ui.wikiImages();
  },

  /* To use your own photo for a pop-up, save it as assets/img/projects/<id>.jpg and add the id to AQ.OWN_PHOTOS. */
  /* Pop-up images are local only (own photo -> drawn SVG -> deck image; see assets/img/projects/README).
     The former Wikipedia lookup was removed: no third-party requests, so nothing for a corporate proxy to block. */
  wikiImages() {},

  /* Add-on toggle (e.g. the props fix) rendered above the confirm button; can appear mid-decision. */
  addon(label, key, opts) {
    key = key || 'props'; opts = opts || {};
    const box = AQ.$('#addon'); if (!box || box.querySelector(`[data-k="${key}"]`)) return;
    const on = opts.on !== false;
    const eyebrow = opts.eyebrow || 'Safety action \u00b7 not a trade-off \u00b7 doesn\u2019t use your move';
    box.insertAdjacentHTML('beforeend', `<div class="eyebrow" style="color:var(--good);margin-top:.5rem">${AQ.esc(eyebrow)}</div><button class="opt addon" data-k="${key}" role="checkbox" aria-checked="${on}"><span class="chk">${on ? '[\u2713]' : '[ ]'}</span>${AQ.esc(label)}</button>`);
    AQ.ui.addons[key] = on;
    const b = box.querySelector(`[data-k="${key}"]`);
    b.onclick = () => { AQ.ui.addons[key] = !AQ.ui.addons[key]; b.setAttribute('aria-checked', AQ.ui.addons[key]); b.querySelector('.chk').textContent = AQ.ui.addons[key] ? '[\u2713]' : '[ ]'; };
  },

  /* History vs game: what's real and what's dramatised, so a historian doesn't derail the point. */
  historyPanel() {
    return `<details class="card hvg"><summary><span class="eyebrow gold">History vs game</span><br><strong>What\u2019s real, and what\u2019s dramatised</strong></summary><div class="body">
      <p><b>Real (Philostratus):</b> Herodes Atticus asked Hadrian for 3 million drachmae to give Alexandria Troas a water supply. It cost about 7 million. The governors of Asia complained to the Emperor, and Herodes\u2019 father paid the difference.</p>
      <p><b>Real, elsewhere:</b> Nicomedia abandoned two aqueducts (Pliny to Trajan, c. AD 111). At Saldae (c. AD 150) two tunnel crews dug past each other. Pergamon built a pressurised siphon centuries earlier.</p>
      <p><b>Dramatised:</b> the five sages, the three concepts, every number, the Quintilii dispute (their rivalry with Herodes came later), the Nicaea props collapse (invented for the safety lesson) and the year-by-year events. The overrun is the anchor. The dilemmas are plausible industrial lessons, not the historical record.</p></div></details>`;
  },

  /* Where it was really lost: the chain of decisions, earliest first, with the root marked. */
  postMortem(s) {
    const rc = AQ.CONTENT.rootCause && AQ.CONTENT.rootCause(s); if (!rc) return '';
    return `<div class="pm"><div class="eyebrow gold">Post-mortem \u00b7 where it was really lost</div><p class="pmline">${AQ.esc(rc.line)}</p>
      ${rc.chain.map(c => `<div class="pmrow ${c === rc.root ? 'root' : ''}"><div class="pmy">AD ${c.year}<br><span>${AQ.esc(c.sage)}</span></div>
        <div><strong>${c === rc.root ? 'The root: ' : ''}${AQ.esc(c.decision)}</strong><br>${AQ.esc(AQ.conceptText(c.what, s))} <em>${AQ.esc(AQ.conceptText(c.consequence, s))}</em></div></div>`).join('')}
      <p class="mono" style="font-size:.72rem;opacity:.85">Poor calls don\u2019t show when you make them. They show up later. ${rc.gap > 0 ? `This one took ${rc.gap} year${rc.gap > 1 ? 's' : ''} to surface.` : ''}</p></div>`;
  },

  lossScreen(s, onAgain) {
    const L = AQ.CONTENT.lossReasons[s.lost.reason];
    AQ.$('#chatbar').innerHTML = '';
    AQ.ui.hero({ img: `assets/img/${L.img}.jpg`, eyebrow: `Game over \u00b7 AD ${s.lost.year}`, title: L.title,
      extra: `<p>${AQ.esc(AQ.conceptText(L.text, s))}</p>${AQ.ui.postMortem(s)}<p class="gold"><em>Tacitus: ${AQ.esc(L.tacitus)}</em></p>
        <p class="mono" style="font-size:.78rem">Asked ${AQ.fmt(s.ask)} \u00b7 spent ${AQ.fmt(s.spentToDate)} \u00b7 engineering ${s.eng} \u00b7 safety ${s.safety} \u00b7 favour ${s.pc} \u00b7 strikes ${s.strikes} \u00b7 seed ${s.seed}</p>
        <button class="chip" id="skiparchive" style="margin-top:.4rem">Skip the Imperial Archive. Play again</button>`, button: 'Enter the Imperial Archive' }, onAgain);
    const sk = AQ.$('#skiparchive'); if (sk) sk.onclick = () => location.reload();
  },

  /* ---------- chat ---------- */
  chat: {
    ctx: null, log: [],
    setSage(level, s) {
      const meta = AQ.SAGE_META[level.sage];
      this.level = level; this.s = s; this.log = [];
      AQ.$('#chatbar').innerHTML = `<button class="open" aria-label="Ask ${level.sage}"><img class="av" src="${meta.img.replace('.jpg', '_thumb.jpg')}" alt="">
        <span>Ask ${level.sage}…</span><span class="q" id="qleft"></span></button>`;
      AQ.$('#chatbar .open').onclick = () => this.open();
      AQ.$('#sheethead').innerHTML = `<img class="av" src="${meta.img.replace('.jpg', '_thumb.jpg')}" alt=""><div><div class="eyebrow">AI AGENT ${meta.n}</div><strong style="letter-spacing:.18em">${level.sage.toUpperCase()}</strong></div><button class="x" aria-label="Close">×</button>`;
      AQ.$('#sheethead .x').onclick = () => this.close();
      AQ.$('#sheet .scrim').onclick = () => this.close();
      AQ.$('#log').innerHTML = `<div class="msg sage">I advise; you decide. I can see your risk register, your numbers and your standing at court. Ask me anything about this decision. Time is short, so choose your questions.</div>`;
      AQ.$('#ask').onsubmit = (e) => { e.preventDefault(); const v = AQ.$('#askinput').value.trim(); if (v) { AQ.$('#askinput').value = ''; this.send({ text: v }, v); } };
      this.refresh();
    },
    setContext(ctx) { this.ctx = ctx; this.refresh(); },
    refresh() {
      const left = AQ.agent.remaining();
      const q = AQ.$('#qleft'); if (q) q.textContent = `${left} question${left === 1 ? '' : 's'} left`;
      if (!this.ctx) { AQ.$('#chips').innerHTML = ''; return; }
      AQ.$('#chips').innerHTML = AQ.agent.presets(this.ctx).map(p => `<button class="chip" data-id="${p.id}">${AQ.esc(p.label)}</button>`).join('');
      AQ.$('#chips').querySelectorAll('.chip').forEach(c => c.onclick = () => this.send({ id: c.dataset.id }, c.textContent));
    },
    open() { AQ.$('#sheet').classList.add('open'); setTimeout(() => AQ.$('#log').scrollTop = 1e6, 30); },
    close() { AQ.$('#sheet').classList.remove('open'); },
    async send(q, shown) {
      this.push('me', shown);
      if (!this.ctx) {
        /* Between decisions: still answer, from the easter eggs, a greeting, or a nudge. Costs nothing. */
        const txt = (q.text || '').trim(), sage = this.level ? this.level.sage : 'The sage';
        let a = null;
        try {
          const idle = { s: this.s, level: this.level, dec: null, current: null, idle: true, _text: txt };
          const e = txt && (AQ.CONTENT.eggs || []).find(x => x.re.test(txt));
          if (e) a = e.answer(idle);
        } catch (err) { a = null; }
        if (!a && /^\s*(hi|hello|hey|salve|ave)\b/i.test(txt)) a = { text: `Salve. I’m ${sage}. Nothing’s on the table this second. Carry on, and when the next decision lands, ask me anything about it.` };
        if (!a) a = { text: `Nothing to decide this second, so I’ve nothing worth costing you a question for. Carry on, and the moment the next call lands, ask me again. I’ll have the numbers ready.` };
        const t = this.push('typing', '… thinking');
        await new Promise(r => setTimeout(r, 350));
        t.remove(); this.push('sage', a.text, null, a.card); return;
      }
      const t = this.push('typing', '… thinking');
      await new Promise(r => setTimeout(r, 450 + Math.random() * 400));
      let a;
      try { a = await AQ.agent.ask(this.ctx, q); }
      catch (e) { console.error(e); a = { text: 'I lost my thread there. Ask me that another way, or try one of the suggestions below.', sig: null }; }
      t.remove();
      this.push('sage', a.text, a.sig, a.card);
      this.refresh();
    },
    push(who, text, sig, card) {
      const el = document.createElement('div'); el.className = 'msg ' + who;
      const link = t => AQ.esc(t).replace(/(https:\/\/[^\s<]+[^\s<.,)])/g, '<a href="$1" target="_blank" rel="noopener">$1</a>');
      el.innerHTML = link(text) + (card ? `<div class="chatcard"><img src="${card.img}" alt="${AQ.esc(card.title)}"><strong>${AQ.esc(card.title)}</strong><p>${AQ.esc(card.body)}</p>${card.link ? `<a href="${card.link}" target="_blank" rel="noopener">Read more</a>` : ''}</div>` : '') + (sig ? `<span class="sig">${AQ.esc(sig)}</span>` : '');
      AQ.$('#log').appendChild(el); AQ.$('#log').scrollTop = 1e6; return el;
    }
  }
};

/* ---------- Decision tools: forecast by option, Call the council, Decision Lab, field guide, presenter mode ----------
   Everything here reads the engine (AQ.project, AQ.simulate, AQ.pairedTrials); nothing is faked in the UI. */
AQ.ui.tools = {
  rows: null, dec: null, level: null, sim: null,
  /* Which decisions get tools: real choices before and during the works, plus the ask. Not the year-end close or Tacitus. */
  eligible(dec) {
    const s = AQ._state && AQ._state();
    if (!s || !dec || document.body.classList.contains('architect') || /^close/.test(dec.id)) return false;
    return (dec.type === 'choice' && dec.options && dec.options.length > 1) || dec.id === 'the_ask';
  },
  render(level, dec, getCurrent) {
    const box = AQ.$('#tools'); this.level = level; this.dec = dec; this.rows = null; this.sim = null;
    if (!box) return;
    if (!this.eligible(dec)) { box.innerHTML = ''; return; }
    const s = AQ._state(), f = AQ.fmt;
    if (dec.type === 'slider') {
      const sim = AQ.simulate(s, 1200); this.sim = { costs: sim.costs, s };
      box.innerHTML = `<section class="curve" aria-label="Cost forecast against your ask">
        <div class="curvehead"><span class="eyebrow">Forecast · total cost, before this decision</span><span class="legend">P50 ${f(AQ.pct(sim.costs, .5))} · P80 ${f(AQ.pct(sim.costs, .8))}</span></div>
        <svg viewBox="0 0 300 84" preserveAspectRatio="none" class="scurve" aria-hidden="true"><path d="M6 80H294" stroke="#ffffff1c" stroke-dasharray="3 4" vector-effect="non-scaling-stroke"/><path d="${this.sPath(sim.costs)}" fill="none" stroke="#92d5ca" stroke-width="2" vector-effect="non-scaling-stroke"/><line id="askline" y1="2" y2="82" stroke="#efc68a" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>
        <p class="mono pvline" id="cover"></p>${this.buttons(false)}</section>`;
      this.bind(); this.slide(getCurrent ? getCurrent() : dec.initial); return;
    }
    const btns = [...AQ.$('#app').querySelectorAll('.opts .opt')];
    this.rows = btns.map((b, j) => { const o = dec.options[+b.dataset.i]; return { o, b, letter: 'ABCDEFGH'[j], p: AQ.project(s, dec, o) }; });
    const ask = s.ask || 3000, lo = Math.min(ask, ...this.rows.map(r => r.p.p30)) * 0.92, hi = Math.max(ask, ...this.rows.map(r => r.p.p80)) * 1.06;
    const x = v => (100 * (v - lo) / (hi - lo)).toFixed(1);
    box.innerHTML = `<section class="curve" aria-label="Cost forecast by option">
      <div class="curvehead"><span class="eyebrow">Forecast · total cost by option</span><span class="legend">bar P50 to P80 · gold line: ${s.flags.sanctioned ? 'sanction' : 'the ask'} ${f(ask)}</span></div>
      ${this.rows.map(r => `<div class="crow" data-i="${r.b.dataset.i}"><b class="letter">${r.letter}</b>
        <div class="track"><span class="band" style="left:${x(r.p.p50)}%;width:${Math.max(1, x(r.p.p80) - x(r.p.p50))}%"></span><span class="mid" style="left:${x(r.p.p50)}%"></span><span class="ask" style="left:${x(ask)}%"></span></div>
        <span class="nums">P50 ${f(r.p.p50)} · P80 ${f(r.p.p80)}</span></div>`).join('')}
      ${this.buttons(true)}</section>`;
    this.bind(); this.mark();
  },
  buttons(lab) {
    return `<div class="tbtns"><button class="chip" id="t-council">Call the council <span>· 5 views</span></button>${lab ? '<button class="chip" id="t-lab">Decision Lab <span>· 100 futures</span></button>' : ''}</div>`;
  },
  bind() {
    const c = AQ.$('#t-council'), l = AQ.$('#t-lab');
    if (c) c.onclick = () => this.council(c);
    if (l) l.onclick = () => this.lab(l);
  },
  sPath(costs) {
    const lo = costs[0], hi = costs[costs.length - 1], pts = [];
    for (let k = 0; k <= 60; k++) { const v = lo + (hi - lo) * k / 60; let n = 0; while (n < costs.length && costs[n] <= v) n++;
      pts.push(`${(6 + 288 * k / 60).toFixed(1)} ${(80 - 74 * n / costs.length).toFixed(1)}`); }
    this.range = [lo, hi]; return 'M' + pts.join('L');
  },
  slide(v) {
    if (!this.sim || !AQ.$('#askline')) return;
    const [lo, hi] = this.range, costs = this.sim.costs, xx = 6 + 288 * Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
    let n = 0; while (n < costs.length && costs[n] <= v) n++;
    AQ.$('#askline').setAttribute('x1', xx); AQ.$('#askline').setAttribute('x2', xx);
    AQ.$('#cover').textContent = `Gold line: your ask. Rising line: the share of futures that cost less. An ask of ${AQ.fmt(v)} covers the whole cost in ${Math.round(100 * n / costs.length)} futures out of 100.`;
  },
  mark() {
    if (!this.rows) return;
    document.querySelectorAll('.curve .crow').forEach(el => {
      const b = AQ.$(`#app .opts .opt[data-i="${el.dataset.i}"]`); el.classList.toggle('sel', !!b && b.getAttribute('aria-pressed') === 'true');
    });
  },
  selected() { return this.rows && (this.rows.find(r => r.b.getAttribute('aria-pressed') === 'true') || null); },
  projections() {
    if (this.rows) return this.rows;
    const s = AQ._state(), v = +((AQ.$('#sr') || {}).value || this.dec.initial);
    return [{ letter: AQ.fmt(v), o: { label: 'Ask for ' + AQ.fmt(v) }, p: AQ.project(s, this.dec, v) }];
  },

  /* A panel in the Project Value style; Esc, × or the backdrop close it, and focus returns to the opener. */
  modal(eyebrow, title, html, back, cls) {
    const v = document.createElement('div'); v.className = 'pvmodal' + (cls ? ' ' + cls : '');
    v.setAttribute('role', 'dialog'); v.setAttribute('aria-modal', 'true'); v.setAttribute('aria-label', title);
    v.innerHTML = `<div class="apanel"><button class="x" aria-label="Close">×</button><div class="eyebrow">${eyebrow}</div><h2>${AQ.esc(title)}</h2>${html}</div>`;
    document.body.appendChild(v);
    const k = e => { if (e.key === 'Escape') close(); };
    const close = () => { v.remove(); document.removeEventListener('keydown', k); if (back && back.isConnected) back.focus(); };
    document.addEventListener('keydown', k); v.querySelector('.x').onclick = close; v.onclick = e => { if (e.target === v) close(); };
    v.querySelector('.x').focus(); return v;
  },

  council(back) {
    const C = AQ.CONTENT.council, s = AQ._state(), rows = this.projections(), cur = this.level && this.level.sage;
    const picks = C.lenses.map(L => { const ranked = rows.slice().sort((a, b) => L.score(b) - L.score(a)); return { L, best: ranked[0], text: L.say(ranked[0], ranked, AQ.fmt, s) }; });
    const distinct = new Set(picks.map(p => p.best.letter)).size;
    const html = `<p>${AQ.esc(C.intro)}</p>${rows.length > 1 ? `<p class="small">${rows.map(r => `${r.letter}: ${AQ.esc(r.o.label.length > 70 ? r.o.label.slice(0, 68) + '…' : r.o.label)}`).join('<br>')}</p>` : ''}
      <div class="council">${picks.map(p => { const m = AQ.SAGE_META[p.L.sage]; return `<div class="cview${p.L.sage === cur ? ' lead' : ''}">
        <img class="av" src="${m.img.replace('.jpg', '_thumb.jpg')}" alt=""><div><div class="eyebrow">${p.L.sage} · ${p.L.lens}${p.L.sage === cur ? ' · leads this stage' : ''}</div>
        ${rows.length > 1 ? `<b class="pick">Leans ${p.best.letter}</b> ` : ''}<span>${AQ.esc(p.text)}</span></div></div>`; }).join('')}</div>
      ${rows.length > 1 ? `<blockquote>${AQ.esc(distinct === 1 ? C.agree : C.split(distinct))}</blockquote>` : ''}<p class="small">${AQ.esc(C.limits)}</p>`;
    this.modal('Call the council · five lenses', this.dec.prompt, html, back, 'wide');
  },

  lab(back) {
    const rows = this.rows; if (!rows || rows.length < 2) return;
    const s = AQ._state(), sel = this.selected() || rows[0];
    const other = rows.filter(r => r !== sel).sort((a, b) => b.p.rav - a.p.rav)[0];
    const opt = (r, on) => `<option value="${rows.indexOf(r)}"${r === on ? ' selected' : ''}>${r.letter}: ${AQ.esc(r.o.label.slice(0, 60))}</option>`;
    const v = this.modal('Decision Lab · 100 paired futures', 'Change one thing',
      `<p>Two options, the same 100 futures. In each future every risk gets the same luck whichever option you took, so any difference is the decision, not the dice.</p>
      <div class="labpick"><label>This<select id="labx">${rows.map(r => opt(r, sel)).join('')}</select></label><label>against<select id="laby">${rows.map(r => opt(r, other)).join('')}</select></label></div>
      <div id="labout"></div><p class="small">One square per future, read left to right. Filled gold: the first option ends with more value. Outlined: the second does. A dot: within 1k either way. These are model runs on today’s register, assuming no further moves. They are not success rates.</p>`, back, 'wide');
    const run = () => {
      const X = rows[+v.querySelector('#labx').value], Y = rows[+v.querySelector('#laby').value], out = v.querySelector('#labout');
      if (X === Y) { out.innerHTML = '<p class="small">Pick two different options.</p>'; return; }
      const [tx, ty] = AQ.pairedTrials([X.p.state, Y.p.state], 100), cap = AQ.sanction(s) || s.ask || 3000, lim = AQ.LIMITS.overallCap;
      let xw = 0, yw = 0; const cells = tx.map((a, i) => { const d = a.value - ty[i].value; if (d > 1) { xw++; return 'mx'; } if (d < -1) { yw++; return 'my'; } return 'mt'; });
      const band = t => [t.filter(z => z.cost <= cap).length, t.filter(z => z.cost > cap && z.cost <= lim * cap).length, t.filter(z => z.cost > lim * cap).length];
      const med = t => t.map(z => z.value).sort((a, b) => a - b)[50];
      const bx = band(tx), by = band(ty);
      out.innerHTML = `<p><strong>${X.letter}</strong> ends with more value in <strong>${xw}</strong> of 100 futures; <strong>${Y.letter}</strong> in <strong>${yw}</strong>.</p>
        <div class="matrix" role="img" aria-label="${X.letter} better in ${xw}, ${Y.letter} better in ${yw}, level in ${100 - xw - yw} of 100 paired futures">${cells.map(c => `<i class="${c}"></i>`).join('')}</div>
        <table class="labtab"><tr><th></th><th>${X.letter}</th><th>${Y.letter}</th></tr>
          <tr><td>Within ${s.flags.sanctioned ? 'the sanction' : 'today’s ask'} (${AQ.fmt(cap)})</td><td>${bx[0]}</td><td>${by[0]}</td></tr>
          <tr><td>Over, but under ${Math.round(lim * 100)}%</td><td>${bx[1]}</td><td>${by[1]}</td></tr>
          <tr><td>${s.flags.sanctioned ? `Past ${Math.round(lim * 100)}%: the works are halted` : `Past ${Math.round(lim * 100)}% (once sanctioned, that halts the works)`}</td><td>${bx[2]}</td><td>${by[2]}</td></tr>
          <tr><td>Median value</td><td>${AQ.fmt(med(tx))}</td><td>${AQ.fmt(med(ty))}</td></tr></table>`;
    };
    v.querySelector('#labx').onchange = run; v.querySelector('#laby').onchange = run; run();
  },

  guide(back) {
    const G = AQ.CONTENT.guide; if (!G || document.querySelector('.pvmodal')) return;
    const html = G.sections(AQ.LIMITS).map(x => `${x.h ? `<h3>${AQ.esc(x.h)}</h3>` : ''}${x.p.map(p => `<p>${p}</p>`).join('')}`).join('')
      + `<button class="pv-outline" id="presentbtn">${document.body.classList.contains('present') ? 'Leave presenter mode' : 'Presenter mode'}</button>`;
    const v = this.modal(G.eyebrow, G.title, html, back || AQ.$('#guidebtn'), 'wide');
    v.querySelector('#presentbtn').onclick = () => { AQ.ui.tools.present(); v.querySelector('#presentbtn').textContent = document.body.classList.contains('present') ? 'Leave presenter mode' : 'Presenter mode'; };
  },
  present(on) { document.body.classList.toggle('present', on == null ? !document.body.classList.contains('present') : on); }
};

/* Keyboard: ? opens the field guide, P toggles presenter mode (not while typing, not on the landing page). */
document.addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test((e.target || {}).tagName || '') || document.querySelector('.landing')) return;
  if (e.key === '?') { e.preventDefault(); AQ.ui.tools.guide(); }
  else if ((e.key === 'p' || e.key === 'P') && !document.querySelector('.pvmodal')) AQ.ui.tools.present();
});
if (/[?&]present=1\b/.test(location.search)) document.addEventListener('DOMContentLoaded', () => AQ.ui.tools.present(true));
