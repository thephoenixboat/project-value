from playwright.sync_api import sync_playwright
import os, sys
picks=[int(x) for x in (sys.argv[1] if len(sys.argv)>1 else '0,4,3').split(',')]
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath('pliny/index.html')); pg.wait_for_timeout(500); pg.screenshot(path='/tmp/pl_title.png')
    pg.click('#go'); pg.wait_for_timeout(300); pg.screenshot(path='/tmp/pl_letter1.png', full_page=True)
    for li,o in enumerate(picks):
        # consult: Agrippa see, Maecenas would, free text to Cato, turing to Tacitus
        pg.click('.sage[data-n="Agrippa"]'); pg.wait_for_timeout(150); pg.click('#chips .chip[data-q="see"]'); pg.wait_for_timeout(500)
        pg.fill('#askinput','what about the canal?'); pg.press('#askinput','Enter'); pg.wait_for_timeout(500)
        if li==0: pg.screenshot(path='/tmp/pl_chat.png')
        pg.click('#sheethead .x'); pg.click('.sage[data-n="Tacitus"]'); pg.fill('#askinput','are you real?'); pg.press('#askinput','Enter'); pg.wait_for_timeout(200)
        pg.click('#chips .chip[data-q="would"]'); pg.wait_for_timeout(500); pg.click('#sheethead .x')
        print('L',li+1,'hours:',pg.inner_text('#hrs'),'| board known:',len(pg.query_selector_all('.proj.known')))
        pg.click(f'.opts .opt[data-i="{o}"]'); pg.click('.confirm'); pg.wait_for_timeout(300)
        print('  reply:', pg.inner_text('.parch.trajan p')[:90], '|', pg.inner_text('.reply .mono.small')[:90])
        if li==0: pg.screenshot(path='/tmp/pl_reply.png', full_page=True)
        pg.click('#nx'); pg.wait_for_timeout(300)
    print('END:', pg.inner_text('.ending h1'), '|', pg.inner_text('.grade'))
    print(pg.inner_text('.tac')[:300])
    pg.screenshot(path='/tmp/pl_end.png', full_page=True)
    pg.click('.mc >> nth=0'); print('cell:', pg.inner_text('#mcell'))
    print('errors', errs)
