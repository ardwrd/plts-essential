// R28 CMS operational native detail routes; browser-local previews only.
Object.assign(detailSpecs,{
122:['Homepage','Homepage section editor','Edit homepage content and visibility.'],
123:['Media Library','Select media','Choose an image from the media library.'],
124:['Pages & Policies','Page editor','Manage page content, SEO and publishing.'],
125:['Navigation','Menu item editor','Configure links, placement and visibility.'],
126:['Media Library','Upload media','Add and optimize images for the storefront.'],
127:['Media Library','Media detail','Manage asset details, accessibility and usage.']
});
const cmsOperationalIds=new Set(['122','123','124','125','126','127']);
const cmsBuiltins=[
 {id:'brand-logo',name:'PLTS emblem',type:'Logo',src:'../plts-logo.svg',builtIn:true},
 {id:'hero-desktop',name:'hero-banner.webp',type:'Image',src:'../hero-banner.webp',width:1440,height:650,builtIn:true},
 {id:'hero-mobile',name:'hero-mobile.webp',type:'Image',src:'../hero-mobile.webp',width:720,height:1460,builtIn:true},
 ...['01-movement','02-studio-essentials','03-everyday-edit'].map(id=>({id:'best-'+id,name:id+'.webp',type:'Image',src:'../best-deals/'+id+'.webp',width:1280,height:350,builtIn:true}))
];
let cmsSectionDraft=null,cmsPickTarget=null,cmsUploads=[],cmsUploadBusy=false;
function cmsButton(action,label,primary=false){return '<button type="button" class="btn '+(primary?'primary':'')+'" data-cms-action="'+esc(action)+'">'+esc(label)+'</button>'}
function cmsFooter(label,disabled=false){return '<div class="catalog-footer cms-footer">'+cmsButton('back','Cancel')+'<button type="submit" class="btn primary" '+(disabled?'disabled':'')+'>'+esc(label)+'</button></div>'}
function cmsStatus(form,message){form.querySelector('.detail-preview').textContent=message}
function cmsOpen(id,ref=''){if(String(id)==='126'){cmsUploads=[];cmsUploadBusy=false;}wsOpen(id,ref)}
function cmsSourceAssets(){return cmsBuiltins.map(m=>({...m,...siteContent.mediaMeta?.[m.id]}))}
function cmsAssetDim(m){return m.width&&m.height?m.width+' × '+m.height:m.id==='brand-logo'?'Vector image':'Dimensions not recorded'}
function cmsAssetUsed(id){const uses=[];for(const [key,d] of Object.entries(siteContent.sections)){for(const [field,label] of [['image','Desktop'],['mobileImage','Mobile']])if(d[field]===id)uses.push([key,label]);}return uses}
function cmsSection(row){
 const d=sectionDetails(row);return {key:row[0],headline:row[1],description:d.description||'',button:d.button||'',destination:d.destination||'Shop all products',visible:row[3]==='Published',position:Number(row[2])||1,image:d.image||'',mobileImage:d.mobileImage||''};
}
function cmsCapture(f){const fd=new FormData(f),old=cmsSectionDraft;cmsSectionDraft={...old,key:f.dataset.ref,headline:String(fd.get('headline')||''),description:String(fd.get('description')||''),button:String(fd.get('button')||''),destination:String(fd.get('destination')||''),position:Number(fd.get('position')),visible:fd.has('visible')}}
function cmsStartSection(key,fromBuilder=false){const row=records.Homepage.rows.find(r=>r[0]===key);if(!row)return;cmsSectionDraft=cmsSection(row);if(fromBuilder){captureSectionDraft();if(sectionDraft?.key===key)cmsSectionDraft={...cmsSectionDraft,...sectionDraft}}cmsOpen(122,key)}
function cmsChooseFromBuilder(){const row=records.Homepage.rows[siteSelected];if(!row)return;captureSectionDraft();cmsSectionDraft={...cmsSection(row),...(sectionDraft?.key===row[0]?sectionDraft:{})};cmsPickTarget={key:row[0],field:'image'};cmsOpen(123,row[0]+'|image')}
function cmsImageBox(label,id,field){return '<div class="cms-placement"><strong>'+esc(label)+'</strong><div class="cms-preview-image">'+imageMarkup(id)+'</div>'+cmsButton('choose:'+field,'Choose image')+'</div>'}
function cmsAssetTile(m,selected){return '<label class="cms-media-tile" data-cms-media-name="'+esc(m.name.toLowerCase())+'" data-cms-media-type="'+esc(m.type)+'"><input type="radio" name="selectedMedia" value="'+esc(m.id)+'" '+(selected===m.id?'checked':'')+'><div class="cms-media-preview">'+imageMarkup(m.id)+'</div><strong>'+esc(m.name)+'</strong><small>'+esc(cmsAssetDim(m))+'</small></label>'}
function cmsPage(d){
 const [module,title,sub]=detailSpecs[d.id];let body='',footer='',ref=d.ref;
 if(d.id==='122'){
  const row=records.Homepage.rows.find(r=>r[0]===ref)||records.Homepage.rows[0];ref=row[0];if(cmsSectionDraft?.key!==ref)cmsSectionDraft=cmsSection(row);const v=cmsSectionDraft;
  body='<div class="cms-grid">'+cCard('Section content','Homepage / '+(siteLabels[ref]||ref),dRow('Section type',esc(siteLabels[ref]||ref))+dField('Headline','headline',v.headline,'text','required')+dNote('Supporting text','description',v.description)+dField('Button label','button',v.button)+wsSelect('Button link','destination',['Shop all products','New arrivals','Collections','Thumb Toe','About PLTS','Best sellers','Contact us'],v.destination)+dField('Section position','position',v.position,'number','min="1" max="'+records.Homepage.rows.length+'" step="1" required')+dCheck('visible','Visible on storefront',v.visible))+
   cCard('Media & placement','Set both responsive image variants.',cmsImageBox('Desktop hero · 1440 × 720 reference',v.image,'image')+cmsImageBox('Mobile hero · 390 × 520 reference',v.mobileImage,'mobileImage')+wsLabel('Changes are applied to the local preview when saved.'))+'</div>';footer=cmsFooter('Save section');
 }else if(d.id==='123'){
  if(!cmsPickTarget&&ref.includes('|')){const [key,field]=ref.split('|'),row=records.Homepage.rows.find(r=>r[0]===key);if(row&&['image','mobileImage'].includes(field)){cmsPickTarget={key,field};if(cmsSectionDraft?.key!==key)cmsSectionDraft=cmsSection(row)}}
  const selected=cmsSectionDraft?.[cmsPickTarget?.field]||'',items=mediaItems();body='<div class="cms-grid cms-single">'+cCard('Media library','Select one asset for the homepage section.','<div class="cms-filter">'+dField('Search files','mediaSearch','','search','placeholder="Search by filename"')+wsSelect('Type','mediaType',['All images','Image','Logo'],'All images')+'</div><div class="cms-media-grid">'+items.map(m=>cmsAssetTile(m,selected)).join('')+'</div><p class="detail-copy" data-cms-selection>'+ (selected?'1 asset selected':'No asset selected')+'</p>')+'</div>';footer=cmsFooter('Use selected',!selected);
 }else if(d.id==='124'){
  const row=records['Pages & Policies'].rows[Number(ref)]||records['Pages & Policies'].rows[0];ref=String(records['Pages & Policies'].rows.indexOf(row));const v=siteContent.pages[row[1]]||{};
  body='<div class="cms-grid">'+cCard('Page content','Example: '+row[0],dField('Page title','title',row[0],'text','required')+dField('URL slug','slug','/'+row[1],'text','required')+'<label class="detail-field">Content<div class="cms-editor"><div class="cms-editor-toolbar">'+['B','I','H2','List','Link'].map(t=>cmsButton('format:'+t,t)).join('')+'</div><textarea name="body" rows="6">'+esc(v.body||'')+'</textarea></div></label>'+wsLabel('Content is saved as a draft until published.'))+
   cCard('SEO & publishing','Search and storefront visibility',dField('Meta title','seo',v.seo||row[0])+dNote('Meta description','metaDescription',v.metaDescription||'')+wsSelect('Status','status',['Draft','Published','Hidden'],row[2])+dCheck('showInNavigation','Show in navigation',v.showInNavigation!==false))+'</div>';footer=cmsFooter('Save page');
 }else if(d.id==='125'){
  const rows=records.Navigation.rows,i=Number(ref),row=rows[i]||['','#shop',String(rows.length+1)],existing={visible:row[3]!==false},opts=[['#home','Home'],...linkOptions];if(!opts.some(x=>x[0]===row[1]))opts.unshift([row[1],row[1]]);
  body='<div class="cms-grid">'+cCard('Menu item','Main navigation',dField('Display label','label',row[0],'text','required')+wsSelect('Link type','linkType',['Internal page'],'Internal page')+wsSelect('Destination','destination',opts,row[1])+wsSelect('Parent item','parent',['None (top level)'],'None (top level)')+dField('Menu position','position',Number(row[2])||i+1,'number','min="1" max="'+(rows.length+(i<0?1:0))+'" step="1" required')+dCheck('show','Show menu item',existing.visible!==false))+
   cCard('Navigation preview','Menu order after saving','<div class="cms-nav-preview" data-cms-nav-preview>'+rows.map((v,i)=>dRow(String(i+1).padStart(2,'0')+'  '+v[0],esc(v[1]))).join('')+'</div>')+'</div>';footer=cmsFooter('Save menu item');
 }else if(d.id==='126'){
  body='<div class="cms-grid cms-single">'+cCard('Upload images','Images are optimized before being saved.','<label class="cms-drop" data-cms-drop>'+I('image')+'<strong>Drop images here or browse files</strong><span class="btn">Browse files</span><input type="file" name="cmsFiles" accept="image/jpeg,image/png,image/webp" multiple></label><div data-cms-upload-list><p class="detail-copy">No files selected.</p></div>'+wsLabel('Optimization: WebP · preserve aspect ratio')+dCheck('keepNames','Keep original base names',true))+'</div>';footer=cmsFooter('Upload files',true);
 }else if(d.id==='127'){
  const m=mediaItems().find(x=>x.id===ref);if(m){const uses=cmsAssetUsed(m.id),src=safeImage(m.src);body='<div class="cms-grid">'+cCard('Asset preview',m.name+' · '+cmsAssetDim(m),'<div class="cms-asset-large">'+imageMarkup(m.id)+'</div>'+(src?'<a class="btn" href="'+esc(src)+'" download="'+esc(m.name)+'">Download</a>':'')+wsLabel('Format: '+(m.id==='brand-logo'?'SVG':m.src?.startsWith('data:image/png')?'PNG':m.src?.startsWith('data:image/jpeg')?'JPEG':'WebP')+(m.bytes?' · Size: '+Math.round(m.bytes/1024)+' KB':''))+(m.uploaded?wsLabel('Uploaded '+m.uploaded):''))+
   cCard('Details & usage','Manage metadata and references.',dField('File name','name',m.name,'text','required')+dField('Alt text','alt',m.alt||'')+'<h3 class="cms-used-title">Used by ('+uses.length+')</h3>'+uses.map(([key,label])=>dRow('Homepage / '+(siteLabels[key]||key),esc(label))).join('')+wsLabel(m.builtIn?'Included repository asset; cannot be deleted.':uses.length?'Remove references before deleting this asset.':'No stored references in the local preview.')+'<button type="button" class="btn cms-delete" data-cms-action="delete-media" '+(m.builtIn||uses.length?'disabled':'')+'>Delete asset</button>')+'</div>';footer=cmsFooter('Save details');}
 }
 if(!body){body=dCard('Record unavailable',wsLabel('Select another local demo asset.'));footer=cmsFooter('Done',true)}
 return '<form class="admin-detail catalog-detail cms-operational" data-detail="'+d.id+'" data-ref="'+esc(ref)+'"><header class="detail-head"><div><h1 tabindex="-1">'+esc(title)+'</h1><p>'+esc(sub)+'</p></div><button class="btn detail-back" type="button" data-cms-action="back">Back</button></header>'+body+footer+'<p class="detail-preview" role="status">Browser-only preview. No website publication or external file upload.</p></form>';
}
function cmsBack(f){if(f.dataset.detail==='123'&&cmsPickTarget){const key=cmsPickTarget.key;cmsPickTarget=null;cmsOpen(122,key)}else{if(f.dataset.detail==='122')cmsSectionDraft=null;if(f.dataset.detail==='126')cmsUploads=[];go(page)}}
function cmsFilter(f){const q=f.elements.mediaSearch.value.toLowerCase().trim(),type=f.elements.mediaType.value;f.querySelectorAll('.cms-media-tile').forEach(tile=>{tile.hidden=!tile.dataset.cmsMediaName.includes(q)||(type!=='All images'&&type!==tile.dataset.cmsMediaType)})}
function cmsMenuPreview(f){const rows=records.Navigation.rows.map(r=>[...r]),i=Number(f.dataset.ref),row=[f.elements.label.value||'New menu item',f.elements.destination.value,String(f.elements.position.value),f.elements.show.checked];if(i>=0&&i<rows.length)rows.splice(i,1);rows.splice(Math.max(0,Math.min(rows.length,Number(f.elements.position.value)-1)),0,row);f.querySelector('[data-cms-nav-preview]').innerHTML=rows.map((r,i)=>dRow(String(i+1).padStart(2,'0')+'  '+r[0]+(r[3]===false?' (hidden)':''),esc(r[1]))).join('')}
function cmsOptimize(file){return new Promise((resolve,reject)=>{const r=new FileReader();r.onerror=reject;r.onload=()=>{const img=new Image();img.onerror=reject;img.onload=()=>{try{const ratio=Math.min(1,1440/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio));canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);const src=canvas.toDataURL('image/webp',.84);if(!src.startsWith('data:image/webp;base64,'))throw Error('WebP not supported');resolve({name:file.name,src,width:canvas.width,height:canvas.height,bytes:Math.floor(src.split(',')[1].length*3/4),originalBytes:file.size})}catch(e){reject(e)}};img.src=r.result};r.readAsDataURL(file)})}
function cmsUploadList(f){f.querySelector('[data-cms-upload-list]').innerHTML='<h3 class="cms-upload-title">Selected files ('+cmsUploads.length+')</h3>'+cmsUploads.map((m,i)=>'<div class="cms-upload-row"><div><strong>'+esc(m.name)+'</strong><small>'+Math.max(1,Math.round(m.originalBytes/1024))+' KB → '+Math.max(1,Math.round(m.bytes/1024))+' KB · Ready</small></div>'+cmsButton('remove-upload:'+i,'Remove')+'</div>').join('');const submit=f.querySelector('button[type=submit]');submit.textContent='Upload '+cmsUploads.length+' file'+(cmsUploads.length===1?'':'s');submit.disabled=cmsUploadBusy||!cmsUploads.length}
async function cmsReadFiles(f,files){if(cmsUploadBusy)return;cmsUploadBusy=true;cmsUploadList(f);let rejected=0;for(const file of files){if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>15*1024*1024){rejected++;continue}try{const m=await cmsOptimize(file);if(!f.isConnected||f.dataset.detail!=='126')return;cmsUploads.push(m)}catch{rejected++}}cmsUploadBusy=false;if(f.isConnected){cmsUploadList(f);cmsStatus(f,rejected?rejected+' file(s) could not be prepared. Use JPG, PNG or WebP under 15 MB.':'Optimized locally; nothing saved until Upload is confirmed.')}}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-cms-action]'),f=a?.closest('.cms-operational');if(!f)return;
 const [action,arg]=a.dataset.cmsAction.split(':');
 if(action==='back')return cmsBack(f);
 if(action==='choose'){cmsCapture(f);cmsPickTarget={key:f.dataset.ref,field:arg};cmsOpen(123,f.dataset.ref+'|'+arg)}
 if(action==='format'){const t=f.elements.body,start=t.selectionStart,end=t.selectionEnd,sel=t.value.slice(start,end),map={B:['**','**'],I:['*','*'],H2:['## ',''],List:['- ',''],Link:['[','](https://example.com)']};const [pre,post]=map[arg]||['',''];t.setRangeText(pre+sel+post,start,end,'end');t.focus()}
 if(action==='remove-upload'){cmsUploads.splice(Number(arg),1);cmsUploadList(f)}
 if(action==='delete-media'){
  const m=mediaItems().find(x=>x.id===f.dataset.ref);if(!m||m.builtIn||cmsAssetUsed(m.id).length)return cmsStatus(f,'Remove local references first.');
  modal('Delete local media','Remove this image from the local preview library?','', 'Delete asset',()=>{siteContent.media=siteContent.media.filter(x=>x.id!==m.id);notify('Image removed');go('Media Library')})
 }
});
document.addEventListener('input',e=>{const f=e.target.closest('.cms-operational');if(!f)return;if(f.dataset.detail==='123')cmsFilter(f);if(f.dataset.detail==='125')cmsMenuPreview(f)});
document.addEventListener('change',e=>{const f=e.target.closest('.cms-operational');if(!f)return;if(f.dataset.detail==='123'){cmsFilter(f);const selected=f.querySelector('[name=selectedMedia]:checked');f.querySelector('[type=submit]').disabled=!selected;f.querySelector('[data-cms-selection]').textContent=selected?'1 asset selected':'No asset selected'}if(f.dataset.detail==='125')cmsMenuPreview(f);if(e.target.name==='cmsFiles')cmsReadFiles(f,[...e.target.files])});
document.addEventListener('dragover',e=>{if(e.target.closest('[data-cms-drop]'))e.preventDefault()});
document.addEventListener('drop',e=>{const drop=e.target.closest('[data-cms-drop]');if(!drop)return;e.preventDefault();cmsReadFiles(drop.closest('.cms-operational'),[...e.dataTransfer.files])});
document.addEventListener('submit',e=>{
 const form=e.target.closest('.cms-operational');if(!form)return;e.preventDefault();const d=form.dataset.detail,fd=new FormData(form),ref=form.dataset.ref;
 if(!form.reportValidity())return;
 if(d==='122'){
  cmsCapture(form);const v=cmsSectionDraft,rows=records.Homepage.rows,idx=rows.findIndex(r=>r[0]===v.key);if(idx<0||!v.headline.trim())return cmsStatus(form,'Enter a valid headline.');
  const row=rows[idx];row[1]=v.headline;row[3]=v.visible?'Published':'Draft';siteContent.sections[v.key]={...sectionDetails(row),description:v.description,button:v.button,destination:v.destination,image:v.image,mobileImage:v.mobileImage};rows.splice(idx,1);rows.splice(Math.max(0,Math.min(rows.length,v.position-1)),0,row);rows.forEach((r,i)=>r[2]=String(i+1));cmsSectionDraft=null;notify('Homepage section saved');go('Homepage');
 }else if(d==='123'){
  const id=String(fd.get('selectedMedia')||'');if(!mediaItems().some(m=>m.id===id))return cmsStatus(form,'Select a media asset.');
  if(cmsPickTarget&&cmsSectionDraft){const {key,field}=cmsPickTarget;cmsSectionDraft[field]=id;cmsPickTarget=null;cmsOpen(122,key)}else cmsStatus(form,'Asset selected. Open a homepage section to attach it.');
 }else if(d==='124'){
  const row=records['Pages & Policies'].rows[Number(ref)],title=String(fd.get('title')).trim(),slug=String(fd.get('slug')).replace(/^\//,'').trim();if(!row||!title||!(/^[a-z0-9-]+$/i.test(slug))||records['Pages & Policies'].rows.some(r=>r!==row&&r[1]===slug))return cmsStatus(form,'Enter a unique URL slug and page title.');
  const old=row[1],v={...(siteContent.pages[old]||{}),title,body:String(fd.get('body')),seo:String(fd.get('seo')),metaDescription:String(fd.get('metaDescription')),showInNavigation:fd.has('showInNavigation')};if(old!==slug){delete siteContent.pages[old];records.Navigation.rows.forEach(r=>{if(r[1]==='#'+old)r[1]='#'+slug})}row[0]=title;row[1]=slug;row[2]=String(fd.get('status'));siteContent.pages[slug]=v;notify('Page saved');go('Pages & Policies');
 }else if(d==='125'){
  const rows=records.Navigation.rows,i=Number(ref),label=String(fd.get('label')).trim(),dest=String(fd.get('destination')),pos=Number(fd.get('position'));if(!label||!Number.isInteger(pos))return cmsStatus(form,'Enter menu label and position.');if(i>=0&&i<rows.length)rows.splice(i,1);rows.splice(Math.max(0,Math.min(rows.length,pos-1)),0,[label,dest,String(pos),fd.has('show')]);rows.forEach((r,i)=>r[2]=String(i+1));notify('Menu item saved');go('Navigation');
 }else if(d==='126'){
  if(cmsUploadBusy||!cmsUploads.length)return cmsStatus(form,'Select images first.');
  const old=siteContent.media.slice(),keep=fd.has('keepNames');for(const [i,m] of cmsUploads.entries())siteContent.media.push({id:'asset-'+Date.now()+'-'+i,name:(keep?m.name.replace(/\.[^.]+$/,''):'image-'+Date.now()+'-'+i)+'.webp',type:'Image',src:m.src,width:m.width,height:m.height,bytes:m.bytes,uploaded:new Date().toLocaleDateString('en-GB')});
  try{localStorage.setItem(STORAGE_KEY,JSON.stringify({products,variants,orders,vouchers,records,audit,stockHistory,cart,siteContent,posState}))}catch{siteContent.media=old;return cmsStatus(form,'Local library is full. Remove an unused asset and try again.')}
  cmsUploads=[];notify('Images added to media library');go('Media Library');
 }else if(d==='127'){
  const m=mediaItems().find(x=>x.id===ref),name=String(fd.get('name')).trim(),alt=String(fd.get('alt'));if(!m||!name)return cmsStatus(form,'Enter a file name.');if(m.builtIn)siteContent.mediaMeta={...(siteContent.mediaMeta||{}),[ref]:{name,alt}};else{m.name=name;m.alt=alt}notify('Image details saved');go('Media Library');
 }
});
