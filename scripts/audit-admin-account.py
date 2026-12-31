"""Clickable sidebar account and fictional local profile, without authenticating."""
import os,pathlib,subprocess,time
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4193
react=bool(os.environ.get('ADMIN_REACT_MIGRATION'))
server=subprocess.Popen(['python','-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(root/('out' if react else 'public'))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
try:
 time.sleep(.6)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   context=browser.new_context(viewport={'width':w,'height':h});page=context.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)));base=f'http://127.0.0.1:{port}/'+(os.environ.get('ADMIN_TEST_ROUTE','admin/') if react else 'admin/')
   page.goto(base+'#overview');page.wait_for_selector('#navigation [data-page]',state='attached')
   if react:page.wait_for_selector('[data-react-ready=true]')
   if w==390:page.locator('#mobile-menu-toggle').click()
   page.get_by_role('button',name='Account settings',exact=True).click();page.wait_for_function('location.hash==="#account-settings"')
   assert page.get_by_role('heading',name='Account settings',exact=True).is_visible()
   assert page.get_by_text('Store administrator',exact=True).count()>=1
   assert page.locator('[data-action=account-settings]').get_attribute('aria-current')=='page'
   assert page.get_by_role('link',name='Change password preview').is_visible()
   page.get_by_label('Display name').fill('Fictional QA Admin');page.get_by_label('Email address').fill('qa@example.invalid');page.get_by_role('button',name='Save profile').click()
   page.wait_for_function("JSON.parse(localStorage.getItem('plts.admin.demo.v3')).siteContent.account?.name==='Fictional QA Admin'")
   page.reload();page.get_by_label('Display name').wait_for();assert page.get_by_label('Display name').input_value()=='Fictional QA Admin'
   assert page.get_by_label('Email address').input_value()=='qa@example.invalid'
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
   assert not errors,errors;print(w,'PASS account route, profile preview and responsive bounds',flush=True);context.close()
  browser.close()
finally:server.terminate();server.wait()
