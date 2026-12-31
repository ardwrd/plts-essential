// R28 operational Workspace equivalents: native full pages over the existing browser demo.
Object.assign(detailSpecs,{
 96:['Orders','Order detail','Review order information, payment and fulfilment.'],
 97:['Orders','Create order','Record an order and arrange customer payment.'],
 99:['Payments','Payment detail','Review payment information and transaction history.'],
 102:['Fulfilment','Shipment tracking','Review and update delivery progress.'],
 103:['Returns & Exchanges','Create return request','Record the items and requested resolution.']
});
const workspaceExistingIds=new Set(['96','97','99','102','103']);
function wsOpen(id,ref=''){
 const module=detailSpecs[id]?.[0];if(!module)return;
 if(page!==module)go(module);
 detailOpen(String(id),ref);
}
function wsButton(action,label,primary=false){return '<button type="button" class="btn '+(primary?'primary':'')+'" data-ws-action="'+esc(action)+'">'+esc(label)+'</button>'}
function wsLink(id,ref,label){return '<button type="button" class="btn full" data-ws-action="navigate" data-state="'+id+'" data-ref="'+esc(ref)+'">'+esc(label)+'</button>'}
function wsSelect(label,name,options,val){return '<label class="detail-field">'+esc(label)+'<select name="'+esc(name)+'" aria-label="'+esc(label)+'" required>'+options.map(x=>{const [id,t]=Array.isArray(x)?x:[x,x];return '<option value="'+esc(id)+'" '+(String(id)===String(val)?'selected':'')+'>'+esc(t)+'</option>'}).join('')+'</select></label>'}
function wsSummary(o){const gross=o.lines.reduce((n,l)=>n+(l.price??pOf(vOf(l.vid).pid).price)*l.qty,0);return dRow('Subtotal',money(gross))+dRow('Shipping',money(Number(o.shipping||0)))+dRow('Discount',money(Number(o.discount||0)))+(o.posRefundTotal?dRow('Refund',money(o.posRefundTotal)):'')+dRow('Total',money(total(o)),'detail-total')}
function wsTimeline(entries){return '<div class="ws-timeline">'+entries.map(([title,when])=>'<div><i></i><div><strong>'+esc(title)+'</strong><small>'+esc(when)+'</small></div></div>').join('')+'</div>'}
function wsOrderTimeline(o){const d=dated(o.date)+' 2026 · demo record';return wsTimeline([...(o.status!=='Pending'?[[o.status==='Completed'?'Order completed':o.status==='Shipped'?'Shipment recorded':'Order processing',o.demoTrackingDate||d]]:[]),...(o.payment==='Paid'?[['Payment confirmed',o.demoPaidDate||d]]:[]),['Order received',d]])}
function wsLabel(t){return '<p class="detail-copy">'+esc(t)+'</p>'}
function wsShippingOptions(){return records.Shipping.rows.filter(x=>x[2]==='Active'&&Number.isFinite(Number(x[1]))&&Number(x[1])>=0).map(x=>[x[0],x[0]+' · '+money(Number(x[1]))])}
function wsShippingRate(service){return Number(records.Shipping.rows.find(x=>x[0]===service&&x[2]==='Active')?.[1]||0)}
function wsItemRows(lines,remove=false){return lines.map((l,i)=>dProduct(l)+(remove?'<div class="ws-line-tools">'+wsButton('remove-line:'+i,'Remove')+'</div>':'')).join('')}
function wsPage(d){
 const [module,title,subtitle]=detailSpecs[d.id];let left='',right='',o=orders.find(x=>x.id===d.ref);
 if(d.id==='96'&&o){
  left=dCard('#'+o.id,dRow('Customer',esc(o.customer))+dRow('Channel',o.channel==='Online'?'Online store':'Offline / POS')+dRow('Order date',esc(dated(o.date)+' 2026'))+dRow('Payment',status(o.payment))+dRow('Fulfilment',status(o.status)))+
   dCard('Items',wsItemRows(o.lines)+wsSummary(o))+dCard('Order activity',wsOrderTimeline(o));
  right=dCard('Delivery',dRow('Recipient',esc(o.customer))+wsLabel(o.deliveryAddress||'No delivery address recorded in this demo.')+dRow('Service',esc(o.shippingService|| (o.channel==='Online'?'Standard delivery':'In-store sale')))+dRow('Tracking',esc(o.tracking||'Not assigned'))+wsLink(102,o.id,'Manage fulfilment'))+dCard('Payment',dRow('Method',esc(o.method||'Not recorded'))+dRow('Status',status(o.payment))+dRow('Amount',money(total(o)))+wsLink(99,o.id,'View payment'));
 } else if(d.id==='97'){
  const available=variants.filter(v=>v.stock>0),opts=available.map(v=>[v.id,pOf(v.pid).name+' · '+v.color+' / '+v.size+' · '+v.stock+' available']),ship=wsShippingOptions();
  left=dCard('Customer & delivery',dField('Customer','customer','Guest customer','text','required')+dField('Delivery address','deliveryAddress','','text','placeholder="Fictional delivery address"')+wsSelect('Shipping service','shippingService',[['','Not assigned · Rp0'],...ship],ship[0]?.[0]||''))+
   dCard('Items','<div data-ws-lines><p class="detail-copy">No items added yet.</p></div><div class="ws-add-product">'+wsSelect('Add product','vid',opts,opts[0]?.[0])+dField('Quantity','qty',1,'number','min="1" step="1"')+wsButton('add-line','Add product')+'</div>'+wsLabel('Stock availability is checked before the order is created.'));
  right=dCard('Order summary','<div data-ws-summary>'+wsSummary({lines:[],shipping:wsShippingRate(ship[0]?.[0])})+'</div>'+wsSelect('Payment method','method',['QRIS','Virtual Account','E-wallet','Bank transfer'],'QRIS')+dRow('Initial payment',status('Pending'))+dCallout('Creating an order does not confirm payment.')+dActions('Create order','Cancel',{disabled:true}));
 } else if(d.id==='99'&&o){
  const id=o.id.replace('PLTS-','');left=dCard('Payment PAY-'+id,dRow('Order','#'+esc(o.id))+dRow('Customer',esc(o.customer))+dRow('Method',esc(o.method||'Not recorded'))+dRow('Provider','Demo (not connected)')+dRow('Reference','PAY-'+esc(id))+dRow('Status',status(o.payment))+dRow('Amount',money(total(o)),'detail-total'))+
   dCard('Payment activity',wsTimeline([...(o.payment==='Paid'?[['Payment confirmed',o.demoPaidDate||dated(o.date)+' 2026 · demo record']]:[]),['Payment initiated',dated(o.date)+' 2026 · demo record']]));
  right=dCard('Order summary',wsItemRows(o.lines)+wsSummary(o)+wsLink(96,o.id,'View order'))+dCard('Payment controls',wsLabel('Payment status is simulated; no payment provider is contacted.')+wsButton('refresh-payment','Refresh status')+(o.payment==='Pending'?'<div class="detail-actions"><button type="submit" class="btn primary">Confirm payment</button></div>':''));
 } else if(d.id==='102'&&o){
  const paid=o.payment==='Paid',offline=o.channel==='Offline';left=dCard('Shipment #'+o.id,dRow('Courier',esc(o.shippingService|| (offline?'In-store sale':'Standard delivery')))+dRow('Tracking',esc(o.tracking||'Not assigned'))+dRow('Shipment status',status(o.status)))+dCard('Tracking activity',wsOrderTimeline(o));
  right=dCard('Manage tracking',dField('Tracking number','tracking',o.tracking||'','text',offline?'':'required')+wsSelect('Delivery status','status',paid?['Pending','Processing','Shipped','Completed']:['Pending'],paid?o.status:'Pending')+dNote('Internal note','note',o.demoTrackingNote||'')+dCheck('notify','Notify customer of tracking update')+dActions('Save tracking','Back to fulfilment'));
 } else if(d.id==='103'){
  const valid=orders.filter(o=>o.payment==='Paid'&&o.lines.length>0);o=valid.find(x=>x.id===d.ref)||valid[0];
  if(o){
    left=dCard('Original order',wsSelect('Order reference','order',valid.map(x=>[x.id,'#'+x.id]),o.id)+dRow('Customer',esc(o.customer))+dRow('Payment',status(o.payment)))+dCard('Select returned item',o.lines.map((l,i)=>dProduct(l)+dCheck('return:'+i,'Return '+l.qty+' × '+pOf(vOf(l.vid).pid).name)).join('')+wsSelect('Reason','reason',['Incorrect size','Changed mind','Damaged item','Other'],'Incorrect size')+dNote('Customer note','note',''));
    right=dCard('Requested resolution',dRadio('resolution',['Size exchange','Refund'],'Size exchange')+wsSelect('Requested size','size',['S','M','L','XL'],'M')+dCallout('Creating a request does not issue a refund or change stock.')+dActions('Create request','Cancel',{disabled:true}));
  }
 }
 if(!left){left=dCard('Record unavailable',wsLabel('No matching demo record is available.'));right=dCard('Back',wsButton('back','Back'))}
 return '<form class="admin-detail workspace-operational" data-detail="'+d.id+'" data-ref="'+esc(o?.id||d.ref)+'"><header class="detail-head"><div><h1 tabindex="-1">'+esc(title)+'</h1><p>'+esc(subtitle)+'</p></div><button type="button" class="btn detail-back" data-ws-action="back">Back</button></header><div class="detail-grid"><div class="detail-col">'+left+'</div><div class="detail-col">'+right+'</div></div><p class="detail-preview" role="status">Interactive browser-only demo · No actual payment, shipment, refund or notification.</p></form>';
}
let wsDraft=[];
function wsStatus(f,message){f.querySelector('.detail-preview').textContent=message}
function wsReadDraft(form){
 const ship=wsShippingRate(form.elements.shippingService.value);form.querySelector('[data-ws-lines]').innerHTML=wsDraft.length?wsItemRows(wsDraft,true):'<p class="detail-copy">No items added yet.</p>';
 form.querySelector('[data-ws-summary]').innerHTML=wsSummary({lines:wsDraft,shipping:ship});form.querySelector('[type=submit]').disabled=!wsDraft.length;
}
function wsValidateStocks(lines){const qty=new Map();for(const l of lines)qty.set(l.vid,(qty.get(l.vid)||0)+l.qty);return [...qty].every(([id,n])=>Number.isSafeInteger(n)&&n>0&&vOf(id)&&vOf(id).stock>=n)}
function wsSync(d){if(d?.id==='97')wsDraft=[]}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-ws-action]');if(!a)return;const f=a.closest('.workspace-operational');if(!f)return;
 const [action,arg]=a.dataset.wsAction.split(':');
 if(action==='back')return go(page);
 if(action==='navigate')return wsOpen(a.dataset.state,a.dataset.ref);
 if(action==='refresh-payment')return wsStatus(f,'Demo status refreshed. No provider was contacted and no stock was changed.');
 if(action==='add-line'){
  const v=vOf(f.elements.vid.value),qty=Number(f.elements.qty.value);if(!v||!Number.isSafeInteger(qty)||qty<=0){wsStatus(f,'Choose a valid variant and quantity.');return}
  const copy=wsDraft.map(l=>({...l})),line=copy.find(l=>l.vid===v.id);if(line)line.qty+=qty;else copy.push({vid:v.id,qty,price:pOf(v.pid).price});
  if(!wsValidateStocks(copy)){wsStatus(f,'Insufficient demo stock. Reduce the quantity.');return}wsDraft=copy;wsReadDraft(f);wsStatus(f,'Item added to draft. Inventory has not changed.');
 }
 if(action==='remove-line'){wsDraft.splice(Number(arg),1);wsReadDraft(f)}
});
document.addEventListener('change',e=>{
 const f=e.target.closest('.workspace-operational');if(!f)return;
 if(f.dataset.detail==='97'&&e.target.name==='shippingService')wsReadDraft(f);
 if(f.dataset.detail==='103'){
  if(e.target.name==='order'){wsOpen(103,e.target.value);return}
  f.elements.size.disabled=f.elements.resolution.value==='Refund';
  f.querySelector('[type=submit]').disabled=![...f.querySelectorAll('input[name^="return:"]')].some(x=>x.checked);
 }
});
document.addEventListener('submit',e=>{
 const form=e.target.closest('.workspace-operational');if(!form)return;e.preventDefault();const d=form.dataset.detail,f=new FormData(form),o=orders.find(x=>x.id===form.dataset.ref);
 if(!form.reportValidity())return;
 if(d==='97'){
  const customer=String(f.get('customer')).trim();if(!customer||!wsDraft.length||!wsValidateStocks(wsDraft))return wsStatus(form,'Enter a customer and available item quantities.');
  const id=nextOrderId(),service=String(f.get('shippingService')||'');
  orders.unshift({id,customer,channel:'Online',lines:wsDraft.map(l=>({...l})),payment:'Pending',status:'Pending',method:String(f.get('method')),date:'2026-12-13',demoUnpaid:true,shipping:wsShippingRate(service),shippingService:service,deliveryAddress:String(f.get('deliveryAddress')||'')});wsDraft=[];notify('Online order created: '+id);wsOpen(96,id);
 } else if(d==='99'&&o){
  if(o.payment!=='Pending')return wsStatus(form,'Payment already recorded. No additional stock deduction.');
  if(!wsValidateStocks(o.lines))return wsStatus(form,'Insufficient stock for payment confirmation.');
  o.lines.forEach(l=>changeStock(vOf(l.vid),-l.qty,o.id+' · online sale'));o.payment='Paid';o.status='Processing';o.demoUnpaid=false;o.demoPaidDate=new Date().toLocaleString('en-GB');notify('Payment confirmed · stock updated');render();window.scrollTo(0,0);
 } else if(d==='102'&&o){
  if(o.payment!=='Paid'&&f.get('status')!=='Pending')return wsStatus(form,'Await payment before fulfilment.');
  o.tracking=String(f.get('tracking')||'');o.status=String(f.get('status'));o.demoTrackingNote=String(f.get('note')||'');o.demoTrackingDate=new Date().toLocaleString('en-GB');registerEvent('Fulfilment updated: '+o.id);notify('Tracking saved');render();window.scrollTo(0,0);wsStatus(document.querySelector('.workspace-operational'),'Demo tracking saved locally. No courier or customer was contacted.');
 } else if(d==='103'&&o&&o.payment==='Paid'){
  const selected=o.lines.map((l,i)=>f.has('return:'+i)?{vid:l.vid,qty:l.qty}:null).filter(Boolean);if(!selected.length)return wsStatus(form,'Select at least one returned item.');
  const rows=records['Returns & Exchanges'].rows,used=new Set(rows.map(r=>r[0]));let n=rows.length+1;while(used.has('RT-'+String(n).padStart(3,'0')))n++;const id='RT-'+String(n).padStart(3,'0'),reason=String(f.get('reason')),resolution=String(f.get('resolution'));
  rows.push([id,o.id,reason,'Requested']);o.demoReturnRequests={...(o.demoReturnRequests||{}),[id]:{items:selected,resolution,size:String(f.get('size')||''),note:String(f.get('note')||'')}};notify('Return request created: '+id);go('Returns & Exchanges');
 }
});
