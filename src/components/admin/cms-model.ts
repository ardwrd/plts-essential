import type {DemoState} from './model';
export type SectionDraft={key:string;headline:string;description:string;button:string;destination:string;visible:boolean;position:number;image:string;mobileImage:string};
export type SectionSettings=Pick<SectionDraft,'description'|'button'|'destination'|'image'|'mobileImage'>;
export type MediaAsset={id:string;name:string;type:'Image'|'Logo';src:string;width?:number;height?:number;bytes?:number;originalBytes?:number;uploaded?:string;alt?:string;builtIn?:boolean};
export type PageSettings={title?:string;body?:string;seo?:string;metaDescription?:string;showInNavigation?:boolean};
export type SiteContent={sections:Record<string,Partial<SectionSettings>>;pages:Record<string,PageSettings>;media:MediaAsset[];contacts:Record<string,string|boolean>;menu:unknown[];mediaMeta?:Record<string,{name:string;alt:string}>};
export const SITE_LABELS:Record<string,string>={Hero:'Main banner','Best Deals':'Promotional banner','New In':'New arrivals','Best Sellers':'Best sellers',Collections:'Shop by collection','Shop the Set':'Shop the look','Thumb Toe':'Thumb Toe Indonesia',Instagram:'Instagram gallery'};
const descriptions:Record<string,string>={Hero:'Premium activewear and Pilates essentials designed for movement, balance, and everyday confidence.','Best Deals':'Discover our latest offers.','New In':'Fresh arrivals for every movement.','Best Sellers':'Most-loved pieces from our collection.',Collections:'Find the pieces that fit your practice.','Shop the Set':'Complete your studio outfit.','Thumb Toe':'Grip socks designed for confidence and control.',Instagram:'Follow our latest collections and studio moments.'};
const base=process.env.NEXT_PUBLIC_SITE_BASE_PATH||'';
export const siteAsset=(file:string)=>base+'/'+file;
export const BUILTINS:MediaAsset[]=[
 {id:'brand-logo',name:'PLTS emblem',type:'Logo',src:siteAsset('plts-logo.svg'),builtIn:true},
 {id:'hero-desktop',name:'hero-banner.webp',type:'Image',src:siteAsset('hero-banner.webp'),width:1440,height:650,builtIn:true},
 {id:'hero-mobile',name:'hero-mobile.webp',type:'Image',src:siteAsset('hero-mobile.webp'),width:720,height:1460,builtIn:true},
 ...['01-movement','02-studio-essentials','03-everyday-edit'].map(id=>({id:'best-'+id,name:id+'.webp',type:'Image' as const,src:siteAsset('best-deals/'+id+'.webp'),width:1280,height:350,builtIn:true}))
];
export const LINKS:[string,string][]=[['#home','Home'],['#shop','Shop all products'],['#new-in','New arrivals'],['#collections','Collections'],['#thumb-toe','Thumb Toe'],['#about','About PLTS'],['#best-sellers','Best sellers'],['#contact','Contact us']];
export const site=(state:DemoState)=>state.siteContent as unknown as SiteContent;
export const mediaItems=(state:DemoState)=>[...BUILTINS.map(m=>({...m,...site(state).mediaMeta?.[m.id]})),...site(state).media];
export const safeImage=(m:MediaAsset|undefined)=>m&&(BUILTINS.some(x=>x.src===m.src)||/^data:image\/(png|jpeg|webp|gif);base64,/.test(m.src))?m.src:'';
export const mediaDim=(m:MediaAsset)=>m.width&&m.height?m.width+' × '+m.height:m.id==='brand-logo'?'Vector image':'Dimensions not recorded';
export const assetUses=(state:DemoState,id:string)=>Object.entries(site(state).sections).flatMap(([key,d])=>[d.image===id?[key,'Desktop']:null,d.mobileImage===id?[key,'Mobile']:null].filter(Boolean) as string[][]);
export function sectionDraft(state:DemoState,row:string[]):SectionDraft {
 const d=site(state).sections[row[0]]||{};
 return {key:row[0],headline:row[1],description:d.description??descriptions[row[0]]??'',button:d.button??(row[0]==='Hero'?'Shop now':'Explore collection'),destination:d.destination||'Shop all products',visible:row[3]==='Published',position:Number(row[2])||1,image:d.image||'',mobileImage:d.mobileImage||''}
}
export function saveSection(state:DemoState,v:SectionDraft){const rows=state.records.Homepage.rows,i=rows.findIndex(r=>r[0]===v.key);if(i<0)return;const row=rows[i];row[1]=v.headline;row[3]=v.visible?'Published':'Draft';site(state).sections[v.key]={description:v.description,button:v.button,destination:v.destination,image:v.image,mobileImage:v.mobileImage};rows.splice(i,1);rows.splice(Math.max(0,Math.min(rows.length,v.position-1)),0,row);rows.forEach((r,i)=>r[2]=String(i+1))}
export function optimize(file:File):Promise<Omit<MediaAsset,'id'|'type'>>{
 return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>{const img=new Image();img.onerror=reject;img.onload=()=>{try{const ratio=Math.min(1,1440/Math.max(img.width,img.height)),canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.width*ratio));canvas.height=Math.max(1,Math.round(img.height*ratio));const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Image canvas unavailable');ctx.drawImage(img,0,0,canvas.width,canvas.height);const src=canvas.toDataURL('image/webp',.84);if(!src.startsWith('data:image/webp;base64,'))throw new Error('WebP unavailable');resolve({name:file.name,src,width:canvas.width,height:canvas.height,bytes:Math.floor(src.split(',')[1].length*3/4),originalBytes:file.size})}catch(e){reject(e)}};img.src=String(reader.result)};reader.readAsDataURL(file)})
}
