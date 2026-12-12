# CLAUDE.md — Instructions for Claude Code

This repo is **Project Value**: three games (Troas at the root, `pliny/`, `stardust/`) plus a 90-second demo.
You are building **"The Aqueduct of Troas"**, a browser game for GitHub Pages. In it, the player is
Herodes Atticus, the man who built the aqueduct at Alexandria Troas around AD 130. Five AI "sages" guide him
through the project. Each sage is one level.

The game exists to make a serious point about capital project delivery, and to make it fun.
**Read `docs/GAME_DESIGN.md` before writing any code.** It is the spec. `docs/HISTORY.md` holds the
real history and lists where we embellish it. `docs/SAGES.md` gives each sage's voice and signature line.
`docs/STYLE_GUIDE.md` records the original look, from the style deck *The Sages*: marble busts, gold and cyan
terminal. Since December 2026 the site uses the "Project Value" look instead (see Style below). **Use the images in `assets/img/`.** Pop-up illustrations live in `assets/img/projects/`.

**Independence and portability (overriding requirement).** Project Value is a standalone educational and
demonstrative platform on capital investment, programme performance, leadership and AI-assisted decisions. It
must stay independent of any employer, prospective employer, recruitment process or personal career proposition:
no employer names, branding, calls to action, contact details, CVs or role pitches. Public-record history and
industrial Easter eggs (e.g. RB211) stay where they serve an educational purpose. Modern examples are fictional.

**The game has two jobs at once:**
1. A game, which has to be fun.
2. A training tool that teaches the established megaproject canon (§8) and shows how AI-assisted judgement
   could work, honestly, including its limits (§9).

**Sages never decide. The player always does.** Sages work within guardrails and say when they
hit one (see `docs/SAGES.md`, "The prime rule" and "Boundaries and guardrails").

**No employer-specific examples, branding or calls to action anywhere**, whether in text, captions or alt text.

## Hard constraints
- **Static site only.** Plain HTML, CSS and vanilla JS. No build step, no framework, no npm,
  no backend. The game must work when `index.html` is opened by double-click (`file://`), so use
  classic `<script>` tags on a single global namespace (`window.AQ`), **not** ES modules.
- **No external network calls at runtime, at all.** Fonts are self-hosted (`assets/fonts`, SIL OFL), images and
  video are local. No analytics, no CDNs, no cookies: corporate networks must have nothing to block.
- **Deterministic runs.** All randomness goes through the seeded RNG in `js/rng.js`. Show the
  seed on the end screen so a run can be replayed (`?seed=1234`).
- **Data-driven content.** Levels, decisions, risks and events live in `js/content/*.js` as
  plain data. The engine (`js/engine.js`) must not contain story text.
- **The three metrics are sacred.** Risk-adjusted value, downside exposure and budget
  predictability are computed by the engine exactly as `GAME_DESIGN.md §3` defines them.
  Don't fake them in the UI.
- Mobile-friendly: it should be playable on a phone in portrait.
- Accessible: keyboard-navigable choices, sufficient contrast, no information carried by colour alone.

## Architecture (already scaffolded)
```
index.html            shell + script tags
css/style.css         base layout, fonts (@font-face) and components
css/theme.css         Project Value tokens (--pv-*), landing page, panels (.aboutbox / .pvmodal)
css/game.css          shared game skin for all three games: palette, type, buttons, options, chat
css/troas.css         Game I only: stage bar, metric strip, A/B/C options, aqueduct section, data drop, tools
js/rng.js             seeded RNG (mulberry32)            — done
js/engine.js          state, metrics, Monte Carlo, apply effects — core done, extend
js/ui.js              rendering: title, level intro, decision, consequence, dashboard, end — stub
js/main.js            game loop / level sequencing — stub
js/content/risks.js   starting risk register                — done (tune)
js/content/levels.js  five levels, decisions, options, effects — Level 1 full, 2–5 drafted
js/content/tacitus.js lesson-card statements + honesty scoring — drafted
js/content/principles.js  megaproject principles (Codex) + real-world pop-ups — drafted, VERIFY figures
js/content/epilogue.js    epilogue: what you just practised, and why it transfers
js/content/council.js     Call the council: the five sages' lenses on AQ.project projections
js/content/guide.js       field guide text (rules, reading the numbers, the tools)
js/content/dispatches.js  random between-level events (3 of 9 per seed) — done
js/agent.js           sage chat agent (see docs/AGENT.md) — done
assets/img/           14 images from the deck (+ _thumb versions)
tools/calibrate.js    node harness: history path vs good path over 200 seeds
```

