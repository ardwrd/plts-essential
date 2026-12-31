"""Connected Catalog UI checks; all form actions stay in preview."""
import os,pathlib,subprocess,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4182
server=subprocess.Popen(["python","-m","http.server",str(port),"--bind","127.0.0.1","--directory",str(root/("out" if os.environ.get("ADMIN_REACT_MIGRATION") else "public"))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.6)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None,args=["--no-sandbox"])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=browser.new_context(viewport={"width":w,"height":h});page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)))
   for slug,id in [("products","106"),("products","107"),("brands","108"),("categories","109"),("collections","110"),("size-charts","111"),("inventory","112"),("stock-movements","113"),("locations","114")]:
    page.goto(f"http://127.0.0.1:{port}/"+(os.environ.get("ADMIN_TEST_ROUTE","admin/") if os.environ.get("ADMIN_REACT_MIGRATION") else "admin/")+"#"+slug)
    if os.environ.get('ADMIN_REACT_MIGRATION'):
     expected={'brands':'Brands','categories':'Categories','collections':'Collections','size-charts':'Size Charts','products':'Products','inventory':'Inventory','stock-movements':'Stock Movements','locations':'Locations'}[slug]
     page.wait_for_selector('[data-react-ready=true]')
     try:
      page.wait_for_function('(n)=>document.querySelector("#crumb")?.textContent===n',arg=expected,timeout=5000)
     except Exception:
      print("ROUTE DEBUG",page.url,page.locator('#crumb').inner_text(),page.locator('#content').inner_text()[:500],flush=True);raise
    entry=page.locator(f'[data-detail-open="{id}"]').first
    try:entry.wait_for(timeout=7000)
    except Exception:
     print("ENTRY DEBUG",page.url,page.locator('#crumb').inner_text(),page.locator('#content').inner_text()[:600],page.locator('[data-detail-open]').evaluate_all('(a)=>a.map(x=>[x.getAttribute("data-detail-open"),x.textContent])'),flush=True);raise
    if os.environ.get('ADMIN_REACT_MIGRATION'):
     page.wait_for_selector('[data-react-ready=true]')
     page.wait_for_function("localStorage.getItem('plts.admin.demo.v3') !== null")
    before=page.evaluate("localStorage.getItem('plts.admin.demo.v3')")
    entry.click()
    form=page.locator(f'.catalog-detail[data-detail="{id}"]');form.wait_for()
    box=form.locator('.catalog-card').first.bounding_box()
    if w==1440:
     assert all(abs(box[k]-v)<=1 for k,v in {'x':268,'y':175,'width':562}.items()),box
     b=form.locator('.catalog-card').nth(1).bounding_box();assert all(abs(b[k]-v)<=1 for k,v in {'x':848,'y':175,'width':562}.items()),b
    if w==390:
     assert all(abs(box[k]-v)<=1 for k,v in {'x':13,'y':215,'width':364}.items()),box
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),f"overflow {w}/{id}"
    if id=="106":
     form.get_by_role('button',name='Edit',exact=True).nth(1).click()
     assert form.get_by_label('SKU',exact=True).input_value()
     form.get_by_label('Search variants').fill('not-found')
     assert form.locator('[data-catalog-row]:visible').count()==0
    if id=="107":
     form.locator('[data-catalog-action=media]').first.click()
     form.get_by_role('button',name='Set as primary image').click()
     assert form.locator('.catalog-media-item.selected small').inner_text()=='Primary image'
    if id=="110":
     form.locator('[name=collectionProduct]').first.uncheck()
     assert form.locator('[data-selection-count]').inner_text()=='1 products selected'
    if id=="111":
     form.get_by_role('button',name='Add size row').click()
     assert form.locator('[data-size-rows] tr').count()==5
    if id=="112":
     form.get_by_label('Transfer quantity').fill('13')
     assert form.get_by_role('button',name='Confirm transfer').is_disabled()
     form.get_by_label('Transfer quantity').fill('5')
     assert form.get_by_role('button',name='Confirm transfer').is_enabled()
     assert '7 units' in form.locator('[data-transfer-summary]').inner_text()
    if id!="113":
     form.locator('button[type=submit]').click()
     assert 'No real record changes' in form.locator('.detail-preview').inner_text()
    assert page.evaluate("localStorage.getItem('plts.admin.demo.v3')")==before
    url=page.url;page.reload();form.wait_for();assert page.url==url
    if w in (1440,390) and os.environ.get('QA_SCREENSHOTS'):
      page.evaluate('window.scrollTo(0,0)');page.screenshot(path=f'/tmp/plts-catalog-{id}-{w}.png',full_page=True)
    form.get_by_role('button',name='Back',exact=True).click()
    assert page.url.endswith('#'+slug)
    print(w,id,box,flush=True)
   assert not errors,errors;ctx.close()
  browser.close()
 print("PASS: 9 Catalog detail screens × 3 viewports, actual native navigation, controls, unchanged data.")
finally:
 server.terminate();server.wait()
