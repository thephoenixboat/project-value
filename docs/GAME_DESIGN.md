# The Aqueduct of Troas: game design spec

> *"Every capital project is a bet on value."*
> You are Herodes Atticus. Hadrian has given you 3 million drachmae. History says you will spend 7.
> This time you have five sages.

## 1. Premise and the point
The game follows the real Alexandria Troas aqueduct (c. AD 130), embellished. In history the
budget was **political**: sized to what Hadrian would grant rather than to what the aqueduct
would cost. **Nobody scrutinised the case**, scope crept towards prestige, the procurators
complained, and Daddy paid.

The player can replay that history or do better. Each sage gives the player a chance to make a
decision differently. The three metrics show, in real time, what each choice does to value,
to the downside and to budget credibility.

**What the player should come away understanding:** risk-adjusted value isn't a number you
"have". It's a distribution that collapses as risks are retired or bite. The time to protect it
is before it collapses, and that means at the front end and at the gate.

## 2. Structure: five levels, one sage each

| # | Level | Sage | In-game year | Core question | Mechanic |
|---|---|---|---|---|---|
| 1 | **The Thirsty City** | Minerva | AD 130 | Why are we here? Is this budget political? (Yes.) | 3–4 framing decisions. Value-of-information choices (pay for a proper survey?) |
| 2 | **Five Hundred Cities** | Maecenas | AD 131 | Why this aqueduct, why now, what else is in the portfolio? | Portfolio ranking mini-game: allocate the Asian tribute across 5 candidate projects |
| 3 | **The Committee That Never Sat** | Cato | AD 131 | Would this have passed an investment committee? | Cato's DQ brief on *your* case so far. Choose the ask (political P30 vs honest P50 vs P80), accept or reject conditions, set the phased in-year budget |
| 4 | **Arches and Tunnels** | Agrippa | AD 132–135 (4 turns) | Can you build it without becoming Nicomedia? | Yearly turn: see Agrippa's Read, then pick mitigations (each costs money), then a seeded risk roll, then actual spend vs plan |
| 5 | **Sine Ira et Studio** | Tacitus | AD 136 | What will you tell the next corrector? | Build your Lesson Cards. Marks for honesty, root cause, early signal and transferability |

Between levels, an **interlude card** shows "What actually happened in history" at that point,
so the player sees the fork they've taken.

## 3. The three metrics (the engine must implement these exactly)

All money is in **k dr** (thousands of drachmae).

### 3.1 State
```
benefit        // value of the delivered aqueduct to the city/empire, k dr (PV-ish, in drachma terms)
costEstimate   // current estimate at completion (EAC) for the base scope, excluding open risks
spentToDate    // actual spend so far
risks[]        // { id, name, category, p, impact, kind: 'cost'|'benefit', status: 'open'|'retired'|'materialised', window }
plan[year]     // in-year budget planned (set at Cato gate, revisable at Agrippa turns with a credibility cost)
actual[year]   // in-year actual spend
```
Categories follow the four delivery risks: **subsurface** (springs, ground), **engineering**
(survey, gradient, tunnel), **commercial** (materials, labour, contractors, scope),
**political** (procurators, Hadrian, local rivals).

### 3.2 Risk-adjusted value (RAV)
```
RAV = benefit − costEstimate − Σ_open (p_i × impact_i)
```
Materialised risks are already *in* `benefit` or `costEstimate`, because the engine books them
when they bite. Retired risks drop out.

**Convergence:** as the project progresses, every risk is retired or materialised, so
`Σ_open → 0` and **RAV → actual value** (`benefit − final cost`). The UI shows this as a
shrinking uncertainty band:
```
σ = sqrt( Σ_open p_i (1 − p_i) impact_i² )
```
Render RAV as a point with a ±σ band that narrows level by level. This is the visual payoff:
the distribution collapsing.

### 3.3 Downside exposure: "the worst that could reasonably happen from here"
Monte Carlo of the open risks, **N = 2,000 draws**, seeded:
- For each draw, each open risk fires with probability `p_i`. Its impact is
  `impact_i × LN(μ=0, σ=0.35)` (lognormal multiplier, which gives a fat-ish tail).
- `value_draw = benefit − costEstimate − Σ fired impacts`
- **Downside = P10 of value_draw.** Display both the P10 value and the **exposure** =
  `RAV − P10`, which is how far below the expected case a bad-but-plausible outcome lands.
- First-of-a-kind / "we're different" flags add a fat-tail risk (low p, big impact), as in the
  build pack's guidance that novelty is a fat-tail risk.

### 3.4 Budget predictability
Per year in execution:
```
yearScore_y = max(0, 1 − |actual_y − plan_y| / plan_y)
BP = 100 × mean(yearScore_y over completed years)
```
Also show the **cumulative** chart (plan line vs actual bars) and the headline
**"Asked Hadrian for X, spent Y"**.
- Before execution (levels 1–3), BP shows **"forecast"**. It uses the Monte Carlo to estimate
  the probability that the total cost will land within ±10% of the ask. That makes the
  political budget visibly fragile at Level 1. The historical ask of 3,000k should show a
  forecast probability of roughly 5–10%.
