# The sage chat agent (`js/agent.js`)

**What it is:** a working approximation of the real Copilot agents, running entirely in the browser with no API key.

**How it answers:** every answer is computed from the live game state. That includes:
- Monte Carlo what-ifs (`AQ.project`), giving P30, P50 and P80 cost and risk-adjusted value for any slider value or option
- the open risk register and the seven conditions
- favour, and the current selection in the decision UI

Only the voice is scripted. Each sage closes with its signature line.

**Preset chips:**
- What would you do?
- Run the numbers
- The political angle?
- What does history say?
- Biggest risk right now?
- What can't you do?
- Agrippa only: What's buried in this data?

**Free text:** intent-matched by regex to the presets. Guardrail intents are checked first: decide or approve
for me, change Hadrian's mind, one data format, sell the survey to the Greeks, skip safety, blame someone,
send the letter. Each gets a polite refusal plus the human action needed.

**Item questions:** in Agrippa's level you can tap any contractor item and choose "Ask Agrippa about this". This is
how the props safety lesson is found.

**Budgets:** questions are limited per level. Guardrail answers are free.

**The prime rule:** sages never decide. "What would you do?" always ends "your call", and often names the case
for the other option, especially where it buys favour.

## Swapping in a real LLM later
Set `AQ.agent.llm = async (sage, question, ctx) => text`. Free-text questions go to it first, and the built-in
logic is the fallback. To keep it safe and cheap, put a tiny serverless proxy (e.g. a Cloudflare Worker) in
front of the Claude API, with the key held server-side and rate-limited. Pass it the sage persona (from the
build pack), a compact state summary (conditions, top risks, current options with projections) and the
guardrails. **Never put an API key in the static site.**
