import type {CSSProperties} from 'react';
export type SkeletonKind='home'|'catalog'|'product'|'account'|'form'|'content'|'dashboard'|'table'|'detail'|'pos';
const items=(count:number)=>Array.from({length:count},(_,i)=>i);
function Block({w='100%',h=12,className=''}:{w?:string;h?:number;className?:string}){return <span className={'plts-sk-block '+className} style={{'--sk-width':w,'--sk-height':h+'px'} as CSSProperties}/>}
function Lines({count=4}:{count?:number}){return <div className="plts-sk-lines">{items(count).map(i=><Block key={i} w={['94%','78%','88%','56%'][i%4]}/>)}</div>}
function Cards({count=6}:{count?:number}){return <div className="plts-sk-cards">{items(count).map(i=><article className="plts-sk-card" key={i}><Block className="plts-sk-photo" h={150}/><Block w="75%"/><Block w="44%" h={10}/><Block w="38%" h={16}/></article>)}</div>}
function Table(){return <div className="plts-sk-table"><div className="plts-sk-tools"><Block w="44%" h={38}/><Block w="20%" h={38}/></div>{items(7).map(i=><div className="plts-sk-row" key={i}>{items(4).map(j=><Block key={j} w={j===0?'90%':j===3?'40%':'72%'} h={12}/>)}</div>)}</div>}
function Form(){return <div className="plts-sk-panel plts-sk-form">{items(4).map(i=><div key={i}><Block w="34%" h={10}/><Block h={44}/></div>)}<Block h={46}/></div>}
function Panel({children}:{children:React.ReactNode}){return <div className="plts-sk-panel">{children}</div>}
export function pageSkeletonKind(page:string):SkeletonKind{
 if(page==='home')return 'home';
 if(['shop','category','search-results','new-arrivals','best-deals','thumb-toe','wishlist'].includes(page))return 'catalog';
 if(page==='product')return 'product';
 if(['login','register','forgot-password','reset-password','contact','edit-profile','edit-address','return-request'].includes(page))return 'form';
 if(['my-account','order-history','address-book','order-detail','order-tracking','cart','checkout','confirmation','payment-pending','payment-failed','payment-expired','return-status'].includes(page))return 'account';
 return 'content';
}
export default function PageSkeleton({kind='content',compact=false}:{kind?:SkeletonKind;compact?:boolean}){
 return <section className={'plts-page-skeleton plts-sk-'+kind+(compact?' plts-sk-compact':'')} data-loading-skeleton={kind} role="status" aria-live="polite"><span className="plts-sk-sr">Loading content…</span><div className="plts-sk-visual" aria-hidden="true">
 <div className="plts-sk-title"><Block w="25%" h={10}/><Block w="46%" h={34}/><Block w="39%" h={12}/></div>
 {kind==='home'?<><div className="plts-sk-hero"><div><Block w="88%" h={52}/><Block w="68%" h={44}/><Lines count={2}/><Block w="68%" h={44}/></div><Block h={410}/></div><Cards count={4}/></>:kind==='catalog'?<div className="plts-sk-catalog-grid"><Panel><Block w="55%" h={18}/><Lines count={12}/></Panel><Cards/></div>:kind==='product'?<div className="plts-sk-two"><Block className="plts-sk-product-photo" h={475}/><Panel><Block w="85%" h={31}/><Block w="38%" h={20}/><Lines count={4}/><Block w="78%" h={42}/><Block h={48}/></Panel></div>:kind==='form'?<Form/>:kind==='table'?<Table/>:kind==='dashboard'?<><div className="plts-sk-metrics">{items(4).map(i=><Panel key={i}><Block w="55%"/><Block w="75%" h={26}/><Block w="40%"/></Panel>)}</div><div className="plts-sk-two"><Panel><Block w="60%" h={20}/><Block h={190}/></Panel><Panel><Block w="52%" h={20}/><Lines count={8}/></Panel></div><Table/></>:kind==='pos'?<div className="plts-sk-two plts-sk-pos-grid"><Cards/><Panel><Block w="55%" h={20}/><Lines count={9}/><Block h={42}/></Panel></div>:kind==='account'||kind==='detail'?<div className="plts-sk-two plts-sk-account-grid"><Panel><Block w="68%" h={20}/><Lines count={6}/></Panel><Panel><Block w="70%" h={25}/><Lines count={6}/><Block w="42%" h={44}/><Lines count={3}/></Panel></div>:<Panel><Block w="65%" h={26}/><Lines count={9}/><Block w="78%" h={180}/></Panel>}
 </div></section>;
}
