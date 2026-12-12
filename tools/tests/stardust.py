from playwright.sync_api import sync_playwright
import os, sys
mode=sys.argv[1] if len(sys.argv)>1 else 'good'
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath('stardust/index.html')); pg.wait_for_timeout(400); pg.screenshot(path='/tmp/sd_title.png')
    pg.click('#go'); pg.wait_for_timeout(2500)
    def chip(text):
        pg.wait_for_selector('#sdchips:not(.busy)', timeout=30000); pg.wait_for_timeout(200)
        pg.locator('#sdchips .chip', has_text=text).first.click(); pg.wait_for_timeout(200)
    def type_(t):
        pg.wait_for_selector('#sdchips:not(.busy)', timeout=30000); pg.wait_for_timeout(200)
        pg.fill('#sayin',t); pg.press('#sayin','Enter'); pg.wait_for_timeout(200)
    def idle(): pg.wait_for_timeout(400); pg.wait_for_selector('#sdchips:not(.busy)', timeout=30000); pg.wait_for_timeout(300)
    chip('Where do we find')
    if mode=='axi':
        chip('Load Axi'); idle()
    else:
        chip('Check the Andara'); chip('Brightwell'); type_('what are the options on Northstar?'); type_('are you real?'); chip('hydrogen'); type_('call the minister'); type_('call Ines'); chip('Halden'); type_('call Bev')
    idle()
    if mode != 'axi' and pg.locator('#sdchips .chip', has_text='tell Priya the truth').count():
        chip('tell Priya the truth'); idle()
    pg.screenshot(path='/tmp/sd_feed.png')
    pg.click('#planbtn'); pg.wait_for_timeout(300)
    if mode!='axi':
        for lid in ['andara_rephase','northstar_sell','halden_robot','hydrogen_slow']:
            pg.click(f'.lv[data-id="{lid}"]'); pg.wait_for_timeout(80)
    pg.screenshot(path='/tmp/sd_plan.png', full_page=False)
    print('plan:', pg.inner_text('.phead b'), '| clock', pg.inner_text('#clock'))
    pg.click('#submit'); pg.wait_for_timeout(1500)
    pg.locator('.reck .opt').first.click(); pg.wait_for_timeout(400)
    print('RESULT:', pg.inner_text('.sdend h1'), '|', pg.inner_text('.heads')[:200].replace('\n',' / '))
    print(pg.inner_text('.used').replace('\n',' / '))
    pg.screenshot(path='/tmp/sd_end.png', full_page=True)
    print('errors', errs)
