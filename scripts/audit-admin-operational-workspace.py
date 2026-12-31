"""R28 existing detail equivalents, native forms and simulated operational data."""
import os,pathlib,subprocess,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4187
server=subprocess.Popen(['python','-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(root/("out" if os.environ.get("ADMIN_REACT_MIGRATION") else "public"))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.6)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=browser.new_context(viewport={'width':w,'height':h});page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));base=f'http://127.0.0.1:{port}/'+(os.environ.get("ADMIN_TEST_ROUTE","admin/") if os.environ.get("ADMIN_REACT_MIGRATION") else "admin/")
   def state():
    if os.environ.get('ADMIN_REACT_MIGRATION'):
     page.wait_for_selector('[data-react-ready=true]')
     page.wait_for_function("localStorage.getItem('plts.admin.demo.v3') !== null")
    return page.evaluate("JSON.parse(localStorage.getItem('plts.admin.demo.v3'))")
   def screen(id):
    f=page.locator('.workspace-operational[data-detail="'+id+'"]');f.wait_for();b=f.locator('.detail-card').first.bounding_box()
    if w==1440:
     assert all(abs(b[k]-v)<=1 for k,v in {'x':268,'y':182,'width':730}.items()),(id,b)
     right=f.locator('.detail-col').last.locator('.detail-card').first.bounding_box()
     assert all(abs(right[k]-v)<=1 for k,v in {'x':1014,'y':182,'width':396}.items()),(id,right)
    if w==390:assert all(abs(b[k]-v)<=1 for k,v in {'x':13,'y':213,'width':364}.items()),(id,b)
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,id)
    if os.getenv('QA_SCREENSHOTS') and w in (1440,390):page.screenshot(path=f'/tmp/plts-operational-{id}-{w}.png',full_page=True)
    return f
   # 96 actual order detail; navigation to payment and shipment from current record.
   page.goto(base+'#orders');before=state();page.locator('[data-action="order:PLTS-1086"]').click();f=screen('96')
   assert 'PLTS-1086' in f.inner_text()
   assert state()==before
   url=page.url;page.reload();f=screen('96');assert page.url==url
   f.get_by_role('button',name='View payment',exact=True).click();f=screen('99');assert state()==before
   f.get_by_role('button',name='Refresh status',exact=True).click();assert state()==before
   f.get_by_role('button',name='View order',exact=True).click();f=screen('96')
   f.get_by_role('button',name='Manage fulfilment',exact=True).click();f=screen('102');assert state()==before
   f.get_by_label('Tracking number').fill('DEMO-TRACK-1086');f.get_by_label('Delivery status').select_option('Shipped');f.get_by_role('button',name='Save tracking').click()
   assert next(o for o in state()['orders'] if o['id']=='PLTS-1086')['tracking']=='DEMO-TRACK-1086'
   assert state()['variants']==before['variants']
   # 97 multi-product draft, explicit creation only and no stock deduction.
   page.goto(base+'#orders');page.locator('[data-action="online-order"]').click();f=screen('97');before=state()
   assert f.get_by_role('button',name='Create order',exact=True).is_disabled()
   f.get_by_label('Customer',exact=True).fill('Fictional UI QA')
   f.get_by_label('Delivery address').fill('Fictional demo address')
   f.get_by_label('Add product',exact=True).select_option('flow-0-0')
   f.get_by_label('Quantity',exact=True).fill('1');f.get_by_role('button',name='Add product',exact=True).click()
   f.get_by_label('Add product',exact=True).select_option('woody-0-0');f.get_by_role('button',name='Add product',exact=True).click()
   assert state()==before
   assert 'Rp 1.258.000' in f.locator('[data-ws-summary]').inner_text() or 'Rp1.258.000' in f.locator('[data-ws-summary]').inner_text()
   f.get_by_role('button',name='Create order',exact=True).click();f=screen('96')
   created=state()['orders'][0];assert created['customer']=='Fictional UI QA' and created['payment']=='Pending' and len(created['lines'])==2
   assert state()['variants']==before['variants']
   f.get_by_role('button',name='View payment',exact=True).click();f=screen('99');assert f.get_by_role('button',name='Confirm payment').is_visible()
   f.get_by_role('button',name='Refresh status').click();assert state()['variants']==before['variants']
   f.get_by_role('button',name='Confirm payment').click();f=screen('99');paid=state()
   assert paid['orders'][0]['payment']=='Paid'
   for l in created['lines']:
    assert next(x for x in paid['variants'] if x['id']==l['vid'])['stock']==next(x for x in before['variants'] if x['id']==l['vid'])['stock']-l['qty']
   page.reload();f=screen('99');assert f.get_by_role('button',name='Confirm payment').count()==0
   f.get_by_role('button',name='Refresh status').click();assert state()==paid
   # 103 actual selected return request, no refund or stock impact.
   page.goto(base+'#returns-and-exchanges');page.locator('[data-action="return-new"]').click();f=screen('103');before=state()
   f.get_by_label('Order reference').select_option(created['id']);f=screen('103')
   assert f.get_by_role('button',name='Create request').is_disabled()
   f.locator('input[name="return:0"]').check()
   f.get_by_label('Refund',exact=True).check();assert f.get_by_label('Requested size').is_disabled()
   assert state()==before
   f.get_by_role('button',name='Create request').click()
   after=state();assert len(after['records']['Returns & Exchanges']['rows'])==len(before['records']['Returns & Exchanges']['rows'])+1
   assert after['variants']==before['variants']
   assert after['orders'][0]['payment']=='Paid' and len(after['orders'][0]['demoReturnRequests'])==1
   assert not errors,errors
   print(f'PASS {w}: 5 native pages; route navigation, geometry, multi-item order, single local payment deduction, shipment and return',flush=True);ctx.close()
  browser.close()
finally:server.terminate();server.wait()
