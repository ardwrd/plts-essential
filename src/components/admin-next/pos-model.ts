import {type DemoState,type SaleLine,type Order,orderTotal,adjustStock,money} from './model';
export type Discount={type:string;value:number;reason?:string};
export type Customer={name:string;phone:string;email:string;marketing:boolean};
export type Hold={id:string;reference:string;note:string;created:string;cart:SaleLine[];customer:string;discount:Discount|null;voucher:string};
export type CashMove={type:string;amount:number;note:string};
export type Shift={id:string;openedAt:string;opening:number;note:string;cashMoves:CashMove[]};
export type ClosedShift=Shift&{sales:number;cash:number;qris:number;moves:number;expected:number;counted:number;variance:number;reason:string;closedAt:string};
export type PosState={shift:Shift|null;closedShifts:ClosedShift[];holds:Hold[];customer:string;customers:Customer[];discount:Discount|null;voucher:string};
export const posDefaults=():PosState=>({shift:null,closedShifts:[],holds:[],customer:'Walk-in customer',customers:[],discount:null,voucher:''});
export const posState=(state:DemoState):PosState=>({...posDefaults(),...(state.posState||{})}) as PosState;
export function updatePos(state:DemoState):PosState{const p=posState(state);state.posState=p as unknown as Record<string,unknown>;return p}
export const variantOf=(s:DemoState,id:string)=>s.variants.find(v=>v.id===id);
export const productOf=(s:DemoState,id:string)=>s.products.find(p=>p.id===id);
export const lineProduct=(s:DemoState,l:SaleLine)=>productOf(s,variantOf(s,l.vid)?.pid||'');
export const whole=(v:unknown):number|null=>{const s=String(v).trim();if(!/^\d+$/.test(s))return null;const n=Number(s);return Number.isSafeInteger(n)?n:null};
export const cashInt=(v:unknown)=>{const s=String(v).trim().replace(/^Rp\s*/i,'');return /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,00)?$/.test(s)?whole(s.replace(/,00$/,'').replaceAll('.','')):null};
export function discountAmount(d:Discount|undefined|null,base:number){if(!d||!Number.isFinite(base)||base<0||!Number.isFinite(d.value)||d.value<0)return 0;return Math.min(base,Math.round(d.type==='Percentage'?base*Math.min(d.value,100)/100:d.value))}
export function totals(s:DemoState,lines=s.cart,p:Pick<PosState,'discount'|'voucher'>=posState(s)){
 const subtotal=lines.reduce((n,l)=>n+(lineProduct(s,l)?.price||0)*l.qty,0),items=lines.reduce((n,l)=>n+discountAmount(l.itemDiscount,(lineProduct(s,l)?.price||0)*l.qty),0),txn=discountAmount(p.discount,subtotal-items),v=s.vouchers.find(v=>v.code===p.voucher&&v.active),eligible=!!v&&subtotal-items-txn>=v.min,voucher=eligible&&v?discountAmount({type:v.discount<=100?'Percentage':'Fixed amount',value:v.discount},subtotal-items-txn):0;
 return {subtotal,items,txn,voucher,eligible,discount:items+txn+voucher,due:subtotal-items-txn-voucher};
}
export function validateCart(s:DemoState,lines=s.cart){if(!lines.length)return 'Add at least one item to the sale.';const count=new Map<string,number>();for(const l of lines){const v=variantOf(s,l.vid),p=lineProduct(s,l);if(!v||!p||!Number.isSafeInteger(l.qty)||l.qty<1||!Number.isSafeInteger(p.price)||p.price<0||!Number.isSafeInteger(p.price*l.qty))return 'A product or quantity is no longer valid.';count.set(l.vid,(count.get(l.vid)||0)+l.qty)}for(const [id,q] of count)if((variantOf(s,id)?.stock??-1)<q)return 'Insufficient stock. Review the item quantities.';return ''}
export const nextId=(s:DemoState)=>'PLTS-'+(Math.max(1086,...s.orders.map(o=>Number(o.id.replace('PLTS-',''))||0))+1);
export function resetSale(s:DemoState){const p=updatePos(s);s.cart=[];p.customer='Walk-in customer';p.discount=null;p.voucher=''}
export function holdSale(s:DemoState,reference:string,note:string){const p=updatePos(s);p.holds.unshift({id:'HOLD-'+Date.now()+'-'+p.holds.length,reference:reference||p.customer,note,created:new Date().toISOString(),cart:structuredClone(s.cart),customer:p.customer,discount:p.discount,voucher:p.voucher});resetSale(s)}
export function resumeSale(s:DemoState,id:string){const p=updatePos(s),h=p.holds.find(h=>h.id===id);if(!h)throw new Error('Select a held sale.');const err=validateCart(s,h.cart);if(err)throw new Error(err);if(s.cart.length)holdSale(s,p.customer,'Held when resuming another sale');const current=updatePos(s);s.cart=structuredClone(h.cart);current.customer=h.customer;current.discount=h.discount;current.voucher=h.voucher;current.holds=current.holds.filter(x=>x.id!==id)}
export function paymentError(s:DemoState,method:string,cash:number,qris:number){const p=posState(s),t=totals(s),err=validateCart(s);if(err)return err;if(!p.shift)return 'Shift closed. Open a shift first.';if(p.voucher&&!t.eligible)return 'Voucher is no longer eligible.';const paid=cash+qris;if(!Number.isSafeInteger(paid)||cash<0||qris<0||paid<t.due||method!=='Cash'&&paid!==t.due)return 'Payment amount does not match the total.';return ''}
export function completeSale(s:DemoState,id:string,method:string,cash:number,qris:number,reference=''){
 const err=paymentError(s,method,cash,qris);if(err)throw new Error(err);if(s.orders.some(o=>o.id===id))throw new Error('Transaction already recorded.');const p=posState(s),t=totals(s),lines=s.cart.map(l=>({...l,price:lineProduct(s,l)!.price,itemDiscount:undefined})),now=new Date().toISOString();
 const order:Order={id,customer:p.customer,channel:'Offline',lines,payment:'Paid',status:'Completed',method,date:now.slice(0,10),posCreatedAt:now,discount:t.discount,voucher:p.voucher,posShiftId:p.shift!.id,posCashReceived:cash,posQrisAmount:qris,posChange:cash+qris-t.due,posReference:reference,posAdjustments:[],posRefundTotal:0};
 lines.forEach(l=>adjustStock(s,l.vid,-l.qty,id+' · POS sale'));s.orders.unshift(order);resetSale(s);return order;
}
export function shiftTotals(s:DemoState){const sh=posState(s).shift;if(!sh)return {sales:0,cash:0,qris:0,moves:0,expected:0};const os=s.orders.filter(o=>o.posShiftId===sh.id),cash=os.reduce((n,o)=>n+Number(o.posCashReceived||0)-Number(o.posChange||0),0),qris=os.reduce((n,o)=>n+Number(o.posQrisAmount||0),0),moves=sh.cashMoves.reduce((n,m)=>n+m.amount,0);return {sales:os.length,cash,qris,moves,expected:sh.opening+cash+moves}}
export function refundAmount(s:DemoState,o:Order,l:SaleLine|undefined,q:number){if(!l||!Number.isSafeInteger(q)||q<1||q>l.qty-(l.refundedQty||0))return null;const gross=o.lines.reduce((n,x)=>n+(x.price||0)*x.qty,0),previousGross=o.lines.reduce((n,x)=>n+(x.price||0)*(x.refundedQty||0),0),net=gross-Number(o.discount||0);if(!gross)return null;const amount=Math.min(orderTotal(o,s),Math.round((previousGross+(l.price||0)*q)*net/gross)-Math.round(previousGross*net/gross));return Number.isSafeInteger(amount)&&amount>=0?amount:null}
export function recordRefund(s:DemoState,id:string,line:number,q:number,reason:string,restock:boolean){
 const p=updatePos(s),o=s.orders.find(o=>o.id===id);if(!p.shift||!o||!o.posShiftId||o.payment!=='Paid')throw new Error('Invalid transaction.');const l=o.lines[line],amount=refundAmount(s,o,l,q);if(amount===null||!reason.trim())throw new Error('Invalid refund quantity or reason.');
 if(restock)adjustStock(s,l.vid,q,o.id+' · POS refund');l.refundedQty=(l.refundedQty||0)+q;o.posRefundTotal=(o.posRefundTotal||0)+amount;
 const adjustments=(o.posAdjustments||[]) as {type:string;description:string}[];adjustments.push({type:'Refund',description:money(amount)+' · '+q+' item(s) · '+reason});o.posAdjustments=adjustments;
 const refundCash=Math.min(amount,Math.max(0,Number(o.posCashReceived||0)-Number(o.posChange||0)-Number(o.posCashRefunded||0)));o.posCashRefunded=Number(o.posCashRefunded||0)+refundCash;if(refundCash)p.shift.cashMoves.push({type:'Refund',amount:-refundCash,note:id});
 if(o.lines.every(x=>x.refundedQty===x.qty)){o.payment='Refunded';o.status='Refunded'}
}
export function exchangeOptions(s:DemoState,o:Order):[string,string][]{return o.lines.flatMap((l,i)=>{const v=variantOf(s,l.vid),p=lineProduct(s,l);if(!v||!p||l.qty<=(l.refundedQty||0))return [];return s.variants.filter(x=>x.pid===v.pid&&x.id!==v.id&&x.stock>0&&p.price===l.price).map(d=>[i+'|'+d.id,p.name+' · '+v.color+' / '+v.size+' → '+d.color+' / '+d.size] as [string,string])})}
export function recordExchange(s:DemoState,id:string,target:string,reason:string,restock:boolean){
 const o=s.orders.find(o=>o.id===id),[i,k]=target.split('|'),l=o?.lines[Number(i)],v=l&&variantOf(s,l.vid),d=variantOf(s,k);
 if(!posState(s).shift||!o||!o.posShiftId||o.payment!=='Paid'||!l||!v||!d||v.pid!==d.pid||v.id===d.id||d.stock<1||l.qty<=(l.refundedQty||0)||productOf(s,d.pid)?.price!==l.price||!reason.trim())throw new Error('Replacement is unavailable.');
 if(restock)adjustStock(s,v.id,1,id+' · POS exchange return');adjustStock(s,d.id,-1,id+' · POS exchange replacement');l.qty--;const dst=o.lines.find(x=>x.vid===d.id&&x.price===l.price&&!x.refundedQty);if(dst)dst.qty++;else o.lines.push({vid:d.id,qty:1,price:l.price});o.lines=o.lines.filter(l=>l.qty>0);
 const adjustments=(o.posAdjustments||[]) as {type:string;description:string}[];adjustments.push({type:'Exchange',description:v.color+' / '+v.size+' → '+d.color+' / '+d.size+' · '+reason});o.posAdjustments=adjustments
}
