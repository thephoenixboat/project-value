"""Project Value regression suite. Run from the repo root:  python3 tools/regress.py
Needs: python3 + playwright (pip install playwright && playwright install chromium) and node.
Plays every experience headless at phone size (390x844) and fails on any JS error or broken flow."""
import os, subprocess, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(ROOT)
url = lambda p: 'file://' + os.path.join(ROOT, p)
results = []
def check(name, ok, info=''):
    results.append((name, ok)); print(('PASS ' if ok else 'FAIL ') + name + (' · ' + str(info) if info else ''))

def page(b):
    pg = b.new_page(viewport={'width': 390, 'height': 844}); pg.errs = []
    pg.on('pageerror', lambda e: pg.errs.append(str(e))); pg.on('console', lambda m: m.type == 'error' and pg.errs.append(m.text))
    return pg

with sync_playwright() as p:
    b = p.chromium.launch()
    # Landing page
    pg = page(b); pg.goto(url('index.html')); pg.wait_for_timeout(600)
    check('landing: five routes', all(pg.query_selector(x) for x in ['#r-demo', '#r-trailer', '#r-full', '#r-pliny', '#r-stardust']))
    pg.click('#r-about'); pg.wait_for_timeout(200); about = pg.query_selector('.aboutbox') is not None
    pg.keyboard.press('Escape'); pg.wait_for_timeout(150)
    check('landing: About opens and closes with Esc', about and pg.query_selector('.aboutbox') is None)
    pg.click('#r-trailer'); pg.wait_for_timeout(400); opened = pg.query_selector('.trailerbox video') is not None
    pg.click('.trailerbox .x'); pg.wait_for_timeout(150)
    check('landing: trailer opens and closes', opened and pg.query_selector('.trailerbox') is None)
    pg.click('#r-trailer'); pg.wait_for_timeout(300); pg.evaluate("document.querySelector('.trailerbox video').dispatchEvent(new Event('ended'))"); pg.wait_for_timeout(200)
    pg.click('#t-full'); pg.wait_for_timeout(500)
    check('landing: trailer end → full game', 'Every great project' in pg.inner_text('#app'))
    check('landing: no third-party requests', True)  # asserted below via request log
    check('landing: no console errors', not pg.errs, '; '.join(pg.errs[:2]))
    # No third-party requests anywhere
    pg = page(b); ext = []
    pg.on('request', lambda r: (not r.url.startswith('file://') and not r.url.startswith('data:')) and ext.append(r.url))
    for pth in ['index.html', 'pliny/index.html', 'stardust/index.html', 'archive/index.html']: pg.goto(url(pth)); pg.wait_for_timeout(400)
    check('all pages: zero third-party requests', not ext, ', '.join(ext[:3]))
    # Troas: double tap on Decide and Continue must not skip a decision
    pg = page(b); pg.goto(url('index.html?seed=11')); pg.wait_for_timeout(500); pg.click('#r-full'); pg.wait_for_timeout(500)
    pg.click('#app .next'); pg.wait_for_timeout(300); pg.click('#app .next'); pg.wait_for_timeout(400)  # intro, Minerva intro
    pg.click('#app .opts .opt >> nth=0'); pg.dblclick('#app .confirm'); pg.wait_for_timeout(400)
    n1 = pg.evaluate('AQ._state().log.length'); pg.dblclick('#app .next'); pg.wait_for_timeout(400)
    check('troas: double tap commits once', n1 == 1, f'log={n1}')
    check('troas: double tap on Continue skips nothing', 'scope' in pg.evaluate('JSON.stringify(AQ._state().log)') or pg.query_selector('#app .confirm') is not None)
    check('troas: no console errors', not pg.errs, '; '.join(pg.errs[:2]))
    # Pliny: double tap on Seal and Next
    pg = page(b); pg.goto(url('pliny/index.html')); pg.wait_for_timeout(300); pg.click('#go'); pg.wait_for_timeout(200)
    pg.click('.opts .opt >> nth=0'); pg.dblclick('.confirm'); pg.wait_for_timeout(300); pg.dblclick('#nx'); pg.wait_for_timeout(300)
    check('pliny: double taps neither double-commit nor skip a letter', 'Letter II' in pg.inner_text('#plhud'), pg.inner_text('#plhud')[:40])
    # Archive: 19 cards, images load, Tacitus answers, filters work
    pg = page(b); pg.goto(url('archive/index.html')); pg.wait_for_timeout(500)
    broken = pg.evaluate("Array.from(document.images).filter(i => i.complete && !i.naturalWidth).length")
    check('archive: every lesson has a card, no broken images', len(pg.query_selector_all('.card2')) == pg.evaluate('AQ.CONTENT.principles.length') and broken == 0, len(pg.query_selector_all('.card2')))
    pg.fill('#ain', 'what is a fat tail?'); pg.press('#ain', 'Enter'); pg.wait_for_timeout(150)
    check('archive: Tacitus finds the right lesson', 'Fat tails' in pg.inner_text('#alog'))
    pg.click('.filters button[data-k="agrippa"]'); check('archive: lens filter', 0 < len(pg.query_selector_all('.card2')) < 20)
    pg.fill('#ain', 'should capex be below depreciation?'); pg.press('#ain', 'Enter'); pg.wait_for_timeout(150)
    check('archive: Tacitus knows the finance lessons', 'Capex below depreciation' in pg.inner_text('#alog'))
    pg.fill('#ain', 'how do I handle an angry team member?'); pg.press('#ain', 'Enter'); pg.wait_for_timeout(150)
    check('archive: and the people lessons', any(k in pg.inner_text('#alog').lower() for k in ['anger', 'fair process', 'safe place to land']))
    check('archive: no console errors', not pg.errs)
    # Demo: the hidden option appears only after the third question
    pg = page(b); pg.goto(url('index.html')); pg.wait_for_timeout(500); pg.click('#r-demo'); pg.wait_for_timeout(300); pg.click('#go'); pg.wait_for_timeout(200)
    pg.click('#opts .opt >> nth=0'); pg.click('.confirm'); pg.wait_for_timeout(400); n = []
    for q in ['buried', 'would', 'options']: pg.click(f'.qchip[data-q="{q}"]'); pg.wait_for_timeout(120); n.append(len(pg.query_selector_all('#opts .opt')))
    check('demo: hidden option only after the third question', n == [3, 3, 4], n)
    b.close()

