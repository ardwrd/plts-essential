// Supplemental native controls, measured against unchanged approved vector geometry.
// All choices and edits are fictional, in-memory review data.
const alternatives={
 'Color':['Black','Ivory','Charcoal','Navy'],'Size':['XS','S','M','L','XL'],'Status':['Active','Draft','Inactive'],
 'Variant':['Black / S','Black / M','Black / L','Black / XL'],
 'Visibility':['Published','Hidden','Draft'],'Brand':['All brands','PLTS Essential','Thumb Toe'],
 'Category':['Sportswear','Props','Socks','Equipment'],'Parent category':['None','Sportswear','Props','Socks','Equipment'],
 'Measurement unit':['Centimeters (cm)','Inches (in)'],'Location type':['Retail store','Warehouse','Studio'],
 'Account status':['Active','Inactive','Invitation pending'],'Employment status':['Active','Inactive'],
 'Arrangement':['Consignment','Buyout'],'Settlement cycle':['Monthly','Weekly'],'Stock location':['Studio stock','Main warehouse'],
 'Partner status':['Active','Inactive'],'Location':['All locations','Main store','Main warehouse','Studio stock'],
 'From location':['Main warehouse','Main Store','Studio stock'],'To location':['Main Store','Main warehouse','Studio stock'],
 'Origin location':['Main warehouse','Main Store'],'Default inventory location':['Main warehouse','Main Store'],
 'Product':['Flow Leggings','Woody Grip Socks'],'Replacement product':['Flow Leggings','Sculpt Leggings'],
 'Replacement variant':['Black / M — In stock','Black / L — In stock'],
 'Discount type':['Percentage','Fixed amount'],'Eligible channel':['Online store','Point of sale','All channels'],
 'Reason *':['Store promotion','Customer service','Other'],'Reason':['Customer requested cancellation','Out of stock','Other'],
 'Reason for void':['Customer cancelled','Incorrect item','Other'],'Refund reason':['Customer return','Defective item','Other'],
 'Reason for exchange':['Size exchange','Color exchange','Other'],'Refund method':['Cash (original payment)','Original payment method'],
 'Courier':['Standard delivery','Express delivery'],'Paper width':['80 mm thermal receipt','58 mm thermal receipt'],
 'Destination zone':['Indonesia','Local delivery'],'Provider':['Manual courier','Midtrans'],'Rate calculation':['Flat rate','By weight'],
 'Service status':['Active','Inactive'],'Tracking':['Manual tracking number','No tracking'],
 'Environment':['Sandbox','Live (preview only)'],'Role':['POS Cashier','Store Manager','Stock Staff'],
 'Access scope':['Assigned location only','All locations'],'Stock availability':['Available stock by location','All locations'],
 'Store currency':['IDR – Indonesian Rupiah','USD – US Dollar'],'Time zone':['Asia/Jakarta (WIB)','Asia/Makassar (WITA)','Asia/Jayapura (WIT)'],
 'Button destination':['Best Deals','New In','Shop All'],'Linked voucher':['MOVE10','None'],'Placement':['Best Deals','Homepage'],
 'Group by':['Sales channel','Product','Location'],'Order status':['Paid and completed','All statuses'],
 'Period':['This month','Last month','This week','Custom period'],'Report type':['Sales report','Inventory report'],
 'Sales channel':['All channels','Online store','Point of sale'],
};
const tag=e=>e?.localName;
const val=e=>e?.textContent?.trim()||'';
const num=(e,k)=>Number(e.getAttribute(k));
const box=e=>['x','y','width','height'].map(k=>num(e,k));
function clean(e){for(let p=e;p&&p.localName!=='svg';p=p.parentElement){if(p.hasAttribute('transform')||p.hasAttribute('clip-path')||['defs','mask','clipPath'].includes(p.localName))return false;}return true}
function valid(b,v){return b.every(Number.isFinite)&&b[0]>=0&&b[1]>=0&&b[2]>0&&b[3]>0&&b[0]+b[2]<=v.width+1&&b[1]+b[3]<=v.height+1}
export function extraControls(v,id){
 const svg=new DOMParser().parseFromString(v.svg,'image/svg+xml'),out=[];
 // Screen 140 is a modal over a disabled editor, not an editable background.
 if(id==='140')return out;
 for(const arrow of svg.querySelectorAll('svg[data-fa-icon="angle-down"]')){
  const t=arrow.previousElementSibling,r=t?.previousElementSibling,l=r?.previousElementSibling;
  if(tag(t)!=='text'||tag(r)!=='rect'||tag(l)!=='text'||!clean(r))continue;
  const label=val(l),value=val(t),b=box(r);if(!label||!value||b[3]<25||!valid(b,v)||!alternatives[label])continue;
  let opts=alternatives[label];
  if(id==='131'&&label==='Provider')opts=['Midtrans']; // never suggest a configured live gateway
  if(id==='112'&&label==='Variant')opts=['Black / S · FLOW-BLK-S','Black / M · FLOW-BLK-M','Black / L · FLOW-BLK-L'];
  if(id==='130'&&label==='Provider')opts=['Manual courier','Other courier'];
  out.push({kind:'select',label,value,options:[...new Set([value,...opts])],box:b});
 }
 const checks=[...svg.querySelectorAll('rect')].filter(r=>['14','16','18'].includes(r.getAttribute('width'))&&r.getAttribute('width')===r.getAttribute('height')&&['2','3'].includes(r.getAttribute('rx'))&&clean(r)&&valid(box(r),v));
 const columns=[...new Set(checks.map(r=>num(r,'x')))].sort((a,b)=>a-b);
 for(const r of checks){
  const b=box(r);let label='';
  if(id==='133'&&columns.length===3){
   let p=r.previousElementSibling;while(p&&!(tag(p)==='text'&&val(p)))p=p.previousElementSibling;
   if(p)label=val(p)+' · '+['View','Edit','Approve'][columns.indexOf(b[0])];
  }else{
   let p=r.nextElementSibling;
   for(let i=0;i<6&&p;i++,p=p.nextElementSibling){
    if(tag(p)==='text'&&val(p)&&Math.abs(num(p,'y')-(b[1]+b[3]/2))<18&&num(p,'x')>b[0]+b[2]){label=val(p);break}
    if(tag(p)==='rect'&&num(p,'y')>b[1]+24)break;
   }
  }
  if(label)out.push({kind:'checkbox',label,checked:r.getAttribute('fill')==='#1F1F1F',box:b});
 }
 // Dynamic values replace only the value area; original SVG bytes stay untouched.
 if(id==='74'||id==='76'){
  const texts=[...svg.querySelectorAll('text')];
  for(const [label,key] of (id==='74'?[['Change due','change']]:[['Allocated total','allocated'],['Remaining to allocate','remaining']])){
   const t=texts.find(t=>val(t)===label),n=t?.nextElementSibling;
   if(tag(n)!=='text'||!val(n).startsWith('Rp '))continue;
   const x=num(n,'x'),y=num(n,'y'),font=num(n,'font-size'),b=[x-132,y-font-4,134,font+11];
   if(valid(b,v))out.push({kind:'amount-output',label,key,value:val(n),font,box:b});
  }
  if(id==='76'){
   const n=texts.find(t=>val(t).startsWith('Cash received: Rp '));
   if(n){const x=num(n,'x'),y=num(n,'y'),font=num(n,'font-size'),b=[x-1,y-font-3,242,font+10];if(valid(b,v))out.push({kind:'amount-output',label:'Cash received preview',key:'cash',value:val(n),font,box:b});}
  }
 }
 // Reflect the actual simulated tender in success and receipt states.
 if(['75','77','78','79'].includes(id)){
  const texts=[...svg.querySelectorAll('text')];
  const entries=id==='75'?[['Amount due','qrisDue']]:[['Payment method','method'],['Cash received','received'],['Change due','paidChange'],['Change','paidChange']];
  for(const [label,key] of entries){
   const t=texts.filter(t=>val(t)===label).at(-1),n=t?.nextElementSibling;
   if(tag(n)!=='text'||!val(n))continue;
   const x=num(n,'x'),y=num(n,'y'),font=num(n,'font-size'),start=n.getAttribute('text-anchor')!=='end';
   const b=[start?x-1:x-132,y-font-4,start?192:134,font+11];
   if(valid(b,v))out.push({kind:'amount-output',label,key,value:val(n),font,align:start?'start':'end',box:b});
  }
 }
 return out;
}
