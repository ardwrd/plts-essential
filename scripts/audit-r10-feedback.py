"""R10 accepted toast 51 and review validation/empty states 53/55."""
import os,pathlib,subprocess,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4189
server=subprocess.Popen(["python","-m","http.server",str(port),"--bind","127.0.0.1","--directory",str(root/"out")],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def shot(page,id,w):
 if os.getenv("QA_SCREENSHOTS") and w in (1440,390):page.screenshot(path=f"/tmp/plts-r10-{id}-{w}.png")
try:
 time.sleep(.7)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None,args=["--no-sandbox"])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=browser.new_context(viewport={"width":w,"height":h},reduced_motion="reduce");page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)));base=f"http://127.0.0.1:{port}/"
   page.goto(base+"#new-arrivals");page.get_by_role("button",name="Pilih varian Flow Leggings").click();page.get_by_role("dialog",name="Quick Add").get_by_role("button",name="ADD TO BAG",exact=True).click()
   toast=page.locator(".pls-r10-bag-toast");toast.wait_for();b=toast.bounding_box()
   if w==1440:assert all(abs(b[k]-v)<=1 for k,v in {"x":980,"y":108,"width":380}.items()),b
   if w==390:assert all(abs(b[k]-v)<=1 for k,v in {"x":20,"y":84,"width":350}.items()),b
   assert "Flow Leggings · Black / S" in toast.inner_text();shot(page,51,w)
   toast.get_by_role("button",name="View shopping bag").click();assert page.url.endswith("#cart")
   page.goto(base+"#checkout");page.locator("input[name=email]").fill("alya@")
   # Mark email and missing phone on native invalid form attempt; queue remains empty.
   page.get_by_role("button",name="PLACE DEMO ORDER").click()
   page.get_by_text("Enter a valid email address.",exact=True).wait_for();page.get_by_text("Phone number is required.",exact=True).wait_for()
   assert page.locator("input[name=email]").get_attribute("aria-invalid")=="true"
   assert page.locator("input[name=phone]").get_attribute("aria-invalid")=="true"
   page.locator("input[name=email]").scroll_into_view_if_needed();shot(page,53,w)
   page.locator("input[name=email]").fill("demo@example.invalid");page.locator("input[name=phone]").fill("0800000000")
   assert page.locator("input[name=email]").get_attribute("aria-invalid")=="false"
   assert page.locator("input[name=phone]").get_attribute("aria-invalid")=="false"
   assert page.evaluate("JSON.parse(localStorage.getItem('plts.demo.onlineOrders.v1')||'[]').length")==0
   page.goto(base+"#search-results?id=does-not-exist-demo");empty=page.locator('[data-r10-state=empty]');empty.wait_for();page.evaluate("window.scrollTo(0,0)");page.wait_for_timeout(350);shot(page,55,w)
   empty.get_by_role("button",name="CLEAR FILTERS").click();page.locator(".pd-products .pls-product-card").first.wait_for()
   assert not empty.is_visible()
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   assert not errors,errors;print(w,"PASS 51/53/55",flush=True);ctx.close()
  browser.close()
 print("PASS 3 feedback states × 3 viewports.")
finally:server.terminate();server.wait()
