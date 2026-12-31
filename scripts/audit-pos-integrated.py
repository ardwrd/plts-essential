#!/usr/bin/env python3
"""Integrated POS demo QA; run against local static export or public/ only."""
import os,asyncio
from playwright.async_api import async_playwright
BASE=os.environ.get('PLTS_POS_BASE','http://127.0.0.1:4179/admin/#point-of-sale')
KEY='plts.admin.demo.v3'
async def main():
 async with async_playwright() as p:
  browser=await p.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
  for width in (1440,1024,390):
   height={1440:900,1024:768,390:844}[width];page=await browser.new_page(viewport={'width':width,'height':height})
   errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   async def state():
    if os.environ.get('ADMIN_REACT_MIGRATION'):
     await page.wait_for_selector('[data-react-ready=true]')
     await page.wait_for_function("localStorage.getItem('plts.admin.demo.v3') !== null")
    return await page.evaluate("(key)=>JSON.parse(localStorage.getItem(key))",KEY)
   def stock(st,id):return next(v['stock'] for v in st['variants'] if v['id']==id)
   async def click(a,scope=''):
    target=page.locator((scope+' ' if scope else '')+'[data-action="'+a+'"]').first
    if a.startswith('pos-view:') and not await target.is_visible():await page.locator('#pos-native-header [data-action=pos-menu]:visible').click()
    await target.click()
   async def submit():await page.locator('#dialog button[type=submit]').click()
   async def field(name,value):await page.locator('#dialog [name="'+name+'"]').fill(str(value))
   async def select(name,value):
    if name=='vid':
     v=next(v for v in (await state())['variants'] if v['id']==value)
     await page.locator('#dialog input[name=color][value="'+v['color']+'"]').check()
     await page.locator('#dialog input[name=size][value="'+v['size']+'"]').check()
    elif name in ('type','code'):await page.locator('#dialog input[name="'+name+'"][value="'+value+'"]').check()
    else:await page.locator('#dialog select[name="'+name+'"]').select_option(value)
   async def open_shift():await click('pos-open','.pos-shift-alert');await dialog_geom(377,87);await field('opening',500000);await submit()
   async def mobile_cart():
    if width==390 and await page.locator('[data-action="pos-mobile:cart"]').is_visible():await click('pos-mobile:cart')
   async def add(pid,vid,qty=1):
    if width==390 and await page.locator('[data-action="pos-mobile:catalog"]').is_visible():await click('pos-mobile:catalog')
    await click('pick:'+pid);await select('vid',vid);await field('qty',qty);await submit();await mobile_cart()
   await page.goto(BASE);await page.locator('.pos-shift-alert').wait_for();before=await state()
   async def geom(selector,expected,tolerance=2):
    box=await page.locator(selector).bounding_box();assert box,selector
    for key,value in zip(('x','y','width','height'),expected):assert abs(box[key]-value)<=tolerance,(selector,box,expected)
   async def dialog_geom(h,id):
    dw=358 if width==390 else 490
    await geom('#dialog',((width-dw)/2,(height-h)/2,dw,h),2)
    assert await page.locator('#dialog .modalfoot').evaluate('(e)=>e.getBoundingClientRect().bottom<=e.closest("dialog").getBoundingClientRect().bottom+1')
    if __import__('os').environ.get('QA_SCREENSHOTS'):await page.screenshot(path=f'/tmp/plts-pos-{id}-{width}.png')
   await open_shift();assert (await state())['posState']['shift']['opening']==500000
   await geom('#pos-native-header',(0,0,width,60 if width==390 else 72))
   if width==1440:
    await geom('.pos-catalog',(30,104,912,776));await geom('.pos-current',(960,104,450,776))
   if width==1024:
    await geom('.pos-catalog',(20,97,596,651));await geom('.pos-current',(634,97,370,651))
   # 61 empty cart, actual workspace and disabled checkout
   await mobile_cart();assert await page.locator('.pos-empty-cart').is_visible();assert await page.locator('[data-action=checkout]').is_disabled()
   if width==390:await geom('.pos-current',(13,82,364,749))
   if os.environ.get('QA_SCREENSHOTS'):await page.screenshot(path=f'/tmp/plts-pos-61-{width}.png')
   if width==390:await click('pos-mobile:catalog')
   # Barcode, customer detail, price/discount, hold/resume.
   await click('pos-barcode');await dialog_geom(360,63);await field('sku','NO-MATCH');await submit();assert 'No matching SKU' in await page.locator('#pos-error').inner_text();await field('sku','FLOW-0-0');await submit();await select('vid','flow-0-0');await field('qty',2);await submit();await mobile_cart()
   if width==390:await geom('.pos-current',(13,82,364,749))
   if width==390:await click('pos-mobile:catalog')
   retained=await state()
   await page.locator('#search').fill('No matching fake sku 999999');assert await page.locator('.pos-grid-empty').is_visible();assert await state()==retained;await geom('.pos-catalog',{1440:(30,104,912,776),1024:(20,97,596,651),390:(13,82,364,676)}[width])
   if os.environ.get('QA_SCREENSHOTS'):await page.screenshot(path=f'/tmp/plts-pos-93-{width}.png')
   await click('pos-clear-search');assert await page.locator('.positem').count()>0
   if width==390:await mobile_cart()
   await click('pos-customer');await dialog_geom(450,66);await page.locator('#pos-customer-search').fill('Walk-in');assert await page.locator('.pos-customer-choice:visible').count()==1;await click('pos-customer-new','#dialog');await dialog_geom(459,67);await field('name','Fictional POS Customer');await field('email','demo@example.com');await submit()
   assert (await state())['posState']['customer']=='Fictional POS Customer'
   await click('pos-customer');await page.locator('#pos-customer-search').fill('demo@example.com');assert await page.locator('.pos-customer-choice:visible').count()==1;await click('pos-customer-detail','#dialog');await dialog_geom(445,68);assert 'demo@example.com' in await page.locator('#dialog').inner_text();await submit()
   await click('pos-edit:flow-0-0');await dialog_geom(447,69);await click('pos-item-discount:flow-0-0','#dialog');await dialog_geom(466,70)
   await select('type','Percentage');await field('value',10);await field('reason','Demo item discount');await submit()
   await click('pos-discount');await dialog_geom(466,71);await select('type','Fixed amount');await field('value',100000);await field('reason','Demo transaction discount');await submit()
   await click('pos-voucher');await dialog_geom(477,72);await page.locator('#pos-voucher-code').fill('PLTS10');await page.locator('#pos-voucher-apply').click();assert await page.locator('#dialog input[name=code][value=PLTS10]').is_checked();assert 'Voucher savings' in await page.locator('#pos-voucher-preview').inner_text();await submit()
   assert 'Rp 1.351.800' in await page.locator('.pos-summary .totals').inner_text()
   await click('pos-hold');await dialog_geom(362,82);await field('reference','Hold QA');await submit()
   h=(await state())['posState']['holds'][0];assert stock(await state(),'flow-0-0')==stock(before,'flow-0-0')
   await page.reload();await page.locator('#pos-native-header').wait_for();await click('pos-view:sale');await add('woody','woody-0-0');await click('pos-view:held');await click('pos-resume:'+h['id']);await geom('#dialog',((width-(358 if width==390 else 490))/2,(height-413)/2,358 if width==390 else 490,413),2);assert len((await state())['posState']['holds'])==1;assert len((await state())['cart'])==1;await page.locator('#dialog [data-action=close]').first.click();assert len((await state())['posState']['holds'])==1;await click('pos-resume:'+h['id']);assert 'Hold & resume' in await page.locator('#dialog').inner_text();await submit();retained=(await state())['posState']['holds'];assert len(retained)==1 and retained[0]['cart'][0]['vid']=='woody-0-0';await click('pos-view:held');await click('pos-held-void:'+retained[0]['id']);await dialog_geom(350,84);await submit();await click('pos-view:sale');await mobile_cart()
   assert (await state())['posState']['customer']=='Fictional POS Customer';assert len((await state())['cart'])==1
   # Split payment, reject mismatched allocation; only confirmed payment decrements inventory.
   await click('checkout');await geom('#dialog',((width-(358 if width==390 else 490))/2,(height-452)/2,358 if width==390 else 490,452),2);await page.locator('#dialog input[name=method][value=Split]').check();await submit();await dialog_geom(503,76)
   await field('cash',500000);await field('qris',500000);await submit()
   assert 'equal the total' in await page.locator('#pos-error').inner_text()
   await field('qris',851800);await submit()
   assert 'Rp 851.800' in await page.locator('#dialog').inner_text();await dialog_geom(523,75)
   assert stock(await state(),'flow-0-0')==stock(before,'flow-0-0')
   await page.locator('#dialog input[name=verified]').check();await submit()
   st=await state();o=st['orders'][0];id=o['id'];assert o['method']=='Split payment' and o['discount']==428200 and o['posQrisAmount']==851800
   assert stock(st,'flow-0-0')==stock(before,'flow-0-0')-2
   assert len(st['cart'])==0;await dialog_geom(470,77)
   if width==390:await page.screenshot(path='/tmp/plts-pos-success-mobile.png',full_page=True)
   await click('pos-receipt:'+id,'#dialog');await dialog_geom(487,78);assert 'Rp 1.351.800' in await page.locator('.pos-receipt').inner_text()
   await click('pos-print:'+id,'#dialog');await dialog_geom(650,79);assert await page.locator('#dialog select[name=width]').count()==1;await click('pos-receipt:'+id,'#dialog')
   await click('pos-fresh','#dialog')
   await page.reload();await page.locator('#pos-native-header').wait_for()
   assert stock(await state(),'flow-0-0')==0;assert sum(x['id']==id for x in (await state())['orders'])==1
   # Partial refund + one-item exchange and same shared inventory log.
   await click('pos-view:history');await page.evaluate('window.scrollTo(0,0)');hb=await page.locator('.pos-history-panel').bounding_box();expected={1440:(30,215,1380),1024:(20,208,984),390:(13,193,364)}[width];assert all(abs(hb[k]-n)<=2 for k,n in zip(('x','y','width'),expected)),hb;await page.locator('#pos-history-payment').select_option('Split payment');assert await page.locator('.pos-history-row').count()==1;await page.locator('#pos-history-payment').select_option('All payments');assert await page.locator('.pos-history-row').count()>=1;await click('pos-detail:'+id);await dialog_geom(561,81);await click('pos-refund:'+id,'#dialog');await dialog_geom(591,85);assert '675.900' in await page.locator('#pos-refund-preview').inner_text();await submit()
   st=await state();o=next(x for x in st['orders'] if x['id']==id);assert o['posRefundTotal']==675900 and stock(st,'flow-0-0')==1
   await click('pos-exchange:'+id,'#dialog');await dialog_geom(600,86);await select('target','0|flow-0-1');assert 'Balance due' in await page.locator('#pos-exchange-summary').inner_text();await submit()
   st=await state();assert stock(st,'flow-0-0')==2 and stock(st,'flow-0-1')==stock(before,'flow-0-1')-1
   await page.locator('#dialog .pos-dialog-heading [data-action=close]').click();await click('pos-view:sale')
   # Cash and QRIS, void without stock mutation.
   await add('woody','woody-0-0');await click('checkout');await page.locator('#dialog input[name=method][value=Cash]').check();await submit();await geom('#dialog',((width-(358 if width==390 else 490))/2,(height-435)/2,358 if width==390 else 490,435),2);assert await page.locator('#dialog .pos-modal').evaluate('(e)=>e.scrollHeight<=e.clientHeight+1');await field('cash',400000)
   assert '50.000' in await page.locator('#pos-change').inner_text();await submit()
   st=await state();assert st['orders'][0]['posChange']==50000
   await click('pos-fresh','#dialog');await add('woody','woody-0-0');await click('checkout');await page.locator('#dialog input[name=method][value=QRIS]').check();await submit();await page.locator('#dialog input[name=verified]').check();await submit()
   assert (await state())['orders'][0]['method']=='QRIS';await click('pos-fresh','#dialog')
   await add('woody','woody-0-0');before_void=await state();await click('pos-void');await dialog_geom(350,84);await submit()
   assert stock(await state(),'woody-0-0')==stock(before_void,'woody-0-0') and not (await state())['cart']
   await click('pos-view:shift');await click('pos-cash-in');await dialog_geom(406,89);await field('amount',100000);assert 'Expected cash after entry' in await page.locator('#pos-cash-move-preview').inner_text();await field('reason','Change float');await submit()
   await click('pos-cash-out');await dialog_geom(406,90);await field('amount',25000);assert 'Expected cash after entry' in await page.locator('#pos-cash-move-preview').inner_text();await field('reason','Demo expense');await submit()
   await click('pos-reconciliation');await geom('#dialog',((width-(358 if width==390 else 490))/2,(height-479)/2,358 if width==390 else 490,479),2);assert 'Cash balanced' in await page.locator('#pos-reconciliation-count').inner_text();assert (await state())['posState']['shift'] is not None;await submit();await dialog_geom(487,88);counted=int(await page.locator('#dialog [name=counted]').input_value());await field('counted',counted-1);await field('reason','Count shortage demo');assert 'Request approval' in await page.locator('#dialog button[type=submit]').inner_text();before_req=await state();await submit();assert 'No manager approval' in await page.locator('#pos-error').inner_text();assert await state()==before_req;await field('counted',counted);await submit();st=await state()
   assert st['posState']['shift'] is None and st['posState']['closedShifts'][0]['variance']==0
   assert not errors,errors
   assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   if width==390:await page.screenshot(path='/tmp/plts-pos-closed-mobile.png',full_page=True)
   print(f'PASS {width}px: shift, barcode, customer, discounts, voucher, hold/resume, split, cash, QRIS, receipt, refund, exchange, void, cash movements, reconciliation, reload, stock and no duplicate sale',flush=True)
   await page.close()
  await browser.close()
asyncio.run(main())
