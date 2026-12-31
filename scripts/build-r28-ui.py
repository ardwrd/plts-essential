#!/usr/bin/env python3
"""Build the approved R28 fidelity UI supplement from the user-owned master folder.
No customer, stock, or payment data is accessed; sample input stays in the page.
Requires Inkscape and Python lxml. The checked-in JSON can be used without regenerating.
"""
import sys, csv, json, base64, gzip, re, os, subprocess, tempfile, concurrent.futures, hashlib
from pathlib import Path
from lxml import etree as E
root=Path(sys.argv[1])
dest=Path(__file__).resolve().parents[1]/'public/admin/r28'
dest.mkdir(exist_ok=True,parents=True)
rows=list(csv.DictReader((root/'04_Documentation/MANIFEST.csv').open()))
# Existing workflows stay linked to the native implementation. Similar but materially
# incomplete states are implemented as supplemental fidelity UI, not a replacement.
existing={
 57:('products','product-full: full editor modal'),
 58:('inventory','stock: quantity adjustment'),
 59:('returns-and-exchanges','return-edit: review request'),
 60:('point-of-sale','posPage: workspace'),
 61:('point-of-sale','posPage: empty cart'),
 64:('point-of-sale','pick: variant selection'),
 96:('orders','order: order summary/detail'),
 97:('orders','online-order: create demo order'),
 99:('payments','payment-demo: payment detail'),
 102:('fulfilment','tracking: tracking editor'),
 103:('returns-and-exchanges','return-new: create return'),
 105:('products','add-product: product creation'),
 122:('homepage','siteHomepage: homepage editor'),
 123:('homepage','site-pick: media picker'),
 124:('pages-and-policies','sitePages: page editor'),
 125:('navigation','site-add-link/site-edit-link: menu editor'),
 126:('media-library','media-upload: actual upload/optimization'),
 127:('media-library','site-media-detail: media details'),
}
# Navigation is explicit, not inferred from click coordinates. Targets that are
# already implemented resolve to their existing Admin route. These are UI-only
# interactions; they never mutate the existing demo's data or send a transaction.
A={
 '60b':{'Proceed to payment':'73','Hold sale':'82','Clear sale':'84','Discount':'71','Voucher':'72','Walk-in customer':'66'},
 '62':{'Current sale':'60b','Held sales':'83','Transaction history':'80','Shift & cash management':'91','Back to admin':'@point-of-sale'},
 '63':{'Find product':'64'},
 '65':{'Choose another size to continue.':'64'},'66':{'Add customer':'67','Select customer':'68','Customer 01':'68','Customer 02':'68'},
 '67':{'Save customer':'68'},'68':{'Edit customer':'67','Use customer':'60b'},'69':{'Remove item':'60b','Save changes':'60b'},
 '70':{'Apply discount':'60b'},'71':{'Apply discount':'60b'},'72':{'Apply':'!Voucher eligibility preview only','Apply voucher':'60b'},
 '73':{'Cash':'?74','QRIS':'?75','Split payment':'?76','Continue':'$payment'},'74':{'Confirm payment':'77','Exact':'$cash:1240000','1.300.000':'$cash:1300000','1.500.000':'$cash:1500000'},
 '75':{'Confirm payment':'77'},'76':{'Verify QRIS':'75'},'77':{'View receipt':'78','Print receipt':'79','New sale':'@point-of-sale'},
 '78':{'Print receipt':'79','New sale':'@point-of-sale'},'79':{'Print receipt':'!Print preview only — no physical printer command','Back':'78'},
 '80':{'PLTS-1087':'81','PLTS-1084':'81','PLTS-1080':'81','PLTS-1077':'81'},'81':{'Refund':'85','Exchange':'86','View receipt':'78','Print receipt':'79'},
 '82':{'Hold sale':'83'},'83':{'Hold & resume':'60b','Resume sale':'60b','Resume':'60b','HOLD-004':'?60b','HOLD-003':'?60b'},'84':{'Void sale':'@point-of-sale'},
 '85':{'Request refund':'!Refund request simulated — no money or stock changed'},'86':{'Confirm exchange':'!Exchange preview — no stock changed'},
 '87':{'Open shift':'60b'},'88':{'Request approval':'91'},'89':{'Record cash in':'91'},'90':{'Record cash out':'91'},'91':{'Review close shift':'88','Cash in':'89','Cash out':'90'},
 '92':{'View sale  ·  2 items  ·  Rp 1.240.000':'60b'},'93':{'Clear search':'@point-of-sale'},'94':{'Retry':'92'},
 '95':{'Apply period':'129'},'98':{'Cancel order':'!Cancellation simulated — no order changed','Keep order':'@orders'},
 '100':{'Check payment status':'!Sandbox only — provider not contacted','Save note':'!Note preview only','Confirm payment':'!Payment verification preview — no funds processed'},
 '101':{'Confirm dispatch':'!Dispatch preview — no shipment or customer notification sent','Save for later':'@fulfilment'},
 '104':{'Complete exchange':'!Exchange preview — no inventory changed','Back to return review':'@returns-and-exchanges'},
 '106':{'Save variant':'!Variant form preview — no inventory changed','Add variant':'!Variant form ready'},'107':{'Add images':'@media-library','Set as primary image':'!Primary image selection preview','Remove selected image':'!Removal preview only','Save images':'!Image changes preview only'},
 '108':{'Choose image':'@media-library','Save brand':'!Brand form preview only'},'109':{'Save category':'!Category form preview only'},
 '110':{'Save collection':'!Collection form preview only'},'111':{'Add size row':'!Size row preview','Save size chart':'!Size chart form preview only'},
 '112':{'Confirm transfer':'113'},'113':{'Done':'@stock-movements'},'114':{'Save location':'!Location form preview only'},
 '115':{'Edit customer':'116'},'116':{'Save customer':'115'},'117':{'Save partner':'!Partner form preview only'},'118':{'Record settlement':'!Settlement preview — no funds or ledger changed'},
 '119':{'Save voucher':'120'},'120':{'Edit voucher':'119'},'121':{'Choose from Media Library':'@media-library','Save campaign':'!Campaign form preview only'},
 '128':{'Apply filters':'129'},'129':{'Export report':'!Report preview — no source data exported'},
 '130':{'Save shipping':'!Shipping form preview only'},'131':{'Test connection':'!Connection preview — no API contacted','Save settings':'!Gateway configuration preview only'},
 '132':{'Send invitation':'!Invitation preview — no email sent','Save staff':'!Staff form preview only'},'133':{'Save role':'!Permission form preview — no roles changed'},
 '134':{'Save settings':'!Store configuration preview only'},'135':{'Close':'@activity-log'},
 '136':{'Forgot password?':'137','Sign in':'!Sign-in UI only — use fictional data; authentication is not connected','Show':'$show'},
 '137':{'Send reset link':'!If eligible, recovery instructions would be sent. No email sent in this preview.','Back to sign in':'136'},
 '138':{'Reset password':'!Password reset preview — no account changed','Back to sign in':'136','Show':'$show'},
 '139':{'Return to dashboard':'@overview','Back to previous page':'@staff-and-roles'},
 '140':{'Discard changes':'@pages-and-policies','Keep editing':'@pages-and-policies'},
}
# Inputs map approved example values to native HTML fields without submitting or retaining information.
F={
 '63':{'Enter or scan code':('Barcode or SKU','text')},'66':{'Search name, email or phone':('Find demo customer','search')},
 '67':{'Enter customer name':('Full name','text'),'08xx xxxx xxxx':('Phone number','tel'),'name@example.com':('Email address','email')},
 '70':{'10':('Discount value','number'),'Store promotion':('Discount reason','text')},'71':{'10':('Discount value','number'),'Store promotion':('Discount reason','text')},
 '72':{'Enter code':('Voucher code','text')},'74':{'Rp 1.300.000':('Cash received','text')},'75':{'Enter reference':('Payment reference','text')},
 '76':{'Rp 500.000':('Cash amount','text'),'Rp 740.000':('QRIS amount','text')},
 '80':{'Search transaction or customer':('Search transaction','search')},
 '82':{'e.g. Customer name':('Reference','text'),'e.g. Customer returning later':('Note','text')},
 '83':{'Search held sales':('Held sales search','search')},
 '84':{'Customer cancelled':('Reason for void','text')},'85':{'Customer return':('Refund reason','text')},'86':{'Size exchange':('Reason for exchange','text')},
 '87':{'Rp 500.000':('Opening cash','text'),'e.g. Opening float counted':('Note','text')},'88':{'Rp 1.480.000':('Counted cash','text'),'Cash count difference':('Discrepancy reason','text')},
 '89':{'Rp 100.000':('Cash in amount','text'),'Additional change float':('Reason','text')},'90':{'Rp 50.000':('Cash out amount','text'),'Store operating expense':('Reason','text')},
 '95':{'07 Dec 2026':('Start date','text'),'13 Dec 2026':('End date','text')},
 '98':{'Customer requested cancellation':('Reason','text'),'Customer no longer needs the item.':('Internal note','text')},
 '100':{'PAY-1087':('Payment reference','text'),'Awaiting provider confirmation.':('Internal note','text')},
 '101':{'JNT-DEMO-1086':('Tracking number','text')},'104':{'Item unworn; tags attached.':('Inspection note','text')},
 '106':{'FLOW-BLK-S':('SKU','text'),'890.000':('Price','text')},'107':{'Flow Leggings - Back':('Image name','text'),'Black Flow Leggings, back view':('Alternative text','text')},
 '108':{'Thumb Toe Indonesia':('Brand name','text'),'thumb-toe':('Page address','text'),'Premium grip socks':('Description','text')},
 '109':{'Sportswear':('Category name','text'),'sportswear':('Page address','text')},
 '110':{'New In':('Collection name','text'),'new-in':('Page address','text'),'Find products':('Find products','search')},
 '112':{'5':('Transfer quantity','number')},'114':{'STORE-01':('Location code','text'),'Store address':('Address','text')},
 '116':{'Nadia Putri':('Full name','text'),'nadia@example.com':('Email','email'),'+62 812 0000 0042':('Phone','tel'),'Prefers size S.':('Internal note','text')},
 '117':{'Pilates Studio A':('Studio name','text'),'studio@example.com':('Email','email'),'15':('Commission percent','number')},
 '118':{'Enter payment reference':('Payment reference','text')},'119':{'MOVE10':('Voucher code','text'),'10':('Discount percent','number'),'1000000':('Minimum spend','number'),'150000':('Maximum discount','number'),'100':('Usage limit','number')},
 '121':{'Year-end sale':('Campaign name','text'),'Move freely, finish strong.':('Headline','text'),'Shop now':('Button label','text')},
 '128':{'01 Dec 2026':('Start date','text'),'31 Dec 2026':('End date','text')},'130':{'Regular delivery':('Service name','text'),'15.000':('Base rate','text')},
 '132':{'Store Staff':('Full name','text'),'staff@example.com':('Email','email')},
 '134':{'PLTS Essential':('Store name','text'),'PT Pesona Pilates Indonesia':('Business entity','text'),'PLTS':('Order prefix','text')},
 '136':{'you@example.com':('Demo email','email'),'Enter password':('Demo password','password')},
 '137':{'you@example.com':('Demo email','email')},'138':{'Enter new password':('Demo password','password'),'Re-enter new password':('Confirm demo password','password')},
}
def route(id):
 n=int(re.match(r'\d+',id).group())
 if 60<=n<=94:return 'point-of-sale'
 if n==95:return 'overview'
 if n in (96,97,98):return 'orders'
 if n in (99,100):return 'payments'
 if n in (101,102):return 'fulfilment'
 if n in (103,104):return 'returns-and-exchanges'
 return {106:'products',107:'products',108:'brands',109:'categories',110:'collections',111:'size-charts',112:'inventory',113:'stock-movements',114:'locations',115:'customers',116:'customers',117:'studio-partners',118:'studio-partners',119:'vouchers',120:'vouchers',121:'campaigns',128:'reports',129:'reports',130:'shipping',131:'payment-settings',132:'staff-and-roles',133:'staff-and-roles',134:'store-settings',135:'activity-log',136:'overview',137:'overview',138:'overview',139:'staff-and-roles',140:'pages-and-policies'}.get(n,'overview')
