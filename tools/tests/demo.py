from playwright.sync_api import sync_playwright
import os
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':390,'height':844}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+os.path.abspath('index.html')); pg.wait_for_timeout(600); pg.click('#r-demo'); pg.wait_for_timeout(400); pg.click('#go'); pg.wait_for_timeout(300)
    print('qbox before first call:', pg.query_selector('.qchip') is not None)
    pg.click('.drop .item >> nth=1'); print('ask btn on item (step1):', pg.query_selector('#itembox .chip') is not None)
    pg.click('.opts .opt >> nth=1'); pg.click('.confirm'); pg.wait_for_timeout(300)
    print(pg.inner_text('.p1gate')[:120]); print('qbox now:', len(pg.query_selector_all('.qchip')), '| confirm:', pg.inner_text('.confirm'))
    pg.click('.qchip >> nth=1'); pg.wait_for_timeout(300)
    pg.click('.opts .opt >> nth=0'); pg.click('.confirm'); pg.wait_for_timeout(400)
    pg.screenshot(path='/tmp/demo_out.png', full_page=True)
    print(pg.inner_text('h1'), '|', pg.inner_text('.p1gate')); print('errors', errs)
