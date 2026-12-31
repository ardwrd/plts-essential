"""Browser checks for connected Workspace R28 detail screens (UI-only)."""
import os, pathlib, subprocess, time
from playwright.sync_api import sync_playwright
root = pathlib.Path(__file__).resolve().parents[1]
port = int(os.environ.get("ADMIN_TEST_PORT", 4181))
server = subprocess.Popen(["python", "-m", "http.server", str(port), "--bind", "127.0.0.1", "--directory", str(root/("out" if os.environ.get("ADMIN_REACT_MIGRATION") else "public"))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
    time.sleep(.6)
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=os.environ.get("CHROMIUM") or None,args=["--no-sandbox"])
        for w,h in [(1440,900),(1024,768),(390,844)]:
            ctx=browser.new_context(viewport={'width':w,'height':h})
            page=ctx.new_page(); errors=[];page.on("pageerror",lambda error:errors.append(str(error)))
            base=f"http://127.0.0.1:{port}/"+(os.environ.get("ADMIN_TEST_ROUTE","admin/") if os.environ.get("ADMIN_REACT_MIGRATION") else "admin/")
            checks=[("overview","95","Reporting period"),("orders","98","Cancel order"),("payments","100","Verify payment"),("fulfilment","101","Packing & dispatch"),("returns-and-exchanges","104","Return resolution")]
            for slug,state,label in checks:
                page.goto(base+"#"+slug);page.wait_for_selector(f'[data-detail-open="{state}"]')
                before=page.evaluate("localStorage.getItem('plts.admin.demo.v3')")
                page.locator(f'[data-detail-open="{state}"]').first.click()
                form=page.locator(f'[data-detail="{state}"]');form.wait_for()
                assert page.locator('.detail-card').count() >= 2
                box=page.locator('.detail-card').first.bounding_box()
                print(w,state,box,flush=True)
                if w==1440:
                    assert all(abs(box[k]-v)<=1 for k,v in {'x':268,'y':182,'width':730}.items())
                    right=page.locator('.detail-col').last.locator('.detail-card').first.bounding_box()
                    assert all(abs(right[k]-v)<=1 for k,v in {'x':1014,'y':182,'width':396}.items())
                if w==390:
                    assert all(abs(box[k]-v)<=1 for k,v in {'x':13,'y':213,'width':364}.items())
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), f"horizontal overflow {w}/{state}"
                if state=="95":
                    form.get_by_label("Today",exact=True).check()
                    assert form.locator('[name=start]').input_value()=="2026-12-13"
                    form.get_by_role('button',name="Apply period").click()
                elif state=="98":
                    assert form.get_by_role('button',name='Cancel order',exact=True).is_disabled()
                    form.get_by_label('I have reviewed the cancellation').check()
                    form.get_by_role('button',name='Cancel order',exact=True).click()
                elif state=="100":
                    form.get_by_role('button',name='Check payment status').click()
                    assert "No payment provider" in form.locator('.detail-preview').inner_text()
                    assert form.get_by_role('button',name='Confirm payment').is_disabled()
                elif state=="101":
                    assert form.get_by_role('button',name='Confirm dispatch').is_disabled()
                    for el in form.locator('[name^=pack]').all():el.check()
                    form.get_by_label('Tracking number').fill('DEMO-TEST')
                    form.get_by_role('button',name='Confirm dispatch').click()
                elif state=="104":
                    form.get_by_label('Damaged / not resellable').check()
                    assert form.get_by_label('Restock returned item').is_disabled()
                assert page.evaluate("localStorage.getItem('plts.admin.demo.v3')")==before, f"UI mutation {state}"
                # Deep link and browser history must work on the same menu.
                url=page.url;page.reload();form.wait_for()
                assert page.url==url
                if w in (1440,390) and os.environ.get('QA_SCREENSHOTS'):
                    page.evaluate("window.scrollTo(0,0)"); page.screenshot(path=f"/tmp/plts-detail-{state}-{w}.png",full_page=True)
                form.get_by_role('button',name='Back',exact=True).click()
                assert page.url.endswith('#'+slug)
                page.go_back();form.wait_for()
                page.go_forward();page.locator(f'[data-detail-open="{state}"]').first.wait_for()
            assert not errors,errors
            ctx.close()
        browser.close()
    print("PASS: 5 connected Workspace screens × 3 viewports; geometry, forms, history, data unchanged.")
finally:
    server.terminate();server.wait()
