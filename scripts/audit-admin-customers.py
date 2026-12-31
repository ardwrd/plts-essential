"""Native Customer/Marketing UI-only audit."""
import os,pathlib,subprocess,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4183
server=subprocess.Popen(["python","-m","http.server",str(port),"--bind","127.0.0.1","--directory",str(root/("out" if os.environ.get("ADMIN_REACT_MIGRATION") else "public"))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.6)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None,args=["--no-sandbox"])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=browser.new_context(viewport={"width":w,"height":h});page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
   for slug,id in [("customers","115"),("customers","116"),("studio-partners","117"),("studio-partners","118"),("vouchers","119"),("vouchers","120"),("campaigns","121")]:
    page.goto(f"http://127.0.0.1:{port}/"+(os.environ.get("ADMIN_TEST_ROUTE","admin/") if os.environ.get("ADMIN_REACT_MIGRATION") else "admin/")+"#"+slug)
    entry=page.locator(f'[data-detail-open="{id}"]').first;entry.wait_for()
    if os.environ.get('ADMIN_REACT_MIGRATION'):
     page.wait_for_selector('[data-react-ready=true]')
     page.wait_for_function("localStorage.getItem('plts.admin.demo.v3') !== null")
    before=page.evaluate("localStorage.getItem('plts.admin.demo.v3')");entry.click()
    form=page.locator(f'.customer-detail[data-detail="{id}"]');form.wait_for();box=form.locator('.catalog-card').first.bounding_box()
    if w==1440:
     assert all(abs(box[k]-v)<=1 for k,v in {'x':268,'y':175,'width':562}.items()),box
     b=form.locator('.catalog-card').nth(1).bounding_box();assert all(abs(b[k]-v)<=1 for k,v in {'x':848,'y':175,'width':562}.items()),b
    if w==390:
     assert all(abs(box[k]-v)<=1 for k,v in {'x':13,'y':215,'width':364}.items()),box
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),f"overflow {w}/{id}"
    if id=="115":
     form.get_by_role('button',name='Edit customer',exact=True).click();page.locator('[data-detail="116"]').wait_for();page.go_back();form.wait_for()
    elif id=="118":
     form.get_by_label('Settlement reference').fill('DEMO-ONLY')
     assert form.get_by_role('button',name='Record settlement').is_disabled()
     form.get_by_label('Confirm receipt of funds').check()
     assert form.get_by_role('button',name='Record settlement').is_enabled()
    elif id in ("119","121"):
     form.get_by_label('Start date',exact=True).fill('2026-12-31');form.get_by_label('End date',exact=True).fill('2026-12-30')
     assert not form.locator('[name=end]').evaluate('(el)=>el.validity.valid')
     form.get_by_label('End date',exact=True).fill('2027-01-01')
    if id not in ("115","120"):
     form.locator('button[type=submit]').click()
     assert 'No real record changes' in form.locator('.detail-preview').inner_text()
    assert page.evaluate("localStorage.getItem('plts.admin.demo.v3')")==before
    url=page.url;page.reload();form.wait_for();assert page.url==url
    if w in (1440,390) and os.environ.get('QA_SCREENSHOTS'):
     page.evaluate('window.scrollTo(0,0)');page.screenshot(path=f'/tmp/plts-customer-{id}-{w}.png',full_page=True)
    form.get_by_role('button',name='Back',exact=True).click();assert page.url.endswith('#'+slug)
    print(w,id,box,flush=True)
   assert not errors,errors;ctx.close()
  browser.close()
 print("PASS: 7 Customer/Marketing screens × 3 viewports; native navigation, validation and unchanged data.")
finally:server.terminate();server.wait()
