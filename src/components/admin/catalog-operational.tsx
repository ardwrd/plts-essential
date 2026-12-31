'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { type DemoState, type Product, type SaleLine, adjustStock, money } from './model';
import { Button, Icon, Status } from './primitives';
import { Card, Row, DetailField, DetailSelect, Note, Check, Callout, Actions, Item, Timeline } from './workspace-details';

export const catalogOperationalRoutes: Record<string,[string,string,string]> = {
  '57':['Products','Edit product','Manage product details, variants and visibility.'],
  '58':['Inventory','Adjust stock','Record an inventory adjustment.'],
  '59':['Returns & Exchanges','Review return','Review the request and choose the next action.'],
  '105':['Products','Create product','Add a new product to your store.'],
};

export type CatalogProps = {
  id:string;refId:string;state:DemoState;go:(page:string)=>void;
  open:(id:string,ref?:string)=>void;
  mutate:(fn:(draft:DemoState)=>void,message?:string)=>void;
};
function ProductFields({state,p,create=false}:{state:DemoState;p?:Product;create?:boolean}) {
  const brands=state.records.Brands.rows.map(r=>r[0]), cats=state.records.Categories.rows.map(r=>r[0]);
  return <>
    <DetailField label="Product name" name="name" value={p?.name||''} required/>
    <DetailSelect label="Brand" name="brand" opts={brands} value={p?.brand||(p?.category==='Socks'?'Thumb Toe Indonesia':brands[0])}/>
    <DetailSelect label="Category" name="category" opts={cats} value={p?.category||cats[0]}/>
    {create&&<><DetailField label="Price (IDR)" name="price" type="number" min={0} required/><DetailField label="Product code" name="code" required/></>}
    <Note label="Description" name="description" value={p?.description||''}/>
  </>;
}
export function CatalogCard({title,subtitle,children}:{title:string;subtitle:string;children:ReactNode}) {
  return <section className="detail-card catalog-card"><h2>{title}</h2><p className="catalog-sub">{subtitle}</p>{children}</section>;
}
function Footer({save,back,legacy=false}:{save:string;back:()=>void;legacy?:boolean}) {
  return <div className={'catalog-footer'+(legacy?' op-legacy-footer':'')}><Button onClick={back}>Cancel</Button><Button type="submit" primary>{save}</Button></div>;
}
export default function CatalogOperational({id,refId,state,go,open,mutate}:CatalogProps) {
  const [module,title,description]=catalogOperationalRoutes[id],back=()=>go(module);
  const p=state.products.find(p=>p.id===refId),v=state.variants.find(v=>v.id===refId),product=state.products.find(p=>p.id===v?.pid);
  const r=state.records['Returns & Exchanges'].rows.find(x=>x[0]===refId),o=state.orders.find(o=>o.id===r?.[1]);
  const meta=(o?.demoReturnRequests as Record<string,{items:SaleLine[];size?:string;resolution?:string;note?:string;reviewNote?:string}>|undefined)?.[refId];
  const [mode,setMode]=useState('Stock received'),[qty,setQty]=useState('0'),[message,setMessage]=useState('');
  const n=Number(qty),delta=mode==='Stock received'?n:mode==='Stock removed'?-n:n-(v?.stock||0),valid=Number.isSafeInteger(n)&&n>=0&&delta!==0&&(v?.stock||0)+delta>=0;
  const submit=(e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault();const f=new FormData(e.currentTarget),value=(key:string)=>String(f.get(key)||'');
    if(id==='57'&&p){
      const name=value('name').trim(),price=Number(value('price')),compare=value('compareAt').trim();
      if(!name||!Number.isSafeInteger(price)||price<0||(compare&&(!Number.isSafeInteger(Number(compare))||Number(compare)<0))){setMessage('Check product name and pricing.');return}
      mutate(d=>{const item=d.products.find(x=>x.id===p.id);if(item)Object.assign(item,{name,price,brand:value('brand'),category:value('category'),description:value('description'),visibility:value('visibility'),compareAt:compare?Number(compare):null})},'Product updated');
      setMessage('Product updated in browser preview.');return;
    }
    if(id==='58'&&v){const reason=value('reason').trim();if(!valid||!reason){setMessage('Enter a valid stock adjustment and reason.');return}mutate(d=>adjustStock(d,v.id,delta,mode+' · '+reason),'Stock updated');setQty('0');setMessage('Stock updated in browser preview.');return}
    if(id==='59'&&r&&o){const decision=value('decision');if(!['Requested','Approved','Rejected','Completed'].includes(decision))return;mutate(d=>{const item=d.records['Returns & Exchanges'].rows.find(x=>x[0]===refId);const order=d.orders.find(x=>x.id===o.id);if(item)item[3]=decision;if(order)order.demoReturnRequests={...(order.demoReturnRequests as object||{}),[refId]:{...(meta||{items:o.lines.slice(0,1).map(l=>({vid:l.vid,qty:l.qty})),resolution:'Size exchange'}),reviewNote:value('note')}}},'Return request updated');back();return}
    if(id==='105'){
      const name=value('name').trim(),code=value('code').trim().toUpperCase(),price=Number(value('price')),include=f.has('includeVariant'),color=value('initialColor').trim(),size=value('initialSize').trim(),stock=Number(value('initialStock'));
      if(!name||!code||!Number.isSafeInteger(price)||price<0||state.products.some(x=>(x.code||x.id).toUpperCase()===code)){setMessage('Enter a unique product code, valid price and name.');return}
      if(include&&(!color||!size||!Number.isSafeInteger(stock)||stock<0)){setMessage('Enter valid initial variant values.');return}
      const pid='demo-'+Date.now();mutate(d=>{d.products.push({id:pid,code,name,price,brand:value('brand'),category:value('category'),description:value('description'),visibility:'Draft',collection:value('collection'),sizeGuide:value('sizeGuide'),colors:include?[color]:[],sizes:include?[size]:[]});if(include)d.variants.push({id:pid+'-0-0',pid,color,size,stock})},'Product created as draft');open('57',pid);return;
    }
  };
  let body:ReactNode;
  if(id==='57'&&p){
    const variants=state.variants.filter(v=>v.pid===p.id);
    body=<><div className="op-grid op-product-grid">
      <div className="op-area-info"><Card title="Product information"><ProductFields state={state} p={p}/></Card></div>
      <div className="op-area-media"><Card title="Product media"><div className="op-media">{['Main image','Image 2','Image 3'].map(t=><div className="op-image" key={t}><div><small>{t}</small></div></div>)}<div className="op-image"><Button onClick={()=>open('107',p.id)}>Add image</Button></div></div></Card></div>
      <div className="op-area-prices"><Card title="Pricing"><DetailField label="Selling price (IDR)" name="price" type="number" value={p.price} min={0} required/><DetailField label="Compare-at price (optional)" name="compareAt" type="number" value={p.compareAt??''} min={0}/></Card></div>
      <div className="op-area-publishing"><Card title="Publishing"><Status value={p.visibility||'Published'}/><DetailSelect label="Storefront visibility" name="visibility" opts={['Published','Draft','Hidden']} value={p.visibility||'Published'}/><p className="detail-copy">{p.visibility==='Draft'?'Saved as draft.':'Visible in the online store preview.'}</p></Card></div>
      <div className="op-area-variants"><Card title="Variants"><div className="op-variant-head"><Button onClick={()=>open('106',p.id)}>Add variant</Button></div><div className="op-variant-table"><table><thead><tr>{['SKU','Color','Size','Price','Available','Status'].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{variants.map(v=><tr key={v.id}><td>{v.id.toUpperCase()}</td><td>{v.color}</td><td>{v.size}</td><td>{money(p.price)}</td><td>{v.stock}</td><td><Status value={v.stock?'Active':'Out of stock'}/></td></tr>)}</tbody></table></div></Card></div>
    </div><Footer save="Save product" back={back} legacy/></>;
  }else if(id==='58'&&v&&product){
    const movements=state.stockHistory.filter(x=>x[1]===v.id);
    body=<div className="detail-grid op-stock-grid"><div className="detail-col">
      <Card title="Selected variant"><Item line={{vid:v.id,qty:1,price:product.price}} state={state}/><Status value={v.stock?'In stock':'Out of stock'}/></Card>
      <Card title="Adjustment details"><DetailSelect label="Location" name="location" opts={['Main warehouse (shared demo stock)']}/><DetailSelect label="Adjustment type" name="type" opts={['Stock received','Stock removed','Set physical count']} value={mode} change={setMode}/><DetailField label={mode==='Stock received'?'Quantity to add':mode==='Stock removed'?'Quantity to remove':'Counted stock'} name="quantity" type="number" min={0} value={qty} change={setQty} required/><Note label="Reason" name="reason"/><Callout>Stock movement will be recorded in this browser only.</Callout></Card>
    </div><div className="detail-col"><Card title="Stock summary"><div data-op-stock-summary><Row label="Current stock" value={v.stock+' units'}/><Row label="Adjustment" value={Number.isSafeInteger(n)?(delta>0?'+':'')+delta+' units':'—'}/><Row label="New stock" value={Number.isSafeInteger(n)&&v.stock+delta>=0?v.stock+delta+' units':'Invalid'} total/></div></Card><Actions label="Save adjustment" back={back} disabled={!valid}/><Card title="Movement history">{movements.length?<Timeline entries={movements.slice(0,4).map(m=>[String(m[5])+' · '+m[2]+' units',String(m[0])])}/>:<p className="detail-copy">No recorded movement for this variant.</p>}</Card></div></div>;
  }else if(id==='59'&&r&&o){
    body=<div className="detail-grid"><div className="detail-col"><Card title={'Request '+r[0]}><Status value={r[3]}/><Row label="Order" value={'#'+o.id}/><Row label="Customer" value={o.customer+' · '+o.channel+' order'}/><Row label="Reason" value={r[2]}/><p className="detail-copy">Recorded in the browser demo.</p></Card><Card title="Returned item">{(meta?.items||o.lines.slice(0,1)).map((l,i)=><Item key={i} line={l} state={state}/>)}{meta?.size&&<Row label="Requested size" value={meta.size}/>}<Row label="Requested resolution" value={meta?.resolution||'Size exchange'}/></Card><Card title="Customer explanation"><p className="detail-copy">{meta?.note||'No customer explanation recorded.'}</p><div className="op-media op-evidence"><div className="op-image"><div><Icon name="image"/></div><small>No evidence attached</small></div></div></Card></div><div className="detail-col"><Card title="Review decision"><Row label="Requested resolution" value={meta?.resolution||'Size exchange'}/><DetailSelect label="Decision" name="decision" opts={ [['Requested','Review pending'],['Approved','Approve request'],['Rejected','Reject request'],['Completed','Mark review complete']] } value={r[3]}/><Note label="Internal note" name="note" value={meta?.reviewNote||''}/></Card><Card title="Next step"><p className="detail-copy">Await returned item before completing the exchange.</p><Callout>Stock changes only after inspection. This review does not issue a refund.</Callout></Card><div className="op-actions"><Button onClick={back}>Back</Button><Button type="submit" primary>Confirm decision</Button></div></div></div>;
  }else if(id==='105'){
    const collections=state.records.Collections.rows.map(r=>r[0]),guides=state.records['Size Charts'].rows.map(r=>r[0]);
    body=<><div className="catalog-grid"><CatalogCard title="Product information" subtitle="Name, brand and pricing"><ProductFields state={state} create/></CatalogCard><CatalogCard title="Storefront settings" subtitle="Control how the product appears"><DetailSelect label="Storefront status" name="visibility" opts={['Draft']}/><DetailSelect label="Collection" name="collection" opts={ [['none','None'],...collections] } value={collections[0]}/><DetailSelect label="Size guide" name="sizeGuide" opts={ [['none','None'],...guides] } value={guides[0]}/><Callout>Save as draft before publishing. Add variants and images to go live.</Callout><details className="op-initial-variant"><summary>Configure initial variant (optional)</summary><DetailField label="Color" name="initialColor" value="Black"/><DetailField label="Size" name="initialSize" value="S"/><DetailField label="Initial stock" name="initialStock" type="number" min={0} value={0}/><Check name="includeVariant" label="Include this initial demo variant"/></details></CatalogCard></div><Footer save="Save draft" back={back}/></>;
  }else body=<Card title="Record unavailable"><p className="detail-copy">No matching demo record is available.</p><Button onClick={back}>Back</Button></Card>;
  return <form className={'admin-detail catalog-operational '+(id==='105'?'catalog-detail op-create-product':'legacy-operational')} data-detail={id} data-ref={refId} onSubmit={submit}>
    <header className="detail-head"><div><h1 tabIndex={-1}>{title}</h1><p>{description}</p></div>{id==='57'?<div className="op-heading-actions"><Button onClick={back}>Cancel</Button><Button type="submit" primary>Save product</Button></div>:<Button onClick={back}>Back</Button>}</header>{body}<p className="detail-preview" role="status">{message||'Interactive browser-only demo · No actual inventory, refunds, publication or uploads.'}</p>
  </form>;
}
