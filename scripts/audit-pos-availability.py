"""R28 POS 92/94 native loading/error preview, retained cart, no mutation."""
import os,pathlib,subprocess,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4180
server=subprocess.Popen(["python","-m","http.server",str(port),"--bind","127.0.0.1","--directory",str(root/("out" if os.environ.get("ADMIN_REACT_MIGRATION") else "public"))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.7)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None,args=["--no-sandbox"])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=browser.new_context(viewport={"width":w,"height":h});page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)));base=f"http://127.0.0.1:{port}/"+(os.environ.get("ADMIN_TEST_ROUTE","admin/") if os.environ.get("ADMIN_REACT_MIGRATION") else "admin/")+"#point-of-sale"
   page.goto(base);
   if os.environ.get("ADMIN_REACT_MIGRATION"):page.wait_for_selector("[data-react-ready=true]")
   page.get_by_role("button",name="Open shift",exact=True).click();page.locator('#dialog').get_by_role("button",name="Open shift",exact=True).click()
   page.locator('.positem[data-action="pick:flow"]').click();dialog=page.locator('#dialog');vb=dialog.bounding_box();expected={'x':(w-(358 if w==390 else 490))/2,'y':(h-468)/2,'width':358 if w==390 else 490,'height':468};assert all(abs(vb[k]-v)<=2 for k,v in expected.items()),vb
   zero=next(v for v in page.evaluate("JSON.parse(localStorage.getItem('plts.admin.demo.v3')).variants") if v['pid']=='flow' and v['stock']==0)
   dialog.locator('input[name=color][value="'+zero['color']+'"]').check();dialog.locator('input[name=size][value="'+zero['size']+'"]').check();assert 'out of stock' in dialog.locator('#pos-variant-availability').inner_text();assert dialog.get_by_role('button',name='Add to sale').is_disabled()
   if os.getenv('QA_SCREENSHOTS'):page.screenshot(path=f'/tmp/plts-pos65-{w}.png')
   dialog.locator('input[name=color][value="Black"]').check();dialog.locator('input[name=size][value="S"]').check();assert '2 available' in dialog.locator('#pos-variant-availability').inner_text();assert dialog.get_by_role('button',name='Add to sale').is_enabled()
   if os.getenv('QA_SCREENSHOTS'):page.screenshot(path=f'/tmp/plts-pos64-{w}.png')
   dialog.get_by_role("button",name="Add to sale").click()
   initial=page.evaluate("JSON.parse(localStorage.getItem('plts.admin.demo.v3'))")
   menu=page.get_by_role("button",name="Open POS navigation").filter(visible=True)
   menu.click();drawer=page.get_by_role('navigation',name='POS navigation');drawer.wait_for();db=drawer.bounding_box();assert all(abs(db[k]-v)<=1 for k,v in {'x':0,'y':0,'width':238,'height':h}.items()),db
   if os.getenv('QA_SCREENSHOTS'):page.screenshot(path=f'/tmp/plts-pos62-{w}.png')
   page.keyboard.press('Escape');assert not drawer.is_visible();menu.click();page.get_by_role("button",name="Loading products (UI preview)").click()
   workspace=page.locator('[data-pos-preview=loading]');workspace.wait_for()
   assert workspace.locator('.pos-skeleton-card').count()==9
   b=workspace.locator('.pos-catalog').bounding_box()
   target={1440:{"x":30,"y":104,"width":912,"height":776},1024:{"x":20,"y":97,"width":596,"height":651},390:{"x":13,"y":82,"width":364,"height":676}}[w]
   assert all(abs(b[k]-v)<=1 for k,v in target.items()),b
   assert workspace.locator("[data-action=checkout]").is_disabled()
   if os.getenv("QA_SCREENSHOTS"):page.screenshot(path=f"/tmp/plts-pos92-{w}.png")
   menu.click();page.get_by_role("button",name="Product error (UI preview)").click();err=page.locator('[data-pos-preview=error]');err.wait_for();assert "Your current sale is retained" in err.inner_text()
   assert err.locator("[data-action=checkout]").is_disabled()
   if os.getenv("QA_SCREENSHOTS"):page.screenshot(path=f"/tmp/plts-pos94-{w}.png")
   assert page.evaluate("JSON.parse(localStorage.getItem('plts.admin.demo.v3'))")==initial
   page.reload();err.wait_for();assert page.evaluate("JSON.parse(localStorage.getItem('plts.admin.demo.v3'))")==initial
   err.get_by_role("button",name="Retry",exact=True).click();workspace.wait_for();page.locator('[data-pos-preview=""]').wait_for()
   assert page.evaluate("JSON.parse(localStorage.getItem('plts.admin.demo.v3'))")==initial
   if w==390:page.locator('.pos-mobile-sale-bar button').click()
   assert page.get_by_role("button",name="Proceed to payment").is_enabled()
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   assert not errors,errors;print(w,"PASS 92/94 retained cart",flush=True);ctx.close()
  browser.close()
 print("PASS POS 92/94 responsive preview and retry without data loss.")
finally:server.terminate();server.wait()
