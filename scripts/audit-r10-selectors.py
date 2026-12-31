"""R10 40/41/43/47/49/50 review candidate native interaction checks."""
import os,pathlib,subprocess,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4188
server=subprocess.Popen(["python","-m","http.server",str(port),"--bind","127.0.0.1","--directory",str(root/"out")],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def geometry(modal,w,h,desktop,mobile):
 modal.wait_for();modal.page.wait_for_timeout(350);b=modal.bounding_box()
 expected=desktop if w==1440 else mobile if w==390 else {}
 assert all(abs(b[k]-v)<=1 for k,v in expected.items()),b
def shot(page,id,w):
 if os.getenv("QA_SCREENSHOTS") and w in (1440,390):page.screenshot(path=f"/tmp/plts-r10-{id}-{w}.png")
try:
 time.sleep(.7)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None,args=["--no-sandbox"])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=browser.new_context(viewport={"width":w,"height":h},reduced_motion="reduce");page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)));base=f"http://127.0.0.1:{port}/"
   page.goto(base+"#new-arrivals");page.locator(".pls-header-tools").get_by_role("button",name="Search products",exact=True).click()
   modal=page.get_by_role("dialog",name="Search PLTS");geometry(modal,w,h,{"x":380,"y":215,"width":680,"height":470},{"x":0,"y":0,"width":390,"height":844});shot(page,40,w)
   modal.get_by_role("textbox",name="Search",exact=True).fill("Flow");modal.get_by_role("button",name="Flow Leggings").click()
   assert "search-results" in page.url
   page.goto(base+"#new-arrivals");page.get_by_role("button",name="Pilih varian Flow Leggings").click()
   modal=page.get_by_role("dialog",name="Quick Add");geometry(modal,w,h,{"x":460,"y":180,"width":520,"height":540},{"x":0,"y":304,"width":390,"height":540});shot(page,41,w)
   modal.get_by_role("button",name="Size Guide").click()
   guide=page.get_by_role("dialog",name="Size Guide");geometry(guide,w,h,{"x":390,"y":200,"width":660,"height":500},{"x":0,"y":344,"width":390,"height":500});shot(page,43,w)
   assert guide.locator("tbody tr").count()==5
   guide.get_by_role("button",name="DONE").click();modal.wait_for();modal.get_by_role("button",name="ADD TO BAG",exact=True).click()
   page.locator(".pd-filter.pls-r10-filter-trigger").click();filt=page.get_by_role("dialog",name="Filter Products");geometry(filt,w,h,{"x":1030,"y":0,"width":410,"height":900},{"x":0,"y":24,"width":390,"height":820});shot(page,47,w)
   filt.get_by_label("Sportswear",exact=True).check();filt.get_by_role("button",name="Filter size S",exact=True).click();filt.get_by_role("button",name="Filter color Black",exact=True).click()
   filt.get_by_label("In stock only",exact=True).check();filt.get_by_role("button",name="SHOW PRODUCTS",exact=True).click()
   assert page.locator(".pd-products .pls-product-card").count()>0
   assert page.locator(".pd-products .pls-product-card").count()<6
   page.goto(base+"#checkout");page.get_by_role("button",name="Select shipping method").click();modal=page.get_by_role("dialog",name="Shipping Method");geometry(modal,w,h,{"x":430,"y":220,"width":580,"height":460},{"x":0,"y":384,"width":390,"height":460});shot(page,49,w)
   modal.get_by_role("radio").nth(1).check();modal.get_by_role("button",name="CONFIRM SHIPPING").click();assert page.locator("input[name=shipping]").nth(1).is_checked()
   page.get_by_role("button",name="Select payment method").click();modal=page.get_by_role("dialog",name="Payment Method");geometry(modal,w,h,{"x":430,"y":170,"width":580,"height":560},{"x":0,"y":284,"width":390,"height":560});shot(page,50,w)
   modal.get_by_role("radio").nth(1).check();modal.get_by_role("button",name="CONFIRM PAYMENT").click();assert page.locator("input[name=payment]").nth(1).is_checked()
   assert page.evaluate("JSON.parse(localStorage.getItem('plts.demo.onlineOrders.v1')||'[]').length")==0
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   assert not errors,errors;print(w,"PASS 40/41/43/47/49/50",flush=True);ctx.close()
  browser.close()
 print("PASS 6 R10 equivalent-state refinements × 3 viewports.")
finally:server.terminate();server.wait()
