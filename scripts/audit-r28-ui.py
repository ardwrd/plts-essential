#!/usr/bin/env python3
"""Run a Chromium browser check over the supplemental approved R28 UI.
Start a static HTTP server serving public/ on port 4174 before invoking.
No actual transactions are submitted.
"""
import json,os,hashlib,gzip,base64,asyncio
from pathlib import Path
from playwright.async_api import async_playwright
ROOT=Path(__file__).resolve().parents[1]/'public/admin/r28'
BASE=os.environ.get('PLTS_UI_QA_BASE','http://127.0.0.1:4174/admin/r28/')
manifest=json.loads((ROOT/'manifest.json').read_text())
states=manifest['states']
bundles={}
for s in states:
 if s['status']=='existing':continue
 if s['bundle'] not in bundles:
  b=json.loads((ROOT/s['bundle']).read_text())
  bundles[s['bundle']]=json.loads(gzip.decompress(base64.b64decode(b['data'])))
 for v in bundles[s['bundle']][s['id']].values():
  assert hashlib.sha256(v['svg'].encode()).hexdigest()==v['sha256']
  for c in v['controls']:
   x,y,w,h=c['box'];assert min(x,y,w,h)>=0 and x+w<=v['width']+1 and y+h<=v['height']+1,(s,c)
