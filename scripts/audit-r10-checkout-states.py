"""R10 46/48/52/54/56 native connected storefront review states."""
import os,pathlib,subprocess,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4187
server=subprocess.Popen(["python","-m","http.server",str(port),"--bind","127.0.0.1","--directory",str(root/"out")],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.7)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None,args=["--no-sandbox"])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=browser.new_context(viewport={"width":w,"height":h},reduced_motion="reduce");page=ctx.new_page();errors=[];page.on("pageerror",lambda e:errors.append(str(e)));base=f"http://127.0.0.1:{port}/"
   page.goto(base+"#product?id=flow");page.get_by_role("button",name="ADD TO BAG",exact=True).wait_for();page.get_by_role("button",name="ADD TO BAG",exact=True).click()
   page.goto(base+"#checkout");page.get_by_role("button",name="Choose voucher").click()
   modal=page.get_by_role("dialog",name="Apply Voucher");modal.wait_for();page.wait_for_timeout(300);b=modal.bounding_box()
   if w==1440:assert all(abs(b[k]-v)<=1 for k,v in {"x":440,"y":225,"width":560,"height":450}.items()),b
   if w==390:assert all(abs(b[k]-v)<=1 for k,v in {"x":0,"y":394,"width":390,"height":450}.items()),b
   if os.getenv("QA_SCREENSHOTS") and w in (1440,390):page.screenshot(path=f"/tmp/plts-r10-46-{w}.png")
   modal.get_by_role("textbox",name="Enter voucher code").fill("INVALID");modal.get_by_role("button",name="APPLY",exact=True).click();assert modal.get_by_role("button",name="USE SELECTED VOUCHER").is_disabled()
   modal.get_by_role("textbox",name="Enter voucher code").fill("PLTSDEMO");modal.get_by_role("button",name="APPLY",exact=True).click();modal.get_by_role("button",name="USE SELECTED VOUCHER").click()
   assert page.locator(".pls-voucher small").inner_text().startswith("PLTSDEMO")
   page.get_by_role("button",name="Select saved address").click();modal=page.get_by_role("dialog",name="Select Address");modal.wait_for();page.wait_for_timeout(300);b=modal.bounding_box()
   if w==1440:assert all(abs(b[k]-v)<=1 for k,v in {"x":410,"y":180,"width":620,"height":540}.items()),b
   if w==390:assert all(abs(b[k]-v)<=1 for k,v in {"x":0,"y":0,"width":390,"height":844}.items()),b
   if os.getenv("QA_SCREENSHOTS") and w in (1440,390):page.screenshot(path=f"/tmp/plts-r10-48-{w}.png")
   modal.get_by_role("radio").nth(1).check();modal.get_by_role("button",name="USE THIS ADDRESS").click();assert page.locator("input[name=city]").input_value()=="Jakarta"
   page.get_by_role("button",name="Select saved address").click();modal.get_by_role("button",name="+ ADD NEW ADDRESS").click()
   for name,value in [("label","Sample"),("recipient","Fictional User"),("street","Example Street"),("city","Semarang"),("province","Central Java"),("postal","12345"),("phone","0800000000")]:modal.locator(f"[name={name}]").fill(value)
   modal.get_by_role("button",name="SAVE DEMO ADDRESS").click();modal.get_by_role("button",name="USE THIS ADDRESS").click();assert page.locator("input[name=address]").input_value()=="Example Street"
   # Address book confirmation cancels, then removes the chosen demo record only.
   page.goto(base+"#address-book");page.locator(".r07-address-card").filter(has_text="Sample").get_by_role("button",name="REMOVE",exact=True).click()
   modal=page.get_by_role("dialog",name="Remove Address?");modal.wait_for();page.wait_for_timeout(300);b=modal.bounding_box()
   if w==1440:assert all(abs(b[k]-v)<=1 for k,v in {"x":480,"y":315,"width":480,"height":270}.items()),b
   if w==390:assert all(abs(b[k]-v)<=1 for k,v in {"x":20,"y":287,"width":350,"height":270}.items()),b
   if os.getenv("QA_SCREENSHOTS") and w in (1440,390):page.screenshot(path=f"/tmp/plts-r10-52-{w}.png")
   modal.get_by_role("button",name="CANCEL",exact=True).click();assert page.locator(".r07-address-card").filter(has_text="Sample").count()==1
   page.locator(".r07-address-card").filter(has_text="Sample").get_by_role("button",name="REMOVE",exact=True).click();modal.get_by_role("button",name="REMOVE",exact=True).click();assert page.locator(".r07-address-card").filter(has_text="Sample").count()==0
   assert page.evaluate("JSON.parse(localStorage.getItem('plts.demo.onlineOrders.v1')||'[]').length")==0
   page.goto(base+"#shop?state=loading");sk=page.locator('[data-r10-state=loading]');sk.wait_for();page.wait_for_timeout(350)
   assert sk.locator("article:visible").count()==(4 if w==390 else 6)
   if os.getenv("QA_SCREENSHOTS") and w in (1440,390):page.screenshot(path=f"/tmp/plts-r10-54-{w}.png")
   page.goto(base+"#search-results?state=error");err=page.locator('[data-r10-state=error]');err.wait_for();page.wait_for_timeout(350)
   if os.getenv("QA_SCREENSHOTS") and w in (1440,390):page.screenshot(path=f"/tmp/plts-r10-56-{w}.png")
   err.get_by_role("button",name="TRY AGAIN").click();sk.wait_for();page.wait_for_function("!document.querySelector('[data-r10-state]')");assert page.url.endswith("#search-results")
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   assert not errors,errors;print(w,"PASS 46/48/52/54/56",flush=True);ctx.close()
  browser.close()
 print("PASS 5 R10 checkout/catalogue states × 3 viewports.")
finally:server.terminate();server.wait()