def txt(e):return ''.join(e.itertext()).strip()
def contains(a,b,pad=1):
 x,y,w,h=a;X,Y,W,H=b
 return X>=x-pad and Y>=y-pad and X+W<=x+w+pad and Y+H<=y+h+pad
def geom(r,tmp):
 p=root/r['SVG'];raw=p.read_bytes();assert hashlib.sha256(raw).hexdigest()==r['SVG SHA256'];t=E.fromstring(raw); w,h=map(float,(t.get('width'),t.get('height')))
 # Keep originals in each compressed asset data file; query a temporary copy to measure controls.
 texts={};rects={};all_nodes=list(t.iter());order={e:i for i,e in enumerate(all_nodes)}
 for i,e in enumerate(all_nodes):
  tag=E.QName(e).localname
  if tag not in ('rect','text'):continue
  k=e.get('id') or f'__r28_{i}';e.set('id',k)
  if tag=='text' and txt(e):texts[k]=e
  if tag=='rect' and not any(E.QName(a).localname in ('defs','clipPath','mask') for a in e.iterancestors()):rects[k]=e
 q=tmp/p.name;q.write_bytes(E.tostring(t))
 proc=subprocess.run(['inkscape',str(q),'--query-all'],capture_output=True,text=True,check=True,env={**os.environ,'XDG_CACHE_HOME':'/tmp/plts-fontcache'})
 boxes={}
 for l in proc.stdout.splitlines():
  a=l.split(',')
  if len(a)==5:
   try:boxes[a[0]]=tuple(map(float,a[1:]))
   except ValueError:pass
 id=r['ID'];actions=A.get(id,{});fields=F.get(id,{})
 # Previous/back and cancel labels map to existing native page unless part of a specific sequence.
 actions={'Back':'@'+route(id),'Cancel':'@'+route(id),'Close':'@'+route(id),**actions}
 controls=[]
 for label,target in actions.items():
  candidates=[(k,e) for k,e in texts.items() if txt(e)==label and k in boxes]
  if not candidates:continue
  # In modal designs the foreground control is placed later in document order.
  k,e=candidates[-1];b=boxes[k]
  if b[0]<0 or b[1]<0 or b[0]+b[2]>w+1 or b[1]+b[3]>h+1:continue
  rect_c=[(boxes[rk],rr) for rk,rr in rects.items() if rk in boxes and order[rr]<order[e] and contains(boxes[rk],b,2) and 18<=boxes[rk][3]<=112 and boxes[rk][2]<=w-8 and boxes[rk][2]>=b[2]]
  hit=min(rect_c,key=lambda c:c[0][2]*c[0][3])[0] if rect_c else (max(0,b[0]-8),max(0,b[1]-8),min(w-b[0]+8,b[2]+16),min(h-b[1]+8,b[3]+16))
  if hit[0]<0 or hit[1]<0 or hit[0]+hit[2]>w+1 or hit[1]+hit[3]>h+1:continue
  if target=='$show':
   for kk,ee in candidates:
    xx,yy,ww,hh=boxes[kk]
    controls.append({'kind':'button','label':label,'target':target,'box':[round(v,2) for v in (xx-8,yy-7,ww+16,hh+14)]})
  else:controls.append({'kind':'button','label':label,'target':target,'box':[round(v,2) for v in hit]})
 for val,(label,typ) in fields.items():
  candidates=[(k,e) for k,e in texts.items() if txt(e)==val and k in boxes]
  for k,e in reversed(candidates):
   b=boxes[k]
   rr=[boxes[rk] for rk,re in rects.items() if rk in boxes and order[re]<order[e] and contains(boxes[rk],b,1) and 27<=boxes[rk][3]<=90 and boxes[rk][2]>=max(b[2]+6,42) and boxes[rk][2]<w-7 and re.get('fill') in ('#FFFFFF','#fff','white')]
   if not rr:continue
   hit=min(rr,key=lambda c:c[2]*c[3])
   # Do not make unscrolled or clipped background controls editable.
   if not contains((0,0,w,h),hit):continue
   if typ=='password':hit=(hit[0],hit[1],hit[2]-60,hit[3])
   controls.append({'kind':'input','label':label,'value':val if not val.startswith(('Enter ','e.g.','Re-enter')) and typ!='password' else '', 'placeholder':val,'type':typ,'box':[round(v,2) for v in hit]});break
 # Block rare overlaps between controls on the same state. The native fallback toolbar exposes all actions.
 dedup=[]
 for c in controls:
  if c['kind']=='button' and any(d['kind']=='button' and d['box']==c['box'] for d in dedup):continue
  dedup.append(c)
 return {'id':id,'device':r['Device'].lower(),'width':int(w),'height':int(h),'sha256':r['SVG SHA256'],'svg':raw.decode(),'controls':dedup}
