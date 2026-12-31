import fixture from './fixtures.json';
import glyphs from './glyphs.json';

export type IconName = keyof typeof glyphs;
export type Product = {id:string;name:string;category:string;price:number;colors:string[];sizes:string[];brand?:string;description?:string;active?:boolean;code?:string;visibility?:string;compareAt?:number|null;collection?:string;sizeGuide?:string};
export type Variant = {id:string;pid:string;color:string;size:string;stock:number;sku?:string};
export type SaleLine = {vid:string;qty:number;price?:number;refundedQty?:number;itemDiscount?:{type:string;value:number}};
export type Order = {id:string;customer:string;channel:string;lines:SaleLine[];payment:string;status:string;date:string;method?:string;shipping?:number;discount?:number;posRefundTotal?:number;tracking?:string;[key:string]:unknown};
export type Voucher = {code:string;discount:number;min:number;active:boolean};
export type RecordTable = {desc:string;cols:string[];rows:string[][]};
export type DemoState = {products:Product[];variants:Variant[];orders:Order[];vouchers:Voucher[];records:Record<string,RecordTable>;audit:string[][];stockHistory:(string|number)[][];cart:SaleLine[];siteContent:Record<string,unknown>;posState?:Record<string,unknown>};
export const groups = fixture.navGroups as unknown as readonly (readonly [string,readonly (readonly [string,IconName])[]])[];
export const pages=groups.flatMap(([,items])=>items.map(([p])=>p));
export const slug=(name:string)=>name.toLowerCase().replace(/&/g,'and').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
export const pageFor=(hash:string)=>hash.replace(/^#\/?/,'').split('?')[0]==='account-settings'?'Account settings':pages.find(p=>slug(p)===hash.replace(/^#\/?/,'').split('?')[0])||'Overview';
export const money=(n:number)=>'Rp '+Number(n).toLocaleString('id-ID');
export const dateLabel=(d:string)=>new Date(d+'T00:00:00').toLocaleDateString('en-GB',{day:'2-digit',month:'short'});
export function orderTotal(o:Order,state:DemoState){return o.lines.reduce((n,l)=>n+(l.price??state.products.find(p=>p.id===state.variants.find(v=>v.id===l.vid)?.pid)?.price??0)*l.qty,0)+Number(o.shipping||0)-Number(o.discount||0)-Number(o.posRefundTotal||0)}
export const newDemo=():DemoState=>({...structuredClone(fixture),audit:[],stockHistory:[],cart:[],posState:{shift:null,closedShifts:[],holds:[],customer:"Walk-in customer",customers:[],discount:null,voucher:""}});
export const STORAGE_KEY='plts.admin.demo.v3';
export const ONLINE_QUEUE='plts.demo.onlineOrders.v1';
export function loadDemo():DemoState {
 const fallback=newDemo();
 try{const value=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');if(!value||!Array.isArray(value.products)||!Array.isArray(value.variants)||!Array.isArray(value.orders))return fallback;
 return {...fallback,...value,records:{...fallback.records,...value.records}};
 }catch{return fallback}
}
export function saveDemo(state:DemoState){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}catch{/* local demo may be unavailable */}}
export function addAudit(state:DemoState,label:string){state.audit.unshift([new Date().toLocaleTimeString('en-GB'),'Store administrator',label])}
export function adjustStock(state:DemoState,vid:string,delta:number,reason:string){const v=state.variants.find(x=>x.id===vid);if(!v||!Number.isSafeInteger(delta)||v.stock+delta<0)throw new Error('Insufficient stock or invalid quantity.');const before=v.stock;v.stock+=delta;state.stockHistory.unshift([new Date().toLocaleTimeString('en-GB'),vid,(delta>0?'+':'')+delta,before,v.stock,reason]);}
export function importOnline(state:DemoState):DemoState {
 let queue:unknown;try{queue=JSON.parse(localStorage.getItem(ONLINE_QUEUE)||'[]')}catch{return state}
 if(!Array.isArray(queue)||!queue.length)return state;
 const copy=structuredClone(state);let added=0;
 for(const x of queue){
  if(!x||typeof x.id!=='string'||!x.id||copy.orders.some(o=>o.id===x.id)||!Array.isArray(x.items)||!x.items.length)continue;
  const lines:SaleLine[]=[];let expected=0;let valid=true;
  for(const l of x.items){const qty=Number(l?.qty);if(!Number.isSafeInteger(qty)||qty<=0){valid=false;break}expected+=qty;const v=copy.variants.find(v=>v.pid===l.productId&&v.color===l.color&&v.size===l.size),p=copy.products.find(p=>p.id===v?.pid);if(!v||!p){valid=false;break}const prior=lines.find(t=>t.vid===v.id);if(prior)prior.qty+=qty;else lines.push({vid:v.id,qty,price:p.price})}
  if(!valid||!lines.length||lines.reduce((n,l)=>n+l.qty,0)!==expected)continue;
  const paid=x.payment==='Paid'&&lines.every(l=>(copy.variants.find(v=>v.id===l.vid)?.stock??-1)>=l.qty);
  const subtotal=lines.reduce((n,l)=>n+(l.price??0)*l.qty,0);
  const o:Order={id:x.id,customer:String(x.customer||'Storefront demo customer'),channel:'Online',lines,payment:paid?'Paid':'Pending',status:paid?'Processing':'Pending',method:String(x.method||'Online payment'),date:/^\d{4}-\d{2}-\d{2}$/.test(x.date||'')?x.date:'2026-12-13',shipping:Math.max(0,Number(x.shipping)||0),discount:Math.min(subtotal,Math.max(0,Number(x.discount)||0))};
  if(paid)lines.forEach(l=>adjustStock(copy,l.vid,-l.qty,o.id+' · storefront sale'));
  copy.orders.unshift(o);addAudit(copy,'Online order received: '+o.id);added++;
 }
 return added?copy:state;
}
