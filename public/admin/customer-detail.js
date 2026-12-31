// Customer and Marketing R28 detail UI. No consent, payment, or promotion changes are persisted.
Object.assign(detailSpecs,{
115:['Customers','Customer profile','Review customer details and purchase history.'],
116:['Customers','Customer editor','Manage customer contact and preferences.'],
117:['Studio Partners','Studio partner editor','Manage partner arrangements and contact details.'],
118:['Studio Partners','Consignment & settlement','Review consigned stock and partner settlement.'],
119:['Vouchers','Voucher editor','Configure discount rules and voucher availability.'],
120:['Vouchers','Voucher usage detail','Track redemptions and discount performance.'],
121:['Campaigns','Campaign editor','Manage campaign content and publishing schedule.']
});
const customerIds=new Set(['115','116','117','118','119','120','121']);
for(const id of customerIds)catalogIds.add(id);
function customerDetailPage(d){
 const [module,title,sub]=detailSpecs[d.id],rec=records[module]?.rows?.[Number(d.ref)],v=vouchers[Number(d.ref)],os=orders.filter(o=>o.customer===d.ref),paid=os.filter(o=>o.payment==='Paid'),names=[...new Set(orders.map(o=>o.customer))],customerId='CUS-'+String(names.indexOf(d.ref)+1).padStart(4,'0');
 let left='',right='',action='',readOnly=false;
 if(d.id==='115'&&os.length){
  left=cCard('Customer information','Customer account',dRow('Customer name',esc(d.ref))+dRow('Customer ID',esc(customerId)+' (demo)')+dRow('Email','Not recorded')+dRow('Phone','Not recorded')+dRow('Status',status('Active'))+dRow('Member since','Not recorded'));
  right=cCard('Purchase history','Online and in-store activity',dRow('Total paid sales',money(paid.reduce((n,o)=>n+total(o),0)),'detail-total')+'<p class="catalog-sub">'+paid.length+' paid purchases</p>'+paid.slice(0,5).map(o=>dRow('#'+o.id+' · '+dated(o.date),money(total(o)))).join('')+dRow('Last order',esc(os[0].date)));action='Edit customer';readOnly=true;
 }else if(d.id==='116'&&os.length){
  left=cCard('Personal information','Customer details',dField('Full name','name',d.ref)+dField('Email address','email','','email')+dField('Phone number','phone','','tel')+cSelect('Account status','status',['Active','Inactive'],'Active'));
  right=cCard('Preferences','Customer communication',cSelect('Email marketing','emailConsent',['Not opted in','Opted in by customer'],'Not opted in')+cSelect('WhatsApp marketing','waConsent',['Not opted in','Opted in by customer'],'Not opted in')+dNote('Internal note','note','')+dCallout('Marketing consent is optional. Order updates are sent separately.'));action='Save customer';
 }else if(d.id==='117'&&rec){
  left=cCard('Partner information','Studio details',dField('Studio name','name',rec[0])+dField('Contact person','contact','')+dField('Email address','email','','email')+cSelect('Partner status','status',['Active','Pending','Inactive'],rec[3])+cSelect('Stock location','location',records.Locations.rows.map(r=>r[0]),'Studio stock'));
  right=cCard('Commercial arrangement','Configure partner terms',cSelect('Arrangement','arrangement',['Consignment','Reseller'],rec[1])+dField('Commission (%)','commission','','number','min="0" max="100"')+cSelect('Settlement cycle','cycle',['Monthly','On purchase'],rec[2])+dField('Agreement end date','endDate','','date')+dCallout('Commission and settlement terms follow the signed partner agreement.'));action='Save partner';
 }else if(d.id==='118'&&rec){
  left=cCard('Consignment activity',rec[0]+' · December 2026 (illustrative)',dRow('Woody Grip Socks · 10 supplied','2 sold')+dRow('Sapphire Grip Socks · 6 supplied','2 sold')+dRow('Units supplied','16')+dRow('Units sold','4')+dRow('Units remaining','12')+dRow('Settlement status',status('Outstanding')));
  right=cCard('Settlement summary','SET-0024 · illustrative data',dRow('Gross sales',money(1400000))+dRow('Partner commission (15%)',money(210000))+dRow('Net payable to PLTS',money(1190000),'detail-total')+dField('Settlement reference','reference','','text','required placeholder="Enter payment reference"')+dCheck('verified','Confirm receipt of funds')+dCallout('Record payment only after funds have been received and verified. This is a UI example.'));action='Record settlement';
 }else if(d.id==='119'&&v){
  left=cCard('Voucher information','Discount configuration',dField('Voucher code','code',v.code)+cSelect('Discount type','type',['Percentage','Fixed amount'],v.discount<=100?'Percentage':'Fixed amount')+dField('Discount value','discount',v.discount,'number','min="1"')+dField('Minimum spend (IDR)','minimum',v.min,'number','min="0"')+dField('Maximum discount (IDR)','maximum','','number','min="0"'));
  right=cCard('Eligibility & schedule','Control when the voucher can be used',cSelect('Eligible channel','channel',['Online store','POS','All channels'],'Online store')+dField('Start date','start','','date')+dField('End date','end','','date')+dField('Usage limit','limit','','number','min="1"')+dCheck('one','One use per customer')+dCheck('active','Active voucher',v.active));action='Save voucher';
 }else if(d.id==='120'&&v){
  left=cCard('Voucher performance',v.code+' · illustrative usage',dRow('Redemptions','12 / 100')+'<progress class="usage-progress" value="12" max="100"></progress><p class="catalog-sub">88 uses remaining · sample data</p>'+dRow('Status',status(v.active?'Active':'Inactive'))+dRow('Discount type',v.discount<=100?v.discount+'%':money(v.discount))+dRow('Eligible channel','Online store')+dRow('Total discounts',money(1440000),'detail-total'));
  right=cCard('Recent redemptions','Completed orders only (illustrative)',dRow('#PLTS-1090 · Sample customer',money(124000))+dRow('#PLTS-1089 · Sample customer',money(120000))+dRow('#PLTS-1088 · Sample customer',money(110000))+dCallout('Cancelled and failed orders are excluded from completed usage.'));action='Done';readOnly=true;
 }else if(d.id==='121'&&rec){
  left=cCard('Campaign information','Storefront promotion',dField('Campaign name','name',rec[0])+cSelect('Placement','placement',['Homepage','Best Deals','New In','Collections'],rec[1])+cSelect('Brand','brand',records.Brands.rows.map(r=>r[0]),'PLTS Essential')+dField('Start date','start','','date')+dField('End date','end','','date'));
  right=cCard('Content & visibility','Campaign presentation',dField('Headline','headline','')+dField('Button label','buttonLabel','Shop now')+cSelect('Button destination','destination',['Best Deals','New In','Collections','Shop'],'Best Deals')+cSelect('Campaign banner','banner',['Choose from Media Library',...(siteContent.media||[]).map(x=>String(x.name||x.title||'Media item'))],'Choose from Media Library')+cSelect('Linked voucher','voucher',['None',...vouchers.map(x=>x.code)],'None')+cSelect('Status','status',['Draft','Active','Hidden'],rec[3]));action='Save campaign';
 }else {left=cCard('Record unavailable','Select another demo record.','');right=cCard('Return','No data was changed.','');action='Done';readOnly=true;}
 const footer=readOnly?(action==='Edit customer'?'<button type="button" class="btn primary" data-detail-open="116" data-ref="'+esc(d.ref)+'">Edit customer</button>':'<button type="button" class="btn primary" data-detail-action="back">Done</button>'):'<button type="button" class="btn" data-detail-action="back">Cancel</button><button type="submit" class="btn primary" '+(d.id==='118'?'disabled':'')+'>'+esc(action)+'</button>';
 return '<form class="admin-detail catalog-detail customer-detail" data-detail="'+d.id+'" data-ref="'+esc(d.ref)+'"><header class="detail-head"><div><h1 tabindex="-1">'+esc(title)+'</h1><p>'+esc(sub)+'</p></div><button type="button" class="btn detail-back" data-detail-action="back">'+I('arrow')+' Back</button></header><div class="catalog-grid">'+left+right+'</div><div class="catalog-footer">'+footer+'</div><p class="detail-preview" role="status">UI preview · No real data changes, consent updates or payments.</p></form>';
}
function customerDetailSync(f){
 if(f.dataset.detail==='118')f.querySelector('button[type=submit]').disabled=!f.elements.verified.checked||!f.elements.reference.value.trim();
 if(['119','121'].includes(f.dataset.detail)){const start=f.elements.start,end=f.elements.end;if(start&&end)end.setCustomValidity(start.value&&end.value&&start.value>end.value?'End date must follow start date.':'');}
}
document.addEventListener('input',e=>{const f=e.target.closest('.customer-detail');if(f)customerDetailSync(f)});
document.addEventListener('change',e=>{const f=e.target.closest('.customer-detail');if(f)customerDetailSync(f)});
