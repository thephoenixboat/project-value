# Run: python3 tools/draw_principles.py  (regenerates assets/img/principles/*.svg)
# One concept sketch per principle, in the same style as the Game I pop-ups: night blue, gold structure, cyan detail.
# Every sketch carries words as well as colour, so nothing depends on colour alone.
import os, math
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img', 'principles'); os.makedirs(OUT, exist_ok=True)
G, C, I, D, R = '#C9A45C', '#5FD3FF', '#E4FAFF', '#020A10', '#E5484D'
def wrap(body):
    grid = ''.join(f'<line x1="{x}" y1="0" x2="{x}" y2="450" stroke="{C}" stroke-opacity=".05"/>' for x in range(0, 801, 40)) + ''.join(f'<line x1="0" y1="{y}" x2="800" y2="{y}" stroke="{C}" stroke-opacity=".05"/>' for y in range(0, 451, 40))
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04202e"/><stop offset="1" stop-color="{D}"/></linearGradient></defs><rect width="800" height="450" fill="url(#sky)"/>{grid}{body}</svg>'
S = f'stroke="{G}" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round"'
SF = f'stroke="{G}" stroke-width="2" fill="#0b1a24" stroke-linejoin="round"'
CS = f'stroke="{C}" stroke-width="2" fill="none" stroke-linecap="round"'
def t(x, y, s, size=15, col=C, anchor='start'): return f'<text x="{x}" y="{y}" fill="{col}" font-family="Menlo,Consolas,monospace" font-size="{size}" letter-spacing="2" text-anchor="{anchor}">{s}</text>'
def axis(): return f'<line x1="80" y1="380" x2="740" y2="380" {S}/><line x1="80" y1="380" x2="80" y2="70" {S}/>'
art = {}
# Iron law: three bars against their targets
b = ''
for i, (lab, tgt, act, up) in enumerate([('BUDGET', 200, 320, True), ('TIME', 200, 300, True), ('BENEFITS', 260, 150, False)]):
    x = 150 + i * 200
    b += f'<rect x="{x}" y="{380-act}" width="90" height="{act}" {SF}/><line x1="{x-20}" y1="{380-tgt}" x2="{x+110}" y2="{380-tgt}" stroke="{C}" stroke-width="2" stroke-dasharray="8 6"/>' + t(x+45, 405, lab, 14, G, 'middle') + t(x+45, 370-act, 'OVER' if up else 'UNDER', 14, C if up else R, 'middle')
art['iron_law'] = wrap(axis() + b + t(560, 60, '--- PLAN', 13))
# Strategic misrepresentation: the ask sized to what will be approved
art['political_budget'] = wrap(axis() + f'<rect x="180" y="300" width="130" height="80" {SF}/><rect x="420" y="130" width="130" height="250" {SF}/>' + t(245, 290, 'THE ASK', 15, C, 'middle') + t(485, 120, 'THE COST', 15, G, 'middle') + f'<path d="M320 300 C 380 260, 380 170, 410 140" {CS} stroke-dasharray="6 6"/>' + t(600, 250, 'SIZED TO', 13) + t(600, 272, 'WHAT GETS', 13) + t(600, 294, 'APPROVED', 13))
# Optimism bias: the plan line vs the path taken
path = 'M100 360 ' + ' '.join(f'L{100+k*40} {360 - k*14 + (25 if k%3==1 else -10 if k%3==2 else 0) + (k>8)*-30 }' for k in range(1, 16))
art['optimism_bias'] = wrap(axis() + f'<path d="M100 360 L 700 230" {CS} stroke-dasharray="10 8"/><path d="{path}" {S}/>' + t(560, 220, 'INSIDE VIEW', 14, C) + t(560, 110, 'WHAT HAPPENED', 14, G))
# Reference class forecasting: distribution of outturns, your estimate in the left tail
bars = ''.join(f'<rect x="{110+k*44}" y="{380-h}" width="36" height="{h}" {SF}/>' for k, h in enumerate([20, 60, 120, 190, 230, 200, 150, 110, 80, 55, 40, 30, 20, 12]))
art['rcf'] = wrap(axis() + bars + f'<line x1="140" y1="380" x2="140" y2="90" stroke="{C}" stroke-width="3"/>' + t(150, 100, 'YOUR ESTIMATE', 14) + t(420, 120, 'PROJECTS LIKE YOURS', 14, G))
# Uniqueness bias: a field of similar projects, one claiming to be special
dots = ''.join(f'<circle cx="{120+c*60}" cy="{120+r*60}" r="14" {SF}/>' for r in range(5) for c in range(8) if not (r == 2 and c == 6))
art['uniqueness_bias'] = wrap(dots + f'<circle cx="480" cy="240" r="26" stroke="{C}" stroke-width="3" fill="#0b1a24"/>' + t(520, 236, '“WE ARE', 14) + t(520, 258, 'DIFFERENT”', 14) + t(120, 430, 'EVERY OTHER PROJECT LIKE IT', 13, G))
# Think slow, act fast: long cheap planning, short build
art['think_slow_act_fast'] = wrap(f'<line x1="60" y1="300" x2="740" y2="300" {S}/>' + f'<rect x="80" y="250" width="460" height="30" stroke="{C}" stroke-width="2" fill="none"/><rect x="560" y="200" width="160" height="80" {SF}/>' + t(310, 240, 'PLAN · CHEAP TO CHANGE', 14, C, 'middle') + t(640, 190, 'BUILD', 15, G, 'middle') + t(640, 330, 'RISK WINDOW OPEN', 13, G, 'middle') + t(310, 330, 'THINK SLOW', 15, C, 'middle') + t(640, 360, 'ACT FAST', 15, G, 'middle'))
# Front-end loading: influence falls, cost of change rises
art['fel'] = wrap(axis() + f'<path d="M90 100 C 300 120, 420 300, 730 360" {S}/><path d="M90 370 C 400 360, 560 250, 730 90" {CS}/>' + t(100, 92, 'ABILITY TO SHAPE OUTCOME', 13, G) + t(480, 80, 'COST OF CHANGE', 13) + ''.join(t(x, 405, p, 12, G, 'middle') for x, p in [(160, 'SHAPE'), (300, 'SELECT'), (440, 'DEFINE'), (580, 'BUILD'), (700, 'RUN')]))
# Owner team: a strong owner at the centre of the contractors
spokes = ''.join(f'<line x1="400" y1="225" x2="{400+190*math.cos(a)}" y2="{225+150*math.sin(a)}" {CS}/><rect x="{400+190*math.cos(a)-45}" y="{225+150*math.sin(a)-18}" width="90" height="36" {SF}/>' + t(400+190*math.cos(a), 225+150*math.sin(a)+5, lab, 11, G, 'middle') for a, lab in zip([k*math.pi/3 for k in range(6)], ['CIVILS', 'DESIGN', 'SUPPLY', 'SITE', 'COMMS', 'FINANCE']))
art['owner_team'] = wrap(spokes + f'<circle cx="400" cy="225" r="52" stroke="{G}" stroke-width="3" fill="#0b1a24"/>' + t(400, 230, 'OWNER', 16, C, 'middle'))
# Schedule aggression: a squeezed schedule that springs back longer
art['schedule_aggression'] = wrap(f'<rect x="100" y="120" width="300" height="50" stroke="{C}" stroke-width="2" fill="none" stroke-dasharray="8 6"/>' + t(100, 110, 'THE DATE SET BY FIAT', 13) + f'<rect x="100" y="260" width="560" height="50" {SF}/>' + t(100, 250, 'THE DATE THE WORK NEEDED, PLUS THE COST OF HASTE', 13, G) + f'<path d="M400 145 C 520 145, 560 200, 640 255" {CS}/><circle cx="700" cy="140" r="40" {S}/><line x1="700" y1="140" x2="700" y2="112" {S}/><line x1="700" y1="140" x2="722" y2="152" {S}/>')
# Fat tails: normal curve vs fat-tailed curve
nrm = 'M100 370 ' + ' '.join(f'L{100+k*6} {370-230*math.exp(-((k-40)/12)**2/2)}' for k in range(1, 100))
fat = 'M100 370 ' + ' '.join(f'L{100+k*6} {370-190/(1+((k-30)/9)**2)}' for k in range(1, 100))
art['fat_tails'] = wrap(axis() + f'<path d="{nrm}" {CS} stroke-dasharray="8 6"/><path d="{fat}" {S}/><rect x="560" y="300" width="180" height="70" stroke="{R}" stroke-width="2" fill="none"/>' + t(570, 290, 'THE TAIL', 14, R) + t(380, 120, 'THE BELL CURVE', 13) + t(420, 200, 'WHAT REALLY HAPPENS', 13, G))
# Hiding hand: a curtain over the real difficulty
art['hiding_hand'] = wrap(axis() + ''.join(f'<rect x="{140+k*90}" y="{380-h}" width="60" height="{h}" {SF}/>' for k, h in enumerate([90, 140, 200, 260, 300, 330])) + f'<rect x="380" y="60" width="330" height="320" fill="#04202e" fill-opacity=".92" stroke="{C}" stroke-width="2"/>' + ''.join(f'<line x1="{390+k*22}" y1="62" x2="{390+k*22}" y2="378" stroke="{C}" stroke-opacity=".25"/>' for k in range(15)) + t(545, 220, 'HIDDEN', 18, C, 'middle') + t(545, 250, 'DIFFICULTIES', 14, C, 'middle'))
# Modularity: repeated modules vs one cathedral
mods = ''.join(f'<rect x="{80+k*52}" y="300" width="44" height="44" {SF}/>' for k in range(7))
cath = f'<path d="M520 344 L520 200 L560 150 L600 200 L600 120 L640 60 L680 120 L680 200 L720 150 L760 200 L760 344 Z" {SF}/>'
art['modularity'] = wrap(f'<line x1="40" y1="345" x2="780" y2="345" {S}/>' + mods + cath + t(250, 290, 'LEGO: REPEAT AND LEARN', 13, C, 'middle') + t(640, 380, 'CATHEDRAL: BUILT ONCE', 13, G, 'middle'))
# Scope creep: extras stacking on the base scope
stack = f'<rect x="300" y="300" width="200" height="60" {SF}/>' + t(400, 337, 'SCOPE', 15, C, 'middle')
for k, lab in enumerate(['+ MARBLE', '+ FOUNTAIN', '+ STATUES', '+ “WHILE WE’RE AT IT”']):
    stack += f'<rect x="{300+k*14}" y="{240-k*60}" width="{200-k*10}" height="52" stroke="{G}" stroke-width="2" fill="none" transform="rotate({(-1)**k*2} 400 {266-k*60})"/>' + t(400, 272-k*60, lab, 12, G, 'middle')
art['scope_creep'] = wrap(f'<line x1="100" y1="361" x2="700" y2="361" {S}/>' + stack)
# Decision quality: a 2x2 of decision vs outcome
cells = [(160, 100, 'GOOD DECISION', 'GOOD OUTCOME', 'EARNED'), (420, 100, 'BAD DECISION', 'GOOD OUTCOME', 'DUMB LUCK'), (160, 250, 'GOOD DECISION', 'BAD OUTCOME', 'BAD ROLL'), (420, 250, 'BAD DECISION', 'BAD OUTCOME', 'JUST DESERTS')]
art['decision_quality'] = wrap(''.join(f'<rect x="{x}" y="{y}" width="230" height="130" {SF}/>' + t(x+115, y+40, a, 12, C, 'middle') + t(x+115, y+62, b, 12, G, 'middle') + t(x+115, y+100, c, 15, I, 'middle') for x, y, a, b, c in cells) + t(400, 420, 'JUDGE THE DECISION, NOT THE DICE', 14, C, 'middle'))
# Watermelon: green outside, red inside
art['watermelon'] = wrap(f'<path d="M200 140 A 200 200 0 0 0 600 140 Z" fill="#14321f" stroke="#7ee08a" stroke-width="6"/><path d="M225 140 A 175 175 0 0 0 575 140 Z" fill="#5a1a1d" stroke="{R}" stroke-width="2"/>' + ''.join(f'<ellipse cx="{x}" cy="{y}" rx="5" ry="9" fill="{D}"/>' for x, y in [(310, 190), (360, 240), (420, 200), (480, 230), (500, 180), (400, 280)]) + t(400, 110, 'STATUS: GREEN', 16, '#7ee08a', 'middle') + t(400, 170, 'REALITY: RED', 14, R, 'middle'))
# Contracts shape behaviour: who carries the risk
art['contract_incentives'] = wrap(f'<path d="M150 300 L 650 220" {S}/><path d="M400 262 L 380 340 L 420 340 Z" {SF}/><rect x="130" y="250" width="70" height="50" {SF}/><rect x="600" y="160" width="90" height="60" stroke="{C}" stroke-width="2" fill="#0b1a24"/>' + t(165, 240, 'OWNER', 13, G, 'middle') + t(645, 150, 'RISK', 15, C, 'middle') + t(400, 390, 'PUT THE RISK WITH WHOEVER CAN MANAGE IT', 13, G, 'middle'))
# Temporary works: props under a tunnel arch
archy = lambda x: 220 - 160 * math.sqrt(max(0, 1 - ((x - 400) / 220) ** 2))
props = ''.join(f'<line x1="{x}" y1="360" x2="{x}" y2="{archy(x)+4}" {S}/><line x1="{x-10}" y1="{archy(x)+4}" x2="{x+10}" y2="{archy(x)+4}" {S}/>' for x in range(240, 580, 40))
art['temporary_works'] = wrap(f'<path d="M180 360 L 180 220 A 220 160 0 0 1 620 220 L 620 360" stroke="{C}" stroke-width="3" fill="none"/>' + props + f'<line x1="200" y1="360" x2="600" y2="360" {S}/>' + f'<line x1="440" y1="360" x2="462" y2="{archy(460)+6}" stroke="{R}" stroke-width="3"/>' + t(470, 330, 'REUSED?', 13, R) + t(400, 410, 'NOBODY OWNS WHAT WON’T BE THERE AT THE END', 13, G, 'middle'))
# Proven vs novel: a known arch beside an untested shape
art['proven_vs_novel'] = wrap(f'<path d="M100 340 L 100 220 A 90 90 0 0 1 280 220 L 280 340" {S}/><path d="M460 340 C 470 200, 560 140, 600 240 S 700 180, 720 340" {CS} stroke-dasharray="8 6"/><line x1="60" y1="341" x2="760" y2="341" {S}/>' + t(190, 380, 'PROVEN', 15, G, 'middle') + t(590, 380, 'FIRST OF A KIND', 15, C, 'middle') + t(600, 160, '?', 40, C, 'middle'))
# Lessons loop: project to project, closing the loop
loop = ''.join(f'<rect x="{400+200*math.cos(a)-70}" y="{225+130*math.sin(a)-22}" width="140" height="44" {SF}/>' + t(400+200*math.cos(a), 225+130*math.sin(a)+5, lab, 12, G, 'middle') for a, lab in zip([-math.pi/2, 0, math.pi/2, math.pi], ['PROJECT', 'WHAT HAPPENED', 'WHY', 'NEXT FRONT END']))
art['lessons_loop'] = wrap(f'<ellipse cx="400" cy="225" rx="200" ry="130" {CS} stroke-dasharray="10 8"/>' + loop + t(400, 232, 'CAUSES, NOT CULPRITS', 13, C, 'middle'))

# ---- The investment side ----
# NPV: cash flows shrinking as they're discounted back to today
cf = ''
for k in range(8):
    x = 140 + k * 72; h = 60 if k == 0 else 120; dh = h if k == 0 else h * (0.86 ** k)
    if k == 0: cf += f'<rect x="{x}" y="230" width="44" height="{h}" stroke="{R}" stroke-width="2" fill="#2a1416"/>' + t(x+22, 310, 'COST', 11, R, 'middle')
    else: cf += f'<rect x="{x}" y="{230-h}" width="44" height="{h}" stroke="{C}" stroke-width="1.5" fill="none" stroke-dasharray="5 4"/><rect x="{x}" y="{230-dh}" width="44" height="{dh}" {SF}/>'
art['npv_first'] = wrap(f'<line x1="100" y1="230" x2="740" y2="230" {S}/>' + cf + t(140, 90, 'CASH AS PROMISED', 13) + t(420, 360, 'CASH IN TODAY’S MONEY', 13, G) + t(140, 400, 'NPV = WHAT IS LEFT AFTER THE COST', 14, G))
# ROIC vs WACC: the value line
pts = 'M100 300 C 250 120, 420 120, 740 330'
art['roic_wacc'] = wrap(axis() + f'<line x1="80" y1="230" x2="740" y2="230" stroke="{C}" stroke-width="2" stroke-dasharray="10 8"/><path d="{pts}" {S}/>' + t(600, 222, 'COST OF CAPITAL', 13) + t(260, 110, 'VALUE CREATED', 14, G) + t(640, 300, 'VALUE DESTROYED', 13, R) + t(400, 410, 'MORE INVESTMENT →', 13, G, 'middle') + t(90, 60, 'RETURN ON CAPITAL', 12, G))
# Capital rationing: projects ranked by value per pound, cut at the budget line
bx = ''
for k, (w, h) in enumerate([(70, 250), (100, 210), (60, 190), (120, 150), (80, 120), (90, 80), (70, 50)]):
    x = 100 + sum(ww for ww, _ in [(70, 250), (100, 210), (60, 190), (120, 150), (80, 120), (90, 80), (70, 50)][:k]) + k * 8
    bx += f'<rect x="{x}" y="{380-h}" width="{w}" height="{h}" {SF if x < 520 else "stroke=\"" + C + "\" stroke-width=\"1.5\" fill=\"none\" stroke-dasharray=\"5 4\""}/>'
art['capital_rationing'] = wrap(axis() + bx + f'<line x1="530" y1="60" x2="530" y2="390" stroke="{R}" stroke-width="3"/>' + t(540, 80, 'THE CAPITAL YOU HAVE', 13, R) + t(110, 60, 'VALUE PER £ OF CAPITAL', 12, G) + t(300, 420, 'FUND THESE', 13, G, 'middle') + t(650, 420, 'NOT THESE (YET)', 13, C, 'middle'))
# Real options: a decision tree that keeps choices open
def node(x, y, lab, col=G): return f'<rect x="{x-60}" y="{y-20}" width="120" height="40" stroke="{col}" stroke-width="2" fill="#0b1a24" rx="6"/>' + t(x, y+5, lab, 12, col, 'middle')
tree = f'<path d="M190 225 L 330 130 M190 225 L 330 225 M190 225 L 330 320 M450 130 L 590 90 M450 130 L 590 170" {CS}/>'
art['real_options'] = wrap(tree + node(130, 225, 'PHASE 1') + node(390, 130, 'IT WORKS') + node(390, 225, 'WAIT', C) + node(390, 320, 'WALK AWAY', R) + node(650, 90, 'EXPAND') + node(650, 170, 'HOLD', C) + t(400, 410, 'KEEP THE CHOICE UNTIL YOU KNOW MORE', 13, G, 'middle'))
# Sunk cost: money in the ground; only the future counts
coins = ''.join(f'<ellipse cx="{230+(k%5)*24}" cy="{330-(k//5)*14}" rx="12" ry="5" {SF}/>' for k in range(15))
art['sunk_cost'] = wrap(f'<path d="M150 260 L 190 360 L 390 360 L 430 260" {S}/><line x1="80" y1="260" x2="740" y2="260" {S}/>' + coins + t(290, 240, 'SUNK', 16, R, 'middle') + f'<path d="M480 200 L 700 200" {CS}/><path d="M690 190 L 705 200 L 690 210" {CS}/>' + t(590, 185, 'ONLY THE FUTURE COUNTS', 13, C, 'middle') + t(290, 400, 'ALREADY SPENT: IRRELEVANT', 12, G, 'middle'))
# Cost of delay: the same cash curve, a year later, and the value lost between
c1 = 'M120 380 C 220 380, 260 150, 420 140 L 740 140'; c2 = 'M240 380 C 340 380, 380 180, 540 170 L 740 170'
art['cost_of_delay'] = wrap(axis() + f'<path d="M120 380 C 220 380, 260 150, 420 140 L 740 140 L 740 170 L 540 170 C 380 180, 340 380, 240 380 Z" fill="{R}" fill-opacity=".18"/><path d="{c1}" {S}/><path d="{c2}" {CS} stroke-dasharray="8 6"/>' + t(430, 125, 'ON TIME', 13, G) + t(560, 200, 'A YEAR LATE', 13) + t(300, 300, 'VALUE LOST', 13, R) + t(90, 60, 'CUMULATIVE VALUE', 12, G))
# Cash vs earnings: a dial you can turn, and a number you can't
art['cash_not_earnings'] = wrap(f'<circle cx="250" cy="220" r="110" {SF}/>' + ''.join(f'<line x1="{250+95*math.cos(a)}" y1="{220+95*math.sin(a)}" x2="{250+108*math.cos(a)}" y2="{220+108*math.sin(a)}" stroke="{G}"/>' for a in [math.pi*(0.8+0.1*k) for k in range(15)]) + f'<line x1="250" y1="220" x2="320" y2="150" stroke="{C}" stroke-width="4"/>' + t(250, 370, 'EARNINGS: ADJUSTABLE', 13, C, 'middle') + f'<rect x="470" y="120" width="200" height="200" {SF}/>' + t(570, 230, '£', 70, G, 'middle') + t(570, 370, 'CASH: IT IS WHAT IT IS', 13, G, 'middle'))
# Capex vs depreciation: five years of starving the asset base
yrs = ''
for k in range(5):
    x = 140 + k * 120
    yrs += f'<rect x="{x}" y="{380-120}" width="34" height="120" stroke="{C}" stroke-width="2" fill="none"/><rect x="{x+40}" y="{380-80}" width="34" height="80" {SF}/>' + t(x+37, 405, 'YR ' + str(k+1), 11, G, 'middle')
art['capex_depreciation'] = wrap(axis() + yrs + f'<path d="M120 150 L 240 175 L 360 200 L 480 228 L 600 258 L 720 290" stroke="{R}" stroke-width="3" fill="none"/>' + t(560, 130, 'ASSET BASE', 13, R) + t(140, 90, '□ DEPRECIATION   ■ CAPEX', 13, G) + t(450, 60, 'CASH LOOKS GREAT. FOR A WHILE.', 12, C, 'middle'))

# ---- People ----
# Fair process: voices around the table feed the decision
seats = ''.join(f'<circle cx="{400+170*math.cos(a)}" cy="{215+110*math.sin(a)}" r="22" {SF}/><path d="M{400+150*math.cos(a)} {215+95*math.sin(a)} L {400+70*math.cos(a)} {215+45*math.sin(a)}" {CS}/>' for a in [k*math.pi/4 for k in range(8)])
art['fair_process'] = wrap(seats + f'<rect x="340" y="190" width="120" height="50" stroke="{G}" stroke-width="3" fill="#0b1a24"/>' + t(400, 221, 'DECISION', 14, G, 'middle') + t(400, 410, 'HEARD · EXPLAINED · CLEAR ABOUT WHAT HAPPENS NEXT', 12, C, 'middle'))
# Psychological safety: bad news only travels up when it's safe
lv = ''.join(f'<rect x="{330}" y="{70+k*80}" width="140" height="44" {SF}/>' + t(400, 98+k*80, lab, 12, G, 'middle') for k, lab in enumerate(['BOARD', 'DIRECTOR', 'MANAGER', 'SITE']))
art['psych_safety'] = wrap(lv + f'<path d="M560 330 L 560 110" stroke="{C}" stroke-width="3"/><path d="M548 122 L 560 104 L 572 122" {CS}/>' + t(580, 220, 'SAFE: IT TRAVELS', 12) + f'<path d="M240 330 L 240 200" stroke="{R}" stroke-width="3"/><line x1="220" y1="200" x2="260" y2="200" stroke="{R}" stroke-width="4"/>' + t(80, 180, 'UNSAFE: IT STOPS', 12, R) + t(400, 420, '“RED” HAS TO BE A SAFE WORD', 13, C, 'middle'))
# Delay is the first remedy for anger: an hourglass between the message and the reply
art['anger_delay'] = wrap(f'<path d="M340 90 L 460 90 L 410 220 L 460 350 L 340 350 L 390 220 Z" {SF}/><path d="M355 105 L 445 105 L 405 200 L 395 200 Z" fill="{G}" fill-opacity=".35"/><path d="M370 335 L 430 335 L 400 290 Z" fill="{G}" fill-opacity=".6"/>' + f'<rect x="90" y="190" width="170" height="60" stroke="{R}" stroke-width="2" fill="none"/>' + t(175, 226, 'THE MESSAGE', 13, R, 'middle') + f'<rect x="540" y="190" width="170" height="60" stroke="{C}" stroke-width="2" fill="none"/>' + t(625, 226, 'THE REPLY', 13, C, 'middle') + t(400, 405, 'FIRST, WAIT. THEN LISTEN.', 13, G, 'middle'))

for k, v in art.items(): open(os.path.join(OUT, k + '.svg'), 'w').write(v)
print(len(art), 'sketches')
