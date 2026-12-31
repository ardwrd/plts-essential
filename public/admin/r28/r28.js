import {extraControls} from "./r28-controls.js";
/* R28 supplemental fidelity UI: exact approved vector surfaces + native HTML controls.
 * No backend, cookies, localStorage, form submission or account changes. */
const $=id=>document.getElementById(id);
const cache=new Map();
let manifest,list,active,device='auto',paymentTarget='74',url=null,serial=0,renderedDevice=null;
const edits=new Map();
const DUE=1240000;
let pendingSplit=null,paymentRecord=null;
const modules={overview:'Workspace',orders:'Orders',payments:'Payments',fulfilment:'Fulfilment','returns-and-exchanges':'Returns & Exchanges','point-of-sale':'Point of Sale',products:'Products',brands:'Brands',categories:'Categories',collections:'Collections','size-charts':'Size Charts',inventory:'Inventory','stock-movements':'Stock Movements',locations:'Locations',customers:'Customers','studio-partners':'Studio Partners',vouchers:'Vouchers',campaigns:'Campaigns',homepage:'Homepage','pages-and-policies':'Pages & Policies',navigation:'Navigation','media-library':'Media Library',reports:'Reports',shipping:'Shipping','payment-settings':'Payment Settings','staff-and-roles':'Staff & Roles','store-settings':'Store Settings','activity-log':'Activity Log'};
function option(value,label){const o=document.createElement('option');o.value=value;o.textContent=label;return o}
function message(s){$('notice').textContent=s;}
function goNative(route){location.href='../#'+encodeURIComponent(route);}
function params(){return new URLSearchParams(location.search)}
function updateUrl(id,push=false){const q=params();q.set('state',id);if(device==='auto')q.delete('device');else q.set('device',device);const next='?'+q;if(next!==location.search)history[push?'pushState':'replaceState'](null,'',next);}
async function bundle(name){
 if(cache.has(name))return cache.get(name);
 const result=(async()=>{const res=await fetch(name);if(!res.ok)throw Error("Artwork bundle unavailable");
 const {encoding,data}=await res.json();if(encoding!=='gzip+base64')throw Error('Invalid artwork bundle');
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return JSON.parse(await new Response(stream).text());})();
 cache.set(name,result);try{return await result}catch(e){cache.delete(name);throw e}
}
function changeModule(route,id,push=true){
 $('module').value=route;$('screen').replaceChildren(...list.filter(x=>x.route===route).map(x=>option(x.id,x.id+' · '+x.title+(x.status==='existing'?' (existing)':''))));
 const first=list.find(x=>x.route===route);if(first){$('screen').value=id||first.id;return render($('screen').value,push);}
}
function want(s){
 const requested=device==='auto'?(innerWidth<900?'mobile':innerWidth<=1100?'tablet':'desktop'):device;
 return s.devices.includes(requested)?requested:(s.devices.includes('mobile')?'mobile':s.devices[0]);
}
function field(label){return [...$('controls').querySelectorAll('input')].find(i=>i.getAttribute('aria-label')===label)}
// Accept whole non-negative rupiah, optionally formatted as Indonesian currency.
function parseAmount(raw){const t=String(raw).trim().replace(/^Rp\s*/i,'');if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,00)?$/.test(t))return null;
 const n=Number(t.replace(/,00$/,'').replaceAll('.',''));return Number.isSafeInteger(n)?n:null;}