covered=[]; items={}
for r in rows:
 id=r['ID'];slug=Path(r['SVG']).stem.split('_')[1]
 if id not in items:items[id]={'id':id,'slug':slug,'title':slug.replace('-',' ').title(),'route':route(id),'devices':[],'status':'existing' if id.isdigit() and int(id) in existing else 'supplement'}
 items[id]['devices'].append(r['Device'].lower())
 if id.isdigit() and int(id) in existing:
  path,evidence=existing[int(id)];items[id].update(route=path,evidence=evidence)
 else:covered.append(r)
with tempfile.TemporaryDirectory() as d:
 with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:variants=list(pool.map(lambda r:geom(r,Path(d)),covered))
# Group assets by screen number, in small self-contained bundles to avoid transferring each
# SVG on its own. gzip preserves the approved UTF-8 SVG exactly; content hashes included.
byid={}
for v in variants:byid.setdefault(v['id'],{})[v['device']]=v
groups=[];group={};size=0
for id,vs in byid.items():
 group[id]=vs
 if len(group)>=5:groups.append(group);group={}
if group:groups.append(group)
for i,g in enumerate(groups):
 name=f'artwork-{i:02}.json'
 raw=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode()
 (dest/name).write_text(json.dumps({'encoding':'gzip+base64','data':base64.b64encode(gzip.compress(raw,mtime=0)).decode()},separators=(',',':')))
 for id in g:items[id]['bundle']=name;items[id]['actions']=A.get(id,{})
manifest={'revision':'R28','source':'PLTS_Admin_POS_Master.zip','baseCommit':'6047a4e1ec623577209eac812214a757c852b117','states':list(items.values())}
(dest/'manifest.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False))
print('Total states',len(items),'existing',sum(x['status']=='existing' for x in items.values()),'new states',len(byid),'new device variants',len(variants),'bundles',len(groups),'native controls',sum(len(v['controls']) for v in variants))
