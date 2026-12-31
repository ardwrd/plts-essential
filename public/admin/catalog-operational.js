// Native R13 / R28 operational catalogue detail equivalents (57, 58, 59, 105).
Object.assign(detailSpecs,{
57:['Products','Edit product','Manage product details, variants and visibility.'],
58:['Inventory','Adjust stock','Record an inventory adjustment.'],
59:['Returns & Exchanges','Review return','Review the request and choose the next action.'],
105:['Products','Create product','Add a new product to your store.']
});
const catalogOperationalIds=new Set(['57','58','59','105']);
function opButton(action,label,primary=false){return '<button type="button" class="btn '+(primary?'primary':'')+'" data-op-action="'+esc(action)+'">'+esc(label)+'</button>'}
function opLink(id,ref,label){return '<button type="button" class="btn" data-op-action="navigate" data-state="'+id+'" data-ref="'+esc(ref)+'">'+esc(label)+'</button>'}
function opFooter(label){return '<div class="catalog-footer">'+opButton('back','Cancel')+'<button type="submit" class="btn primary">'+esc(label)+'</button></div>'}
function opHeading(title,sub,body,extra=''){return '<header class="detail-head"><div><h1 tabindex="-1">'+esc(title)+'</h1><p>'+esc(sub)+'</p></div>'+extra+'</header>'+body}
function opStatus(f,msg){f.querySelector('.detail-preview').textContent=msg}
function opProductFields(p={},withPrice=false){
 const brands=records.Brands.rows.map(r=>r[0]),cats=records.Categories.rows.map(r=>r[0]);
 const brand=p.brand||(p.category==='Socks'?'Thumb Toe Indonesia':'PLTS Essential');
 return dField('Product name','name',p.name||'','text','required')+wsSelect('Brand','brand',brands,brands.includes(brand)?brand:brands[0])+wsSelect('Category','category',cats,p.category||cats[0])+(withPrice?dField('Price (IDR)','price',p.price??'','number','min="0" step="1" required')+dField('Product code','code',p.code||'','text','required'):'')+dNote('Description','description',p.description||'');
}
function opMedia(p){return '<div class="op-media">'+['Main image','Image 2','Image 3'].map(t=>'<div class="op-image"><div><small>'+t+'</small></div></div>').join('')+'<div class="op-image">'+opLink(107,p.id,'Add image')+'</div></div>'}
function opVariants(p){const vs=variants.filter(v=>v.pid===p.id);return '<div class="op-variant-head">'+opLink(106,p.id,'Add variant')+'</div><div class="op-variant-table"><table><thead><tr><th>SKU</th><th>Color</th><th>Size</th><th>Price</th><th>Available</th><th>Status</th></tr></thead><tbody>'+vs.map(v=>'<tr><td>'+esc(v.id.toUpperCase())+'</td><td>'+esc(v.color)+'</td><td>'+esc(v.size)+'</td><td>'+money(p.price)+'</td><td>'+v.stock+'</td><td>'+status(v.stock===0?'Out of stock':v.stock<=5?'Low stock':'Active')+'</td></tr>').join('')+'</tbody></table><div class="op-variant-mobile">'+vs.map(v=>'<div><div><b>'+esc(v.color+' / '+v.size)+'</b><small>'+money(p.price)+' · '+v.stock+' available</small></div>'+status(v.stock===0?'Out of stock':v.stock<=5?'Low stock':'Active')+'</div>').join('')+'</div></div>'+(vs.length?'':wsLabel('No variants configured yet.'))}
function opLegacyFooter(label){return '<div class="catalog-footer op-legacy-footer">'+opButton('back','Cancel')+'<button type="submit" class="btn primary">'+esc(label)+'</button></div>'}
function catalogOperationalPage(d){
 const [module,title,sub]=detailSpecs[d.id];let body='',p=pOf(d.ref),v=vOf(d.ref),record=records['Returns & Exchanges'].rows.find(x=>x[0]===d.ref);
 if(d.id==='57'&&p){
  body='<div class="op-grid op-product-grid"><div class="op-area-info">'+dCard('Product information',opProductFields(p))+'</div><div class="op-area-media">'+dCard('Product media',opMedia(p))+'</div><div class="op-area-prices">'+dCard('Pricing',dField('Selling price (IDR)','price',p.price,'number','min="0" step="1" required')+dField('Compare-at price (optional)','compareAt',p.compareAt??'','number','min="0" step="1"'))+'</div><div class="op-area-publishing">'+dCard('Publishing',status(p.visibility||'Published')+wsSelect('Storefront visibility','visibility',['Published','Draft','Hidden'],p.visibility||'Published')+wsLabel(p.visibility==='Draft'?'Saved as draft.':'Visible in the online store preview.'))+'</div><div class="op-area-variants">'+dCard('Variants',opVariants(p))+'</div></div>'+opLegacyFooter('Save product');
 }else if(d.id==='58'&&v){
  p=pOf(v.pid);const movements=stockHistory.filter(x=>x[1]===v.id);
  body='<div class="detail-grid op-stock-grid"><div class="detail-col">'+dCard('Selected variant',dProduct({vid:v.id,qty:1,price:p.price})+status(v.stock?'In stock':'Out of stock'))+dCard('Adjustment details',wsSelect('Location','location',['Main warehouse (shared demo stock)'],'Main warehouse (shared demo stock)')+wsSelect('Adjustment type','type',['Stock received','Stock removed','Set physical count'],'Stock received')+dField('Quantity to add','quantity',0,'number','min="0" step="1" required')+dNote('Reason','reason','')+dCallout('Stock movement will be recorded in this browser only.'))+'</div><div class="detail-col">'+dCard('Stock summary','<div data-op-stock-summary>'+dRow('Current stock',v.stock+' units')+dRow('Adjustment','0 units')+dRow('New stock',v.stock+' units','detail-total')+'</div>')+dActions('Save adjustment','Cancel',{disabled:true}) +dCard('Movement history',movements.length?wsTimeline(movements.slice(0,4).map(m=>[m[5]+' · '+m[2]+' units',m[0]])):wsLabel('No recorded movement for this variant.'))+'</div></div>';
  // dActions generic button is back; generic click listener already navigates.
 }else if(d.id==='59'&&record){
  const o=orders.find(o=>o.id===record[1]),meta=o?.demoReturnRequests?.[record[0]],items=meta?.items||o?.lines.slice(0,1)||[];
  if(o){
   body='<div class="detail-grid"><div class="detail-col">'+dCard('Request '+record[0],status(record[3])+dRow('Order','#'+esc(o.id))+dRow('Customer',esc(o.customer+' · '+o.channel+' order'))+dRow('Reason',esc(record[2]))+wsLabel('Recorded in the browser demo.'))+
    dCard('Returned item',items.map(dProduct).join('')+(meta?.size?dRow('Requested size',esc(meta.size)):'')+dRow('Requested resolution',esc(meta?.resolution||'Size exchange'))) +dCard('Customer explanation',wsLabel(meta?.note||'No customer explanation recorded.')+'<div class="op-media op-evidence"><div class="op-image"><div>'+I('image')+'</div><small>No evidence attached</small></div></div>')+'</div><div class="detail-col">'+dCard('Review decision',dRow('Requested resolution',esc(meta?.resolution||'Size exchange'))+wsSelect('Decision','decision',[['Requested','Review pending'],['Approved','Approve request'],['Rejected','Reject request'],['Completed','Mark review complete']],record[3])+dNote('Internal note','note',meta?.reviewNote||''))+dCard('Next step',wsLabel('Await returned item before completing the exchange.')+dCallout('Stock changes only after inspection. This review does not issue a refund.'))+'<div class="op-actions">'+opButton('back','Back')+'<button type="submit" class="btn primary">Confirm decision</button></div></div></div>';
  }
 }else if(d.id==='105'){
  const collections=records.Collections.rows.map(r=>r[0]),guides=records['Size Charts'].rows.map(r=>r[0]);
  body='<div class="catalog-grid">'+cCard('Product information','Name, brand and pricing',opProductFields({},true))+cCard('Storefront settings','Control how the product appears',wsSelect('Storefront status','visibility',['Draft'],'Draft')+wsSelect('Collection','collection',[['none','None'],...collections],collections[0])+wsSelect('Size guide','sizeGuide',[['none','None'],...guides],guides[0])+dCallout('Save as draft before publishing. Add variants and images to go live.')+'<details class="op-initial-variant"><summary>Configure initial variant (optional)</summary>'+dField('Color','initialColor','Black')+dField('Size','initialSize','S')+dField('Initial stock','initialStock',0,'number','min="0" step="1"')+dCheck('includeVariant','Include this initial demo variant')+'</details>')+'</div>'+opFooter('Save draft');
 }
 if(!body)body=dCard('Record unavailable',wsLabel('No matching demo record is available.')+opButton('back','Back'));
 const cls=d.id==='105'?'catalog-detail op-create-product':'legacy-operational';
 return '<form class="admin-detail catalog-operational '+cls+'" data-detail="'+d.id+'" data-ref="'+esc(d.ref)+'">'+opHeading(title,sub,body,d.id==='57'?'<div class="op-heading-actions">'+opButton('back','Cancel')+'<button type="submit" class="btn primary">Save product</button></div>':opButton('back','Back'))+'<p class="detail-preview" role="status">Interactive browser-only demo · No actual inventory, refunds, publication or uploads.</p></form>';
}
function opStockSync(form){
 const v=vOf(form.dataset.ref);if(!v)return;const mode=form.elements.type.value,n=Number(form.elements.quantity.value),valid=Number.isSafeInteger(n)&&n>=0;
 const delta=mode==='Stock received'?n:mode==='Stock removed'?-n:n-v.stock,newStock=v.stock+delta,okay=valid&&newStock>=0&&(delta!==0);
 form.querySelector('[data-op-stock-summary]').innerHTML=dRow('Current stock',v.stock+' units')+dRow('Adjustment',valid?(delta>0?'+':'')+delta+' units':'—')+dRow('New stock',valid&&newStock>=0?newStock+' units':'Invalid','detail-total');
 form.querySelector('button[type=submit]').disabled=!okay;
 const lab=form.elements.quantity.closest('label');if(lab?.firstChild)lab.firstChild.textContent=mode==='Stock received'?'Quantity to add':mode==='Stock removed'?'Quantity to remove':'Counted stock';
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-op-action]'),f=a?.closest('.catalog-operational');if(!f)return;
 if(a.dataset.opAction==='back')go(page);
 if(a.dataset.opAction==='navigate')wsOpen(a.dataset.state,a.dataset.ref);
});
document.addEventListener('input',e=>{const f=e.target.closest('.catalog-operational');if(f?.dataset.detail==='58')opStockSync(f)});
document.addEventListener('change',e=>{const f=e.target.closest('.catalog-operational');if(f?.dataset.detail==='58')opStockSync(f)});
document.addEventListener('submit',e=>{
 const form=e.target.closest('.catalog-operational');if(!form)return;e.preventDefault();const d=form.dataset.detail,f=new FormData(form),p=pOf(form.dataset.ref),v=vOf(form.dataset.ref);
 if(!form.reportValidity())return;
 if(d==='57'&&p){
  const name=String(f.get('name')).trim(),price=Number(f.get('price')),compare=String(f.get('compareAt')||'').trim();if(!name||!Number.isSafeInteger(price)||price<0||compare&&(!Number.isSafeInteger(Number(compare))||Number(compare)<0))return opStatus(form,'Check product name and pricing.');
  Object.assign(p,{name,price,brand:String(f.get('brand')),category:String(f.get('category')),description:String(f.get('description')),visibility:String(f.get('visibility')),compareAt:compare?Number(compare):null});
  notify('Product updated');render();
 }else if(d==='58'&&v){
  const n=Number(f.get('quantity')),type=String(f.get('type')),delta=type==='Stock received'?n:type==='Stock removed'?-n:n-v.stock;
  if(!Number.isSafeInteger(n)||n<0||!delta||v.stock+delta<0)return opStatus(form,'Invalid stock adjustment.');
  const reason=String(f.get('reason')||'').trim();if(!reason)return opStatus(form,'Enter a reason for this adjustment.');
  changeStock(v,delta,type+' · '+reason);notify('Stock updated');render();window.scrollTo(0,0);
 }else if(d==='59'){
  const record=records['Returns & Exchanges'].rows.find(x=>x[0]===form.dataset.ref),o=orders.find(x=>x.id===record?.[1]);if(!o||!record)return;const decision=String(f.get('decision'));
  if(!['Requested','Approved','Rejected','Completed'].includes(decision))return opStatus(form,'Choose a review decision.');
  const existing=o.demoReturnRequests?.[record[0]]||{items:o.lines.slice(0,1).map(l=>({vid:l.vid,qty:l.qty})),resolution:'Size exchange'};
  o.demoReturnRequests={...(o.demoReturnRequests||{}),[record[0]]:{...existing,reviewNote:String(f.get('note')||'')}};
  record[3]=decision;notify('Return request updated');go('Returns & Exchanges');
 }else if(d==='105'){
  const name=String(f.get('name')).trim(),code=String(f.get('code')).trim().toUpperCase(),price=Number(f.get('price'));
  if(!name||!code||!Number.isSafeInteger(price)||price<0||products.some(x=>(x.code||x.id).toUpperCase()===code))return opStatus(form,'Enter a unique product code, valid price and name.');
  const color=String(f.get('initialColor')||'').trim(),size=String(f.get('initialSize')||'').trim(),stock=Number(f.get('initialStock')),include=f.has('includeVariant');if(include&&(!color||!size||!Number.isSafeInteger(stock)||stock<0))return opStatus(form,'Enter valid initial variant values.');
  const id='demo-'+Date.now();products.push({id,code,name,price,brand:String(f.get('brand')),category:String(f.get('category')),description:String(f.get('description')),visibility:'Draft',collection:String(f.get('collection')),sizeGuide:String(f.get('sizeGuide')),colors:include?[color]:[],sizes:include?[size]:[]});if(include)variants.push({id:id+'-0-0',pid:id,color,size,stock});
  notify('Product created as draft');wsOpen(57,id);
 }
});
