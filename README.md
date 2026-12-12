# Project Value

*Old lessons. Continuous learning. New tools.*

Short, free, interactive simulations of capital investment, industrial programme performance, leadership and
AI-assisted decision-making. Independent and non-commercial: not affiliated with or endorsed by any company.
Share and use them freely, in a classroom, a leadership programme or a team meeting.

**Live: https://thephoenixboat.github.io/project-value/**

| Experience | Time | What it's about |
|---|---|---|
| **Executive demo** | 90 seconds | One decision. Four contractor reports that are each true on their own, and an AI adviser who connects them. |
| **I · The Aqueduct of Troas** | ~15 min | AD 130. You are Herodes Atticus with Hadrian's 3 million drachmae. Five AI sages take you from shaping to commissioning: risk-adjusted value, downside (P1 and expected shortfall), budget predictability, safety and political capital. |
| **II · Pliny's Letters** | ~8 min | AD 110. Pliny the Younger's real letters to Trajan about failing projects in Bithynia. All five sages advise at once; 125 possible endings. |
| **III · The Capex Fire Drill** | ~10 min | A Tuesday morning at a fictional train-maker. Cut £120m of capex by 11:00 with an AI team that is brilliant, argumentative and sometimes wrong. |

## How the AI works
The sages are a simulation: live Monte Carlo maths and scripted reasoning, not a large language model. They show how
AI-enabled programme management *could* work, including how it goes wrong. Analysis can increasingly be delegated.
Accountability for decisions cannot.

## History and fiction
Herodes Atticus's aqueduct (Philostratus, *Lives of the Sophists*), Pliny's correspondence with Trajan (*Letters*,
Book 10) and the Saldae tunnel are documented; the sums are as recorded. Options, dialogue and outcomes are invented
for teaching, and `docs/HISTORY.md` says where. The modern company, people and figures are fictional.

## Run it
Open the live link, or open `index.html` locally: static files, no build step, no accounts, no cookies, no
analytics and no third-party requests (fonts are self-hosted). Add `?seed=1234` to replay a Troas run exactly.

## Develop
- Read `CLAUDE.md`, then `docs/`. `node tools/calibrate.js` checks Troas balance; `python3 tools/regress.py` runs the
  browser regression suite.
- GitHub Pages deploys on every push to `main` via `.github/workflows/pages.yml`.

Fonts: EB Garamond and JetBrains Mono, SIL Open Font Licence (see `assets/fonts/`).