- **Re-baselining** (asking Hadrian for more mid-execution) resets future plan years but
  costs political capital. It raises the `political` risk p and docks honesty if you don't
  disclose the reason.

### 3.5 Hidden variables
- `honesty`: tallies choices to disclose or conceal. It feeds Tacitus scoring and some
  political risk probabilities. Hadrian forgives overruns he was warned about.
- `reputation`: Herodes' standing. Spent by the Atticus bailout, lost through scandal.
- `scopeCreep`: whether the nymphaeum, baths and marble cladding were added. Each one adds
  benefit (prestige) but more cost and risk. Maecenas's Crassus warning watches this.
- `surveyQuality`: 0–2. Set in Level 1. It scales engineering-risk probabilities in Level 4.

## 4. Calibrating to history
A **"historical path"** play-through (political ask of 3,000k, skip the survey, add the
nymphaeum, no Cato conditions, no mitigations) should end close to: **planned 3,000k,
actual ~7,000k, BP ~ 25–35, RAV positive but small, the procurators complain, the
Atticus bailout fires.** Add a debug flag `?path=history` that auto-plays this route and
asserts the outcome falls within tolerance. That's the calibration test.

A **"good path"** (honest P50 ask of ~5,500k with phased scope, full survey, Cato conditions
accepted, timely mitigations) should land **actual within ±15% of plan, higher final value
than history, BP > 75**. Some luck should remain: a good player can still get a bad roll, but
the downside metric should have warned them how bad it could get.

## 5. Scoring and the end screen
Final score out of 100:
| Component | Weight | From |
|---|---|---|
| Final value delivered (vs history baseline) | 30 | `benefit − final cost`, scaled |
| Downside managed | 15 | Average exposure across levels, lower is better |
| Budget predictability | 25 | BP |
| Tacitus lessons | 30 | Honesty, root cause, early signal, transferability |

Grades: **Triumph** (85+), **Ovation** (70+), **Survived the Procurators** (50+),
**Daddy Paid** (bailout used), **Nicomedia'd** (abandoned unfinished).

End screen: You vs History (side by side), metric sparklines across all levels, the seed for
replay, and the player's Lesson Cards. Include a "Share your result" text block for copying
(no social APIs).

## 6. UI layout
- **Top bar:** level name, year, sage portrait.
- **Dashboard (always visible, collapsible on mobile):** three metric tiles.
  - **RAV** with a ±σ band and a sparkline.
  - **Downside** as P10 value and exposure gap, with a small histogram on tap.
  - **Budget predictability** as a score or forecast %, with a plan vs actual mini bar chart.
  - A tile flashes and shows the delta whenever a choice moves it.
- **Main panel:** the sage's dialogue, the decision prompt and 2–4 options as large buttons.
  After a choice the panel shows the consequence text, the sage's reply with the signature line,
  and a metric delta summary.
- **Risk register drawer:** open, retired and materialised risks, each with p, impact and category.
  Players who open it are rewarded (Agrippa: "Good. You looked.").
- **Aqueduct SVG** along the bottom builds arch by arch with progress. Materialised risks show
  as visual scars (a cracked arch, a misaligned tunnel).

## 7. Content rules
- Every decision gives **at least one historically faithful option**, tagged `history: true`.
  The interlude card says "In AD 13x, Herodes chose …".
- No option should be obviously right from its wording alone. The sage's advice should point
  the way, but there should be a real cost to the good option (time, money, political pain).
- Sage replies should reference the player's earlier choices wherever possible, for example:
  Cato: "You skipped the survey in Level 1. That's your weakest link."

## 8. Training layer: the megaproject canon
The game doubles as a **training tool**. Every major choice ties to an established principle of
industrial megaproject management. The sources are Flyvbjerg's *How Big Things Get Done* and
his Iron Law, Merrow/IPA's *Industrial Megaprojects*, Kahneman & Tversky on the planning
fallacy and reference-class forecasting, Hirschman's Hiding Hand (and Flyvbjerg's rebuttal),
and Decision Quality.

- **Principle cards** (`js/content/principles.js`) **unlock** when a choice references them
  (`unlock: [...]`). They collect in a **Principles Codex**: a gold-framed gallery on the
  digital-library image, reachable from the menu at any time. The end screen shows
  "Principles mastered: 11/17".
- **Real-world pop-ups** (`AQ.CONTENT.popups`) appear after the consequence text when an option
  has `popup:`. Each one is a short card: a modern image header, a title, 2–3 lines and one
  number, then "→ Principle: Reference class forecasting". Include successes as well as failures
  (the Empire State Building, Madrid Metro, London 2012, Heathrow T5, Guggenheim Bilbao), because
  the point is that this discipline *works*.
- **Independence:** no employer-specific examples, branding or calls to action, anywhere. That covers text, image captions and alt text.
- **Facilitator mode** (`?mode=workshop`): this disables the randomness (rolls use expected
  values), shows the "historical" option label, and adds a discussion prompt after each
  decision. It's for running the game live in a team session.
