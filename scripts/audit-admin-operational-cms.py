"""Native R28 CMS detail routes; drafts, real local image selection and guarded local save."""
import os,pathlib,subprocess,time,base64
from playwright.sync_api import sync_playwright
root=pathlib.Path(__file__).resolve().parents[1];port=4189
server=subprocess.Popen(['python','-m','http.server',str(port),'--bind','127.0.0.1','--directory',str(root/("out" if os.environ.get("ADMIN_REACT_MIGRATION") else "public"))],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
# tiny valid PNG fixture from code, not a customer image
png=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aL1sAAAAASUVORK5CYII=')
try:
 time.sleep(.6)
 with sync_playwright() as p:
  browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM') or None,args=['--no-sandbox'])
  for w,h in [(1440,900),(1024,768),(390,844)]:
   ctx=browser.new_context(viewport={'width':w,'height':h});page=ctx.new_page();page.set_default_timeout(10000);errors=[];page.on('pageerror',lambda e:errors.append(str(e)));base=f'http://127.0.0.1:{port}/'+(os.environ.get('ADMIN_TEST_ROUTE','admin/') if os.environ.get('ADMIN_REACT_MIGRATION') else 'admin/')
   def state():
    if os.environ.get('ADMIN_REACT_MIGRATION'):
     page.wait_for_selector('[data-react-ready=true]')
     page.wait_for_function("localStorage.getItem('plts.admin.demo.v3') !== null")
    return page.evaluate("JSON.parse(localStorage.getItem('plts.admin.demo.v3'))")
   def view(id):
    f=page.locator('.cms-operational[data-detail="'+id+'"]');f.wait_for();page.evaluate('window.scrollTo(0,0)');b=f.locator('.catalog-card').first.bounding_box()
    if w==1440:
     expect={'x':268,'y':176,'width':1142 if id in ['123','126'] else 565}
     assert all(abs(b[k]-v)<=2 for k,v in expect.items()),(id,b,expect)
     if id not in ['123','126']:
      right=f.locator('.catalog-card').nth(1).bounding_box();assert all(abs(right[k]-v)<=2 for k,v in {'x':853,'y':176,'width':557}.items()),(id,right)
    if w==390:assert all(abs(b[k]-v)<=2 for k,v in {'x':13,'y':218,'width':364}.items()),(id,b)
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),(w,id)
    if os.getenv('QA_SCREENSHOTS') and w in (1440,390):page.screenshot(path=f'/tmp/plts-opcms-{id}-{w}.png',full_page=True)
    return f
   page.goto(base+'#homepage');before=state()
   page.locator('[data-action="site-open-section"]').click();f=view('122')
   f.get_by_label('Headline',exact=True).fill('Fictional homepage headline')
   f.get_by_role('button',name='Choose image',exact=True).first.click();f=view('123')
   assert f.locator('.cms-media-tile').count()>=6
   page.wait_for_function("[...document.querySelectorAll('.cms-media-tile img')].every(i=>i.complete&&i.naturalWidth>0)")
   f.get_by_label('Search files').fill('hero-banner');assert f.locator('.cms-media-tile:visible').count()==1
   f.locator('input[name="selectedMedia"][value="hero-desktop"]').check();f.get_by_role('button',name='Use selected').click()
   f=view('122');assert f.get_by_label('Headline',exact=True).input_value()=='Fictional homepage headline'
   f.get_by_role('button',name='Choose image',exact=True).last.click();f=view('123');f.locator('input[name="selectedMedia"][value="hero-mobile"]').check();f.get_by_role('button',name='Use selected').click()
   f=view('122');assert state()==before
   f.get_by_role('button',name='Save section').click()
   after=state();assert after['siteContent']['sections']['Hero']['image']=='hero-desktop' and after['siteContent']['sections']['Hero']['mobileImage']=='hero-mobile'
   # full page SEO editor and formatting UI
   page.goto(base+'#pages-and-policies');before=state();page.locator('[data-action="site-open-page"]').click();f=view('124')
   f.get_by_label('Page title').fill('Fictional page');f.get_by_label('Meta description').fill('Fictional local preview only');f.locator('[name=body]').fill('QA body')
   assert state()==before
   f.get_by_role('button',name='Save page').click();after=state();assert after['records']['Pages & Policies']['rows'][0][0]=='Fictional page'
   # existing nav editor, preview + local save
   page.goto(base+'#navigation');before=state();page.locator('[data-action="site-edit-link:0"]').click();f=view('125')
   f.get_by_label('Display label').fill('Fictional menu');assert 'Fictional menu' in f.locator('[data-cms-nav-preview]').inner_text()
   f.get_by_label('Show menu item').uncheck();assert state()==before
   f.get_by_role('button',name='Save menu item').click();assert state()['records']['Navigation']['rows'][0][0]=='Fictional menu' and state()['records']['Navigation']['rows'][0][3] is False
   # select image, optimize locally, persist only after explicit upload
   page.goto(base+'#media-library');before=state();page.locator('[data-action="site-open-upload"]').click();f=view('126')
   assert f.locator('button[type=submit]').is_disabled()
   f.locator('input[name=cmsFiles]').set_input_files({'name':'qa-photo.png','mimeType':'image/png','buffer':png})
   f.get_by_role('button',name='Upload 1 file').wait_for();assert state()==before
   f.get_by_role('button',name='Upload 1 file').click()
   after=state();assert len(after['siteContent']['media'])==len(before['siteContent']['media'])+1
   asset=after['siteContent']['media'][-1];assert asset['src'].startswith('data:image/webp;base64,')
   page.locator('[data-action="site-media-detail:'+asset['id']+'"]').click();f=view('127')
   f.get_by_label('Alt text').fill('Fictional test alt');f.get_by_role('button',name='Save details').click()
   assert state()['siteContent']['media'][-1]['alt']=='Fictional test alt'
   page.locator('[data-action="site-media-detail:hero-desktop"]').click();f=view('127')
   assert f.get_by_role('button',name='Delete asset').is_disabled()
   assert 'Homepage / Main banner' in f.inner_text()
   page.goto(base+'#media-library');page.locator('[data-action="site-media-detail:'+asset['id']+'"]').click();f=view('127')
   before=state();f.get_by_role('button',name='Delete asset').click();assert state()==before
   page.locator('#dialog').get_by_role('button',name='Delete asset').click()
   assert not any(m['id']==asset['id'] for m in state()['siteContent']['media'])
   assert not errors,errors
   print(f'PASS {w}: 6 CMS native detail pages; geometry, draft retention, local WebP upload, content/navigation/metadata save and deletion guard',flush=True);ctx.close()
  browser.close()
finally:server.terminate();server.wait()
