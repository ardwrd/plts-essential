/* R28 supplemental fidelity UI: exact approved vector surfaces + native HTML controls.
 * No backend, cookies, localStorage, form submission or account changes. */
const $=id=>document.getElementById(id);
const cache=new Map();
let manifest,list,active,device='auto',paymentTarget='74',url=null,serial=0;
const modules={overview:'Workspace',orders:'Orders',payments:'Payments',fulfilment:'Fulfilment','returns-and-exchanges':'Returns & Exchanges','point-of-sale':'Point of Sale',products:'Products',brands:'Brands',categories:'Categories',collections:'Collections','size-charts':'Size Charts',inventory:'Inventory','stock-movements':'Stock Movements',locations:'Locations',customers:'Customers','studio-partners':'Studio Partners',vouchers:'Vouchers',campaigns:'Campaigns',homepage:'Homepage','pages-and-policies':'Pages & Policies',navigation:'Navigation','media-library':'Media Library',reports:'Reports',shipping:'Shipping','payment-settings':'Payment Settings','staff-and-roles':'Staff & Roles','store-settings':'Store Settings','activity-log':'Activity Log'};
function option(value,label){const o=document.createElement('option');o.value=value;o.textContent=label;return o}
function message(s){$('notice').textContent=s;}
function goNative(route){location.href='../#'+encodeURIComponent(route);}
function params(){return new URLSearchParams(location.search)}
function updateUrl(id){const q=params();q.set('state',id);if(device==='auto')q.delete('device');else q.set('device',device);history.replaceState(null,'','?'+q);}
async function bundle(name){
 if(cache.has(name))return cache.get(name);
 const result=(async()=>{const res=await fetch(name);if(!res.ok)throw Error("Artwork bundle unavailable");
 const {encoding,data}=await res.json();if(encoding!=='gzip+base64')throw Error('Invalid artwork bundle');
 const bytes=Uint8Array.from(atob(data),c=>c.charCodeAt(0));
 const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return JSON.parse(await new Response(stream).text());})();
 cache.set(name,result);try{return await result}catch(e){cache.delete(name);throw e}
}
function changeModule(route,id){
 $('module').value=route;$('screen').replaceChildren(...list.filter(x=>x.route===route).map(x=>option(x.id,x.id+' · '+x.title+(x.status==='existing'?' (existing)':''))));
 const first=list.find(x=>x.route===route);if(first){$('screen').value=id||first.id;return render($('screen').value);}
}
function want(s){
 const requested=device==='auto'?(innerWidth<=700?'mobile':innerWidth<=1100?'tablet':'desktop'):device;
 return s.devices.includes(requested)?requested:(requested==='tablet'&&s.devices.includes('desktop')?'desktop':s.devices.includes('mobile')?'mobile':s.devices[0]);
}
function amount(label){const el=[...$('controls').querySelectorAll('input')].find(i=>i.getAttribute('aria-label')===label);return el?Number(el.value.replace(/[^0-9]/g,'')):0}
function rupiah(n){return 'Rp '+n.toLocaleString('id-ID')}
function cashValue(n){let el=[...$('controls').querySelectorAll('input')].find(i=>i.getAttribute('aria-label')==='Cash received');if(el){el.value=rupiah(n);el.classList.add('edited')}message('Preview change due: '+rupiah(Math.max(n-1240000,0)))}
function action(target,button){
 if(target.startsWith('$cash:'))return cashValue(Number(target.split(':')[1]));
 if(active.id==='74'&&target==='77'&&amount('Cash received')<1240000)return message('Demo cash received is less than the amount due.');
 if(active.id==='76'&&target==='75'&&amount('Cash amount')+amount('QRIS amount')!==1240000)return message('Demo split amounts must equal Rp 1.240.000.');

 if(target.startsWith('@'))return goNative(target.slice(1));
 if(target.startsWith('!'))return message(target.slice(1));
 if(target.startsWith('?')){paymentTarget=target.slice(1);document.querySelectorAll('.overlay.selected,.action.selected').forEach(x=>x.classList.remove('selected'));button.classList.add('selected');message('Selected '+button.getAttribute('aria-label'));return}
 if(target==='$payment')return open(paymentTarget);
 if(target==='$show'){const p=[...$('controls').querySelectorAll('input')].filter(i=>i.dataset.type==='password');if(button.classList.contains('overlay')){const top=parseFloat(button.style.top);p.sort((a,b)=>Math.abs(parseFloat(a.style.top)-top)-Math.abs(parseFloat(b.style.top)-top));p.splice(1)}p.forEach(i=>{i.type=i.type==='password'?'text':'password';i.classList.add('edited')});return}
 open(target);
}
function open(id){const s=list.find(x=>x.id===id);if(!s){message('This interface is not available.');return}if(s.status==='existing')return goNative(s.route);changeModule(s.route,id);}
function attach(c,v){
 const el=document.createElement(c.kind==='button'?'button':'input'); const [x,y,w,h]=c.box;
 el.style.left=x/v.width*100+'%';el.style.top=y/v.height*100+'%';el.style.width=w/v.width*100+'%';el.style.height=h/v.height*100+'%';el.setAttribute('aria-label',c.label);
 if(c.kind==='button'){el.type='button';el.className='overlay';el.addEventListener('click',()=>action(c.target,el))}
 else{el.className='field-overlay';el.type=c.type;el.dataset.type=c.type;el.placeholder=c.placeholder;el.value=c.value;el.autocomplete='off';el.spellcheck=false;el.name='preview-'+c.label.replace(/\W+/g,'-');el.addEventListener('input',()=>el.classList.add('edited'));el.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();message('Example field edited — nothing submitted.')}});}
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
async function render(id){
 const s=list.find(x=>x.id===id);if(!s)return;const n=++serial;active=s;updateUrl(id);message('');$('error').hidden=true;$('frame').hidden=true;$('existing').hidden=true;$('fallback').hidden=true;
 $('controls').replaceChildren();$('artwork').removeAttribute('src');if(url){URL.revokeObjectURL(url);url=null}
 if(s.status==='existing'){$('existing-title').textContent=s.title;$('existing-link').href='../#'+s.route;$('existing').hidden=false;$('screen-status').textContent='Already implemented · existing native route';return}
 const selected=want(s);$('screen-status').textContent='Loading '+s.title+'…';
 try{const data=await bundle(s.bundle);if(n!==serial)return;const v=data[id]?.[selected];if(!v)throw Error('Interface version not found');
 // The checked-in vectors are trusted approved artwork, decoded as an image,
 // never injected into the page DOM. User-provided field values never touch it.
 const bytes=new TextEncoder().encode(v.svg);if(crypto.subtle){const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(digest!==v.sha256)throw Error('Approved artwork checksum mismatch')}
 if(n!==serial)return;
 url=URL.createObjectURL(new Blob([bytes],{type:'image/svg+xml'}));$('artwork').src=url;$('artwork').alt=s.title+' · '+selected+' · approved R28 layout';$('artboard').dataset.width=String(v.width);$('artboard').style.setProperty('--aw',v.width+'px');$('artboard').style.setProperty('--ratio',v.width+'/'+v.height);
 for(const c of v.controls)attach(c,v);
 $('frame').hidden=false;size();fallback(s);$('screen-status').textContent=s.id+' · '+s.title+' · '+selected+' · '+v.width+' × '+v.height;
 }catch(e){if(n!==serial)return;$('error').textContent='Unable to display the approved UI: '+e.message;$('error').hidden=false;$('screen-status').textContent='Preview unavailable'}
}
async function init(){try{
 const res=await fetch('manifest.json');if(!res.ok)throw Error('Manifest unavailable');manifest=await res.json();list=manifest.states;
 const routes=[...new Set(list.map(x=>x.route))];$('module').replaceChildren(...routes.map(r=>option(r,modules[r]||r)));
 const p=params();device=['auto','desktop','tablet','mobile'].includes(p.get('device'))?p.get('device'):'auto';$('device').value=device;
 const start=list.find(s=>s.id===p.get('state'))||list.find(s=>s.route===p.get('module')&&s.status==='supplement')||list.find(s=>s.status==='supplement');
 $('module').onchange=()=>changeModule($('module').value);$('screen').onchange=()=>render($('screen').value);$('device').onchange=()=>{device=$('device').value;render(active.id)};
 let previous=innerWidth;window.addEventListener('resize',()=>{if(device==='auto'&&active&&((previous<=700)!==(innerWidth<=700)||(previous<=1100)!==(innerWidth<=1100)))render(active.id);previous=innerWidth});
 await changeModule(start.route,start.id);
 }catch(e){$('error').textContent=e.message;$('error').hidden=false}}
init();