## Current state (v2, playable end to end)
- **Mobile-first and playable start to finish**, with seven conditions and five fail states, three shaping
  concepts, the year-end in-year vs overall squeeze, the props safety thread and the sage chat agent
  (`js/agent.js`, see `docs/AGENT.md`).
- **Decision tools (Game I):** forecast per option (P50 to P80 vs the ask), Call the council, Decision Lab
  (`AQ.pairedTrials`, 100 paired futures), Rewind (once per game, shaping only; restores state and dice via
  `getState`/`setState` in `js/rng.js`), field guide (`?`) and presenter mode (`P` or `?present=1`).
- **Tools:**
  - Regression suite, 32 checks: `PATH="$PWD/.venv/bin:$HOME/.local/node/bin:$PATH" python3 tools/regress.py`
    (needs Playwright in `.venv` and Node; sub-tests call `python3`, so the venv must be on PATH).
  - `node tools/calibrate.js` reports win rates by path. Targets are in `GAME_DESIGN.md` §12.
  - `node tools/agent_test.js` exercises every sage's chat.
- **Still to do:**
  - Principles Codex gallery
  - History vs Game panel
  - Facilitator mode
  - Verify pop-up figures
  - Polish: sparklines (the aqueduct section SVG is done: `AQ.ui.section`)
  - (GitHub Pages: deployed, see README)

## Content verification (required before deploy)
Every pop-up in `principles.js` marked `verify: true` has figures written from memory. For each one,
check it against a reputable source (an official report, a public inquiry, the National Audit
Office, or major press), correct the text, add the URL in `source`, and set `verify: false`. If a
figure can't be verified, make it qualitative rather than guessing. Paraphrase the authors (Flyvbjerg,
Merrow, Kahneman). Don't reproduce passages from their books.

## Build order (do these in order and commit after each)
1. **Engine tests.** Add `tests/engine.test.html`, a plain page that runs asserts in the
   browser. It should cover the RAV, downside and budget predictability maths with known inputs,
   and check that RAV converges to actual value when every risk is closed.
2. **Playable vertical slice.** Get Level 1 (Minerva) playable end to end with the live
   dashboard.
3. **Levels 2–5** using the drafted content. Fill any gaps marked `TODO(content)`.
4. **Agrippa execution loop** with the contractor data drop and tripwires (GAME_DESIGN §10.1). Also
   build the guardrail-ask side buttons for every level (§10.2).
   Then the core loop: Run multi-year turns, set an in-year plan, apply mitigation choices,
   then do a seeded risk roll and record actual spend.
5. **Principles Codex + pop-up polish** (GAME_DESIGN §8): Codex gallery, a varied pop-up image per
   example, facilitator mode `?mode=workshop`.
6. **Tacitus scoring** and the end screen. Give a final grade, a "you vs history" comparison and a
   replayable seed.
7. **Epilogue: "You've just done the job"** (GAME_DESIGN §9). Use the deck's agent-card layout and
   a personalised line from the run. It closes the lesson: what transfers to modern industrial leadership.
8. **Polish.** Add the metric sparkline history, a simple SVG aqueduct that builds arch by arch
   as the game progresses, sage portraits (styled initials or simple SVG busts, **no copyrighted
   art**), and sound off by default.
9. **Deploy.** Add `.github/workflows/pages.yml` (static deploy from repo root) and update the
   README with the live URL.

## Style
- Sages speak in plain English with a light classical touch. No "thee/thou" cosplay.
- Each sage response ends with its signature line (see `docs/SAGES.md`).
- Visuals: the Project Value look. EB Garamond for headings, quotes and numbers; a system sans for body text
  and labels; JetBrains Mono only for terminal touches. Ink #0c1215, panel #121c21, paper #fff5e3, gold
  #efc68a, teal #92d5ca. Tokens live in `css/theme.css` (`--pv-*`) and `css/game.css`. The Archive and the
  Tacitus/Pliny endings keep the ivory room (#eeebe4). New screens reuse these; don't add one-off colours.
- The humour is dry. The underlying point is serious: the real project's budget was set to what the
  emperor would grant, not to what the aqueduct would cost, and nobody ran an investment
  committee.
- All currency is in **thousands of drachmae (k dr)**. Format as `3,000k dr` or `3.0m dr`.