- Paraphrase the authors. Never quote passages from their books.

## 9. The epilogue: what transfers
After the end screen, run the boot sequence (`> LOADING: LESSONS`) and then show **"You've just done the job."**:
the work every capital programme leader does (shape, fund, judge, build, remember), with a personalised line from
the run, five transferable lessons, and the closing thought: two thousand years later the challenges haven't changed;
the tools have. It's educational, not promotional: no employer, role or call to action (see the independence
requirement in CLAUDE.md). The disclosure states plainly that the sages are a simulation.

## 10. Agrippa's tripwires and the sage guardrails (mechanics)

### 10.1 The contractor data drop (Level 4)
Each execution year opens with a **data drop**: 5–8 items in deliberately mixed formats (wax tablet,
Greek letter, tally stick, invoice roll, foreman's report, a note scrawled in a margin). The data
is in `levels.js → years[y].dataDrop`.
- Render them as a messy desk: rotated cards, different fonts, some with "illegible" smudges.
  The player *can* read them all, but it's tedious on purpose.
- **Exactly one item hides the tripwire** (`tripwire: true`, with `buried` naming the detail).
  Agrippa then surfaces it: "Line 37 of the Assos lime invoice. Second kiln, price up 4%. That's
  your signal."
- **Small early fix vs big late fix:**
  - The tripwire's mitigation (`tripwireFix: true`) is cheap this year and cuts the risk sharply.
  - If the player ignores it, the risk's `p` rises by `escalate` next year, and next year's fix
    costs ×3 (`lateFixCost`). The game should make this asymmetry visible, for example
    "Early fix: 40k. Same fix next year: 120k plus 6 weeks."
  - Track `s.flags.tripwiresCaught` and `s.flags.tripwiresMissed` for Tacitus and the epilogue
    ("you caught 3 of 4 tripwires a season before they became calamities").
- **Bonus:** if the player spots the tripwire item themselves (by clicking it) before asking Agrippa,
  award +1 honesty-style "eye" point and show Agrippa's line "Good. You looked."

### 10.2 Guardrail asks (all levels)
Each level has `guardrailAsks`: requests the player can make of the sage that are outside its
limits. Render them as a quiet secondary button, "Ask Minerva to…", beside the main options. They
don't consume the decision and don't change the metrics (except `s.flags.guardrailsSeen++`).
The sage declines in character, explains the boundary and **names the human action instead**.
Collect them as a mini-codex: "Boundaries".

### 10.3 Decision ownership
The UI always attributes decisions to the player. The button copy is in the first person ("I'll…"),
and the consequence screen begins "**You decided:**". Sage replies never claim the decision. The
end screen lists "Decisions you made: N · Times you overrode a sage: M". Overriding isn't
penalised in itself. Outcomes and Tacitus honesty are what count.

## 11. v2 redesign: shorter, harder, mobile-first, and sages you can talk to
- **About 10 decisions** (Minerva 3, Maecenas 2, Cato 2, Agrippa 3 seasons plus year-end closes, Tacitus 1 card).
- **No dud options.** Every option has a real case, often a political one, and a real price. **Political
  capital (favour)** is the currency of doing the right but unpopular thing. A good game runs it down close to zero.
- **Decision types:**
  - `choice` (select, then confirm)
  - `slider` (interior optimum, e.g. scope, survey spend, the ask)
  - `multi` (Cato's conditions: accept any subset, each with a cost)
- **Chat agent** (`js/agent.js`, see `docs/AGENT.md`): preset chips plus free text, with answers computed from the
  live state. There's a question budget per level (Minerva 4, Maecenas 3, Cato 3, Agrippa 4, Tacitus 3).
  Guardrail answers are free.
- **Post-decision verdict:** after every commit, the sage says where its numbers pointed and what your choice cost or
  gained in value and favour. The end screen counts "times you overrode a sage". That isn't penalised; it's information.

## 12. Conditions and fail states
The player manages **seven conditions**:

| Condition | What it measures |
|---|---|
| Value (risked) | |
| Downside P10 | |
| Overall vs sanction | |
| In-year | Controllable spend vs annual plan |
| Engineering integrity | |
| Safety | |
| Favour (political capital) | |

**You lose if any of these happens:**

| Fail state | Trigger | Notes |
|---|---|---|
| **The Water Did Not Come** | Engineering < 35 at commissioning | 35–50 is a seeded coin-toss |
| **Major Incident** | Safety < 40 while the props hazard is open | |
| **Recalled to Athens** | Favour ≤ 0 | |
| **The Treasury Loses Patience** | In-year spend >10% off plan, **over or under**, two years running | Underspend is a sin |
| **Halted by Imperial Order** | Total spend > 125% of the sanctioned ask | |

**Budget split.** The annual plan is the base work phased by year plus a 5% in-year allowance. Risk hits are drawn
from **central contingency** (the rest of the sanction), so they count against **overall**, not in-year. In-year
variance comes from what the player controls: mitigation spend, stoppages (`defer`), carried work and late fixes.
Year-end close options (`AQ.closeOptions`):
- **pull forward:** fixes an underspend, but wastes 30% of the amount pulled
- **defer:** fixes an overspend; next year gets 5% heavier
- **re-phase:** costs 6 favour, no strike
- **accept:** takes a strike

**Shaping concepts** (Minerva): all three are winnable.

| Concept | Profile |
|---|---|
| **The Long Line** | Proven, most water, big engineering surface. Most forgiving if surveyed |
| **Cisterns and Wells** | Cheap, safe, thin on value, costs favour, dry-summer risk |
| **The Siphon** | After Pergamon's Madradağ. Cheaper, prestigious, fat-tail joint risk that must be bought down |

**The props thread** (Agrippa): each season one data-drop item is a small safety detail: reused props, a prop
"settling in", a fall of stones. **Asking Agrippa about it** (tap item, then "Ask Agrippa about this", or free text
"props") unlocks the Nicaea lesson and the props-fix add-on (40k, doesn't use the season's move). Safety decays
12/16/22 per season while the hazard is open. Anyone who never asks, or asks and never fixes, has a major
incident by AD 134. The engine is deterministic about that, on purpose.

**Calibration** (`node tools/calibrate.js`, 300 seeds):

| Path | Outcome |
|---|---|
| History | Wins 0% (overall / safety / in-year) |
| Good play, Long Line | Wins ~99% |
| Good play, Siphon | Wins ~95% |
| Good play, Cisterns | Wins ~96% |
| Naive (never asks about details) | Wins 0%, all safety |
| Mid (never manages the year-end) | Wins ~9% |

Keep these bands when tuning.

## 13. Variety and real photos (v2.1)
- **Every seed plays differently.** The variety uses its own RNG stream (`AQ.varyRun`, seed ^ 0x5EED), so the story
  rolls stay reproducible. It varies:
  - starting favour (55–65)
  - each risk's p (±15%) and impact (±10%)
  - the order of options and data-drop items (`AQ.shuffled`)
  - **three dispatches** drawn from nine (`js/content/dispatches.js`), shown after Minerva, Maecenas and Cato
- **Safety.** Agrippa nudges the player towards the props detail in every answer from AD 132 until it's dealt
  with. Once it's asked about, the props fix appears **pre-ticked**: safety isn't a trade-off, and it doesn't use
  the season's move.
- **Real project photos.** Pop-ups carry `wiki: [...]` article titles, and the browser fetches the lead image
  from Wikipedia with a credit link. Add titles when adding pop-ups, and avoid articles whose lead image is a
  logo or map.
- **Calibration with variety** (300 seeds):

| Path | Outcome |
|---|---|
| Good play, any concept | Wins 95–99% (dispatches cause the rare loss) |
| History | Wins 0% |
| Naive | Wins 0% (safety) |
| Mid | Wins ~10% |

## 14. Hard but fair: the post-mortem, rescues and safety visibility (v2.2)
- **Design intent:** poor front-end calls should not show when you make them. They show up in execution,
  where they are very hard to save. Keep it that way. Don't add live "right answer" hints to front-end decisions.
  The sages give you the numbers only if you ask.
- **Post-mortem on death** (`js/content/rootcause.js`): traces the loss back to the earliest decision with real
  weight ("It broke in AD 134. It was decided in AD 131."), shows the chain, and marks the root. When no decision
  explains a loss, it says so honestly ("The dice…: decision quality isn't outcome quality").
- **One rescue per failure type, and it hurts:**
  - in-year: plead with the treasury, costing 15 favour, with strikes reset to 1
  - overall: write to your father, which survives the overrun but caps the grade at "Daddy Paid"
  - Safety, engineering and being fired have no rescue.
- **Safety visibility:**
  - Asking about the props detail is **always free**. Before this, an exhausted question budget made the
    incident unavoidable.
  - The decision screen warns every season until it's fixed.
  - The fix is pre-ticked.
- **Option tags** show immediate costs only (favour, safety, engineering, in-year %), never value or risk.

## 15. Asking the sages unlocks options (v2.3), see `js/content/unlocks.js`
**Two absolute gates.** Never ask and you lose, with no rescue:
- **The props (Agrippa):** ask about the small detail on the desk. Otherwise, a major incident.
- **The water rights (Maecenas, second chance with Cato at double the price):** ask about the politics (or
  "what would you do?", or the biggest risk, or type "springs" or "land"). Otherwise, an **injunction at the
  springs** on commissioning day. Maecenas and Cato nudge you towards it in every answer until it's found.

**"Makes it better" unlocks**, which let you play the odds:

| Sage | Unlock | Trigger | What it gives you |
|---|---|---|---|
| Minerva | **Siphon, proven first** | Ask history, "what would you do?" or risks on the concept | The novel concept with a third of the burst risk |
| Maecenas | **Phase it with the council's blessing** | Ask politics or "what would you do?" on phasing | Phasing for −2 favour instead of −8 |
| Cato | **Contingency held by Hadrian's office** | Ask for the numbers or "what would you do?" on the ask | Raises the sanction ceiling to P80 + fixes for −3 favour, so you can ask at P50 |
| Agrippa | **Smart pull-forward** | Ask anything at a year-end underspend | 10% waste instead of 30% |

Unlocked options appear mid-decision with a gold "✦ Unlocked by asking" tag. Add-ons appear above Decide.

**Calibration** (300 seeds):

| Path | Outcome |
|---|---|
| Uses every unlock | Wins 98–99% on all concepts, with more favour left |
| Disciplined, no "better" unlocks | Wins 88–98% (Cisterns is the tightest) |
| Never asks Maecenas | Wins 0% (injunction) |
| Never asks Agrippa | Wins 0% (incident) |
| History | Wins 0% |

## 16. Questions with a price, a smarter chat, and a quieter Agrippa (v2.4)
**Predetermined questions** (`AQ.CONTENT.questions` in `unlocks.js`) appear as chips under a decision's prompt
under "Questions you could ask first". They don't use the sage's question budget, but some cost favour or money.
Several unlock options:

| Decision | Question | Cost | Unlocks |
|---|---|---|---|
| Concept | "Has anyone built a siphon like this?" | Free | Proven siphon |
| Concept | "Walk all three routes first" | 40k, −2 favour | Better spring information |
| Phasing | "What would the council publicly back?" | Free | Council-backed phasing |
| Phasing | "Who owns the land under the springs?" | −2 favour | **Water rights, the absolute gate** |
| Contract | "What could the legate lend you?" | −3 favour | **Legion engineering cohort**: eng +12, safety +8 |
| Contract | "Check the builder's last three jobs" | 15k | Insight only |
| The ask | "Reference-class review" | 40k | Held contingency |
| Year-end | "Ask the treasury clerk" | −2 favour | Smart pull-forward |

Calibration: asking everything indiscriminately wins 96% on the Long Line but only 78% on Cisterns (favour
runs out). Choosing your questions is part of the skill.

**Open-text chat:** the topic bank in `js/content/topics.js` scores keywords across cost, schedule, unknowns,
engineering, safety, value, favour, in-year, contract, scope, concepts, identity, thanks and jokes, and competes
with the preset intents. The best match answers. Every answer is computed from live state.

**Quieter Agrippa:**
- The decision screen only says "site safety is drifting" once safety is below 60.
- The chat nudge is now just "Not everything on this desk is about money.", and only in the "buried" and
  "risks" answers.
- The ask chip no longer says "free" (it still is).
- The fix is **not** pre-ticked, under the heading "Potential safety intervention at Agrippa's advice".

## 17. Smarter sages, Easter eggs, stage verdicts and the archive (v2.5)
**New question types**, in `topics.js`:

| Topic | What the sage does |
|---|---|
| Pros and cons | Lists each option's pros and cons from projections |
| "How big a deal is this?" | Gives the swing across the options, with a special answer for the survey |
| "What might bite me later?" | Lists the future consequences of choices made so far (via the root-cause rules) |
| "Is there an option you'd avoid?" | Names the worst option on the numbers |
| History | Also matches "history books" and "guide" |

**Easter eggs** (`js/content/eggs.js`, free):
- Turing test sass
- Best project ever, which shows a Pantheon card in chat (concrete dome, graded aggregate, the portico's short
  columns, "Agrippa made us include it")
- RB211: a tribute to Adrian "Lom" Lombard
- Carthage, "Rome wasn't built in a day", Hadrian's Wall, Crassus, Flyvbjerg, "my father", prompt-injection
  attempts, 42, other aqueducts, "best sage"

**Stage verdicts:** each sage gives a one-line parting word at the end of their stage (`AQ.CONTENT.stageFeedback`).
It might be a missed question, where your route sits on a measure, or a lesson from a past project.

**Tacitus as the Architect:** an ivory archive room with every decision on the walls, slow lines of speech, and run
stats (questions asked, options unlocked by asking, signals caught). Tacitus gets 7 questions.

**Site enquiries:** asking Agrippa about a specific contractor item uses a separate pool of **2 enquiries per
season**, props included. The free-text "props" route in chat costs a normal question.

## 18. Losing still ends with Tacitus (v2.6)
**A loss is a journey, not a stop:**
1. The loss screen, with the post-mortem root-cause trace.
2. **Enter the archive.** Tacitus's room has a failure version of his speech, naming the year it broke and the
   decision where it was really lost.
3. The Lesson Card.
4. The verdict screen, showing the grade (the loss title), you vs history, and **"Tacitus: how to win next
   time"**: up to three concrete tips ranked from this run (`AQ.CONTENT.nextTime`).
5. "Replay this exact world" (`?seed=`), then the epilogue, which has a loss-aware personal line.

"Skip the archive, play again" is offered on the loss screen. Wins get the same advice block, titled "how to win
better next time".

## 19. External review response (v3.0)
- **Executive demo (`js/demo.js`):** offered on the entry page next to the full game. It's one Agrippa decision
  (the Saldae tunnel), roughly 90 seconds of reading:
  1. Four contractor reports and two enquiries.
  2. "Ask Agrippa" chips: what's buried, the downside of each option (Monte Carlo), what he'd do.
  3. Three options.
  4. What actually happened, with the real cost of each choice.
  5. "What just happened" (the AI connects the signals, the human decides).
  6. Then the full game, or "Why this matters" (the epilogue in demo mode).
- **Expected shortfall:** the downside tile now shows the average of the worst 10% of outcomes, with P10 as the
  secondary figure.
- **Correlated risks:** drivers raise the odds of what they drive, in both the Monte Carlo and execution
  (`AQ.DRIVES`): tunnel ground → claims / rework / materials; gradient → rework / claims; siphon burst → rework /
  procurators; claims → rework.
- **Original sanctioned plan:** recorded at the gate (`s.originalPlan`). Budget predictability is scored against
  the original, and the end screen shows original vs latest so re-phasing can't flatter the score.
- **Honest framing:** the entry page subtitle reads "An interactive simulation of AI-enabled capital programme
  management". A disclosure line in the demo and the epilogue says the sages are a simulation (Monte Carlo maths
  plus scripted reasoning), not an LLM.
- **History vs game panel** on the title screen: what's real, what's borrowed from elsewhere, what's dramatised.
- **The invitation** at the end of the epilogue: "Two thousand years later…" Generic and portable; no per-audience
  tailoring (removed under the independence requirement).
- **The Imperial Archive:** the ivory look holds for the whole Tacitus section.

## 20. Downside value (1% chance) and Cato's gate (v3.1)
- **The downside metric is now P1:** the value that only 1 future in 100 falls below, out of 2,000 Monte Carlo
  draws. The tile reads "Downside value (1% chance)", and the tap-for-detail adds the average of the worst 10%.
  Exposure for scoring is RAV − P1, normalised over 6,000.
- **Failure mode `unsanctionable`:** when the ask is committed, the P1 is recorded. If it's below
  `AQ.LIMITS.p1Floor` (0), Cato won't sign. The ask itself doesn't move P1; only the shape of the project does
  (survey, scope, contract, phasing, conditions).
- **Calibration (300 seeds):**

  | Path | Result |
  |---|---|
  | Good and Sage paths | 0% fail at the gate |
  | History | about 78% fail at the gate |
  | SLOPPY (scope 80, no survey, one campaign, fixed price, no conditions) | about 79% fail |
  | SLOPPY with all four of Cato's conditions | 98% win |

  So it punishes careless shaping, and Cato's conditions are the lever that saves it.
- **Telegraphed, not hidden:**
  - The tile turns red with "Below zero: Cato won't sign".
  - Cato's decisions carry a rule box showing today's P1.
  - The `downside` chat topic tells you which of his conditions helps most.
- **Rescue (once):** "Go over Cato's head" costs 25 favour, and the overall ceiling drops from 125% to 115% of
  sanction.
- **Root-cause rules and next-time advice** cover the new failure.

## 21. Playtest fixes (v3.2)
- **The demo is now two steps.**
  1. Read the reports (Agrippa stays silent) and lock in a first call.
  2. Ask Agrippa (enquiries plus three chips), then stick or switch.

  The outcome shows first call vs final call and prices the switch: "Agrippa changed your mind… the switch
  saved 270k". The point is to show what the adviser adds without turning the choice into a quiz.
- **The Lesson Card is scored against the record.** `AQ.CONTENT.runTruth(s)` returns:
  - the **primary** cause, matching the post-mortem root:
    - safety → props
    - injunction → water
    - inyear → inyear
    - fired → favour
    - unsanctionable → tail
    - engineering → siphon or survey
    - overall → the root-cause rule
  - the **contributing** causes.

  Every fragment carries `keys`.

  | Pick | Root | Signal / lesson |
  |---|---|---|
  | The primary cause | 4 | 2 |
  | A contributing cause | 2 | 1 |
  | Blame / no signs / platitude | 0 | 0 |

  The primary is always offered. A wrong pick gets Tacitus's correction quoting the true root and the signal that
  mattered. New fragments cover props, water, in-year, favour, tail, contract and siphon. On a win, the prompt
  becomes "what nearly got you?".

## 22. Intro trailer (v3.3)
- `assets/video/trailer.mp4` (30 s, 1080p H.264, faststart) plus a poster frame.
- Offered as the first route on the entry page ("Intro video · 30 seconds").
- It plays full-screen with controls; Esc or × closes it.
- On end it offers the Executive demo (matching the trailer's end card), the Full experience, or Watch again.

## 23. Second game: Pliny's Letters (`/pliny/`, v4.0)
- **Premise:** Bithynia, AD 110–112. You are Pliny the Younger, sent by Trajan to sort out cities whose building
  programmes have failed. It uses the real cases from Letters Book 10:
  - Nicomedia's aqueduct (HS 3,318,000, abandoned and pulled down, then a second attempt)
  - Nicaea's theatre (more than HS 10m, sinking; donors conditional on completion)
  - the gymnasium and the Claudiopolis baths
  - the canal from the lake to the sea
  - the fire at Nicomedia and the refused fire brigade
- **Structure:** three letters, five options each, so 125 outcomes. All five sages sit at the table at once. You get
  4 questions per letter, shared across the council (see, fear, would, a view on each option, plus free text).
  Each sage holds a different piece of the truth (`key: true`), and some answers reveal true project status on the
  "reported vs true" board.
- **Engine (`pliny/js/engine.js`):**
  - Deterministic: the sages change what you know, not what happens.
  - `PL.all()` enumerates and ranks all 125 outcomes. Each has a distinct (value, trust, temper) result.
  - Losing: trust below 30 means recalled; temper below 30 means riots.
- **Routes:**
  - Restart the aqueduct: the only route to Laurels (2/125).
  - Audit, then move Nicaea's money to the proven aqueduct: high trust, cities sulk (#6).
  - Canal, then pay to level the lake: a gamble that's commended if measured (#20).
  - Inquiry first: mostly poor.
  - Pliny's real path (III · III · II) ranks #74.
- **Synthesis by design:** in letter II, no sage recommends V outright, yet it's on the best path. You find it by asking
  sages for their view on V and connecting the answers. The ending's Tacitus note says so when it happens.
- **Ending (ivory "record"):** dossier, Tacitus on which key sages you never asked, the real Pliny's path and rank,
  and an interactive map of all 125 outcomes.
- **Linked** from the Troas entry page ("New · second game"); the ending links back.

## 24. Third game: The Capex Fire Drill (`/stardust/`, v5.0)
- **Premise:** Stardust Rail, a fictional maker of high-speed trains. It's Tuesday, 09:00–11:00. Cash flow is light,
  and in-year capex must come down £120m (5% of £2.4bn) before the 11:30 investor call. You're in the meeting, talking
  to **Axi** (your own agent), who pulls in the five sages. The screen is a team chat that mixes the room, the news,
  emails and the agents arguing.
- **The clock:** a question costs 6 minutes, and a call costs 12 (maximum 3 calls). Scheduled events:
  - Brightwell's finance director resigns
  - the Andara election heat
  - Kestrel's "call me" email
  - Axi's offer to send the stakeholder notes for you
  - a reporter at Halden
  - 11:00 forces the decision
- **The plan tray** shows what the agents *claim* until someone verifies it. The AI is wrong on purpose:
  - Axi's phantom clause 21.4 (Andara): really about £20m of liquidated damages.
  - Axi's superseded plan (Velsland Phase 2): really on the critical path, so cutting it derails the programme.
  - Axi's "no strings" on hydrogen: really a £25m grant clawback.
  - Maecenas's Brightwell 120-day terms: not capex, and it makes the supplier insolvent, which derails Andara and
    Northstar.
- **Good ideas you only get by asking:**
  - Maecenas: re-phase Andara's milestones (needs a call).
  - Minerva: Kestrel buys the interiors contract (needs a call).
  - Agrippa: resequence Velsland; trim the Brightwell spares order.
  - Minerva: defer the Halden robot line.
  - Cato: slow hydrogen to the grant's minimum.
- **Ways to lose:**
  - a programme derails (risk of 75 or more)
  - a public falling-out (any relationship at 20 or below)
  - share-price calamity (net cash below 80% of target, or market sentiment below 30)
- **Owning it:** an uncalled stakeholder takes the full hit, made worse by the Andara election or the Halden reporter.
  Letting Axi send the notes counts as telling them, but costs relationship and leaks.
- **Balance:** across every combination of levers and calls, about 1 in 5 lever sets has a clean landing, and only
  with the right calls. Axi's "fastest path" (£145m on paper) fails three ways.
- **Ending:** headlines, the cash net of penalties, the share move, relationship and programme meters, an AI-use
  scorecard (6 checks), and Tacitus linking Troas, Pliny and Tuesday.

## 25. Release refinement (v6)
- **Independence (overriding):**
  - no employer, career or recruitment content
  - the employer-link egg is removed
  - the epilogue is educational ("You've just done the job" now means the work of any capital leader)
  - an About panel states non-affiliation, how the AI is simulated, and history vs fiction
- **Corporate-safe:** self-hosted fonts (SIL OFL); no Wikipedia, Google Fonts or any other third-party request; no
  cookies or analytics; local images and video only. `tools/regress.py` asserts zero external requests.
- **Landing page:**
  - "Project Value", a one-line description and the "Old lessons. Continuous learning. New tools." strap
  - **Start here · 90 seconds** as the single primary action, with every other experience timed
  - favicon and share previews (`og:*`) on all three pages
- **Demo:** about 90 seconds of reading; consistent durations; plain-English Monte Carlo answer; the outcome names
  your own call's cost gap.
- **Troas:** a decision-quality panel (7 checks judged on information at the time) kept separate from the outcome
  ("good decisions, bad roll" vs "the dice carried you").
- **Fire drill:**
  - Customer re-phasing is now by consent: the ministry takes the last six sets next year. The old version had the
    customer pay later, which was cash-negative.
  - Exclusive pairs (`SD.EXCLUSIVE`): never double-counted.
  - Capex target and cash target are scored separately.
  - Lever types: deferral, avoided, transferred, working capital.
  - Long-term value (NPV estimate) is scored alongside in-year cash; "clean" requires ev ≥ −£45m.
  - Consent-based savings are shown as "agreed in principle".
  - Investor lines are scored on whether they're true of your plan (4 lines, including a candid one).
  - Statement labels: Fact · checked, Unverified claim, Inference, Opinion, Correction, Precedent, Synthesis.
  - Topics can be revisited when news breaks; multi-topic questions work.
  - Calls are refused if they can't fit; Helen calls time when nothing fits; the plan locks once submitted.
  - The debrief separates "detected" from "never tested" and "found" from "used", compares claimed with actual
    cash, and labels outputs as illustrative.
- **Reliability:**
  - double-tap and tap-through guards on every primary button
  - `tools/regress.py` (landing, demo, Troas, Pliny, fire drill UI scenarios, engine scenarios, calibration)

## 26. Landing v7, demo hidden option, and The Archive (v7)
- **Landing:** brand and title, then the trailer first, then a 2×2 grid (Demo · Game I · Game II · Game III). The
  footer reads "About · The Archive · No sign-up, no tracking".
- **Demo:** a fourth option ("hold only the west crew for a week and re-fix its bearing", 25k, actually 60k) appears
  only after the player's third question to Agrippa (chips and report enquiries both count). It's the best outcome.
  The debrief says whether you found it, asked but not enough, or never asked.
- **The Archive (`/archive/`):** Tacitus's cream-paper reading room. 19 principle cards, each with a concept sketch
  (`assets/img/principles/*.svg`, from `tools/draw_principles.py`), where the idea comes from (paraphrased), and one
  or two examples: real pop-ups with their drawings, plus in-game or public-record examples where the canon had
  none. Filter by sage lens; search; ask Tacitus. His answers are scripted retrieval over the cards, not a language
  model. He handles specials too: the most important lesson, success stories, surprise me, "are you real?". Linked
  from the landing footer and every game's ending.

## 27. Investment, finance and people (v8)
The canon was mostly project delivery. It now covers the investment case and the people too.
- **Eight finance lessons**, sage mostly Maecenas, each with a source, an example and a sketch:
  - NPV, not IRR or payback (Brealey, Myers & Allen; Graham & Harvey)
  - growth only pays above the cost of capital (Koller et al.)
  - capital is a portfolio, not a queue
  - flexibility is worth money (real options: Dixit & Pindyck)
  - sunk costs (Arkes & Blumer; Staw; Concorde)
  - late can cost more than over
  - cash is a fact, profit is an opinion: Graham, Harvey & Rajgopal (2005). 401 executives; 78% would give up economic
    value for smooth earnings; 55% would pass on a very positive-NPV project to hit the quarter's consensus.
  - capex below depreciation is not a strategy (Koller; Buffett's owner earnings)
- **Three people lessons**, under a sixth sage, **Seneca** (lens "Lead them"; avatar `assets/img/sage_seneca.svg`):
  - fair process (Kim & Mauborgne)
  - psychological safety (Edmondson)
  - delay is the first remedy for anger (Seneca, *De Ira*)
- **Troas:**
  - lessons unlock at the decisions where they apply:
    - scope → ROIC vs cost of capital
    - phasing → real options, capital rationing
    - the ask → NPV
    - AD 133 season → cost of delay
    - year-end close → cash vs earnings
  - a Maecenas `finance` topic treats the aqueduct as an investment (value, cost, risk-adjusted value) and names the
    traps
  - the epilogue adds "Value is decided by the investment case" and "Projects are delivered by people"
- **Fire drill:**
  - At 09:22 **Raj (Financial Controller)** announces that development capex must come in below depreciation "so it's
    accretive to the P&L". The COO says "…what?" and the agents explain: capex isn't on the P&L, depreciation is; a
    blanket cap is harvesting, not saving; and the Graham–Harvey–Rajgopal survey.
  - **Raj's rule** is a lever: £160m in one tap. It replaces every programme lever, gives up about £110m of value, and
    lands bruised.
  - At 09:54 **Priya** (your own Northstar programme director) messages. Axi hands over to **Seneca**, who advises
    and won't decide. The player chooses:
    - truth: 10 min; she stays and suggests the Kestrel interiors deal
    - reassurance: a falling-out if you then pause Northstar
    - "after eleven"
    - no reply
  - These feed a new internal relationship, **Your team** (no phone call; excluded from the partner-communication
    checks), and Northstar risk if she walks. The debrief adds a "People · with Seneca" line.
- **Pliny:** the ending links its lessons into the Archive.
