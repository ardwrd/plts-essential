// Approved R28 Catalog detail UI. All changes are local form previews, not inventory writes.
Object.assign(detailSpecs,{
106:['Products','Variant manager','Manage product sizes, colors and stock.'],
107:['Products','Product media manager','Arrange product photos and choose the primary image.'],
108:['Brands','Brand editor','Manage brand information and visibility.'],
109:['Categories','Category editor','Organise products for easy discovery.'],
110:['Collections','Collection editor','Curate products for a storefront collection.'],
111:['Size Charts','Size chart editor','Help customers choose the right fit.'],
112:['Inventory','Stock transfer','Move stock between store locations.'],
113:['Stock Movements','Movement detail','Review inventory movement details.'],
114:['Locations','Location editor','Manage stock locations and availability.']
});
const catalogIds=new Set(['106','107','108','109','110','111','112','113','114']);
function cCard(title,subtitle,body){return '<section class="detail-card catalog-card"><h2>'+esc(title)+'</h2><p class="catalog-sub">'+esc(subtitle)+'</p>'+body+'</section>'}
function cSelect(label,name,opts,chosen){return '<label class="detail-field">'+esc(label)+'<select name="'+name+'">'+opts.map(v=>{let [val,txt]=Array.isArray(v)?v:[v,v];return '<option value="'+esc(val)+'" '+(String(val)===String(chosen)?'selected':'')+'>'+esc(txt)+'</option>'}).join('')+'</select></label>'}
function cSearch(name,placeholder){return '<label class="catalog-search">'+I('search')+'<input name="'+name+'" aria-label="'+esc(placeholder)+'" placeholder="'+esc(placeholder)+'"></label>'}
function cBtn(action,label){return '<button class="btn" type="button" data-catalog-action="'+action+'">'+esc(label)+'</button>'}
function cName(v){return v.color+' / '+v.size}
function cImage(txt){return '<div class="catalog-image">'+I('image')+'<span>'+esc(txt)+'</span></div>'}
function cFile(name,label){return '<label class="catalog-upload btn">'+I('image')+esc(label)+'<input type="file" name="'+name+'" accept="image/png,image/jpeg,image/webp" '+(name==='images'?'multiple':'')+'></label>'}
function cSizes(){return ['S','M','L','XL'].map((s,i)=>[s,['60–66','67–73','74–80','81–87'][i],['84–90','91–97','98–104','105–111'][i],['86','88','90','92'][i]])}
function cSizeRow(v){return '<tr>'+v.map((x,i)=>'<td><input aria-label="'+['Size','Waist','Hip','Length'][i]+'" value="'+esc(x)+'"></td>').join('')+'</tr>'}
function catalogPage(d){
  const [module,title,sub]=detailSpecs[d.id],rec=records[module]?.rows?.[Number(d.ref)],p=pOf(d.ref),visibility=['Published','Hidden','Draft'],locs=records.Locations.rows.map(r=>r[0]);let left='',right='',wide='',save='Save changes';
  if(d.id==='106'&&p){
    const vs=variants.filter(v=>v.pid===p.id),v=vs[0];
    left=cCard(p.name,vs.length+' variants',cSearch('variantSearch','Search variants')+'<div class="catalog-table"><table><thead><tr><th>Variant / SKU</th><th>Stock</th><th>Status</th><th></th></tr></thead><tbody>'+vs.map(x=>'<tr data-catalog-row data-variant="'+esc(x.id)+'"><td><b>'+esc(cName(x))+'</b><small>'+esc(x.id.toUpperCase())+'</small></td><td>'+x.stock+'</td><td>'+status(x.stock?'Active':'Out')+'</td><td><button class="btn sm" type="button" data-catalog-action="variant" data-id="'+esc(x.id)+'">Edit</button></td></tr>').join('')+'</tbody></table></div>');
    right=cCard('Add or edit variant','Variant information',dField('Color','color',v?.color||'')+dField('Size','size',v?.size||'')+dField('SKU','sku',v?.id.toUpperCase()||'')+dField('Price (IDR)','price',p.price,'number','min="0"')+cSelect('Status','variantStatus',['Active','Out','Hidden'],v?.stock?'Active':'Out'));save='Save variant';
  } else if(d.id==='107'&&p){
    left=cCard('Product images','Arrange images and choose the primary photo','<div class="catalog-media" data-media-list>'+['Front view','Back view','Detail view'].map((name,i)=>'<button type="button" class="catalog-media-item '+(i===1?'selected':'')+'" data-catalog-action="media" data-name="'+name+'" aria-pressed="'+(i===1)+'">'+cImage('')+'<b>'+name+'</b><small>'+(i===0?'Primary image':i===1?'Selected':'Product image')+'</small></button>').join('')+'</div>'+cFile('images','Add images'));
    right=cCard('Image details','Selected image',dField('Image name','imageName',p.name+' - Back')+dField('Alternative text','altText',p.name+', back view')+dCallout('Images are compressed on upload. JPG, PNG and WebP supported.')+'<div class="catalog-stack">'+cBtn('primary','Set as primary image')+cBtn('remove','Remove selected image')+'</div>');save='Save images';
  } else if(d.id==='108'&&rec){
    left=cCard('Brand information','Storefront identity',dField('Brand name','name',rec[0])+dField('Page address','slug',rec[1])+dField('Brand description','description',''));
    right=cCard('Brand image','Logo and storefront display',cImage('Choose brand image')+cFile('brandImage','Choose image'));
    wide=cCard('Publishing','Manage storefront visibility',cSelect('Visibility','visibility',visibility,rec[2])+dCallout('Hidden items remain in your catalogue. Publish again when ready.'));save='Save brand';
  } else if(d.id==='109'&&rec){
    left=cCard('Category information','Storefront category details',dField('Category name','name',rec[0])+dField('Page address','slug',rec[1])+cSelect('Parent category','parent',['None',...records.Categories.rows.filter(x=>x[0]!==rec[0]).map(x=>x[0])],'None')+dField('Display order','displayOrder',Number(d.ref)+1,'number','min="1"'));
    right=cCard('Publishing','Category visibility',cSelect('Visibility','visibility',visibility,rec[2])+dCallout('Hidden items remain in your catalogue. Publish again when ready.'));save='Save category';
  } else if(d.id==='110'&&rec){
    left=cCard('Collection information','Name, brand and display settings',dField('Collection name','name',rec[0])+cSelect('Brand','brand',records.Brands.rows.map(x=>x[0]),rec[1])+dField('Page address','slug',rec[0].toLowerCase().replace(/\s+/g,'-'))+cSelect('Visibility','visibility',visibility,rec[2]));
    right=cCard('Collection products','Choose products to feature',cSearch('productSearch','Find products')+'<div class="catalog-collection">'+products.map((q,i)=>'<label data-catalog-row><input name="collectionProduct" type="checkbox" value="'+esc(q.id)+'" '+(i<2?'checked':'')+'><span class="photo">'+I('image')+'</span><span><b>'+esc(q.name)+'</b><small>'+esc(q.category)+'</small></span></label>').join('')+'</div><p data-selection-count>2 products selected</p>');save='Save collection';
  } else if(d.id==='111'&&rec){
    left=cCard('Guide information','Product category and guide name',dField('Guide name','name',rec[0])+cSelect('Category','category',records.Categories.rows.map(r=>r[0]),rec[1])+cSelect('Status','status',['Draft','Published','Hidden'],rec[3]));
    right=cCard('Size measurements','Illustrative measurements',cSelect('Measurement unit','unit',['Centimeters (cm)','Inches (in)'],'Centimeters (cm)')+'<div class="catalog-table catalog-sizes"><table><thead><tr><th>Size</th><th>Waist</th><th>Hip</th><th>Length</th></tr></thead><tbody data-size-rows>'+cSizes().map(cSizeRow).join('')+'</tbody></table></div>'+cBtn('size-row','Add size row'));save='Save size chart';
  } else if(d.id==='112'){
    const initial=variants.find(v=>v.id===d.ref)||variants[0],q=pOf(initial.pid);
    left=cCard('Transfer locations','Choose source and destination',cSelect('From location','from',locs,locs[0])+cSelect('To location','to',locs,locs[1])+dField('Reference / note','note','Replenish store stock'));
    right=cCard('Product and quantity','Select available stock',cSelect('Product','product',products.map(x=>[x.id,x.name]),q.id)+cSelect('Variant','variant',variants.filter(x=>x.pid===q.id).map(x=>[x.id,cName(x)+' · '+x.id.toUpperCase()]),initial.id)+dField('Transfer quantity','quantity',5,'number','min="1" max="12" required')+dRow('Available at source','12 illustrative units'));
    wide=cCard('Transfer summary','Illustrative balances only (not live stock)', '<div data-transfer-summary></div>'+dCallout('Total shared stock remains 15 illustrative units. Transfer changes location balances only.'));save='Confirm transfer';
  } else if(d.id==='113'){
    const hist=stockHistory[Number(d.ref)],v=hist&&vOf(hist[1]);
    left=cCard('Movement information','Inventory audit trail',dRow('Reference',esc(hist?.[5]||'TRF-0024 (sample)'))+dRow('Movement type',hist?'Recorded movement':'Stock transfer (sample)')+dRow('Date',esc(hist?.[0]||'16 Dec 2026, 10:30'))+dRow('Operator','Store administrator')+dRow('Product',esc(v&&pOf(v.pid)?.name||'Flow Leggings'))+dRow('Variant',esc(v?cName(v):'Black / S')));
    right=cCard('Stock balances','Recorded quantities',hist?dRow('Quantity',esc(hist[2]))+dRow('Before / after',esc(hist[3])+' / '+esc(hist[4])):dRow('Source','Main warehouse')+dRow('Destination','Main Store (sample)')+dRow('Quantity','5 units')+dRow('Source before / after','12 / 7')+dRow('Destination before / after','3 / 8'));save='Done';
  } else if(d.id==='114'&&rec){
    left=cCard('Location information','Store or warehouse details',dField('Location name','name',rec[0])+cSelect('Location type','type',['Warehouse','Retail store','Consignment'],rec[1])+dField('Location code','code','LOC-'+String(Number(d.ref)+1).padStart(2,'0'))+cSelect('Status','status',['Active','Inactive'],rec[2])+dField('Address','address',''));
    right=cCard('Stock availability','Allowed sales channels',dCheck('online','Available for online fulfilment',rec[1]!=='Consignment')+'<p class="catalog-sub">Allow orders to be shipped from here.</p>'+dCheck('pos','Available for POS',rec[1]==='Retail store')+'<p class="catalog-sub">Allow store sales from this location.</p>'+dCallout('Stock quantities are managed separately in Inventory and Stock Movements.'));save='Save location';
  }else{
    left=cCard('Record unavailable','The selected demo record could not be found.','');right=cCard('Return','Choose another record.','');save='Done';
  }
  const form='<form class="admin-detail catalog-detail" data-detail="'+d.id+'" data-ref="'+esc(d.ref)+'"><header class="detail-head"><div><h1 tabindex="-1">'+esc(title)+'</h1><p>'+esc(d.id==='107'&&p?'Arrange photos for '+p.name+'.':sub)+'</p></div><button type="button" class="btn detail-back" data-detail-action="back">'+I('arrow')+' Back</button></header><div class="catalog-grid">'+left+right+(wide?'<div class="catalog-wide">'+wide+'</div>':'')+'</div><div class="catalog-footer"><button type="button" class="btn" data-detail-action="back">Cancel</button><button type="'+(save==='Done'?'button':'submit')+'" class="btn primary" '+(save==='Done'?'data-detail-action="back"':'')+'>'+esc(save)+'</button></div><p class="detail-preview" role="status">UI preview · No real changes or uploads.</p></form>';
  return form;
}
function catalogSync(form){
 if(form.dataset.detail==='112'){
   const a=form.elements.from.value,b=form.elements.to.value,q=Number(form.elements.quantity.value),valid=a!==b&&Number.isInteger(q)&&q>0&&q<=12;
   const summary=form.querySelector('[data-transfer-summary]');
   summary.innerHTML=dRow(a+' · before','12 units')+dRow('Transfer out','−'+(valid?q:0)+' units')+dRow(a+' · after',(12-(valid?q:0))+' units')+dRow(b+' · before','3 units')+dRow('Transfer in','+'+(valid?q:0)+' units')+dRow(b+' · after',(3+(valid?q:0))+' units');
   form.querySelector('button[type=submit]').disabled=!valid;
 }
}
document.addEventListener('input',e=>{
 const f=e.target.closest('.catalog-detail');if(!f)return;
 if(['variantSearch','productSearch'].includes(e.target.name)){
   const q=e.target.value.toLowerCase();f.querySelectorAll('[data-catalog-row]').forEach(row=>row.hidden=!row.textContent.toLowerCase().includes(q));
 }
 catalogSync(f);
});
document.addEventListener('change',e=>{
 const f=e.target.closest('.catalog-detail');if(!f)return;
 if(e.target.name==='collectionProduct')f.querySelector('[data-selection-count]').textContent=f.querySelectorAll('[name=collectionProduct]:checked').length+' products selected';
 if(e.target.name==='product'){f.elements.variant.innerHTML=variants.filter(x=>x.pid===e.target.value).map(x=>'<option value="'+esc(x.id)+'">'+esc(cName(x))+'</option>').join('');}
 if(e.target.name==='images'){for(const file of e.target.files){const btn=document.createElement('button');btn.type='button';btn.className='catalog-media-item';btn.dataset.catalogAction='media';btn.dataset.name=file.name;btn.innerHTML=cImage('')+'<b>'+esc(file.name)+'</b><small>Local selection</small>';f.querySelector('[data-media-list]').append(btn)}}
 if(e.target.name==='brandImage'&&e.target.files[0])f.querySelector('.catalog-image span').textContent=e.target.files[0].name;
 catalogSync(f);
});
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-catalog-action]'),f=a?.closest('.catalog-detail');if(!f)return;
 if(a.dataset.catalogAction==='variant'){const v=vOf(a.dataset.id),p=pOf(v.pid);Object.assign(f.elements.color,{value:v.color});f.elements.size.value=v.size;f.elements.sku.value=v.id.toUpperCase();f.elements.price.value=p.price;f.elements.variantStatus.value=v.stock?'Active':'Out'}
 if(a.dataset.catalogAction==='media'){f.querySelectorAll('[data-catalog-action=media]').forEach(x=>{x.classList.toggle('selected',x===a);x.setAttribute('aria-pressed',String(x===a))});f.elements.imageName.value=a.dataset.name;f.elements.altText.value=''}
 if(a.dataset.catalogAction==='primary'){const x=f.querySelector('.catalog-media-item.selected');if(x){f.querySelectorAll('.catalog-media-item small').forEach(y=>y.textContent='Product image');x.querySelector('small').textContent='Primary image'}}
 if(a.dataset.catalogAction==='remove'){f.querySelector('.catalog-media-item.selected')?.remove();f.querySelector('.catalog-media-item')?.click()}
 if(a.dataset.catalogAction==='size-row')f.querySelector('[data-size-rows]').insertAdjacentHTML('beforeend',cSizeRow(['','','','']));
});