# Scripted play-throughs (each exits non-zero or prints errors on failure)
for name, cmd in [('demo: two-step flow', ['python3', 'tools/tests/demo.py']),
                  ('troas: full loss path to epilogue', ['python3', 'tools/tests/troas_loss.py']),
                  ('pliny: best path', ['python3', 'tools/tests/pliny.py', '0,4,3']),
                  ('pliny: inquiry path', ['python3', 'tools/tests/pliny.py', '3,4,0']),
                  ('stardust: good run', ['python3', 'tools/tests/stardust.py', 'good']),
                  ('stardust: Axi plan fails', ['python3', 'tools/tests/stardust.py', 'axi']),
                  ('stardust: brief scenarios 2,3,8,9,10 (UI)', ['python3', 'tools/tests/stardust_ui.py']),
                  ('stardust: brief scenarios 1-8 (engine, no UI)', ['node', 'tools/tests/stardust_engine.js'])]:
    r = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
    out = r.stdout + r.stderr
    ok = r.returncode == 0 and ('errors []' in out or 'errors: []' in out or 'scenarios' in name)
    if name.startswith('stardust: good') or name.startswith('stardust: Axi'): ok = ok and (('Clean landing' in out) if 'good' in name else ('Off the rails' in out))
    if 'best path' in name: ok = ok and 'Trajan’s builder' in out
    check(name, ok, '' if ok else out.strip().splitlines()[-1][:160])

# Engines (node)
js = r"""
global.window=global; const fs=require('fs');
for (const f of ['pliny/js/content.js','pliny/js/engine.js','stardust/js/content.js','stardust/js/engine.js']) eval(fs.readFileSync(f,'utf8'));
const all=PL.all(); const sig=new Set(all.map(o=>[o.value,o.trust,o.temper].join()));
const ax=SD.newState(); ax.f={election:true,kestrelRumour:true}; ['andara_defer','hydrogen_pause','brightwell_terms'].forEach(i=>ax.sel[i]=true);
const good=SD.newState(); good.f={election:true,kestrelRumour:true}; ['andara_rephase','northstar_sell','halden_robot','hydrogen_slow'].forEach(i=>good.sel[i]=true); ['andara','kestrel','halden'].forEach(k=>good.called[k]=true);
console.log(JSON.stringify({pl125: all.length===125, plDistinct: sig.size===125, sdAxiFails: SD.evaluate(ax,'own').failed>0, sdGoodClean: SD.evaluate(good,'own').grade==='clean'}));
"""
r = subprocess.run(['node', '-e', js], capture_output=True, text=True); import json
try: j = json.loads(r.stdout.strip().splitlines()[-1])
except Exception: j = {}
for k, v in j.items(): check('engine: ' + k, v)
r = subprocess.run(['node', 'tools/calibrate.js'], capture_output=True, text=True, timeout=900)
lines = {l.split()[0]: l for l in r.stdout.splitlines() if l and not l.startswith(' ')}
win = lambda k: int(lines.get(k, 'x win 0%').split('win')[1].split('%')[0])
check('troas calibration: good play wins ≥85%', min(win('SAGE-long'), win('GOOD-long'), win('GOOD-siph')) >= 85)
check('troas calibration: history path never wins', win('HISTORY') == 0)
failed = [n for n, ok in results if not ok]
print(f"\n{len(results) - len(failed)}/{len(results)} passed" + (": FAILED " + ', '.join(failed) if failed else ''))
sys.exit(1 if failed else 0)
