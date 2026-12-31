"""Shared Admin access and unsaved-changes UI. No credentials or records sent."""
import os,pathlib,subprocess,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4185
server=subprocess.Popen(["python","-m","http.server",str(port),"--bind","127.0.0.1","--directory",str(root/("out" if os.environ.get("ADMIN_REACT_MIGRATION") else "public"))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.6)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None,args=["--no-sandbox"])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=browser.new_context(viewport={"width":w,"height":h});page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
   base=f"http://127.0.0.1:{port}/"+(os.environ.get("ADMIN_TEST_ROUTE","admin/") if os.environ.get("ADMIN_REACT_MIGRATION") else "admin/")
   page.goto(base+'#staff-and-roles');page.get_by_role('link',name='Access UI').click()
   for id,expectedH in [(136,400),(137,330),(138,430)]:
    card=page.locator(f'.auth-card[data-state="{id}"]');card.wait_for();box=card.bounding_box()
    if w==1440:assert all(abs(box[k]-v)<=1 for k,v in {'x':499,'y':204,'width':442}.items()),box
    if w==390:assert all(abs(box[k]-v)<=1 for k,v in {'x':13,'y':142,'width':364}.items()),box
    assert box["height"]>=expectedH
    if w in (1440,390) and os.environ.get('QA_SCREENSHOTS'):page.screenshot(path=f'/tmp/plts-shared-{id}-{w}.png',full_page=True)
    if id==136:
     card.get_by_label('Email address').fill('sample@example.invalid')
     card.locator('#pw').fill('samplePassword123')
     card.get_by_role('button',name='Show password',exact=True).click();assert card.locator('#pw').get_attribute('type')=='text'
     card.get_by_role('button',name='Sign in',exact=True).click();assert 'No credentials were saved or sent' in card.locator('.auth-status').inner_text()
     card.get_by_role('link',name='Forgot password?').click()
    elif id==137:
     card.get_by_label('Email address').fill('sample@example.invalid');card.get_by_role('button',name='Send reset link').click()
     assert 'No email was sent' in card.locator('.auth-status').inner_text()
     card.get_by_role('link',name='Preview reset password').click()
    else:
     card.locator('#pw').fill('samplePassword123');card.locator('#confirm').fill('mismatch123456')
     card.get_by_role('button',name='Reset password',exact=True).click();assert not card.locator('#confirm').evaluate('(e)=>e.validity.valid')
     card.locator('#confirm').fill('samplePassword123');card.get_by_role('button',name='Reset password',exact=True).click();assert 'No password was changed' in card.locator('.auth-status').inner_text()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
    print(w,id,box,flush=True)
   page.goto(base+'#staff-and-roles');page.locator('[data-detail-open="139"]').click()
   denied=page.locator('.shared-denied');denied.wait_for();box=denied.bounding_box()
   if w==1440:assert all(abs(box[k]-v)<=1 for k,v in {'x':594,'y':251,'width':490}.items()),box
   if w==390:assert all(abs(box[k]-v)<=1 for k,v in {'x':13,'y':218,'width':364}.items()),box
   if w in (1440,390) and os.environ.get('QA_SCREENSHOTS'):page.screenshot(path=f'/tmp/plts-shared-139-{w}.png',full_page=True)
   denied.get_by_role('button',name='Return to dashboard').click();assert page.url.endswith('#overview')
   page.goto(base+'#pages-and-policies');
   if os.environ.get('ADMIN_REACT_MIGRATION'):
    page.wait_for_selector('[data-react-ready=true]')
    page.wait_for_function("localStorage.getItem('plts.admin.demo.v3') !== null")
   before=page.evaluate("localStorage.getItem('plts.admin.demo.v3')");page.locator('[data-detail-open="140"]').click()
   dialog=page.locator('#shared-unsaved');dialog.wait_for();box=dialog.bounding_box()
   if w==1440:assert all(abs(box[k]-v)<=1 for k,v in {'x':475,'y':330,'width':490,'height':240}.items()),box
   if w==390:assert all(abs(box[k]-v)<=1 for k,v in {'x':16,'y':302,'width':358,'height':240}.items()),box
   assert dialog.evaluate("(e)=>e.scrollHeight<=e.clientHeight+1"),box
   if w in (1440,390) and os.environ.get('QA_SCREENSHOTS'):page.screenshot(path=f'/tmp/plts-shared-140-{w}.png',full_page=False)
   dialog.get_by_role('button',name='Keep editing').click();assert not dialog.is_visible()
   page.locator('.shared-editor input[name=title]').fill('Temporary preview edit')
   page.locator('.shared-editor .detail-back').click();dialog.wait_for()
   dialog.get_by_role('button',name='Discard changes').click();assert page.url.endswith('#pages-and-policies')
   assert page.evaluate("localStorage.getItem('plts.admin.demo.v3')")==before
   print(w,140,box,flush=True);assert not errors,errors;ctx.close()
  browser.close()
 print("PASS: 5 Shared Admin UI states × 3 viewports; auth preview, validation, access-denied navigation, discard/keep, unchanged data.")
finally:server.terminate();server.wait()
