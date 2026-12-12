# Style guide: "Ancient lessons, in a 21st-century form"

Taken from the original style deck *The Sages* (15 slides). The look is **classical marble and gold meets AI
terminal**. Rome supplies the gravitas and the cyan terminal says "this is a system".

## Palette (taken from the deck's slide XML)
| Token | Hex | Use |
|---|---|---|
| `--ink` | `#000000` / `#020A10` | Backgrounds. Near-black, slightly blue |
| `--panel` | `#021018` | Cards, dashboard tiles |
| `--gold` | `#C9A45C` | Classical accents: headings rule, frames, sage names, gold borders (as in the black-marble slide) |
| `--cyan` | `#5FD3FF` | Primary "AI" accent: terminal text, metric values, focus rings |
| `--blue` | `#1E9BFF` | Secondary accent: links, chart lines, progress |
| `--ice` | `#E4FAFF` | Body text on dark |
| `--white` | `#FFFFFF` | Headlines on imagery |

Semantic additions for the game (keep them muted so they don't fight the palette):
`--good #4FD18B`, `--warn #E9B949`, `--bad #E5484D`. **Never signal by colour alone.**
Pair every colour with an arrow (▲▼), a sign (+/−) or a label.

## Type
- **Headlines / sage names / narrative:** `Garamond` → fallback `"EB Garamond", "Cormorant Garamond", Georgia, serif`.
  You may load EB Garamond from Google Fonts. Sage names go in **spaced capitals** (`letter-spacing: .25em`)
  as on the deck: `M I N E R V A`.
- **System / terminal / metrics / labels:** `Consolas` → fallback `"JetBrains Mono", "Cascadia Mono", Menlo, monospace`.
  Use it for the dashboard, the risk register, the `> INIT SAGES.AI` boot lines, eyebrow labels
  (`AI AGENT 01`) and the seed.
- Body copy: Garamond at 18–20px for dialogue, with mono for numbers.

## Motifs from the deck
- **Title-card lines** go one per screen, in serif over a full-bleed image. Use them as level
  intros and interludes. The deck's own lines are canon:
  - "Every great project is a bet on value." (title screen)
  - "The successes are as old as time" / "As are the failures"
  - "Two thousand years on… …the failure modes haven't changed… …but our tools are a little different…"
  - "Meet the sages. Ancient lessons, in a 21st-century form."
  - "Build options. Build the portfolio. Decide. Execute. Learn."
  - Close: "PROJECT VALUE – in AI form"
- **The agent card:** a mono eyebrow `AI AGENT 01`, a big spaced serif name, a one-word verb
  line ("Shape it", "Fund it", "Judge it", "Build it", "Remember it"), and a one-line description.
  Reuse this exactly for each level's sage intro.
- **The boot sequence:** the final slide's scrolling binary plus `> INIT SAGES.AI`,
  `> 5 AGENTS ONLINE`, `> VALUE: 0x4F2A_`. Use it as the loading or title animation (CSS only,
  and respect `prefers-reduced-motion`).
- **Gold frame on black marble** is the container for the end screen and Lesson Cards.

## Imagery (`assets/img/`, ~1344×768 JPG plus `_thumb` at 1/3 size)
| File | Use in game |
|---|---|
| `pantheon_oculus.jpg` | Title screen ("Every great project is a bet on value.") |
| `aqueduct_sunset.jpg` | Level 4 background / "successes" interlude |
| `temple_ruins.jpg` | "Failures" interlude, Nicomedia pop-up, Nicomedia'd grade |
| `corinthian_capital.jpg` | Level 1 / framing ("How do we build the best?") |
| `steel_truss.jpg` | "Two thousand years on…" bridge to the modern pop-ups |
| `offshore_platform.jpg` | Modern-megaproject pop-up header (generic; **no company branding or names**) |
| `lng_terminal_dusk.jpg` | Modern-megaproject pop-up header / the epilogue |
| `digital_library.jpg` | Level 5 Tacitus / the Principles Codex |
| `sage_minerva.jpg` … `sage_tacitus.jpg` | Sage portraits: level intros and dialogue avatar (crop to the bust) |
| `black_marble_gold_frame.jpg` | End screen and Lesson Card background |

The sage busts sit left of centre on dark backgrounds. Use `object-position: 30% 40%` for avatar
crops, and put text on the dark right-hand side for full-bleed intros, as the deck does.

## Motion
- Slow fades (600–900ms) between title cards, Ken Burns-style drift on backgrounds (≤ 4% scale).
- Metric tiles get a quick cyan pulse plus a delta chip (`▲ +420k dr`) when they change.
- Everything is off under `prefers-reduced-motion: reduce`.

## Voice on screen
Short. One idea per card. Dry wit. Sages speak in plain English, and each closes with its
signature line, set in gold italic serif.
