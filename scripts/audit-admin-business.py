"""Native Business Settings UI-only audit."""
import os,pathlib,subprocess,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4184
server=subprocess.Popen(["python","-m","http.server",str(port),"--bind","127.0.0.1","--directory",str(root/("out" if os.environ.get("ADMIN_REACT_MIGRATION") else "public"))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.6)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None,args=["--no-sandbox"])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=browser.new_context(viewport={"width":w,"height":h});page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
   for slug,id in [("reports","128"),("reports","129"),("shipping","130"),("payment-settings","131"),("staff-and-roles","132"),("staff-and-roles","133"),("store-settings","134"),("activity-log","135")]:
    page.goto(f"http://127.0.0.1:{port}/"+(os.environ.get("ADMIN_TEST_ROUTE","admin/") if os.environ.get("ADMIN_REACT_MIGRATION") else "admin/")+"#"+slug)
    entries=page.locator(f'[data-detail-open="{id}"]');entry=entries.nth(1) if id=="133" else entries.first;entry.wait_for()
    if os.environ.get('ADMIN_REACT_MIGRATION'):
     page.wait_for_selector('[data-react-ready=true]')
     page.wait_for_function("localStorage.getItem('plts.admin.demo.v3') !== null")
    before=page.evaluate("localStorage.getItem('plts.admin.demo.v3')");entry.click()
    form=page.locator(f'.business-detail[data-detail="{id}"]');form.wait_for();box=form.locator('.catalog-card').first.bounding_box()
    if w==1440:
     expected={'x':268,'y':268 if id=="129" else 176,'width':1142 if id in ("129","133") else 565}
     assert all(abs(box[k]-v)<=1 for k,v in expected.items()),box
     if id not in ("129","133"):
      b=form.locator('.catalog-card').nth(1).bounding_box();assert all(abs(b[k]-v)<=1 for k,v in {'x':853,'y':176,'width':557}.items()),b
    if w==390:
     assert all(abs(box[k]-v)<=1 for k,v in {'x':13,'y':402 if id=="129" else 218,'width':364}.items()),box
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),f"overflow {w}/{id}"
    if id=="128":
     form.get_by_label('End date',exact=True).fill('2026-11-30');assert not form.locator('[name=end]').evaluate('(el)=>el.validity.valid');form.get_by_label('End date',exact=True).fill('2026-12-31')
    if id=="131":
     assert form.get_by_label('Server key').is_disabled()
     assert form.get_by_label('QRIS',exact=True).is_disabled()
    if id=="132":
     form.get_by_role('button',name='Send invitation').click();assert 'no email was sent' in form.locator('.detail-preview').inner_text()
    if id=="133":form.get_by_label('Orders Edit',exact=True).check()
    if id!="135":
     form.locator('button[type=submit]').click();assert 'No real record changes' in form.locator('.detail-preview').inner_text()
    assert page.evaluate("localStorage.getItem('plts.admin.demo.v3')")==before
    url=page.url;page.reload();form.wait_for();assert page.url==url
    if w in (1440,390) and os.environ.get('QA_SCREENSHOTS'):
     page.evaluate('window.scrollTo(0,0)');page.screenshot(path=f'/tmp/plts-business-{id}-{w}.png',full_page=True)
    form.locator('.detail-back').click();assert page.url.endswith('#'+slug)
    if id=="133":
     page.locator(f'[data-detail-open="{id}"]').first.click();form.wait_for();assert form.get_by_label('Role name').is_disabled();assert form.get_by_label('Orders Edit',exact=True).is_disabled();form.locator('.detail-back').click()
    print(w,id,box,flush=True)
   assert not errors,errors;ctx.close()
  browser.close()
 print("PASS: 8 Business Settings UI screens × 3 viewports; configuration, permissions, navigation, data unchanged.")
finally:server.terminate();server.wait()
