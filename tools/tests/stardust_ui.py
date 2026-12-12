"""Stardust Rail UI scenarios (2, 3, 8, 9, 10 of the refinement brief). Run from repo root."""
import os, sys
from playwright.sync_api import sync_playwright
U = 'file://' + os.path.abspath('stardust/index.html'); R = []
def ok(n, c, i=''): R.append(c); print(('PASS ' if c else 'FAIL ') + n + (' · ' + str(i) if i else ''))
def idle(pg): pg.wait_for_timeout(250); pg.wait_for_selector('#sdchips:not(.busy)', timeout=40000); pg.wait_for_timeout(150)
def chip(pg, t): idle(pg); pg.locator('#sdchips .chip', has_text=t).first.click()
def say(pg, t): idle(pg); pg.fill('#sayin', t); pg.press('#sayin', 'Enter')
st = lambda pg, js: pg.evaluate('(() => { const s = SD._state(); return ' + js + '; })()')
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    def new():
        pg = b.new_page(viewport={'width': 390, 'height': 844}); pg.on('pageerror', lambda e: errs.append(str(e)))
        pg.goto(U); pg.wait_for_timeout(300); pg.click('#go'); pg.wait_for_timeout(1200); return pg
    # 2. Verify every material claim
    pg = new(); chip(pg, 'Where do we find'); chip(pg, 'Load Axi'); chip(pg, 'Check the unverified'); idle(pg)
    ok('2 verifying reveals every selected claim', st(pg, "['andara_defer','hydrogen_pause','brightwell_terms'].every(i => s.known[i])"))
    pg.click('#planbtn'); pg.wait_for_timeout(200)
    ok('2 plan figure drops to the verified £100m', '£100m' in pg.inner_text('.phead b'), pg.inner_text('.phead b'))
    # 3. Incompatible interventions in the UI
    say(pg, 'what about Halden?') if False else None
    pg.keyboard.press('Escape'); chip(pg, 'Halden'); idle(pg); pg.click('#planbtn'); pg.wait_for_timeout(200)
    pg.click('.lv[data-id="halden_mothball"]'); pg.wait_for_timeout(100); pg.click('.lv[data-id="halden_robot"]'); pg.wait_for_timeout(150)
    ok('3 selecting the alternative drops the first', st(pg, "!s.sel.halden_mothball && s.sel.halden_robot"))
    ok('3 the swap is explained in the chat', 'Replaced' in pg.inner_text('#feed'))
    # 9/10. Submit early, plan locks; restart gives a clean state
    pg.click('#submit'); pg.wait_for_timeout(900); pg.locator('.reck .opt').nth(1).click(); pg.wait_for_timeout(300)
    ok('10 early submit reaches the debrief', pg.query_selector('.sdend') is not None)
    ok('10 plan locked after submission', st(pg, 's.locked && SD.toggle(s, "hydrogen_slow") === null'))
    pg.click('#again'); pg.wait_for_timeout(1200)
    ok('10 restart gives a fresh plan and clock', st(pg, '!s.locked && s.clock <= 1 && !Object.values(s.sel).some(Boolean)'))
    # 8. Delegate all communications
    pg = new()
    for _ in range(14):
        if pg.locator('#sdchips .chip', has_text='Send them').count(): break
        idle(pg); cs = pg.query_selector_all('#sdchips .chip:not(.offer)')
        (cs[0].click() if cs else say(pg, 'status'))
    chip(pg, 'Send them'); idle(pg)
    ok('8 Axi can send the notes', st(pg, 's.aiSent'))
    # 9. Running out of time: set the clock to the edge cases directly
    pg = new(); idle(pg); pg.evaluate('SD._state().clock = 110')
    say(pg, 'call the minister'); idle(pg)
    ok('9 a 12-minute call with 10 minutes left is refused', st(pg, '!s.called.andara') and 'worse than not calling' in pg.inner_text('#feed'))
    pg.evaluate('SD._state().clock = 116'); say(pg, 'what about Velsland?')
    pg.wait_for_selector('.reck', timeout=30000)
    ok('9 with no time left for anything, Helen calls time and the plan locks', st(pg, 's.locked'))
    ok('no JS errors', not errs, errs[:2])
    b.close()
sys.exit(0 if all(R) else 1)
