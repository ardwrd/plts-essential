// Connected, UI-only R28 Workspace detail screens.
// Form submissions deliberately do not mutate orders, inventory, payments or customer records.
const detailSpecs = {
  95: ['Overview', 'Reporting period', 'Choose the dates used for store performance.'],
  98: ['Orders', 'Cancel order', 'Review cancellation before releasing reserved stock.'],
  100: ['Payments', 'Payment verification', 'Check payment status before processing the order.'],
  101: ['Fulfilment', 'Packing & dispatch', 'Check the items and record shipment details.'],
  104: ['Returns & Exchanges', 'Return resolution', 'Record inspection and complete the approved exchange.']
};
function detailRoute() {
  const q = new URLSearchParams(location.hash.split('?')[1] || '');
  const id = q.get('detail'), ref = q.get('ref') || '';
  return detailSpecs[id]?.[0] === page ? {id,ref} : null;
}
function detailLink(id,ref,label) {
  return '<button type="button" class="link detail-entry" data-detail-open="'+id+'" data-ref="'+esc(ref||'')+'">'+esc(label)+' '+I('chevron')+'</button>';
}
function detailOpen(id,ref) {
  if (!detailSpecs[id] || detailSpecs[id][0]!==page) return;
  history.pushState(null,'','#'+routeSlug(page)+'?detail='+id+(ref?'&ref='+encodeURIComponent(ref):''));
  render(); window.scrollTo(0,0); document.querySelector('.detail-head h1')?.focus({preventScroll:true});
}
function dCard(title,content){return '<section class="detail-card"><h2>'+esc(title)+'</h2>'+content+'</section>'}
function dRow(label,value,cls=''){return '<div class="detail-kv '+cls+'"><span>'+esc(label)+'</span><strong>'+value+'</strong></div>'}
function dField(label,name,value='',type='text',opts=''){return '<label class="detail-field">'+esc(label)+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+opts+'></label>'}
function dSelect(label,name,opts){return '<label class="detail-field">'+esc(label)+'<select name="'+name+'">'+opts.map(v=>'<option>'+esc(v)+'</option>').join('')+'</select></label>'}
function dNote(label,name,value){return '<label class="detail-field">'+esc(label)+'<textarea name="'+name+'" rows="2">'+esc(value)+'</textarea></label>'}
function dCheck(name,label,checked=false){return '<label class="detail-check"><input type="checkbox" name="'+name+'" '+(checked?'checked':'')+'>'+esc(label)+'</label>'}
function dRadio(name,opts,selected){return '<fieldset class="detail-radios"><legend class="detail-sr">Choose '+esc(name)+'</legend>'+opts.map(v=>'<label><input type="radio" name="'+name+'" value="'+esc(v)+'" '+(selected===v?'checked':'')+'>'+esc(v)+'</label>').join('')+'</fieldset>'}
function dCallout(t){return '<div class="detail-callout">'+I('alert')+'<span>'+esc(t)+'</span></div>'}
function dActions(primary,secondary,{danger=false,disabled=false,secondaryAction='back'}={}){return '<div class="detail-actions"><button type="submit" class="btn primary '+(danger?'detail-danger':'')+'" '+(disabled?'disabled':'')+'>'+esc(primary)+'</button><button type="button" class="btn" data-detail-action="'+secondaryAction+'">'+esc(secondary)+'</button></div>'}
function dProduct(l){const v=vOf(l.vid),p=v&&pOf(v.pid);if(!v||!p)return '';return '<div class="detail-item"><div class="photo">'+I('image')+'</div><div><b>'+esc(p.name)+'</b><small>'+esc(v.color)+' / '+esc(v.size)+' · Qty '+l.qty+'</small></div><strong>'+money((l.price??p.price)*l.qty)+'</strong></div>'}
function dOrder(o,includeId=false){return (includeId?dRow('Order','#'+esc(o.id)):'')+dRow('Customer',esc(o.customer))+(includeId?'':dRow('Channel',esc(o.channel==='Online'?'Online store':o.channel)))+dRow('Payment',status(o.payment))+dRow('Fulfilment',status(o.status))}
function detailPage(d) {
  const [module,title,sub]=detailSpecs[d.id];
  const ret=d.id==='104'?records['Returns & Exchanges'].rows.find(r=>r[0]===d.ref):null;
  const o=d.id==='95'?null:orders.find(x=>x.id===(ret?ret[1]:d.ref));
  let left='',right='';
  if(d.id!=='95'&&!o){left=dCard('Record unavailable','<p>The selected demo record could not be found.</p>');right=dCard('Return', '<button type="button" class="btn" data-detail-action="back">Back</button>');}
  else if(d.id==='95'){
    left=dCard('Date range',dRadio('period',['Today','Last 7 days','Last 30 days','Custom range'],'Last 7 days')+dField('Start date','start','2026-12-07','date','required')+dField('End date','end','2026-12-13','date','required'));
    right=dCard('Report selection',dRow('Selected period','<span data-period-label>07–13 Dec 2026</span>')+dRow('Time zone','Asia/Jakarta')+'<p class="detail-copy">The selected dates apply to sales metrics, channel totals and report exports.</p>'+dActions('Apply period','Cancel'));
  } else if(d.id==='98'){
    left=dCard('Order #'+o.id,dOrder(o)+o.lines.map(dProduct).join('')+dRow('Shipping',money(o.shipping||0))+dRow('Total',money(total(o)),'detail-total'))+
      dCard('Cancellation',dSelect('Reason','reason',['Customer requested cancellation','Duplicate order','Stock unavailable','Other'])+dNote('Internal note','note','')+dCheck('notify','Notify customer',true));
    right=dCard('Confirm cancellation',dCallout('Only unpaid, unshipped orders can be cancelled here.')+'<p class="detail-copy">Any active stock reservation will be released once. Paid orders must use the refund workflow.</p>'+dCheck('review','I have reviewed the cancellation')+dActions('Cancel order','Keep order',{danger:true,disabled:true}));
  } else if(d.id==='100'){
    left=dCard('Payment PAY-'+o.id.replace(/^PLTS-/,''),
      dRow('Order','#'+esc(o.id))+dRow('Customer',esc(o.customer))+dRow('Method',esc(o.method||'QRIS'))+dRow('Provider','Midtrans (demo)')+dRow('Payment status',status(o.payment))+dRow('Expected amount',money(total(o)),'detail-total'))+
      dCard('Verification result',dRow('Provider response','<span data-provider>'+esc(o.payment)+'</span>')+dRow('Last checked','<span data-checked>Not checked</span>')+dCallout(o.payment==='Paid'?'Payment recorded in demo. No provider request is made.':'Payment has not been confirmed. Do not dispatch this order.')+'<button class="btn full" type="button" data-detail-action="check">Check payment status</button>');
    right=dCard('Review','<p class="detail-copy">Match the provider reference and amount with the order before marking it paid.</p>'+dField('Reference','reference','PAY-'+o.id.replace(/^PLTS-/,''))+dNote('Internal note','note','Awaiting provider confirmation.')+'<div class="detail-actions"><button type="button" class="btn" data-detail-action="save">Save note</button><button class="btn primary" type="submit" disabled>Confirm payment</button></div>');
  } else if(d.id==='101'){
    left=dCard('Order #'+o.id,dOrder(o,true))+dCard('Packing checklist',o.lines.map(dProduct).join('')+o.lines.map((l,i)=>{const v=vOf(l.vid);return dCheck('pack'+i,(v&&pOf(v.pid)?.name||'Item')+' · '+(v?.color||'')+' / '+(v?.size||'')+' · Qty '+l.qty)}).join('')+dCheck('pack-label','Check packaging and delivery label'));
    right=dCard('Dispatch details',dSelect('Courier','courier',['Standard delivery','J&T Express','JNE','SiCepat'])+dField('Tracking number','tracking',o.tracking||'','text','required')+dField('Dispatch date','dispatch',o.date,'date','required')+dCheck('notify','Notify customer with tracking details',true)+'<p class="detail-copy">Dispatch is recorded only after all items are checked.</p>'+dActions('Confirm dispatch','Save for later',{disabled:true,secondaryAction:'save'}));
  } else if(d.id==='104'){
    const l=o.lines[0],v=vOf(l.vid),newV=variants.find(x=>x.pid===v.pid&&x.color===v.color&&x.size!==v.size&&x.stock>0),replacement=newV?{...l,vid:newV.id}:l;
    left=dCard('Request '+ret[0],dRow('Order','#'+esc(o.id))+dRow('Customer',esc(o.customer))+dRow('Review',status(ret[3]))+dRow('Returned item',status(ret[3]==='Approved'?'Received':'Pending'))+dProduct(l))+
      dCard('Inspection',dRadio('inspection',['Resellable','Damaged / not resellable'],'Resellable')+dNote('Inspection note','note','')+dCheck('restock','Restock returned item',true));
    right=dCard('Exchange resolution',dProduct(replacement)+dRow('Replacement availability',newV?'In stock':'Unavailable')+dRow('Original item value',money((l.price??pOf(v.pid).price)*l.qty))+dRow('Replacement value',money((l.price??pOf(v.pid).price)*l.qty))+dRow('Price difference',money(0),'detail-total')+dCallout('Stock movements are recorded when the exchange is completed.')+dCheck('notify','Notify customer',true)+dActions('Complete exchange','Back to return review',{disabled:ret[3]!=='Approved'||!newV}));
  }
  return '<form class="admin-detail" data-detail="'+d.id+'" data-ref="'+esc(d.ref)+'"><header class="detail-head"><div><h1 tabindex="-1">'+esc(title)+'</h1><p>'+esc(sub)+'</p></div><button type="button" class="btn detail-back" data-detail-action="back">Back</button></header><div class="detail-grid"><div class="detail-col">'+left+'</div><div class="detail-col">'+right+'</div></div><p class="detail-preview" role="status">UI preview · No real transactions or notifications.</p></form>';
}
function detailValidate(form) {
  const d=detailRoute();if(!d)return;
  const submit=form.querySelector('button[type=submit]');
  if(d.id==='95'){
    const start=form.elements.start,end=form.elements.end;
    end.setCustomValidity(start.value>end.value?'End date must follow start date.':'');
    const label=form.querySelector('[data-period-label]');
    if(start.value&&end.value)label.textContent=start.value+' – '+end.value;
  }
  if(d.id==='98'){
    const o=orders.find(o=>o.id===d.ref);
    submit.disabled=!form.elements.review.checked||o?.payment!=='Pending'||o?.status!=='Pending';
  }
  if(d.id==='101'){
    const o=orders.find(o=>o.id===d.ref);
    submit.disabled=o?.payment!=='Paid'||o?.status!=='Processing'||!Array.from(form.querySelectorAll('[name^=pack]')).every(e=>e.checked)||!form.elements.tracking.value.trim()||!form.elements.dispatch.value;
  }
  if(d.id==='104'&&form.elements.restock){form.elements.restock.disabled=form.elements.inspection.value==='Damaged / not resellable';if(form.elements.restock.disabled)form.elements.restock.checked=false;}
}
document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-detail-open]');
  if(trigger){detailOpen(trigger.dataset.detailOpen,trigger.dataset.ref);return;}
  const a=e.target.closest('[data-detail-action]');if(!a)return;
  if(a.dataset.detailAction==='back'){go(page);return;}
  const f=a.closest('.admin-detail');
  if(a.dataset.detailAction==='check'){f.querySelector('[data-checked]').textContent='Checked in demo just now';f.querySelector('.detail-preview').textContent='Demo check complete. No payment provider was contacted.';}
  if(a.dataset.detailAction==='save')f.querySelector('.detail-preview').textContent='UI preview saved for this view. No record changes were applied.';
});
document.addEventListener('change',e=>{
  const f=e.target.closest('.admin-detail');if(!f)return;
  if(e.target.name==='period'){
    const value=e.target.value,starts={'Today':'2026-12-13','Last 7 days':'2026-12-07','Last 30 days':'2026-11-14'};
    if(starts[value]){f.elements.start.value=starts[value];f.elements.end.value='2026-12-13';}
  }
  detailValidate(f);
});
document.addEventListener('input',e=>{const f=e.target.closest('.admin-detail');if(f)detailValidate(f)});
document.addEventListener('submit',e=>{
  const f=e.target.closest('.admin-detail');if(!f||f.classList.contains('workspace-operational')||f.classList.contains('catalog-operational')||f.classList.contains('cms-operational'))return;e.preventDefault();detailValidate(f);
  if(!f.reportValidity()||f.querySelector('button[type=submit]')?.disabled)return;
  f.querySelector('.detail-preview').textContent='UI preview complete. No real record changes or notifications were applied.';
});
