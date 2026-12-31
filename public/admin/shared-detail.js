// Shared Admin R28 UI states; no authentication or authorization is implemented.
Object.assign(detailSpecs,{
 139:['Staff & Roles','Access denied','Your current role does not have access to this page.'],
 140:['Pages & Policies','Page editor','Manage page content, SEO and publishing.']
});
const sharedIds=new Set(['139','140']);
for(const id of sharedIds)catalogIds.add(id);
let sharedActive=null;
function sharedPage(d){
 if(d.id==='139')return '<section class="admin-detail shared-access" data-detail="139"><header class="detail-head"><div><h1 tabindex="-1">Access denied</h1><p>Your current role does not have access to this page.</p></div><button class="btn detail-back" data-detail-action="back">Back</button></header><div class="shared-denied"><div class="shared-icon">'+I('alert')+'</div><h2>You do not have permission</h2><p>Contact your store administrator to request access.</p><small>Error 403 • Access restricted</small><button class="btn primary full" data-page="Overview">Return to dashboard</button><button class="btn full" data-detail-action="back">Back to previous page</button></div><p class="detail-preview">UI preview · No actual access restrictions changed.</p></section>';
 const row=records['Pages & Policies'].rows[Number(d.ref)]||records['Pages & Policies'].rows[0],content=siteContent.pages[row[1]]||{};
 return '<form class="admin-detail catalog-detail business-detail shared-editor" data-detail="140" data-ref="'+esc(d.ref)+'"><header class="detail-head"><div><h1 tabindex="-1">Page editor</h1><p>Manage page content, SEO and publishing.</p></div><button type="button" class="btn detail-back" data-shared-action="leave">'+I('arrow')+' Back</button></header><div class="business-grid">'+cCard('Page content',row[0],dField('Page title','title',row[0])+dField('URL slug','slug','/'+row[1])+'<label class="detail-field">Content<div class="rich-preview"><div class="rich-toolbar">'+['B','I','H2','List','Link'].map(t=>'<button type="button" data-shared-action="format" aria-label="'+t+'">'+t+'</button>').join('')+'</div><textarea name="body" rows="6">'+esc(content.body||'Designed for every movement.\n\nPLTS Essential brings thoughtful essentials to your daily practice.')+'</textarea></div></label><p class="catalog-sub">Content is saved as a draft until published.</p>')+cCard('SEO & publishing','Search and storefront visibility',dField('Meta title','seo',content.seo||row[0]+' | PLTS Essential')+dField('Meta description','description','Explore our movement essentials.')+cSelect('Status','status',['Draft','Published','Hidden'],row[2])+dCheck('navigation','Show in navigation',true))+'</div><div class="catalog-footer"><button type="button" class="btn" data-shared-action="leave">Cancel</button><button type="submit" class="btn primary">Save page</button></div><p class="detail-preview">UI preview · No content changes applied.</p></form>';
}
function sharedSync(d){
 if(d?.id!=='140'){sharedActive=null;const dialog=document.getElementById('shared-unsaved');if(dialog?.open)dialog.close();return;}
 if(sharedActive!==d.ref){sharedActive=d.ref;sharedUnsaved();}
}
function sharedUnsaved(){
 const existing=document.getElementById('shared-unsaved');if(existing?.open)return;
 const dialog=existing||document.createElement('dialog');dialog.id='shared-unsaved';dialog.className='shared-unsaved';
 const title=document.querySelector('.shared-editor [name=title]')?.value||'Page editor';
 dialog.innerHTML='<div class="shared-dialog-inner"><header><h2>'+I('alert')+' Unsaved changes</h2><button type="button" aria-label="Close" data-shared-action="keep">'+I('close')+'</button></header><p>You have unsaved changes to this page.</p><p>Leaving now will discard your latest edits.</p><div class="shared-dialog-context">Page editor / '+esc(title)+'</div><div class="shared-dialog-actions"><button type="button" class="btn" data-shared-action="discard">Discard changes</button><button type="button" class="btn primary" data-shared-action="keep">Keep editing</button></div></div>';
 if(!existing)document.body.append(dialog);dialog.showModal();
}
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-shared-action]');if(!a)return;
 const action=a.dataset.sharedAction;
 if(action==='keep'){document.getElementById('shared-unsaved')?.close();return;}
 if(action==='discard'){document.getElementById('shared-unsaved')?.close();go('Pages & Policies');return;}
 if(action==='leave')sharedUnsaved();
 if(action==='format'){const body=a.closest('.shared-editor')?.elements.body;body?.focus();a.classList.toggle('selected');}
});
