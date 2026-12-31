"""R13/R28 catalog and stock review native detail screens."""
import os,pathlib,subprocess,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4188
server=subprocess.Popen(['python','-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(root/("out" if os.environ.get("ADMIN_REACT_MIGRATION") else "public"))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.6)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=browser.new_context(viewport={'width':w,'height':h});page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));base=f'http://127.0.0.1:{port}/'+(os.environ.get('ADMIN_TEST_ROUTE','admin/') if os.environ.get('ADMIN_REACT_MIGRATION') else 'admin/')
   def state():
    if os.environ.get('ADMIN_REACT_MIGRATION'):
     page.wait_for_selector('[data-react-ready=true]')
     page.wait_for_function("localStorage.getItem('plts.admin.demo.v3') !== null")
    return page.evaluate("JSON.parse(localStorage.getItem('plts.admin.demo.v3'))")
   def view(id):
    f=page.locator('.catalog-operational[data-detail="'+id+'"]');f.wait_for();page.evaluate('window.scrollTo(0,0)');b=f.locator('.detail-card').first.bounding_box()
    if w==1440:
     expect={'x':268,'y':175,'width':562} if id=='105' else {'x':266,'y':182,'width':704 if id=='58' else 730}
     assert all(abs(b[k]-v)<=2 for k,v in expect.items()),(id,b,expect)
    if w==390:
     expect={'x':13,'y':215,'width':364} if id=='105' else {'x':20,'y':177,'width':350}
     assert all(abs(b[k]-v)<=2 for k,v in expect.items()),(id,b,expect)
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,id)
    if os.getenv('QA_SCREENSHOTS') and w in (1440,390):page.screenshot(path=f'/tmp/plts-opcatalog-{id}-{w}.png',full_page=True)
    return f
   page.goto(base+'#products');before=state();page.locator('[data-action="product-full:flow"]').click();f=view('57')
   assert state()==before
   f.get_by_label('Product name').fill('Flow Leggings UI Demo');f.get_by_label('Selling price (IDR)').fill('890001');f.get_by_role('button',name='Save product').click()
   assert next(x for x in state()['products'] if x['id']=='flow')['name']=='Flow Leggings UI Demo'
   assert next(x for x in state()['products'] if x['id']=='flow')['price']==890001 and state()['variants']==before['variants']
   f=view('57');page.reload();f=view('57');assert f.get_by_label('Product name').input_value()=='Flow Leggings UI Demo'
   page.goto(base+'#inventory');before=state();page.locator('[data-action="stock:flow-0-0"]').click();f=view('58')
   f.get_by_label('Adjustment type').select_option('Stock removed');f.get_by_label('Quantity to remove').fill('999999');assert f.get_by_role('button',name='Save adjustment').is_disabled()
   f.get_by_label('Adjustment type').select_option('Stock received');f.get_by_label('Quantity to add').fill('5');f.get_by_label('Reason').fill('Fictional supplier receipt')
   assert state()==before
   f.get_by_role('button',name='Save adjustment').click();view('58');after=state()
   assert next(v for v in after['variants'] if v['id']=='flow-0-0')['stock']==next(v for v in before['variants'] if v['id']=='flow-0-0')['stock']+5
   assert len(after['stockHistory'])==len(before['stockHistory'])+1
   page.goto(base+'#returns-and-exchanges');before=state();page.locator('[data-action="return-edit:0"]').click();f=view('59')
   f.get_by_label('Decision').select_option('Approved');f.get_by_label('Internal note').fill('Review only')
   assert state()==before;f.get_by_role('button',name='Confirm decision').click();after=state()
   assert after['records']['Returns & Exchanges']['rows'][0][3]=='Approved'
   assert after['variants']==before['variants']
   page.goto(base+'#products');before=state();page.locator('[data-action="add-product"]').click();f=view('105')
   f.get_by_label('Product name').fill('Fictional draft QA');f.get_by_label('Price (IDR)').fill('500000');f.get_by_label('Product code').fill('QA-DRAFT-001')
   assert state()==before
   f.get_by_role('button',name='Save draft').click();f=view('57');after=state();created=after['products'][-1]
   assert created['name']=='Fictional draft QA' and created['visibility']=='Draft' and created['code']=='QA-DRAFT-001'
   assert not any(v['pid']==created['id'] for v in after['variants'])
   # Preserve former initial-variant demo capability without requiring it for a draft.
   page.goto(base+'#products');page.locator('[data-action="add-product"]').click();f=view('105')
   f.get_by_label('Product name').fill('Fictional draft variant');f.get_by_label('Price (IDR)').fill('100000');f.get_by_label('Product code').fill('QA-DRAFT-002')
   f.locator('summary').click();f.get_by_label('Include this initial demo variant').check();f.get_by_label('Initial stock').fill('3');f.get_by_role('button',name='Save draft').click();view('57')
   st=state();new=st['products'][-1];assert new['visibility']=='Draft'
   assert next(v for v in st['variants'] if v['pid']==new['id'])['stock']==3
   assert not errors,errors
   print(f'PASS {w}: 4 native pages; edit, adjustment, review, draft product; no unconfirmed writes',flush=True);ctx.close()
  browser.close()
finally:server.terminate();server.wait()
