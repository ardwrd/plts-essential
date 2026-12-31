"""Native Font Awesome Free glyph migration: exact semantic sidebar/POS source mapping and responsive controls."""
import os,pathlib,subprocess,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4190
server=subprocess.Popen(['python','-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(root/('out' if os.environ.get('ADMIN_REACT_MIGRATION') else 'public'))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
expected=['table-cells-large','bag-shopping','wallet','truck','bag-shopping','cash-register','box','tag','layer-group','tag','layer-group','layer-group','box','box','users','users','tag','tag','image','image','layer-group','image','users','chart-line','truck','wallet','users','table-cells-large','clock']
try:
 time.sleep(.6)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=browser.new_context(viewport={'width':w,'height':h});page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));base=f'http://127.0.0.1:{port}/'+(os.environ.get('ADMIN_TEST_ROUTE','admin-next/') if os.environ.get('ADMIN_REACT_MIGRATION') else 'admin/')
   page.goto(base+'#overview');
   if os.environ.get('ADMIN_REACT_MIGRATION'):page.wait_for_selector('[data-react-ready=true]')
   page.evaluate('document.fonts.ready');assert page.evaluate("[...document.fonts].some(f=>f.family.includes('Plus Jakarta Sans')&&f.status==='loaded')")
   if w==390:page.locator('#mobile-menu-toggle').click()
   def icon_size(selector,size):
    el=page.locator(selector).first;assert el.count(),(w,selector)
    actual=el.evaluate("(e)=>[parseFloat(getComputedStyle(e).width),parseFloat(getComputedStyle(e).height)]")
    assert all(abs(v-size)<0.5 for v in actual),(w,selector,actual,size)
   icon_size('#navigation button svg',17)
   icon_size('.panelhead .link .ico',10)
   icon_size('.tablewrap .link[data-action^="order:"] .ico',10)
   icon_size('.queue-row>button .ico',12)
   icon_size('.kicker .link .ico',10)
   icon_size('.metric .label .ico',15)
   icons=page.locator('#navigation button svg').evaluate_all("(nodes)=>nodes.map(n=>n.dataset.faIcon)")
   assert icons==expected,(w,icons)
   assert page.locator('#navigation button svg[data-fa-style=regular]').count()==4
   assert page.locator('#navigation svg path').first.evaluate("(p)=>getComputedStyle(p).fill!=='none'&&getComputedStyle(p).stroke==='none'")
   if os.getenv('QA_SCREENSHOTS'):page.screenshot(path=f'/tmp/plts-fa-admin-{w}.png')
   if w==390:page.locator('#mobile-menu-close').click()
   page.goto(base+'#orders')
   icon_size('.search .ico',14)
   page.goto(base+'#point-of-sale')
   page.get_by_role('button',name='Open shift',exact=True).click();page.locator('#dialog').get_by_role('button',name='Open shift',exact=True).click()
   assert page.locator('[data-action=pos-barcode] svg[data-fa-icon=barcode]').count()==1
   page.get_by_role('button',name='Open POS navigation').filter(visible=True).click()
   assert page.locator('.pos-drawer-links svg').evaluate_all("(nodes)=>nodes.map(n=>n.dataset.faIcon)")==['bag-shopping','clock','receipt','wallet','right-from-bracket']
   page.keyboard.press('Escape')
   page.locator('.positem[data-action="pick:flow"]').click()
   assert page.locator('#dialog svg[data-fa-icon=xmark]').count()==1
   icon_size('#dialog .pos-modal-x .ico',17)
   page.locator('#dialog').get_by_role('button',name='Add to sale').click()
   if w==390:page.locator('.pos-mobile-sale-bar button').click()
   assert page.locator('.cartqty svg[data-fa-icon=minus]').count()==1
   icon_size('.cartqty svg[data-fa-icon=minus]',14)
   page.get_by_role('button',name='Proceed to payment').click()
   assert page.locator('#dialog .pos-payment-icon svg').evaluate_all("(nodes)=>nodes.map(n=>n.dataset.faIcon)")==['money-bill-wave','qrcode','wallet']
   icon_size('#dialog .pos-payment-icon svg',17)
   if os.getenv('QA_SCREENSHOTS'):page.screenshot(path=f'/tmp/plts-fa-pos-{w}.png')
   assert not errors,errors
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   print(w,'PASS shared FA glyphs, exact navigation and POS selectors, icon proportions',flush=True);ctx.close()
  browser.close()
finally:server.terminate();server.wait()
