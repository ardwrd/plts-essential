"""Verify all original workspace navigation routes as native pages (not standalone SVG approval)."""
import os, pathlib, subprocess, time, json, re
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[1]
PORT=int(os.environ.get('ADMIN_TEST_PORT','4191'))
REACT=bool(os.environ.get('ADMIN_REACT_MIGRATION'))
BASE=f'http://127.0.0.1:{PORT}/'+(os.environ.get('ADMIN_TEST_ROUTE','admin-next/') if REACT else 'admin/')
OUT=ROOT/'audit-screenshots/admin-menus'
OUT.mkdir(parents=True,exist_ok=True)
server=subprocess.Popen(['python','-m','http.server',str(PORT),'--bind','127.0.0.1','--directory',str(ROOT/('out' if REACT else 'public'))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
results=[]
try:
 time.sleep(.6)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce')
   page=ctx.new_page(); errors=[]; page.on('pageerror',lambda e: errors.append(str(e)))
   page.goto(BASE+'#overview');page.wait_for_selector('#navigation [data-page]',state='attached')
   if REACT:page.wait_for_selector('[data-react-ready=true]')
   names=page.locator('#navigation [data-page]').evaluate_all('(nodes)=>nodes.map(n=>n.dataset.page)')
   assert len(names)==29 and len(set(names))==29,(w,names)
   for name in names:
    if page.url.endswith('#point-of-sale'): page.goto(BASE+'#overview')
    slug=re.sub(r'[^a-z0-9]+','-',name.lower().replace('&','and')).strip('-')
    if w==390: page.locator('#mobile-menu-toggle').click()
    page.locator('#navigation [data-page]').filter(has_text=name).and_(page.locator('[data-page='+json.dumps(name)+']')).click()
    page.wait_for_function('(slug)=>location.hash==="#"+slug',arg=slug)
    assert page.locator('#navigation [aria-current=page]').get_attribute('data-page')==name
    if REACT and name=='Point of Sale':assert 'Point of Sale' in page.locator('#pos-native-header').inner_text()
    else:assert page.locator('#crumb').inner_text()==name
    page.evaluate('document.fonts.ready')
    data=page.evaluate('''()=>{let content=document.querySelector('#content'),r=content.getBoundingClientRect();return {heading:content.querySelector('h1')?.innerText||'',text:content.innerText.length,buttons:[...content.querySelectorAll('button,a,input,select')].filter(n=>n.getBoundingClientRect().width>0).length,width:document.documentElement.scrollWidth,viewport:innerWidth,font:getComputedStyle(document.body).fontFamily,fontLoaded:[...document.fonts].some(f=>f.family.includes('Plus Jakarta Sans')&&f.status==='loaded'),panelWidth:Math.round(r.width),tables:content.querySelectorAll('table').length}}''')
    assert data['text']>50 and data['buttons']>0,(w,name,data)
    assert data['width']<=w+1,(w,name,'horizontal overflow',data)
    assert data['fontLoaded'],(w,name,'font not loaded')
    tables=page.locator('[data-parent-table]').evaluate_all("""(tables)=>tables.map(t=>{const overflowing=t.scrollWidth>t.clientWidth+1;const hint=t.previousElementSibling;let scrollable=true;if(overflowing){t.scrollLeft=t.scrollWidth;scrollable=t.scrollLeft>0;t.scrollLeft=0;}return {overflowing,shown:!hint.hidden,focus:t.tabIndex===0,scrollable}})""")
    assert all(t['shown']==t['overflowing'] and t['focus']==t['overflowing'] and t['scrollable'] for t in tables),(w,name,tables)
    data['scrollableTables']=sum(t['overflowing'] for t in tables)
    glyphs=page.locator('.tablewrap .link .ico').evaluate_all("""(nodes)=>nodes.map(e=>[parseFloat(getComputedStyle(e).width),parseFloat(getComputedStyle(e).height)])""")
    assert all(abs(a-10)<.5 and abs(b-10)<.5 for a,b in glyphs),(w,name,'table glyph scale',glyphs)

    if w==390:
     toolbars=page.locator('.toolbar:has(>.search:first-child+.select:last-child)').evaluate_all("""(nodes)=>nodes.map(t=>{const a=t.querySelector('.search').getBoundingClientRect(),b=t.querySelector('.select').getBoundingClientRect(),r=t.getBoundingClientRect();return {aligned:Math.abs(a.top-b.top)<2,within:b.right<=r.right+1&&a.right<=b.left,usable:a.width>=100&&b.width>=80}})""")
     assert all(t['aligned'] and t['within'] and t['usable'] for t in toolbars),(name,'mobile search/filter alignment',toolbars)


    results.append({'menu':name,'route':slug,'device':w,**data})
    if os.getenv('QA_SCREENSHOTS'):page.screenshot(path=str(OUT/f'{w}-{slug}.png'),full_page=True,animations='disabled')
    print(w,name,data['heading'],data['buttons'],'PASS',flush=True)
   assert not errors,(w,errors)
   ctx.close()
  b.close()
 (OUT/'results.json').write_text(json.dumps(results,indent=2))
 print(f'PASS: {len(results)} original menu viewport checks; native content, navigation, overflow, fonts and no runtime errors.')
finally:
 server.terminate();server.wait()