function amount(label){const el=field(label);return el?parseAmount(el.value):null}
function rupiah(n){return 'Rp '+n.toLocaleString('id-ID')}
function editKey(label){return active.id+':'+label}
function saveEdit(el){if(el.dataset.type!=='password')edits.set(editKey(el.ariaLabel),el.type==='checkbox'?el.checked:el.value);}
function setOutput(key,text){const e=$('controls').querySelector('[data-output="'+key+'"]');if(e)e.textContent=text}
function updateAmounts(){
 if(active.id==='74'){const n=amount('Cash received');setOutput('change',n===null?'—':rupiah(Math.max(n-DUE,0)));
  for(const b of $('controls').querySelectorAll('[data-cash]')){const selected=Number(b.dataset.cash)===n;b.classList.toggle('quick-active',selected);b.setAttribute('aria-pressed',String(selected));}}
 if(active.id==='75'){setOutput('qrisDue',rupiah(pendingSplit?.qris??DUE));const verified=$('controls').querySelector('input[type=checkbox][aria-label^="I verified"]'),confirm=$('controls').querySelector('button[aria-label="Confirm payment"]');if(confirm){confirm.classList.toggle('qr-ready',!!verified?.checked);confirm.textContent='Confirm payment';}}
 if(paymentRecord&&['77','78','79'].includes(active.id)){setOutput('method',paymentRecord.method);setOutput('received',rupiah(paymentRecord.cash));setOutput('paidChange',rupiah(paymentRecord.change));}
 if(active.id==='76'){const c=amount('Cash amount'),q=amount('QRIS amount'),sum=c===null||q===null||!Number.isSafeInteger(c+q)?null:c+q;
  setOutput('allocated',sum===null?'—':rupiah(sum));setOutput('remaining',sum===null?'—':rupiah(DUE-sum));setOutput('cash','Cash received: '+(c===null?'—':rupiah(c)));}
}
function cashValue(n){const el=field('Cash received');if(el){el.value=rupiah(n);el.classList.add('edited');saveEdit(el)}updateAmounts();message('');}
function action(target,button){
 if(target.startsWith('$cash:'))return cashValue(Number(target.split(':')[1]));
 if(active.id==='74'&&target==='77'){const n=amount('Cash received');if(n===null)return message('Enter a valid non-negative whole rupiah amount.');if(n<DUE)return message('Demo cash received is less than the amount due.');paymentRecord={method:'Cash',cash:n,change:n-DUE};}
 if(active.id==='76'&&target==='75'){const c=amount('Cash amount'),q=amount('QRIS amount');if(c===null||q===null||c<=0||q<=0||c+q!==DUE)return message('Demo split amounts must be positive and equal Rp 1.240.000.');pendingSplit={cash:c,qris:q};edits.delete('75:I verified the payment in the merchant app.');}
 if(active.id==='75'&&target==='77'){const verified=$('controls').querySelector('input[type=checkbox][aria-label^="I verified"]');if(verified&&!verified.checked)return message('Please confirm the demo merchant payment verification first.');paymentRecord={method:pendingSplit?'Cash + QRIS':'QRIS',cash:pendingSplit?.cash??0,change:0};}

 if(target.startsWith('@'))return goNative(target.slice(1));
 if(target.startsWith('!'))return message(target.slice(1));
 if(target.startsWith('?')){if(active.id==='73')paymentTarget=target.slice(1);document.querySelectorAll('.overlay.selected,.action.selected').forEach(x=>{x.classList.remove('selected');x.setAttribute('aria-pressed','false')});button.classList.add('selected');button.setAttribute('aria-pressed','true');message('Selected '+button.getAttribute('aria-label'));return}
 if(target==='$payment'){pendingSplit=null;paymentRecord=null;edits.delete('75:I verified the payment in the merchant app.');return open(paymentTarget);}
 if(target==='$show'){const p=[...$('controls').querySelectorAll('input')].filter(i=>i.dataset.type==='password');if(button.classList.contains('overlay')){const top=parseFloat(button.style.top);p.sort((a,b)=>Math.abs(parseFloat(a.style.top)-top)-Math.abs(parseFloat(b.style.top)-top));p.splice(1)}p.forEach(i=>{i.type=i.type==='password'?'text':'password';i.classList.add('edited')});return}
 open(target);
}
function open(id){const s=list.find(x=>x.id===id);if(!s){message('This interface is not available.');return}if(s.status==='existing')return goNative(s.route);changeModule(s.route,id);}
function attach(c,v){
 const el=document.createElement(c.kind==='button'?'button':c.kind==='select'?'select':c.kind==='amount-output'?'output':'input');const [x,y,w,h]=c.box;
 el.style.left=x/v.width*100+'%';el.style.top=y/v.height*100+'%';el.style.width=w/v.width*100+'%';el.style.height=h/v.height*100+'%';el.setAttribute('aria-label',c.label);
 if(c.kind==='button'){
  el.type='button';el.className='overlay';if(active.id==='73'&&c.target.startsWith('?')){el.setAttribute('aria-pressed',String(c.target.slice(1)===paymentTarget));if(c.target.slice(1)===paymentTarget)el.classList.add('selected')}el.addEventListener('click',()=>action(c.target,el));
  if(c.target.startsWith('$cash:')){el.classList.add('cash-quick');el.dataset.cash=c.target.split(':')[1];el.textContent=c.label;}
 }else if(c.kind==='amount-output'){
  el.className='amount-output';el.dataset.output=c.key;if(c.align)el.dataset.align=c.align;el.style.setProperty('--output-font',c.font+'px');el.textContent=c.value;
 }else if(c.kind==='checkbox'){
  el.type='checkbox';el.className='check-overlay';el.checked=edits.get(editKey(c.label))??c.checked;
  el.addEventListener('change',()=>{el.classList.add('edited');saveEdit(el);updateAmounts();message('')});
  if(edits.has(editKey(c.label)))el.classList.add('edited');
 }else if(c.kind==='select'){
  el.className='select-overlay';el.replaceChildren(...c.options.map(o=>option(o,o)));el.value=edits.get(editKey(c.label))??c.value;
  el.addEventListener('change',()=>{el.classList.add('edited');saveEdit(el)});
  if(edits.has(editKey(c.label)))el.classList.add('edited');
 }else{
  el.className='field-overlay';el.type=c.type;el.dataset.type=c.type;el.placeholder=c.placeholder;el.value=edits.get(editKey(c.label))??c.value;el.autocomplete='off';el.spellcheck=false;el.name='preview-'+c.label.replace(/\W+/g,'-');
  if(edits.has(editKey(c.label)))el.classList.add('edited');
  if(['Cash received','Cash amount','QRIS amount'].includes(c.label))el.inputMode='numeric';
  el.addEventListener('input',()=>{el.classList.add('edited');saveEdit(el);updateAmounts();message('')});el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();message('Example field edited — nothing submitted.')}});
 }
 $('controls').append(el);
}
function fallback(s){
 $('actions').replaceChildren();
 for(const [label,target] of Object.entries({...s.actions,'Return to existing module':'@'+s.route})){
  const b=document.createElement('button');b.type='button';b.textContent=label;b.setAttribute('aria-label',label);b.className='action';b.onclick=()=>action(target,b);$('actions').append(b)
 }
 $('fallback').hidden=false;
}
function size(){const v=$('artboard').getBoundingClientRect().width;const w=Number($('artboard').dataset.width||v);$('artboard').style.setProperty('--scale',String(v/w))}
const ro=new ResizeObserver(size);ro.observe($('artboard'));
async function render(id,push=false){
 const s=list.find(x=>x.id===id);if(!s)return;const n=++serial;active=s;updateUrl(id,push);message('');$('error').hidden=true;$('frame').hidden=true;$('existing').hidden=true;$('fallback').hidden=true;
 $('controls').replaceChildren();$('artwork').removeAttribute('src');if(url){URL.revokeObjectURL(url);url=null}
 if(s.status==='existing'){$('existing-title').textContent=s.title;$('existing-link').href='../#'+s.route;$('existing').hidden=false;$('screen-status').textContent='Already implemented · existing native route';return}
 const selected=want(s);renderedDevice=selected;$('screen-status').textContent='Loading '+s.title+'…';
 try{const data=await bundle(s.bundle);if(n!==serial)return;const v=data[id]?.[selected];if(!v)throw Error('Interface version not found');
 // The checked-in vectors are trusted approved artwork, decoded as an image,
 // never injected into the page DOM. User-provided field values never touch it.
 const bytes=new TextEncoder().encode(v.svg);if(crypto.subtle){const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(digest!==v.sha256)throw Error('Approved artwork checksum mismatch')}
 if(n!==serial)return;
 url=URL.createObjectURL(new Blob([bytes],{type:'image/svg+xml'}));$('artwork').src=url;$('artwork').alt=s.title+' · '+selected+' · approved R28 layout';$('artboard').dataset.width=String(v.width);$('artboard').style.setProperty('--aw',v.width+'px');$('artboard').style.setProperty('--ratio',v.width+'/'+v.height);
 const extras=extraControls(v,id);
 for(const c of v.controls.filter(c=>!extras.some(e=>e.kind==='select'&&c.kind==='input'&&(e.label===c.label||(Math.abs(e.box[0]-c.box[0])<3&&Math.abs(e.box[1]-c.box[1])<3)))))attach(c,v);
 for(const c of extras)attach(c,v);
 updateAmounts();
 $('frame').hidden=false;size();fallback(s);$('screen-status').textContent=s.id+' · '+s.title+' · '+selected+' · '+v.width+' × '+v.height+(selected==='mobile'&&innerWidth>=700&&device!=='mobile'?' · compact layout':'');
 }catch(e){if(n!==serial)return;$('error').textContent='Unable to display the approved UI: '+e.message;$('error').hidden=false;$('screen-status').textContent='Preview unavailable'}
}
async function init(){try{
 const res=await fetch('manifest.json');if(!res.ok)throw Error('Manifest unavailable');manifest=await res.json();list=manifest.states;
 const routes=[...new Set(list.map(x=>x.route))];$('module').replaceChildren(...routes.map(r=>option(r,modules[r]||r)));
 const p=params();device=['auto','desktop','tablet','mobile'].includes(p.get('device'))?p.get('device'):'auto';$('device').value=device;
 const start=list.find(s=>s.id===p.get('state'))||list.find(s=>s.route===p.get('module')&&s.status==='supplement')||list.find(s=>s.status==='supplement');
 $('module').onchange=()=>changeModule($('module').value);$('screen').onchange=()=>render($('screen').value,true);$('device').onchange=()=>{device=$('device').value;render(active.id)};
 window.addEventListener('resize',()=>{if(device==='auto'&&active&&active.status==='supplement'&&want(active)!==renderedDevice)render(active.id)});
 window.addEventListener('popstate',()=>{const p=params();device=['auto','desktop','tablet','mobile'].includes(p.get('device'))?p.get('device'):'auto';$('device').value=device;const next=list.find(s=>s.id===p.get('state'))||start;changeModule(next.route,next.id,false);});
 await changeModule(start.route,start.id,false);
 }catch(e){$('error').textContent=e.message;$('error').hidden=false}}
init();