async def main():
 async with async_playwright() as pw:
  browser=await pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'),args=['--no-sandbox'])
  sem=asyncio.Semaphore(5);fail=[];passed=0
  async def check(s,d):
   nonlocal passed
   async with sem:
    width={'desktop':1440,'tablet':1024,'mobile':390}[d]
    page=await browser.new_page(viewport={'width':width,'height':900})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    try:
     await page.goto(BASE+'?state='+s['id']+'&device='+d,wait_until='domcontentloaded',timeout=15000)
     if s['status']=='existing':
      await page.locator('#existing').wait_for(state='visible');assert (await page.locator('#existing-link').get_attribute('href')).endswith('#'+s['route'])
     else:
      await page.locator('#frame').wait_for(state='visible',timeout=12000)
      artwork=page.locator('#artwork');await artwork.evaluate('(e)=>e.decode()')
      assert await artwork.evaluate('(e)=>e.naturalWidth')==bundles[s['bundle']][s['id']][d]['width']
      assert await page.locator('#controls button').count()==sum(c['kind']=='button' for c in bundles[s['bundle']][s['id']][d]['controls'])
      assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
     assert not errors,errors;passed+=1
    except Exception as e:fail.append((s['id'],d,str(e)[:400]))
    finally:await page.close()
  jobs=[check(s,d) for s in states for d in (s['devices'] if s['status']=='supplement' else ['desktop'])]
  await asyncio.gather(*jobs)
  page=await browser.new_page(viewport={'width':390,'height':844})
  await page.goto(BASE+'?state=73&device=mobile');await page.locator('#frame').wait_for()
  await page.locator('#controls button[aria-label="Split payment"]').click();await page.locator('#controls button[aria-label="Continue"]').click()
  await page.wait_for_function("new URL(location.href).searchParams.get('state')==='76'")
  await page.locator('#controls button[aria-label="Verify QRIS"]').click();await page.wait_for_function("new URL(location.href).searchParams.get('state')==='75'")
  await page.locator('[data-output="qrisDue"]').wait_for();assert await page.locator('[data-output="qrisDue"]').text_content()=='Rp 740.000'
  await page.locator('#controls input[type=checkbox][aria-label^="I verified"]').check();await page.locator('#controls button[aria-label="Confirm payment"]').click();await page.wait_for_function("new URL(location.href).searchParams.get('state')==='77'")
  await page.locator('[data-output="method"]').wait_for();assert await page.locator('[data-output="method"]').text_content()=='Cash + QRIS'
  await page.locator('#controls button[aria-label="View receipt"]').click();await page.wait_for_function("new URL(location.href).searchParams.get('state')==='78'")
  await page.locator('[data-output="received"]').wait_for();assert await page.locator('[data-output="received"]').text_content()=='Rp 500.000'
  # verify simulated routes and auth do not mutate existing admin localStorage.
  assert await page.evaluate("localStorage.length===0")
  await page.goto(BASE+'?state=136&device=mobile');await page.locator('#frame').wait_for()
  await page.locator('#controls button[aria-label="Forgot password?"]').click();await page.wait_for_function("new URL(location.href).searchParams.get('state')==='137'")
  await page.locator('#actions button',has_text='Send reset link').click();assert 'No email sent' in (await page.locator('#notice').text_content())
  await page.goto(BASE+'?state=74&device=mobile');await page.locator('#frame').wait_for()
  await page.locator('#controls button[aria-label="Exact"]').click();assert await page.locator('#controls input[aria-label="Cash received"]').input_value()=='Rp 1.240.000'
  await page.locator('#controls input[aria-label="Cash received"]').fill('100')
  await page.locator('#controls button[aria-label="Confirm payment"]').click();assert 'less than' in await page.locator('#notice').text_content()
  await page.goto(BASE+'?state=138&device=mobile');await page.locator('#frame').wait_for()
  await page.locator('#controls input[aria-label="Demo password"]').fill('not-a-real-password')
  await page.locator('#controls button[aria-label="Show"]').first.click()
  assert await page.locator('#controls input[aria-label="Demo password"]').get_attribute('type')=='text'
  await page.goto(BASE+'?state=112&device=desktop');await page.locator('#frame').wait_for()
  await page.locator('#actions button',has_text='Confirm transfer').click();await page.wait_for_function("new URL(location.href).searchParams.get('state')==='113'")
  assert await page.evaluate("localStorage.length===0")
  # Review regression: all 67 supplemental states behave in tablet Auto mode.
  compact=0;tablet=0
  for st in states:
   if st['status']!='supplement':continue
   for width in (768,1024):
    await page.set_viewport_size({'width':width,'height':900})
    await page.goto(BASE+'?state='+st['id']);await page.locator('#frame').wait_for()
    expected='tablet' if width==1024 and 'tablet' in st['devices'] else 'mobile'
    assert ' · '+expected+' · ' in await page.locator('#screen-status').text_content()
    assert await page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    assert await page.locator('#artboard').evaluate("(el)=>el.getBoundingClientRect().width/Number(el.dataset.width)>=0.95")
    if expected=='mobile':compact+=1
    else:tablet+=1
  print('PASS tablet auto layouts:',compact+tablet,'compact',compact,'tablet',tablet)
  await page.set_viewport_size({'width':390,'height':844})
  await page.goto(BASE+'?state=74&device=mobile');await page.locator('#frame').wait_for()
  cash=page.locator('#controls input[aria-label="Cash received"]')
  for bad in ['-1240000','abc1240000','1.24.000','1.240.000,99','']:
   await cash.fill(bad);await page.locator('#controls button[aria-label="Confirm payment"]').click()
   assert 'valid non-negative' in await page.locator('#notice').text_content()
   assert 'state=74' in page.url
  await page.locator('#controls button[aria-label="Exact"]').click()
  assert await page.locator('[data-output="change"]').text_content()=='Rp 0'
  await cash.fill('1.500.000')
  assert await page.locator('[data-output="change"]').text_content()=='Rp 260.000'
  await cash.fill('1.240.000,00')
  assert await page.locator('[data-output="change"]').text_content()=='Rp 0'
  await page.locator('#controls button[aria-label="Confirm payment"]').click()
  await page.wait_for_function("new URL(location.href).searchParams.get('state')==='77'")
  await page.locator('[data-output="paidChange"]').wait_for();assert await page.locator('[data-output="paidChange"]').text_content()=='Rp 0'
  await page.go_back();await page.locator('#frame').wait_for()
  assert 'state=74' in page.url and await cash.input_value()=='1.240.000,00'
  await page.go_forward();await page.locator('#frame').wait_for();assert 'state=77' in page.url
  await page.goto(BASE+'?state=106&device=mobile');await page.locator('#frame').wait_for()
  color=page.locator('#controls select[aria-label="Color"]');await color.select_option('Ivory')
  await page.locator('#controls select[aria-label="Size"]').select_option('M')
  await page.locator('#device').select_option('desktop');await page.locator('#frame').wait_for()
  assert await color.input_value()=='Ivory' and await page.locator('#controls select[aria-label="Size"]').input_value()=='M'
  await page.goto(BASE+'?state=133&device=mobile');await page.locator('#frame').wait_for()
  assert await page.locator('#controls input[type=checkbox]').count()==42
  perm=page.locator('#controls input[aria-label="Orders · Edit"]');assert not await perm.is_checked();await perm.check();assert await perm.is_checked()
  await page.locator('#controls select[aria-label="Access scope"]').select_option('All locations')
  await page.locator('#device').select_option('desktop');await page.locator('#frame').wait_for();assert await perm.is_checked()
  await page.goto(BASE+'?state=75&device=mobile');await page.locator('#frame').wait_for()
  verify=page.locator('#controls input[type=checkbox][aria-label^="I verified"]');assert not await verify.is_checked()
  await page.locator('#controls button[aria-label="Confirm payment"]').click();assert 'verification' in await page.locator('#notice').text_content()
  await verify.check();await page.locator('#controls button[aria-label="Confirm payment"]').click()
  await page.wait_for_function("new URL(location.href).searchParams.get('state')==='77'")
  assert await page.evaluate("localStorage.length===0")
  print('PASS strict cash parsing, inline change, QRIS confirmation, browser back/forward, native selects, permission checks and resize persistence')
  print('PASS interactive POS payment-to-receipt, password recovery preview, transfer preview; no demo localStorage writes')
  print('PASS surfaces:',passed,'FAIL:',len(fail),fail)
  await browser.close()
  assert not fail
asyncio.run(main())
