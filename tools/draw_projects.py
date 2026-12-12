# Run: python3 tools/draw_projects.py  (regenerates assets/img/projects/*.svg)
# Generates stylised SVG illustrations for the real-world pop-ups. Style: night-blue ground, gold structure, cyan detail.
import os, math
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'img', 'projects')
os.makedirs(OUT, exist_ok=True)
G, C, I, D = '#C9A45C', '#5FD3FF', '#E4FAFF', '#020A10'
def wrap(body, ground=360, water=False, stars=True):
    st = ''.join(f'<circle cx="{(37*i*7919)%800}" cy="{(i*53)%180+10}" r="{0.6+(i%3)*0.4}" fill="{I}" opacity="{0.25+(i%4)*0.12}"/>' for i in range(40)) if stars else ''
    grid = ''.join(f'<line x1="{x}" y1="0" x2="{x}" y2="450" stroke="{C}" stroke-opacity=".05"/>' for x in range(0, 801, 40)) + ''.join(f'<line x1="0" y1="{y}" x2="800" y2="{y}" stroke="{C}" stroke-opacity=".05"/>' for y in range(0, 451, 40))
    w = ''.join(f'<path d="M0 {ground+12+k*14} Q 100 {ground+6+k*14} 200 {ground+12+k*14} T 400 {ground+12+k*14} T 600 {ground+12+k*14} T 800 {ground+12+k*14}" stroke="{C}" stroke-opacity="{.35-k*.05}" fill="none"/>' for k in range(6)) if water else ''
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" role="img">
<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#04202e"/><stop offset="1" stop-color="{D}"/></linearGradient>
<linearGradient id="glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{G}" stop-opacity=".25"/><stop offset="1" stop-color="{G}" stop-opacity="0"/></linearGradient></defs>
<rect width="800" height="450" fill="url(#sky)"/>{grid}{st}
<rect y="{ground}" width="800" height="{450-ground}" fill="{D}"/>{w}
<line x1="0" y1="{ground}" x2="800" y2="{ground}" stroke="{G}" stroke-opacity=".5"/>
{body}</svg>'''
S = f'stroke="{G}" stroke-width="2.2" fill="none" stroke-linejoin="round" stroke-linecap="round"'
SF = f'stroke="{G}" stroke-width="2" fill="#0b1a24" stroke-linejoin="round"'
CS = f'stroke="{C}" stroke-width="1.6" fill="none"'
def mono(x, y, t, size=14, col=C, anchor='start'): return f'<text x="{x}" y="{y}" fill="{col}" font-family="Menlo,Consolas,monospace" font-size="{size}" letter-spacing="2" text-anchor="{anchor}">{t}</text>'

art = {}
# 1 Sydney Opera House: sails on a podium by the harbour
sails = ''
for (x, w, h) in [(250, 110, 170), (330, 120, 200), (420, 110, 165), (500, 90, 130), (560, 70, 95)]:
    sails += f'<path d="M{x} 300 Q {x+w*0.15} {300-h} {x+w} {300-h*0.92} Q {x+w*0.55} {300-h*0.45} {x+w*0.8} 300 Z" fill="#e9e2d0" fill-opacity=".92" stroke="{G}" stroke-width="2"/>'
    sails += ''.join(f'<path d="M{x+w*0.12+k*w*0.12} 300 Q {x+w*0.2+k*w*0.12} {300-h*0.7+k*h*0.08} {x+w*0.85} {300-h*0.85+k*h*0.12}" stroke="{G}" stroke-opacity=".35" fill="none"/>' for k in range(4))
art['sydney_opera'] = wrap(f'<rect x="200" y="300" width="460" height="38" {SF}/>' + ''.join(f'<line x1="{x}" y1="338" x2="{x}" y2="300" stroke="{G}" stroke-opacity=".4"/>' for x in range(215, 660, 18)) + sails + mono(40, 60, 'EST. A$7M  ·  ACTUAL A$102M', 14), ground=338, water=True)
# 2 Scottish Parliament: leaf-shaped roofs, crags behind
crag = f'<path d="M0 230 L 120 200 L 260 150 L 330 160 L 420 120 L 520 170 L 800 210 L 800 300 L 0 300 Z" fill="#06151e" stroke="{C}" stroke-opacity=".3"/>'
leaves = ''.join(f'<path d="M{x} 300 Q {x+30} {250-k*6} {x+110} {260-k*4} Q {x+80} {295} {x} 300 Z" {SF}/><path d="M{x+10} 298 L {x+100} 263" stroke="{G}" stroke-opacity=".4"/>' for k, x in enumerate([150, 260, 370, 480]))
wins = ''.join(f'<path d="M{x} 320 l 14 0 l -4 -22 l -14 6 z" fill="none" stroke="{C}" stroke-width="1.4"/>' for x in range(170, 640, 36))
art['scot_parliament'] = wrap(crag + f'<rect x="140" y="298" width="520" height="62" {SF}/>' + leaves + wins + mono(40, 60, '£40M  →  £414M', 16), ground=360)
# 3 Big Dig: skyline above, cut-away tunnel below, cable-stayed bridge
sky = ''.join(f'<rect x="{x}" y="{240-h}" width="{w}" height="{h}" {SF}/>' for x, w, h in [(40,40,90),(90,50,140),(150,35,70),(195,55,160),(260,40,110),(310,60,190),(380,45,120)])
br = f'<path d="M470 240 L 780 240" {S}/><path d="M560 240 L 575 90 L 590 240" {S}/><path d="M690 240 L 700 110 L 712 240" {S}/>' + ''.join(f'<line x1="575" y1="{100+k*10}" x2="{480+k*12}" y2="240" stroke="{G}" stroke-opacity=".5"/><line x1="575" y1="{100+k*10}" x2="{640-k*8}" y2="240" stroke="{G}" stroke-opacity=".5"/>' for k in range(8))
tun = f'<rect x="30" y="280" width="420" height="70" rx="35" {SF}/>' + ''.join(f'<circle cx="{x}" cy="322" r="4" fill="{C}"/><line x1="{x+6}" y1="322" x2="{x+40}" y2="322" stroke="{C}" stroke-opacity=".4"/>' for x in range(70, 420, 60))
art['big_dig'] = wrap(sky + br + f'<rect x="0" y="240" width="800" height="210" fill="{D}"/><line x1="0" y1="240" x2="800" y2="240" stroke="{G}" stroke-opacity=".5"/>' + tun + mono(470, 320, 'EST. $2.8BN', 14) + mono(470, 345, 'FINAL $14.6BN+', 14, G), ground=240, stars=False)
# 4 Berlin Brandenburg: terminal, tower, departures board stuck on DELAYED
term = f'<rect x="120" y="250" width="470" height="70" {SF}/><path d="M100 250 L 610 250" stroke="{G}" stroke-width="5"/>' + ''.join(f'<line x1="{x}" y1="250" x2="{x}" y2="320" stroke="{G}" stroke-opacity=".35"/>' for x in range(140, 590, 25))
tower = f'<rect x="660" y="140" width="22" height="180" {SF}/><path d="M640 140 L 702 140 L 694 110 L 648 110 Z" {SF}/>'
board = f'<rect x="150" y="70" width="330" height="140" rx="6" fill="#030c12" stroke="{C}" stroke-width="1.6"/>' + mono(170, 98, 'OPENING', 13, G) + ''.join(mono(170, 128+i*22, f'{y}   DELAYED', 14, C if i < 3 else '#4FD18B') for i, y in enumerate(['2011', '2012', '2013'])) + mono(170, 194, '2020   OPEN', 14, '#4FD18B')
art['berlin_ber'] = wrap(term + tower + board + f'<path d="M620 330 l 60 -4 l 8 -10 l 6 0 l -4 12 l 30 -2 l 0 6 l -100 6 z" fill="{I}" opacity=".7"/>', ground=330)
# 5 Edinburgh Trams: castle rock + tram
castle = f'<path d="M380 230 L 420 170 L 520 150 L 600 175 L 640 230 Z" fill="#06151e" stroke="{C}" stroke-opacity=".35"/>' + ''.join(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" {SF}/>' for x, y, w, h in [(440,120,40,50),(485,100,30,70),(520,125,50,45),(575,140,25,30)])
tram = ''.join(f'<rect x="{70+k*95}" y="270" width="90" height="50" rx="10" {SF}/>' + ''.join(f'<rect x="{82+k*95+j*22}" y="280" width="16" height="16" fill="none" stroke="{C}"/>' for j in range(3)) for k in range(4)) + f'<line x1="40" y1="335" x2="760" y2="335" stroke="{G}"/><line x1="40" y1="262" x2="760" y2="262" stroke="{C}" stroke-opacity=".5"/>'
art['edinburgh_trams'] = wrap(castle + tram + mono(40, 60, 'PLANNED: 3 LINES  ·  BUILT: 1 SHORTER ONE', 13), ground=335)
# 6 Crossrail: tunnel bore, TBM cutterhead, platform lights
tbm = f'<circle cx="400" cy="235" r="150" fill="#06151e" stroke="{G}" stroke-width="3"/><circle cx="400" cy="235" r="120" {CS}/>' + ''.join(f'<line x1="400" y1="235" x2="{400+120*math.cos(a)}" y2="{235+120*math.sin(a)}" stroke="{G}" stroke-width="2"/>' for a in [k*math.pi/4 for k in range(8)]) + ''.join(f'<circle cx="{400+95*math.cos(a)}" cy="{235+95*math.sin(a)}" r="5" fill="{C}"/>' for a in [k*math.pi/6 for k in range(12)]) + f'<circle cx="400" cy="235" r="18" fill="{G}"/>'
art['crossrail'] = wrap(tbm + mono(40, 60, 'GREEN ... GREEN ... GREEN ... LATE', 14) + mono(760, 420, '2018 → 2022', 14, G, 'end'), ground=420, stars=False)
# 7 Channel Tunnel: sea over chalk, three bores
ct = f'<rect x="0" y="120" width="800" height="70" fill="#03202c"/>' + ''.join(f'<path d="M0 {130+k*12} Q 200 {124+k*12} 400 {130+k*12} T 800 {130+k*12}" stroke="{C}" stroke-opacity=".35" fill="none"/>' for k in range(5)) + f'<rect x="0" y="190" width="800" height="260" fill="#0c1416"/>' + ''.join(f'<circle cx="{x}" cy="300" r="{r}" {SF}/>' for x, r in [(300, 52), (500, 52), (400, 34)]) + f'<rect x="270" y="292" width="60" height="22" rx="4" fill="{I}" opacity=".7"/>' + ''.join(f'<path d="M{x} 200 l 10 30 l -14 40" stroke="{G}" stroke-opacity=".18" fill="none"/>' for x in range(20, 800, 45))
art['channel_tunnel'] = wrap(ct + mono(40, 60, 'ENGINEERING TRIUMPH  ·  INVESTOR LOSSES', 13), ground=190, stars=True)
# 8 Kashagan: artificial islands in ice, rigs, flare
isl = ''.join(f'<ellipse cx="{x}" cy="300" rx="{rx}" ry="14" {SF}/>' for x, rx in [(230, 90), (520, 120)]) + ''.join(f'<path d="M{x} 300 L {x+12} 200 L {x+24} 300 M{x+4} 260 L {x+20} 260 M{x+8} 230 L {x+16} 230" {S}/>' for x in [200, 240, 480, 520, 560]) + f'<path d="M640 300 L 650 170" {S}/><path d="M650 170 q -8 -24 2 -40 q 6 16 10 8 q 4 18 -12 32" fill="{G}" opacity=".85"/>'
ice = ''.join(f'<path d="M{x} {y} l 30 -4 l 18 6 l -26 8 z" fill="{I}" opacity=".18"/>' for x, y in [(60, 330), (330, 345), (690, 320), (120, 380), (420, 400), (640, 390)])
art['kashagan'] = wrap(isl + ice + mono(40, 60, 'FIRST OIL 2013  ·  SHUT WITHIN WEEKS', 13), ground=310, water=True)
# 9 Flamanville: cliffs, reactor dome, turbine hall, crane
fl = f'<path d="M0 260 L 150 250 L 200 300 L 800 300 L 800 260 Z" fill="#06151e"/>' + f'<rect x="300" y="190" width="110" height="110" {SF}/><path d="M300 190 Q 355 120 410 190" {SF}/><rect x="420" y="220" width="200" height="80" {SF}/>' + ''.join(f'<line x1="{x}" y1="220" x2="{x}" y2="300" stroke="{G}" stroke-opacity=".3"/>' for x in range(440, 620, 20)) + f'<path d="M660 300 L 660 90 L 560 90 M660 110 L 600 90 M560 90 L 560 130" {S}/>'
art['flamanville'] = wrap(fl + mono(40, 60, 'FIRST OF A KIND  ·  YEARS LATE  ·  MULTIPLES OVER', 12), ground=300, water=True)
# 10 Nicomedia: broken aqueduct arches
arches = ''
for k in range(6):
    x = 110 + k*100; h = 150 if k not in (3,) else 0
    if k == 3: arches += f'<path d="M{x} 320 L {x} 290 L {x+18} 280 L {x+30} 320 Z" {SF}/>'; continue
    arches += f'<path d="M{x} 320 L {x} {320-h} L {x+100} {320-h} L {x+100} 320 L {x+82} 320 L {x+82} {320-h+70} Q {x+50} {320-h+30} {x+18} {320-h+70} L {x+18} 320 Z" {SF}/>'
arches += ''.join(f'<rect x="{x}" y="{y}" width="14" height="10" {SF}/>' for x, y in [(420, 330), (445, 338), (470, 326)])
art['nicomedia'] = wrap(arches + mono(40, 60, 'AD 111  ·  3,318,000 SESTERCES  ·  ABANDONED', 12), ground=320)
# 11 Empire State
es = f'<path d="M360 330 L 360 170 L 372 170 L 372 130 L 384 130 L 384 100 L 392 100 L 392 70 L 396 70 L 396 40 L 404 40 L 404 70 L 408 70 L 408 100 L 416 100 L 416 130 L 428 130 L 428 170 L 440 170 L 440 330 Z" {SF}/>' + ''.join(f'<line x1="{x}" y1="175" x2="{x}" y2="330" stroke="{C}" stroke-opacity=".35"/>' for x in range(368, 436, 8))
around = ''.join(f'<rect x="{x}" y="{330-h}" width="{w}" height="{h}" {SF}/>' for x, w, h in [(200, 60, 110), (270, 70, 150), (470, 60, 130), (540, 80, 90), (120, 70, 70), (630, 60, 120)])
art['empire_state'] = wrap(around + es + mono(40, 60, 'BUILT IN ~13 MONTHS  ·  UNDER BUDGET', 13), ground=330)
# 12 Madrid Metro: identical modular stations
mm = f'<line x1="40" y1="300" x2="760" y2="300" stroke="{C}" stroke-width="3"/>' + ''.join(f'<rect x="{x}" y="270" width="80" height="60" {SF}/><rect x="{x+28}" y="240" width="24" height="30" {SF}/><line x1="{x+10}" y1="315" x2="{x+70}" y2="315" stroke="{G}" stroke-opacity=".5"/>' for x in range(60, 760, 140)) + mono(60, 380, 'STATION · STATION · STATION · STATION · STATION', 12, G)
art['madrid_metro'] = wrap(mm + mono(40, 60, 'SAME DESIGN, REPEATED: FAST AND CHEAP', 13), ground=330)
# 13 London 2012: stadium bowl with lighting rigs, river
stad = f'<ellipse cx="400" cy="290" rx="230" ry="50" {SF}/><ellipse cx="400" cy="284" rx="170" ry="30" fill="#06151e" stroke="{C}" stroke-opacity=".5"/>' + ''.join(f'<path d="M{400+230*math.cos(a)} {290+50*math.sin(a)} l -8 -40 l 16 0 z" fill="{G}" opacity=".85"/>' for a in [k*math.pi/7 + math.pi for k in range(8)]) + ''.join(f'<line x1="{400+200*math.cos(a)}" y1="{290+45*math.sin(a)}" x2="{400+230*math.cos(a)}" y2="{290+50*math.sin(a)}" stroke="{G}" stroke-opacity=".5"/>' for a in [k*math.pi/12 for k in range(24)])
chart = f'<polyline points="560,120 600,80 640,80 680,82 720,84" stroke="{C}" stroke-width="2" fill="none"/><line x1="560" y1="80" x2="740" y2="80" stroke="{G}" stroke-dasharray="4 4"/>' + mono(560, 66, 'RESET · THEN HELD', 11, G)
art['london_2012'] = wrap(stad + chart + mono(40, 60, 'HONEST BUDGET, SET EARLY', 13), ground=330, water=True)
# 14 Heathrow T5: wavy roof terminal, tails
t5 = f'<path d="M80 300 L 80 240 Q 400 160 720 240 L 720 300 Z" {SF}/>' + ''.join(f'<line x1="{x}" y1="{240-60*math.sin(math.pi*(x-80)/640)}" x2="{x}" y2="300" stroke="{C}" stroke-opacity=".35"/>' for x in range(100, 720, 30)) + ''.join(f'<path d="M{x} 330 l 0 -36 l 18 -10 l 4 46 z" fill="{I}" opacity=".7"/>' for x in [150, 260, 520, 640])
art['heathrow_t5'] = wrap(t5 + mono(40, 60, 'ON TIME · ON BUDGET · THEN THE BAGGAGE', 13), ground=330)
# 15 Guggenheim Bilbao: curving shells, wireframe
gg = ''.join(f'<path d="M{x} 300 C {x+20} {220-h} {x+90} {200-h} {x+130} {250-h/2} C {x+150} {280} {x+110} 300 {x+60} 300 Z" {SF}/>' for x, h in [(240, 40), (330, 70), (430, 30), (500, 55)]) + ''.join(f'<path d="M{240+k*40} 300 C {260+k*40} 210 {300+k*40} 190 {330+k*40} 230" stroke="{C}" stroke-opacity=".3" fill="none"/>' for k in range(9)) + f'<path d="M560 280 L 780 250" {S}/>' + ''.join(f'<line x1="{560+k*44}" y1="{280-k*6}" x2="{560+k*44}" y2="330" stroke="{G}" stroke-opacity=".5"/>' for k in range(6))
art['guggenheim'] = wrap(gg + mono(40, 60, 'DESIGNED IN FULL, DIGITALLY, BEFORE A STONE WAS LAID', 11), ground=330, water=True)

for k, v in art.items():
    open(os.path.join(OUT, k + '.svg'), 'w').write(v)
print(len(art), 'svgs')
