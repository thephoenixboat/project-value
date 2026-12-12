from playwright.sync_api import sync_playwright
import os
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    pg=b.new_page(viewport={'width':390,'height':844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
    pg.goto('file://'+os.path.abspath('index.html')+'?seed=7'); pg.wait_for_timeout(300)
    pg.click('#r-full'); pg.wait_for_timeout(600)
    # pick options by text preference to play a "good" game through the real UI
    prefs=['The Long Line','Phase it','Owner-led','Forward-buy','Stop the east','Tap a second','Formally re-phase','Pull forward','Defer'] or ['Cisterns','Phase it','Owner-led','Forward-buy','Stop the east','Tap a second','Formally re-phase','Pull forward','Defer']
    sliders={'How much city':30,'surveying':60}
    shot=set(); n=0; asked=set()
    for i in range(200):
        app=pg.inner_text('#app')
        if ('Game over' in app or 'GAME OVER' in app):
            if 'loss' not in shot: shot.add('loss'); print('LOSS', app[:80].replace('\n',' | '))
        if 'Dispatch' in app or 'DISPATCH' in app:
            print('DISPATCH:', app.split('\n')[1][:60])
        if 'THE ARCHIVE' in app.upper() and 'arch' not in shot:
            pg.wait_for_timeout(9500); pg.screenshot(path='/tmp/m_arch.png', full_page=True); shot.add('arch')
        if 'Root cause:' in app and 'opts' not in shot: shot.add('opts'); print('RC OPTIONS:', ' || '.join(x.inner_text()[:60] for x in pg.query_selector_all('.opts .opt')))
        if 'TACITUS MARKS' in app.upper() and 'card' not in shot: shot.add('card'); print('CARD:', app[app.upper().find('FOR THE NEXT'):][:700])
        if 'HOW TO WIN' in app.upper() and 'end' not in shot:
            shot.add('end'); pg.screenshot(path='/tmp/m_end_loss.png', full_page=True); print('END SCREEN reached')
        if 'just done the job' in app: print('EPILOGUE:', app[app.find('You didn'):app.find('You didn')+120] if 'You didn' in app else 'won-version'); break
        if pg.query_selector('.confirm'):
            hk=pg.inner_text('#hudrow')
            if hk not in asked and pg.query_selector('#chatbar .open'):
                asked.add(hk); pg.click('#chatbar .open'); pg.wait_for_timeout(150)
                pg.click('#chips .chip'); pg.wait_for_timeout(1300); pg.click('#sheethead .x'); pg.wait_for_timeout(150)
                ul=pg.inner_text('#app').lower()
                print('  asked', hk.split(chr(10))[1] if chr(10) in hk else hk, '| unlocked option:', 'unlocked by asking' in ul, '| water addon:', 'water rights' in ul)
                if 'water rights' in ul:
                    pg.click('#addon [data-k=water_rights]'); pg.screenshot(path='/tmp/m_unlock.png', full_page=True)
            for qc in pg.query_selector_all('.qchip:not([disabled])'):
                try:
                    if '(free)' in qc.inner_text(): qc.click(); pg.wait_for_timeout(120)
                except Exception: pass
            if pg.query_selector('.qchip') and 'q' not in shot: pg.screenshot(path='/tmp/m_q.png', full_page=True); shot.add('q')
            if pg.query_selector('.drop') :
                # tap the props item and ask about it once
                items=pg.query_selector_all('.drop .item')
                for it in items:
                    if False:
                        it.click(); pg.wait_for_timeout(100)
                        ch=pg.query_selector('#itembox .chip')
                        if ch: ch.click(); pg.wait_for_timeout(300)
                        break
                adp=pg.query_selector('#addon [data-k=props]')
                if adp and adp.get_attribute('aria-checked')=='false': adp.click()
                if adp and 'props' not in shot: pg.screenshot(path='/tmp/m_props.png', full_page=True); shot.add('props')
                if 'drop' not in shot: pg.screenshot(path='/tmp/m_drop2.png', full_page=True); shot.add('drop')
            r=pg.query_selector('#sr')
            if r:
                for k,v in sliders.items():
                    if k in app: r.evaluate(f"(e)=>{{e.value={v};e.dispatchEvent(new Event('input'))}}")
                if 'Your formal ask' in app:
                    pg.click('#chatbar .open'); pg.wait_for_timeout(150); pg.click('#chips .chip'); pg.wait_for_timeout(1200)
                    txt=pg.inner_text('#log'); import re
                    m=re.search(r'around ([\d.]+)m dr', txt); v=int(float(m.group(1))*1000) if m else 6000
                    pg.fill('#askinput','so on balance the higher number yeah?'); pg.click('#ask button'); pg.wait_for_timeout(1300)
                    pg.screenshot(path='/tmp/m_cato_chat.png'); pg.click('#sheethead .x')
                    r.evaluate(f"(e)=>{{e.value={v};e.dispatchEvent(new Event('input'))}}")
            opts=pg.query_selector_all('.opts .opt')
            chosen=False
            for pref in prefs:
                for o in opts:
                    if o.inner_text().startswith(pref) or pref in o.inner_text()[:40]:
                        o.click(); chosen=True; break
                if chosen: break
            if 'Cato proposes' in app:
                for o in opts:
                    if 'Independent check' in o.inner_text() or 'Quarterly' in o.inner_text(): o.click()
            elif not chosen and opts and not pg.query_selector('#sr'): opts[0].click()
            if 'Year-end' in app and 'close' not in shot: pg.screenshot(path='/tmp/m_close.png'); shot.add('close')
            pg.click('.confirm'); n+=1; pg.wait_for_timeout(120); continue
        nx=pg.query_selector('button.next')
        if not nx: print('stuck', app[:200]); break
        nx.click(); pg.wait_for_timeout(100)
    pg.screenshot(path='/tmp/m_final.png')
    print('decisions',n,'errors',errs[:4])
    b.close()
