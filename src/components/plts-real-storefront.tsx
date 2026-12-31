"use client";
import DisplayHeading from "./plts-display-heading";
import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import PLTSR08,{isR08Page,type R08Page} from "./plts-r08";
import PLTSR07Account,{DISCOVERY_ROUTES,isAccountPage,isDiscoveryPage,type AccountPage,type DiscoveryPage,type Address,readDemoAddresses,saveDemoAddresses} from "./plts-r07";
type Page=AccountPage|DiscoveryPage|R08Page|"home"|"about"|"shop"|"category"|"product"|"wishlist"|"cart"|"checkout"|"confirmation";
type Category="All"|"Sportswear"|"Props"|"Socks"|"Equipment";
type Product={id:string;name:string;cat:Category;price:number;colors:string[];sizes:string[]};
type Line={key:string;id:string;size:string;color:string;quantity:number};
type Dialog="search"|"quick"|"quick-view"|"image-zoom"|"mini-cart"|"voucher-selector"|"address-selector"|"account"|"social"|"info"|"size-guide"|null;
const DATA:Product[]=[
{id:"flow",name:"Flow Leggings",cat:"Sportswear",price:890000,colors:["Black","White","Navy"],sizes:["S","M","L","XL"]},
{id:"sculpt",name:"Sculpt Leggings",cat:"Sportswear",price:930000,colors:["Black","Navy","Olive"],sizes:["S","M","L","XL"]},
{id:"drape",name:"Drape Pants",cat:"Sportswear",price:850000,colors:["Black","Brown","Mocha"],sizes:["S","M","L"]},
{id:"ruched",name:"Ruched Skirt Leggings",cat:"Sportswear",price:980000,colors:["Brown","Black"],sizes:["S","M","L"]},
{id:"frame",name:"Frame Zip Jacket",cat:"Sportswear",price:1200000,colors:["Black","White"],sizes:["S","M","L","XL"]},
{id:"airport",name:"Airport Flare Pants",cat:"Sportswear",price:950000,colors:["White","Black"],sizes:["S","M","L"]},
{id:"woody",name:"Woody Grip Socks",cat:"Socks",price:350000,colors:["Natural"],sizes:["S","M"]},
{id:"sapphire",name:"Sapphire Grip Socks",cat:"Socks",price:350000,colors:["Blue"],sizes:["S","M"]},
{id:"ocean",name:"Ocean Grip Socks",cat:"Socks",price:350000,colors:["Blue"],sizes:["S","M"]},
{id:"props",name:"Pilates Props Set",cat:"Props",price:560000,colors:["Neutral"],sizes:["One Size"]},
{id:"equipment",name:"Pilates Equipment",cat:"Equipment",price:1150000,colors:["Neutral"],sizes:["One Size"]}
];
const fmt=(n:number)=>"Rp"+n.toLocaleString("id-ID");
const getProduct=(id:string)=>DATA.find(x=>x.id===id)??DATA[0];
type StockVariant={pid:string;color:string;size:string;stock:number};
type QueueOrder={id?:string;payment?:string;items?:Array<{productId:string;color:string;size:string;qty:number}>};
function readDemoStock():StockVariant[]{
 // Same initial inventory as the admin preview. Once admin has persisted state, use its actual stock.
 const seed=DATA.flatMap((p,i)=>p.colors.flatMap((color,j)=>p.sizes.map((size,k)=>({pid:p.id,color,size,stock:(i*11+j*7+k*5+2)%26}))));
 if(typeof window==="undefined")return seed;
 try{
  const admin=JSON.parse(localStorage.getItem("plts.admin.demo.v3")??"null") as {variants?:StockVariant[];orders?:Array<{id:string}>}|null;
  const variants=Array.isArray(admin?.variants)?admin.variants:seed;
  const imported=new Set((Array.isArray(admin?.orders)?admin.orders:[]).map(o=>o.id));
  const raw=JSON.parse(localStorage.getItem("plts.demo.onlineOrders.v1")??"[]");
  const queue:QueueOrder[]=Array.isArray(raw)?raw:[];
  const pending=queue.filter(o=>o?.payment==="Paid"&&o.id&&!imported.has(o.id)).flatMap(o=>Array.isArray(o.items)?o.items:[]);
  return variants.map(v=>({...v,stock:Math.max(0,Number(v.stock)-pending.filter(x=>x?.productId===v.pid&&x.color===v.color&&x.size===v.size).reduce((n,x)=>n+(Number.isSafeInteger(x.qty)&&x.qty>0?x.qty:0),0))}));
 }catch{return seed}
}
const pages:Page[]=["home","about","shop","category","product","wishlist","cart","checkout","confirmation"];
const icon=(name:string,regular=false)=><i aria-hidden="true" className={(name==="instagram"?"fa-brands fa-":regular?"fa-regular fa-":"fa-solid fa-")+name}/>;
const SOCK_IMAGES:Record<string,{local:string;remote:string}>={
 woody:{local:"/thumbtoe/featured-01.jpg",remote:"https://thumbtoe.shop/web/product/big/202505/80a4390daaa68948ac7682bfc36e8a94.jpg"},
 sapphire:{local:"/thumbtoe/featured-02.jpg",remote:"https://thumbtoe.shop/web/product/small/202610/71edcf3ec9f856fb6a28f284cd48a966.jpg"},
 ocean:{local:"/thumbtoe/featured-03.jpg",remote:"https://thumbtoe.shop/web/product/small/202601/243bc111641e03901808cb03c551ddfd.jpg"}
};
function Photo({label="PLACE FOTO",className="",productId}:{label?:string;className?:string;productId?:string}){
 const photo=productId?SOCK_IMAGES[productId]:undefined;
 const [fallback,setFallback]=useState(false);
 const [broken,setBroken]=useState(false);
 useEffect(()=>{setFallback(false);setBroken(false)},[productId]);
 if(photo&&!broken){
   return <div className={"pls-photo has-photo "+className}>
      <img src={fallback?photo.remote:photo.local} alt={"Foto Thumb Toe — "+(productId??"")} loading="lazy" decoding="async" referrerPolicy="no-referrer"
       onError={()=>fallback?setBroken(true):setFallback(true)}/>
   </div>;
 }
 return <div className={"pls-photo pls-brand-image "+className} role="img" aria-label={label}><span className="pls-photo-brand">PLTS<small>ESSENTIAL</small></span></div>;
}
const EDITORIAL_TITLES:Record<string,string>={
 "MOVE FREELY.":"after-move-freely","FEEL STRONGER.":"after-feel-stronger",
 "BEST DEALS":"after-best-deals","NEW IN":"after-new-in","COLLECTIONS":"after-collections",
 "SHOP THE SET":"after-shop-the-set","Thumb Toe":"after-thumb-toe","Instagram PLTS":"after-instagram-plts",
 "Stay in the loop":"after-stay-in-loop","YOU MAY ALSO LIKE":"after-you-may-also-like",
 "SHOP ALL":"after-shop-all","SPORTSWEAR":"after-sportswear","SOCKS":"after-socks","PROPS":"after-props","EQUIPMENT":"after-equipment",
 "WISHLIST":"after-wishlist","SHOPPING BAG":"after-shopping-bag","CHECKOUT":"after-checkout","ORDER CONFIRMED":"after-order-confirmed","ABOUT PLTS":"after-about-plts",
 "Flow Leggings":"after-flow-leggings","Sculpt Leggings":"after-sculpt-leggings",
 "Drape Pants":"after-drape-pants","Ruched Skirt Leggings":"after-ruched-skirt-leggings",
 "Frame Zip Jacket":"after-frame-zip-jacket","Airport Flare Pants":"after-airport-flare-pants",
 "Woody Grip Socks":"after-woody-grip-socks","Sapphire Grip Socks":"after-sapphire-grip-socks",
 "Ocean Grip Socks":"after-ocean-grip-socks","Pilates Props Set":"after-pilates-props-set","Pilates Equipment":"after-pilates-equipment"
};
function Editorial({title}:{title:string}){
 const art=EDITORIAL_TITLES[title];
 return art?<img className="pls-editorial-svg" src={"/typography/"+art+".svg"+(art==="after-stay-in-loop"?"?v=3":"")} alt={title}/>:<>{title}</>;
}
function SectionTitle({title,description,children}:{title:string;description:string;children?:React.ReactNode}){
 return <div className="pls-section-title"><div><h2><Editorial title={title}/></h2><p>{description}</p></div>{children}</div>;
}
function ProductCard({p,liked,compact=false,removable=false,onOpen,onWish,onQuick,onPreview}:{p:Product;liked:boolean;compact?:boolean;removable?:boolean;onOpen:()=>void;onWish:()=>void;onQuick:()=>void;onPreview:()=>void}){
 return <article className={"pls-product-card"+(compact?" pls-compact":"")}>
  <div className="pls-product-image">
   <button className="pls-product-open" onClick={onOpen} type="button" aria-label={"Lihat detail "+p.name}><Photo productId={p.id}/><span className="pls-product-arrow">{icon("arrow-up-right-from-square")}</span></button><button type="button" className="pls-r10-preview-btn" aria-label={"Quick view "+p.name} onClick={onPreview}>Quick view</button>
   <button className={"pls-product-favorite"+(liked?" is-selected":"")} type="button" aria-label={(liked?"Hapus ":"Simpan ")+p.name+" dari wishlist"} aria-pressed={liked} onClick={onWish}>{icon("heart",!liked)}</button>
  </div>
  <div className="pls-product-meta"><span className="pls-kicker">{p.cat==="Socks"?"THUMB TOE":"PLTS COLLECTION"}</span>
   <button type="button" className="pls-product-title" onClick={onOpen}>{p.name}</button>
   <div className="pls-product-price">{fmt(p.price)}</div>
   <div className="pls-product-lower"><div className="pls-swatches"><span/><span/><span/></div><button className="pls-product-bag" aria-label={"Pilih varian "+p.name} onClick={onQuick}>{icon("bag-shopping")}</button></div>
   {removable&&<button type="button" className="pls-wishlist-remove" aria-label={"Hapus "+p.name+" dari wishlist"} onClick={onWish}>{icon("xmark")} REMOVE FROM WISHLIST</button>}
  </div>
 </article>;
}
export default function PLTSRealStorefront({initialPage="home"}:{initialPage?:"home"|"not-found"}={}){
 const [page,setPage]=useState<Page>(initialPage);
 const [routeDetail,setRouteDetail]=useState<string|undefined>();
 const [selectedId,setSelectedId]=useState("flow");
 const [cart,setCart]=useState<Line[]>([]);
 const [wishlist,setWishlist]=useState<string[]>([]);
 const [loaded,setLoaded]=useState(false);
 const [menu,setMenu]=useState(false);
 const [collectionsOpen,setCollectionsOpen]=useState(false);
 const [mobileCollections,setMobileCollections]=useState(false);
 const collectionsRef=useRef<HTMLDivElement>(null);
 const [dialog,setDialog]=useState<Dialog>(null);
 const [sizeGuideId,setSizeGuideId]=useState("flow");const [sizeGuideBack,setSizeGuideBack]=useState<Dialog>(null);
 const [zoomId,setZoomId]=useState("flow");const [zoomIndex,setZoomIndex]=useState(0);const [zoomBack,setZoomBack]=useState<Dialog>(null);
 const closeDialog=()=>setDialog(dialog==="size-guide"?sizeGuideBack:dialog==="image-zoom"?zoomBack:null);
 const openZoom=(id:string,index=0,back:Dialog=null)=>{setZoomId(id);setZoomIndex(index);setZoomBack(back);setDialog("image-zoom")};
 useEffect(()=>{if(!["quick-view","image-zoom","mini-cart","voucher-selector","address-selector"].includes(dialog||""))return;const original=document.activeElement as HTMLElement|null;const modal=document.querySelector<HTMLElement>(".pls-r10-shade [role=dialog]");const previous=document.body.style.overflow;document.body.style.overflow="hidden";modal?.querySelector<HTMLElement>("button")?.focus();const tab=(e:KeyboardEvent)=>{if(e.key!=="Tab"||!modal)return;const items=[...modal.querySelectorAll<HTMLElement>("button:not([disabled]),a[href],input:not([disabled]),select:not([disabled])")].filter(el=>el.offsetParent!==null);if(!items.length)return;const first=items[0],last=items[items.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}};document.addEventListener("keydown",tab);return()=>{document.body.style.overflow=previous;document.removeEventListener("keydown",tab);if(original?.isConnected)original.focus({preventScroll:true})}},[dialog]);
 const openSizeGuide=(id:string,back:Dialog=null)=>{setSizeGuideId(id);setSizeGuideBack(back);setDialog("size-guide")};
 const [quickId,setQuickId]=useState("flow");
 const [quickSize,setQuickSize]=useState("S");
 const [quickColor,setQuickColor]=useState("Black");
 const [description,setDescription]=useState("About PLTS");
 const [search,setSearch]=useState("");
 const [query,setQuery]=useState("");
 const [category,setCategory]=useState<Category>("All");
 const [sizeFilters,setSizeFilters]=useState<string[]>([]);
 const [inStockOnly,setInStockOnly]=useState(false);
 const [stockRevision,setStockRevision]=useState(0);
 const [sort,setSort]=useState("recommended");
 const [filterOpen,setFilterOpen]=useState(false);
 const [size,setSize]=useState("M");
 const [color,setColor]=useState("Black");
 const [promo,setPromo]=useState(0);
 const [promoPaused,setPromoPaused]=useState(false);
 const [newOffset,setNewOffset]=useState(0);
 const [notification,setNotification]=useState("");
 const [newsletter,setNewsletter]=useState("");
 const [subscribed,setSubscribed]=useState(false);
 const [coupon,setCoupon]=useState("");
 const [voucherDraft,setVoucherDraft]=useState("");const [voucherSelected,setVoucherSelected]=useState(true);const [voucherNotice,setVoucherNotice]=useState("");
 const [savedAddresses,setSavedAddresses]=useState<Address[]>([]);const [addressChoice,setAddressChoice]=useState("");const [addressAdding,setAddressAdding]=useState(false);const [addressNotice,setAddressNotice]=useState("");
 const [destination,setDestination]=useState({address:"",city:"",province:"",postal:""});
 const [catalogState,setCatalogState]=useState<"loading"|"error"|null>(null);const catalogTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const [couponValid,setCouponValid]=useState(false);
 const [shipping,setShipping]=useState("standard");
 const [payment,setPayment]=useState("va");
 const [paymentScenario,setPaymentScenario]=useState<"paid"|"pending"|"failed"|"expired">("paid");
 const [orderId,setOrderId]=useState("");
 const [orderTotal,setOrderTotal]=useState(0);
 const toastTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const checkoutLockedRef=useRef(false);
 const stock=useMemo(()=>loaded?readDemoStock():null,[loaded,stockRevision]);
 const stockFor=(id:string,c:string,s:string)=>stock?.find(v=>v.pid===id&&v.color===c&&v.size===s)?.stock??0;
 const current=getProduct(selectedId);
 const count=cart.reduce((n,item)=>n+item.quantity,0);
 const subtotal=cart.reduce((n,l)=>n+getProduct(l.id).price*l.quantity,0);
 const shipCost=shipping==="express"?35000:18000;
 const discount=couponValid?Math.floor(subtotal*.1):0;
 const total=subtotal+shipCost-discount;
 const go=useCallback((p:Page,detail?:string)=>{if(catalogTimer.current)clearTimeout(catalogTimer.current);setCatalogState(null);if(initialPage==="not-found"&&location.pathname!=="/"){location.assign("/#"+p+(detail?"?id="+encodeURIComponent(detail):""));return}setPage(p);setRouteDetail(detail);if(isDiscoveryPage(p)){setCategory(p==="thumb-toe"?"Socks":"All");setQuery(p==="search-results"?detail??"":"");setSizeFilters([]);setInStockOnly(false)}setMenu(false);setCollectionsOpen(false);setMobileCollections(false);setDialog(null);setFilterOpen(false);window.location.hash=p+(detail?"?id="+encodeURIComponent(detail):"");window.scrollTo({top:0,behavior:"instant"})},[initialPage]);
 const toast=(message:string)=>{setNotification(message);if(toastTimer.current)clearTimeout(toastTimer.current);toastTimer.current=setTimeout(()=>setNotification(""),2600)};
 useEffect(()=>{
  try{setCart(JSON.parse(localStorage.getItem("plts.v3.cart")||"[]"));setWishlist(JSON.parse(localStorage.getItem("plts.v3.wish")||"[]"))}catch{}
  try{const last=JSON.parse(sessionStorage.getItem("plts.demo.lastOrder")||"null");if(last&&typeof last.id==="string"&&Number.isFinite(last.total)){setOrderId(last.id);setOrderTotal(last.total)}}catch{}
   setLoaded(true);
  const hash=()=>{const [h,params]=location.hash.replace(/^#\/?/,"").split("?");const routeParams=new URLSearchParams(params??"");const id=routeParams.get("id");const state=routeParams.get("state");setCatalogState((h==="shop"||h==="search-results")&&(state==="loading"||state==="error")?state:null);if(state==="loading"||state==="error"){window.scrollTo({top:0,behavior:"instant"});setNotification("")}setRouteDetail(id??undefined);if(isDiscoveryPage(h)){setCategory(h==="thumb-toe"?"Socks":"All");setQuery(h==="search-results"?id??"":"");if(h==="search-results")setSearch(id??"");setSizeFilters([]);setInStockOnly(false)}
      if(h==="product"&&id){const p=DATA.find(x=>x.id===id);if(!p){setPage("not-found");return}if(p){setSelectedId(p.id);setSize(old=>p.sizes.includes(old)?old:p.sizes[0]);setColor(old=>p.colors.includes(old)?old:p.colors[0])}}
      if(h==="category"&&(!id||!["Sportswear","Props","Socks","Equipment"].includes(id))){setPage("not-found");return}
      if(h==="category"&&id&&["Sportswear","Props","Socks","Equipment"].includes(id)){setCategory(id as Category);setQuery("")}
      if(h==="shop"){setCategory("All");setQuery(id??"");if(id)setSearch(id)}
      if(!h)setPage(initialPage);else if(pages.includes(h as Page)||isR08Page(h)||isAccountPage(h)||isDiscoveryPage(h))setPage(h as Page);else setPage("not-found");
   };
  hash();window.addEventListener("hashchange",hash);
  const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){setMenu(false);setCollectionsOpen(false);setMobileCollections(false);setDialog(null);setFilterOpen(false)}};
  document.addEventListener("keydown",escape);
  return()=>{window.removeEventListener("hashchange",hash);document.removeEventListener("keydown",escape);if(toastTimer.current)clearTimeout(toastTimer.current);if(catalogTimer.current)clearTimeout(catalogTimer.current)};
 },[]);
 useEffect(()=>{const refresh=()=>setStockRevision(n=>n+1);const change=(e:StorageEvent)=>{if(!e.key||e.key==="plts.admin.demo.v3"||e.key==="plts.demo.onlineOrders.v1")refresh()};window.addEventListener("focus",refresh);window.addEventListener("storage",change);return()=>{window.removeEventListener("focus",refresh);window.removeEventListener("storage",change)}},[]);
 useEffect(()=>{if(loaded)try{localStorage.setItem("plts.v3.cart",JSON.stringify(cart))}catch{}},[cart,loaded]);
 useEffect(()=>{if(loaded)try{localStorage.setItem("plts.v3.wish",JSON.stringify(wishlist))}catch{}},[wishlist,loaded]);
 useEffect(()=>{
  const mq=window.matchMedia("(prefers-reduced-motion: reduce)");
  if(mq.matches||typeof IntersectionObserver==="undefined")return;
  const obs=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add("pls-revealed");obs.unobserve(entry.target)}}),{threshold:.05,rootMargin:"0px 0px 18px 0px"});
  document.querySelectorAll(".pls-reveal").forEach((el,i)=>{(el as HTMLElement).style.setProperty("--delay",((i%4)*45)+"ms");obs.observe(el)});
  return()=>obs.disconnect();
 },[page,category,newOffset,query,sizeFilters,inStockOnly,sort]);
 useEffect(()=>{if(page==="checkout")checkoutLockedRef.current=false},[page]);
 useEffect(()=>{
   if(page!=="home"||promoPaused||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
   const timer=window.setTimeout(()=>setPromo(v=>(v+1)%3),4500);
   return()=>window.clearTimeout(timer);
 },[page,promoPaused,promo]);
 useEffect(()=>{if(!collectionsOpen)return;const outside=(e:PointerEvent)=>{if(!collectionsRef.current?.contains(e.target as Node))setCollectionsOpen(false)};document.addEventListener("pointerdown",outside);return()=>document.removeEventListener("pointerdown",outside)},[collectionsOpen]);
 const jump=(id:string)=>{if(page!=="home"){go("home");setTimeout(()=>document.getElementById(id)?.scrollIntoView({behavior:"smooth",block:"start"}),35)}else document.getElementById(id)?.scrollIntoView({behavior:"smooth",block:"start"});setMenu(false);setCollectionsOpen(false);setMobileCollections(false)};
 const shopCategory=(cat:Category)=>{setCategory(cat);setQuery("");setSizeFilters([]);go(cat==="All"?"shop":"category",cat==="All"?undefined:cat)};
 const chooseProduct=(p:Product)=>{setSelectedId(p.id);setColor(p.colors[0]);setSize(p.sizes[0]);go("product",p.id)};
 const toggleWish=(p:Product)=>{const liked=wishlist.includes(p.id);setWishlist(old=>liked?old.filter(id=>id!==p.id):[...old,p.id]);toast(liked?"Removed from wishlist":"Saved to wishlist")};
 const add=(p:Product,s?:string,c?:string,q=1)=>{
  const sz=s??p.sizes[0],cl=c??p.colors[0],key=p.id+"|"+sz+"|"+cl;
   if(!p.sizes.includes(sz)||!p.colors.includes(cl)){toast("Please select a valid color and size");return}
   const available=readDemoStock().find(v=>v.pid===p.id&&v.color===cl&&v.size===sz)?.stock??0;
   if((cart.find(l=>l.key===key)?.quantity??0)+q>available){toast("Not enough stock for "+p.name+" ("+cl+" / "+sz+")");return}
  setCart(old=>{const found=old.find(x=>x.key===key);return found?old.map(x=>x.key===key?{...x,quantity:x.quantity+q}:x):[...old,{key,id:p.id,size:sz,color:cl,quantity:q}]});
  setDialog(null);toast(p.name+" added to shopping bag");
 };
 const quickAdd=(p:Product,view=false)=>{setQuickId(p.id);setQuickSize(p.sizes[0]);setQuickColor(p.colors[0]);setDialog(view?"quick-view":"quick")};
 const card=(p:Product,compact=false,removable=false)=><ProductCard key={p.id} p={p} compact={compact} removable={removable} liked={wishlist.includes(p.id)} onOpen={()=>chooseProduct(p)} onWish={()=>toggleWish(p)} onQuick={()=>quickAdd(p)} onPreview={()=>quickAdd(p,true)}/>;
 const items=useMemo(()=>{
  const a=DATA.filter(p=>(page!=="thumb-toe"||p.cat==="Socks")&&(page!=="new-arrivals"||["flow","sculpt","drape","ruched","frame","woody"].includes(p.id))&&(page!=="best-deals"||DATA.slice(0,4).includes(p))&&(category==="All"||p.cat===category)&&(sizeFilters.length===0||p.sizes.some(s=>sizeFilters.includes(s)))&&(p.name+" "+p.cat).toLowerCase().includes(query.toLowerCase())&&(!inStockOnly||stock===null||stock.some(v=>v.pid===p.id&&v.stock>0&&(sizeFilters.length===0||sizeFilters.includes(v.size)))));
  if(sort==="low")a.sort((x,y)=>x.price-y.price);
  if(sort==="high")a.sort((x,y)=>y.price-x.price);
  if(sort==="az")a.sort((x,y)=>x.name.localeCompare(y.name));
  return a;
 },[category,sizeFilters,query,sort,inStockOnly,stock,page]);
 const changeQty=(key:string,delta:number)=>{const line=cart.find(l=>l.key===key);if(!line)return;if(delta>0&&line.quantity+delta>(readDemoStock().find(v=>v.pid===line.id&&v.color===line.color&&v.size===line.size)?.stock??0)){toast("Not enough stock for this variant");return}setCart(old=>old.map(l=>l.key===key?{...l,quantity:Math.max(0,l.quantity+delta)}:l).filter(l=>l.quantity>0))};
 const searchGo=(e:React.FormEvent)=>{e.preventDefault();setQuery(search.trim());setCategory("All");setSizeFilters([]);go("search-results",search.trim()||undefined)};
 const submitOrder=(e:React.FormEvent<HTMLFormElement>)=>{
  e.preventDefault();
  if(checkoutLockedRef.current)return;
  if(!cart.length){toast("Shopping bag is empty");return}
  checkoutLockedRef.current=true;
  try{
    const queueKey="plts.demo.onlineOrders.v1";
    const rawQueue=JSON.parse(localStorage.getItem(queueKey)??"[]") as unknown;
    if(!Array.isArray(rawQueue))throw new Error("Antrean order demo tidak valid.");
    const queue=rawQueue as Array<{id?:string;payment?:string;items?:Array<{productId:string;color:string;size:string;qty:number}>}>;
    const items=cart.map(l=>({productId:l.id,color:l.color,size:l.size,qty:l.quantity}));
    if(items.some(x=>!DATA.some(p=>p.id===x.productId&&p.colors.includes(x.color)&&p.sizes.includes(x.size))||!Number.isSafeInteger(x.qty)||x.qty<1)){
      throw new Error("Ada varian produk yang tidak dikenali admin. Periksa keranjang.");
    }
    // Read-only stock validation also covers a fresh browser before admin is opened.
    const availableStock=readDemoStock();
    for(const item of items){
      const variant=availableStock.find(v=>v.pid===item.productId&&v.color===item.color&&v.size===item.size);
      if(!variant||item.qty>variant.stock)throw new Error("Stok demo "+getProduct(item.productId).name+" ("+item.color+"/"+item.size+") tidak mencukupi.");
    }
    const d=new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Jakarta",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(new Date());
    const part=(type:string)=>d.find(x=>x.type===type)?.value??"";
    const orderDate=part("year")+"-"+part("month")+"-"+part("day");
    const paymentMethods:Record<string,string>={va:"Virtual Account",qris:"QRIS",ewallet:"E-wallet",transfer:"Bank Transfer"};
    const timestamp=Date.now();
    let id="PLTS-DEMO-"+timestamp;
    let serial=1;
    while(queue.some(o=>o.id===id)){id="PLTS-DEMO-"+timestamp+"-"+serial;serial++}
    const demoOrder={
      id,
      customer:"Demo customer", // never persist email, phone or address
      payment:"Paid" as const, // simulated payment; admin deducts stock on import
      method:paymentMethods[payment]??"Virtual Account",
      date:orderDate,
      shipping:shipCost,
      discount,
      items
    };
    // Non-paid scenarios stay in the current browser session, not in the paid admin import queue.
    if(paymentScenario!=="paid"){
      const attempt={...demoOrder,id:"PLTS-TRY-"+timestamp,payment:paymentScenario,total,expiresAt:paymentScenario==="expired"?timestamp-1000:timestamp+30*60*1000};
      sessionStorage.setItem("plts.demo.paymentAttempt.v1",JSON.stringify(attempt));
      setPaymentScenario("paid");
      go(paymentScenario==="pending"?"payment-pending":paymentScenario==="failed"?"payment-failed":"payment-expired",attempt.id);
      return;
    }
    // Commit the paid order before clearing the storefront cart. If storage fails,
    // checkout stays open so the customer can retry without losing products.
    localStorage.setItem(queueKey,JSON.stringify([...queue,demoOrder]));
    setStockRevision(n=>n+1);
    setOrderId(id);
    setOrderTotal(total);
    try{sessionStorage.setItem("plts.demo.lastOrder",JSON.stringify({id,total}))}catch{}
    setCart([]);
    setCouponValid(false);
    setCoupon("");
    go("confirmation");
  }catch(err){
    toast(err instanceof Error?err.message:"Pesanan belum tersimpan. Ulangi checkout.");
    checkoutLockedRef.current=false;
  }
 };
 const openAccount=()=>{let signed=false;try{signed=sessionStorage.getItem("plts.r07.demoSignedIn")==="1"||localStorage.getItem("plts.r07.rememberDemo")==="1"}catch{}go(signed?"my-account":"login")};
 const showInfo=(name:string)=>{setDescription(name);setDialog("info")};
 return <div className="pls-store">
  <div className="pls-alert">PLTS ESSENTIAL <span>DESIGN PREVIEW · PRODUCT PRICES AND TRANSACTIONS ARE SIMULATED</span></div>
  <header className="pls-header"><div className="pls-container pls-header-body">
   <button type="button" className="pls-header-icon pls-menu-button" onClick={()=>{setMenu(!menu);setMobileCollections(false)}} aria-expanded={menu} aria-label={menu?"Close menu":"Open menu"}>{icon(menu?"xmark":"bars")}</button>
   <button className="pls-brand" onClick={()=>go("home")} aria-label="PLTS Essential Homepage"><img className="pls-brand-symbol" src="/plts-logo.svg" alt="" /><span className="pls-brand-text">PLTS<small>ESSENTIAL</small></span></button>
   <nav className="pls-nav"><button onClick={()=>shopCategory("All")}>Shop</button><button onClick={()=>go("new-arrivals")}>New In</button><div ref={collectionsRef} className={"pls-collections-nav"+(collectionsOpen?" is-open":"")} onMouseEnter={()=>setCollectionsOpen(true)} onMouseLeave={()=>setCollectionsOpen(false)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget as Node|null))setCollectionsOpen(false)}}><button type="button" className="pls-collections-trigger" aria-expanded={collectionsOpen} aria-controls="pls-collections-dropdown" onClick={()=>setCollectionsOpen(v=>!v)} onKeyDown={e=>{if(e.key==="ArrowDown"){e.preventDefault();setCollectionsOpen(true);requestAnimationFrame(()=>collectionsRef.current?.querySelector<HTMLButtonElement>(".pls-collections-dropdown button")?.focus())}if(e.key==="Escape")setCollectionsOpen(false)}}>Collections {icon("angle-down")}</button><div id="pls-collections-dropdown" className="pls-collections-dropdown" inert={!collectionsOpen}><button onClick={()=>jump("collections")}>All Collections {icon("angle-right")}</button>{(["Sportswear","Props","Socks","Equipment"] as Category[]).map(cat=><button key={cat} onClick={()=>shopCategory(cat)}>{cat}{icon("angle-right")}</button>)}</div></div><button onClick={()=>go("thumb-toe")}>Thumb Toe</button><button onClick={()=>go("about")} aria-current={page==="about"?"page":undefined}>About</button></nav>
   <div className="pls-header-tools"><button className="pls-header-icon" aria-label="Search products" onClick={()=>setDialog("search")}>{icon("magnifying-glass")}</button><button className="pls-header-icon pls-account-button" aria-label="Account" onClick={openAccount}>{icon("user",true)}</button><button className="pls-header-icon" aria-label={"Wishlist "+wishlist.length} onClick={()=>go("wishlist")}>{icon("heart",true)}{wishlist.length>0&&<span className="pls-indicator"/>}</button><button className="pls-header-icon" aria-label={"Shopping bag "+count} onClick={()=>setDialog("mini-cart")}>{icon("bag-shopping")}{count>0&&<span className="pls-count">{count}</span>}</button></div>
  </div></header>
  {menu&&<><button className="pls-scrim" aria-label="Close mobile menu" onClick={()=>{setMenu(false);setMobileCollections(false)}}/><nav className="pls-mobile-menu"><button onClick={()=>shopCategory("All")}>Shop All {icon("angle-right")}</button><button onClick={()=>go("new-arrivals")}>New In {icon("angle-right")}</button><button aria-expanded={mobileCollections} aria-controls="pls-mobile-collections" onClick={()=>setMobileCollections(v=>!v)}>Collections {icon(mobileCollections?"angle-up":"angle-down")}</button><div id="pls-mobile-collections" className={"pls-mobile-collections"+(mobileCollections?" is-open":"")} inert={!mobileCollections}><div><button onClick={()=>jump("collections")}>All Collections {icon("angle-right")}</button>{(["Sportswear","Props","Socks","Equipment"] as Category[]).map(cat=><button key={cat} onClick={()=>shopCategory(cat)}>{cat}{icon("angle-right")}</button>)}</div></div>{[["Thumb Toe",()=>go("thumb-toe")],["About Us",()=>go("about")],["My Account",openAccount],["Best Deals",()=>go("best-deals")],["Wishlist",()=>go("wishlist")],["Shopping Bag",()=>go("cart")]].map(([name,act])=><button key={String(name)} onClick={act as ()=>void}>{String(name)}{icon("angle-right")}</button>)}</nav></>}
  <main className="pls-main" key={page}>
   {isR08Page(page)&&<PLTSR08 key={page+":"+routeDetail} page={page} go={go} detail={routeDetail} productName={id=>DATA.find(p=>p.id===id)?.name??id}/>} 
   {isAccountPage(page)&&<PLTSR07Account key={page+":"+routeDetail} page={page} go={go} detail={routeDetail} productName={id=>DATA.find(p=>p.id===id)?.name??id} productPrice={id=>DATA.find(p=>p.id===id)?.price??0}/>}
   {page==="home"&&<>
    <section className="pls-hero" aria-label="PLTS Essential hero campaign"><div className="pls-container pls-hero-content"><div className="pls-hero-left"><h1><Editorial title="MOVE FREELY."/><Editorial title="FEEL STRONGER."/></h1><p>Premium activewear and Pilates essentials designed for movement, balance, and everyday confidence.</p><form className="pls-searchbar" onSubmit={searchGo}><input value={search} onChange={e=>setSearch(e.target.value)} aria-label="Search products" placeholder="Search products, collections, and more"/><button aria-label="Search" type="submit">{icon("magnifying-glass")}</button></form><div className="pls-quick-categories"><b>SHOP BY CATEGORY</b><div>{["Leggings","Sports Bras","Sets","Props","Accessories"].map(c=><button key={c} onClick={()=>shopCategory(c==="Props"?"Props":c==="Accessories"?"Equipment":"Sportswear")}>{c}</button>)}</div></div></div><div className="pls-hero-benefits"><div>{icon("truck-fast")}<span>Official PLTS Store<small>Shop PLTS essentials</small></span></div><div>{icon("shield-halved")}<span>Secure Checkout<small>Demo payment options</small></span></div><div>{icon("headset")}<span>Customer Support<small>We're here for you</small></span></div></div></div></section>
    <section className="pls-section" id="best-deals"><div className="pls-container"><SectionTitle title="BEST DEALS" description="Featured promotions and curated offers from PLTS Essential."><button className="pls-button is-outline" onClick={()=>go("best-deals")}>VIEW ALL {icon("arrow-right")}</button></SectionTitle><div className="pls-promo" aria-roledescription="carousel" aria-label="PLTS Essential Best Deals"><div className="pls-deal-track" style={{transform:`translate3d(-${promo*100}%,0,0)`}}>
       {[
         {src:"/best-deals/01-movement.webp",alt:"PLTS Essential — Move Freely campaign",title:"MOVE FREELY.",desc:"Everyday essentials for movement."},
         {src:"/best-deals/02-studio-essentials.webp",alt:"PLTS Essential — Studio Essentials",title:"STUDIO ESSENTIALS",desc:"Made for your everyday practice."},
         {src:"/best-deals/03-everyday-edit.webp",alt:"PLTS Essential — The Everyday Edit",title:"THE EVERYDAY EDIT",desc:"Considered pieces for every routine."}
       ].map((banner,i)=><div key={banner.src}
         className={"pls-deal-slide pls-deal-slide-"+i}
         aria-hidden={promo!==i}
       >
         <img src={banner.src} alt={banner.alt} loading="eager" decoding="async" fetchPriority={i===0?"high":"auto"} onError={e=>{e.currentTarget.style.visibility="hidden";e.currentTarget.parentElement?.classList.add("is-image-unavailable")}}/>
         <div className="pls-promo-v02-mobile-copy" aria-hidden="true">
           <span>PLTS ESSENTIAL</span><h3>{banner.title}</h3><p>{banner.desc}</p>
         </div>
       </div>)}</div>
       <button className="pls-button is-primary" onClick={()=>promo===0?shopCategory("Sportswear"):promo===1?shopCategory("Props"):jump("shop-the-set")}>SHOP NOW {icon("arrow-right")}</button>
      </div><div className="pls-promo-pages">{[0,1,2].map(i=><button key={i} aria-label={"Banner "+(i+1)} aria-current={promo===i} onClick={()=>setPromo(i)}/>) }<button type="button" className="pls-deal-pause" aria-label={promoPaused?"Play banners":"Pause banners"} onClick={()=>setPromoPaused(v=>!v)}>{icon(promoPaused?"play":"pause")}</button></div></div></section>
    <section className="pls-section" id="new-in"><div className="pls-container"><SectionTitle title="NEW IN" description="Fresh arrivals selected from the latest PLTS Essential collection."><div className="pls-arrows"><button aria-label="Previous products" onClick={()=>setNewOffset(n=>(n+3)%4)}>{icon("angle-left")}</button><button aria-label="Next products" onClick={()=>setNewOffset(n=>(n+1)%4)}>{icon("angle-right")}</button></div></SectionTitle><div className="pls-grid4 pls-reveal">{[...DATA.slice(0,4).slice(newOffset),...DATA.slice(0,4).slice(0,newOffset)].map(p=>card(p))}</div><div className="pls-center"><button className="pls-button is-outline" onClick={()=>go("new-arrivals")}>VIEW ALL PRODUCTS {icon("arrow-right")}</button></div></div></section>
    <div className="pls-services"><div className="pls-container">{[["bag-shopping","Curated Collections","PLTS essentials"],["shield-halved","Secure Checkout","Demo payment options"],["receipt","Order Updates","Track your order"],["headset","Customer Care","Support from PLTS"]].map(v=><div key={v[0]}>{icon(v[0])}<span><b>{v[1]}</b><small>{v[2]}</small></span></div>)}</div></div>
    <section className="pls-section" id="collections"><div className="pls-container"><SectionTitle title="COLLECTIONS" description="Find the pieces that fit your practice and your everyday."/><div className="pls-grid4 pls-reveal">{[["Sportswear","Leggings, tops, and sets"],["Props","Mats, blocks, and rings"],["Socks","Grip socks and more"],["Equipment","Studio essentials"]].map(v=><button className="pls-collection" key={v[0]} onClick={()=>shopCategory(v[0] as Category)}><Photo label={v[0]}/><span><b>{v[0]}</b><small>{v[1]}</small><strong>SHOP NOW {icon("angle-right")}</strong></span></button>)}</div></div></section>
    <section className="pls-section pls-set-section" id="shop-the-set"><div className="pls-container"><SectionTitle title="SHOP THE SET" description="Build the complete look, with each item priced separately."/><div className="pls-set-grid pls-reveal"><Photo label="FULL LOOK PHOTO"/><div><h3>The Movement Set</h3><p>Complete your studio outfit. Each piece is available separately.</p>{["flow","frame","sculpt"].map(id=>{const p=getProduct(id);return <div className="pls-set-item" key={id}><button onClick={()=>chooseProduct(p)}><Photo label="PHOTO"/></button><button className="pls-set-name" onClick={()=>chooseProduct(p)}><b>{p.name}</b><small>{p.colors.join(" · ")}</small></button><strong>{fmt(p.price)}</strong></div>})}<div className="pls-set-total"><span>FULL LOOK</span><strong>{fmt(["flow","frame","sculpt"].reduce((n,id)=>n+getProduct(id).price,0))}</strong></div><button className="pls-button is-primary pls-full" onClick={()=>{["flow","frame","sculpt"].forEach(id=>add(getProduct(id)));go("cart")}}>ADD THE LOOK {icon("arrow-right")}</button></div></div></div></section>
    <section className="pls-section pls-thumb" id="thumb-toe"><div className="pls-container pls-thumb-layout"><div className="pls-thumb-copy"><h2><Editorial title="Thumb Toe"/></h2><p>Explore Thumb Toe grip socks, designed for comfort, confidence, and control through every movement.</p><button className="pls-button is-primary" onClick={()=>go("thumb-toe")}>EXPLORE THUMB TOE {icon("arrow-right")}</button></div><div className="pls-grid3 pls-thumb-cards">{DATA.filter(p=>p.cat==="Socks").slice(0,3).map(p=>card(p,true))}</div></div></section>
    <section className="pls-section pls-social" id="instagram"><div className="pls-container"><SectionTitle title="Instagram PLTS" description="Selected PLTS and Thumb Toe campaign imagery."><button className="pls-button is-primary" onClick={()=>setDialog("social")}>FOLLOW INSTAGRAM {icon("arrow-right")}</button></SectionTitle><div className="pls-grid5 pls-reveal">{[
      {id:1,src:"/thumbtoe/featured-01.jpg",fallback:"https://thumbtoe.shop/web/product/big/202505/80a4390daaa68948ac7682bfc36e8a94.jpg",pos:"center",alt:"Thumb Toe campaign photo one"},
      {id:2,src:"/thumbtoe/featured-02.jpg",fallback:"https://thumbtoe.shop/web/product/small/202610/71edcf3ec9f856fb6a28f284cd48a966.jpg",pos:"center",alt:"Thumb Toe campaign photo two"},
      {id:3,src:"/hero-banner.webp",fallback:"/hero-banner.webp",pos:"78% center",alt:"PLTS hero campaign editorial"},
      {id:4,src:"/thumbtoe/featured-03.jpg",fallback:"https://thumbtoe.shop/web/product/small/202601/243bc111641e03901808cb03c551ddfd.jpg",pos:"center",alt:"Thumb Toe campaign photo three"},
      {id:5,src:"/hero-banner.webp",fallback:"/hero-banner.webp",pos:"93% 70%",alt:"PLTS activewear editorial"}
    ].map(item=><button className="pls-social-post" key={item.id} aria-label={"Lihat editorial "+item.id} onClick={()=>setDialog("social")}>
       <img src={item.src} alt={item.alt} style={{objectPosition:item.pos}} loading="lazy" decoding="async" onError={e=>{const img=e.currentTarget;if(img.getAttribute("data-fallback")!=="tried"){img.setAttribute("data-fallback","tried");img.src=item.fallback}else{img.style.visibility="hidden"}}}/>
       <span>{icon("instagram")}</span>
    </button>)}</div></div></section>
   </>}
   {page==="about"&&<div className="pls-about-page">
      <section className="pls-about-intro">
        <div className="pls-container">
          <nav className="pls-breadcrumb" aria-label="Breadcrumb"><button onClick={()=>go("home")}>Home</button>{icon("angle-right")}<span>About</span></nav>
          <h1 className="pls-about-title"><Editorial title="ABOUT PLTS"/></h1>
        </div>
      </section>
      <section className="pls-container pls-about-content">
        <div className="pls-about-campaign">
          <img src="/hero-banner.webp" alt="PLTS Essential activewear campaign — sportswear editorial" loading="eager" decoding="async"/>
        </div>
        <div className="pls-about-narrative">
          <h2>
            <picture>
              <source media="(max-width:700px)" srcSet="/typography/after-about-story-mobile.svg"/>
              <img src="/typography/after-about-story.svg" alt="Movement, balance, and confidence."/>
            </picture>
          </h2>
          <p>PLTS Essential brings together activewear and Pilates essentials designed to support movement in the studio and everyday life.</p>
        </div>
        <div className="pls-about-values">
          <article><h3>Movement</h3><p>Pieces for an active routine.</p></article>
          <article><h3>Comfort</h3><p>Designed around everyday wear.</p></article>
          <article><h3>Confidence</h3><p>Essentials that move with you.</p></article>
        </div>
      </section>
   </div>}
   {!catalogState&&isDiscoveryPage(page)&&<section className={"pls-discovery pd-"+page}><style>{`
.pls-discovery .pd-head{background:#F7F7F7;min-height:120px;padding:18px 0 28px}.pls-discovery .pd-head h1{font-family:After,"After Regular","Plus Jakarta Sans",Arial,sans-serif;font-size:38px;line-height:1.25;font-weight:400;margin:10px 0 0;letter-spacing:0}.pls-discovery .pd-body{padding-top:48px;padding-bottom:64px}.pd-hero{display:grid;grid-template-columns:1fr 1fr;min-height:360px;background:#EEEAE4;margin-bottom:48px}.pd-copy{padding:48px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:12px}.pd-copy h2,.pd-body h2{font-family:After,"After Regular","Plus Jakarta Sans",Arial,sans-serif;font-size:30px;font-weight:400;line-height:1.25;margin:0}.pd-copy h2{font-size:42px;line-height:1.17}.pd-copy p,.pd-body>p{color:#595959;margin:0 0 16px}.pd-art{background:#F0EEEB;display:grid;place-items:center;text-align:center;color:#86796d;min-height:240px;letter-spacing:.12em;font-size:10px}.pd-kicker{font-size:11px;letter-spacing:.14em;color:#8e7b67;font-weight:700}.pd-toolbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:22px 0 24px}.pd-toolbar>div{display:flex;align-items:center;gap:12px}.pd-toolbar select,.pd-filter{background:#fff;color:#202020;border:1px solid #aaa;border-radius:2px;padding:10px 14px;min-height:44px;font-size:12px;cursor:pointer}.pd-toolbar select{width:196px}.pd-toolbar .pd-filter{display:none}.pd-best-deals .pd-toolbar .pd-filter{display:inline-block}.pd-results{display:grid;grid-template-columns:232px minmax(0,1fr);gap:24px;align-items:start}.pd-results .pd-filter-panel{border:1px solid #ddd;padding:20px;min-height:440px;display:flex;flex-direction:column;align-items:stretch;gap:18px}.pd-filter-panel label{display:flex;align-items:center;gap:8px}.pd-filter-panel fieldset{display:grid;gap:10px;margin:0;padding:0;border:0}.pd-filter-panel legend{font-weight:700;margin-bottom:10px}.pd-filter-panel fieldset+fieldset{border-top:1px solid #dedbd7;padding-top:16px}.pd-size-options{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px}.pd-size-options button{min-height:36px;border:1px solid #d8d5d1;background:white;color:#202020;border-radius:2px;font-size:12px;transition:background var(--pls-hover),color var(--pls-hover);cursor:pointer}.pd-size-options button[aria-pressed=true]{background:#202020;color:white;border-color:#202020}.pd-size-options button:focus-visible{outline:2px solid #a58d78;outline-offset:2px}.pd-filter-title{display:flex;justify-content:space-between;align-items:center;gap:12px}.pd-filter-title button{border:0;background:none;cursor:pointer;font:inherit}.pd-filter-apply{display:none}.pd-products{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:24px}.pd-best-deals .pd-results:not(.is-filtered){grid-template-columns:minmax(0,1fr)}.pd-best-deals .pd-results:not(.is-filtered) .pd-filter-panel{display:none}.pd-best-deals .pd-results:not(.is-filtered) .pd-products{grid-template-columns:repeat(4,minmax(0,1fr))}.pd-item{position:relative;min-width:0}.pd-new{position:absolute;left:24px;top:24px;z-index:1;background:white;padding:5px 8px;font-weight:700;font-size:10px;pointer-events:none}.pd-search{max-width:560px;display:flex;gap:8px;margin:0 0 24px}.pd-search input{min-width:0;flex:1;border:1px solid #d8d5d1;padding:12px;font:inherit}.pd-search button{min-height:44px}.pd-products .pls-product-card{min-width:0}.pd-products .pls-product-open .pls-photo{height:auto;aspect-ratio:301.3/331}.pd-best-deals .pd-products .pls-product-open .pls-photo{aspect-ratio:278/306}.pd-products .pls-product-bag{border:0!important;background:transparent!important;box-shadow:none!important}
@media(max-width:767px){.pls-discovery .pd-head{min-height:108px;padding:16px 0 24px}.pls-discovery .pd-head h1{font-size:25px}.pls-discovery .pd-body{padding-top:24px;padding-bottom:42px}.pd-hero{grid-template-columns:minmax(0,1fr);min-height:350px;gap:0;margin-bottom:40px}.pd-copy{padding:20px;gap:8px}.pd-copy h2{font-size:25px}.pd-body h2{font-size:23px}.pd-art{min-height:180px}.pd-toolbar{flex-wrap:wrap;font-size:12px}.pd-toolbar>div{width:100%;gap:12px}.pd-toolbar select,.pd-toolbar .pd-filter{display:block;flex:1;width:0;padding:8px;font-size:11px}.pd-results,.pd-best-deals .pd-results.is-filtered{grid-template-columns:minmax(0,1fr)}.pd-results:not(.is-filtered) .pd-filter-panel{display:none}.pd-results .pd-filter-panel{min-height:0}.pd-filter-apply{display:block}.pd-products,.pd-best-deals .pd-results:not(.is-filtered) .pd-products{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.pd-products .pls-product-open .pls-photo,.pd-best-deals .pd-products .pls-product-open .pls-photo{aspect-ratio:153/168}.pd-search button{padding:8px 12px}.pd-new{top:16px;left:16px}}
`}</style><div className="pd-head"><div className="pls-container"><div className="pls-breadcrumb"><button onClick={()=>go("home")}>Home</button>{icon("angle-right")}<span>{DISCOVERY_ROUTES.find(([id])=>id===page)?.[1]}</span></div><h1><DisplayHeading title={(DISCOVERY_ROUTES.find(([id])=>id===page)?.[1]??"").toUpperCase()}/></h1></div></div><div className="pls-container pd-body">
    {page==="thumb-toe"&&<><div className="pd-hero"><div className="pd-copy"><span className="pd-kicker">THUMB TOE</span><h2 className="pd-thumb-heading"><span className="pd-thumb-heading-desktop"><DisplayHeading title="GRIP. MOVE."/><DisplayHeading title="REPEAT."/></span><span className="pd-thumb-heading-mobile"><DisplayHeading title="GRIP. MOVE. REPEAT."/></span></h2><p>Grip socks for studio practice and everyday comfort.</p><button className="pls-button is-primary" onClick={()=>document.getElementById("pd-product-list")?.scrollIntoView({behavior:"smooth"})}>SHOP SOCKS</button></div><div className="pd-art" role="img" aria-label="Thumb Toe campaign placeholder">THUMB TOE CAMPAIGN</div></div><h2><DisplayHeading title="SHOP GRIP SOCKS"/></h2></>}
    {page==="new-arrivals"&&<p>Fresh arrivals for your everyday movement.</p>}
    {page==="best-deals"&&<><div className="pd-hero"><div className="pd-copy"><span className="pd-kicker">FEATURED OFFERS</span><h2><DisplayHeading title="THE STUDIO EDIT"/></h2><p>Discover selected pieces and current offers.</p><button className="pls-button is-primary" onClick={()=>document.getElementById("pd-product-list")?.scrollIntoView({behavior:"smooth"})}>VIEW OFFERS</button></div><div className="pd-art" role="img" aria-label="Campaign image placeholder">CAMPAIGN IMAGE</div></div><h2><DisplayHeading title="SHOP THE OFFERS"/></h2></>}
    {page==="search-results"&&<><form className="pd-search" onSubmit={searchGo}><button className="pd-search-icon" aria-label="Search" type="submit">{icon("magnifying-glass")}</button><input aria-label="Search products" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search PLTS products..."/><button type="button" aria-label="Clear search" className="pd-search-icon" onClick={()=>{setSearch("");setQuery("");go("search-results")}}>{icon("xmark")}</button></form><strong className="pd-search-title">{query?'Results for “'+query+'”':"All products"}</strong></>}
    <div className="pd-toolbar" id="pd-product-list"><span>{items.length} products</span><div><button className="pd-filter" onClick={()=>setFilterOpen(v=>!v)} aria-expanded={filterOpen}>FILTER {icon("sliders")}</button><select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">SORT BY: RECOMMENDED</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="az">Name: A–Z</option></select></div></div>
    <div className={"pd-results"+(filterOpen?" is-filtered":"")}><aside className="pd-filter-panel"><div className="pd-filter-title"><strong>FILTER BY</strong><button onClick={()=>{setCategory(page==="thumb-toe"?"Socks":"All");setSizeFilters([]);setInStockOnly(false)}}>Clear</button></div><fieldset><legend>Category</legend>{(["Sportswear","Props","Socks","Equipment"] as Category[]).map(c=><label key={c}><input type="checkbox" checked={category===c} disabled={page==="thumb-toe"&&c!=="Socks"} onChange={()=>setCategory(category===c?"All":c)}/>{c}</label>)}</fieldset><fieldset><legend>Size</legend><div className="pd-size-options">{(page==="thumb-toe"?["S","M"]:["S","M","L","XL"]).map(s=><button type="button" key={s} aria-label={"Filter size "+s} aria-pressed={sizeFilters.includes(s)} onClick={()=>setSizeFilters(a=>a.includes(s)?a.filter(x=>x!==s):[...a,s])}>{s}</button>)}</div></fieldset><fieldset><legend>Availability</legend><label><input type="checkbox" checked={inStockOnly} onChange={e=>setInStockOnly(e.target.checked)}/>In stock</label></fieldset><button className="pls-button is-primary pd-filter-apply" onClick={()=>setFilterOpen(false)}>SHOW PRODUCTS</button></aside>
    {items.length?<div className="pd-products">{items.map(p=><div className="pd-item pls-reveal" key={p.id}>{page==="new-arrivals"&&<span className="pd-new">NEW</span>}{card(p)}</div>)}</div>:<div className="pls-empty"><h3>No matching products</h3><p>Try another search or clear your filters.</p><button className="pls-button is-primary" onClick={()=>{setCategory(page==="thumb-toe"?"Socks":"All");setSizeFilters([]);setInStockOnly(false);if(page==="search-results"){setSearch("");go("search-results")}}}>CLEAR FILTERS</button></div>}</div>
   </div></section>}
   {catalogState&&<section className="pls-container pls-r10-catalog-state" aria-label={catalogState==="loading"?"Loading products":"Product error"} data-r10-state={catalogState}><div className="pls-breadcrumb"><button onClick={()=>go("home")}>Home</button>{icon("angle-right")}<span>Shop</span></div><h1>{catalogState==="loading"?"SHOP ALL":"SEARCH RESULTS"}</h1>{catalogState==="loading"?<><div className="pls-r10-loading-banner" role="status">Loading products…</div><div className="pls-r10-skeleton-grid" aria-busy="true"><aside aria-hidden="true">{Array.from({length:8},(_,i)=><span key={i}/>)}</aside><div className="pls-r10-skeleton-cards" aria-hidden="true">{Array.from({length:6},(_,i)=><article key={i}><div/><span/><span/><span/></article>)}</div></div></>:<div className="pls-r10-error" role="alert"><div className="pls-r10-error-icon">!</div><h2>Unable to load products</h2><p>Check your connection and try again.</p><button className="pls-button is-primary" onClick={()=>{setCatalogState("loading");if(catalogTimer.current)clearTimeout(catalogTimer.current);catalogTimer.current=setTimeout(()=>go("search-results",query||undefined),600)}}>TRY AGAIN</button><button className="pls-r10-detail-link" onClick={()=>shopCategory("All")}>Back to Shop All</button></div>}<p className="pls-r10-review-note">Interaction state preview · simulated, no service outage.</p></section>}{!catalogState&&(page==="shop"||page==="category")&&<section className="pls-container pls-page"><div className="pls-breadcrumb"><button onClick={()=>go("home")}>Home</button>{icon("angle-right")}<span>{page==="shop"?"Shop":category}</span></div><h1><Editorial title={page==="shop"||category==="All"?"SHOP ALL":category.toUpperCase()}/></h1><div className="pls-toolbar"><span>{query?"Search: "+query:"Explore all products"} · {items.length} products</span><div><button className="pls-filter-trigger" onClick={()=>setFilterOpen(true)}>{icon("sliders")} FILTER</button><select aria-label="Sort products" value={sort} onChange={e=>setSort(e.target.value)}><option value="recommended">Sort by: Recommended</option><option value="low">Price: Low to High</option><option value="high">Price: High to Low</option><option value="az">Name: A–Z</option></select></div></div><div className="pls-catalog-grid"><aside className={"pls-filters"+(filterOpen?" is-open":"")}><div className="pls-filter-title"><b>FILTER BY</b><button aria-label="Close filter" onClick={()=>setFilterOpen(false)}>{icon("xmark")}</button></div><fieldset><legend>Category</legend>{(["Sportswear","Props","Socks","Equipment"] as Category[]).map(c=><label key={c}><input type="checkbox" checked={category===c} onChange={()=>setCategory(category===c?"All":c)}/>{c}</label>)}</fieldset><fieldset><legend>Size</legend>{["XS","S","M","L","XL","One Size"].map(s=><label key={s}><input type="checkbox" checked={sizeFilters.includes(s)} onChange={()=>setSizeFilters(a=>a.includes(s)?a.filter(x=>x!==s):[...a,s])}/>{s}</label>)}</fieldset><fieldset><legend>Availability</legend><label><input type="checkbox" checked={inStockOnly} onChange={e=>setInStockOnly(e.target.checked)}/>In stock</label></fieldset><button className="pls-filter-clear" onClick={()=>{setCategory("All");setSizeFilters([]);setQuery("");setInStockOnly(false)}}>CLEAR FILTERS</button><button className="pls-button is-primary pls-filter-apply" onClick={()=>setFilterOpen(false)}>SHOW PRODUCTS</button></aside><div>{items.length?<div className="pls-grid3 pls-list">{items.map(p=>card(p))}</div>:<div className="pls-empty"><h3>No matching products</h3><p>Try clearing your search or changing the filters.</p><button className="pls-button is-primary" onClick={()=>{setCategory("All");setSizeFilters([]);setQuery("");setInStockOnly(false)}}>CLEAR FILTERS</button></div>}</div></div></section>}
   {page==="product"&&<section className="pls-container pls-page"><div className="pls-breadcrumb"><button onClick={()=>go("home")}>Home</button>{icon("angle-right")}<button onClick={()=>shopCategory(current.cat)}>{current.cat}</button>{icon("angle-right")}<span>{current.name}</span></div><div className="pls-detail-layout"><div className="pls-gallery">{[1,2,3,4].map(i=><button type="button" className="pls-zoom-open" key={i} aria-label={"Zoom product image "+i} onClick={()=>openZoom(current.id,i-1)}><Photo productId={i===1?current.id:undefined} label={"PRODUCT PHOTO "+i}/></button>)}</div><div className="pls-detail-info"><span className="pls-kicker">{current.cat==="Socks"?"THUMB TOE":"PLTS ESSENTIAL"}</span><h1><Editorial title={current.name}/></h1><h3>{fmt(current.price)}</h3><p>Designed for everyday movement. Explore the available colors and sizes below.</p><div className="pls-option"><b>COLOR <span>{color}</span></b><div className="pls-choices">{current.colors.map(c=><button aria-pressed={color===c} className={color===c?"selected":""} key={c} onClick={()=>setColor(c)}>{c}</button>)}</div></div><div className="pls-option"><b>SIZE <button onClick={()=>openSizeGuide(current.id)}>Size Guide {icon("ruler")}</button></b><div className="pls-choices">{current.sizes.map(s=><button aria-pressed={size===s} className={size===s?"selected":""} key={s} onClick={()=>setSize(s)}>{s}</button>)}</div></div>{stock&&<p role="status" className="pls-muted">{stockFor(current.id,color,size)>0?"In stock":"Out of stock"}</p>}<button className="pls-button is-primary pls-full" disabled={stock!==null&&stockFor(current.id,color,size)===0} onClick={()=>add(current,size,color)}>ADD TO BAG {icon("bag-shopping")}</button><button className="pls-button is-outline pls-full" onClick={()=>toggleWish(current)}>{wishlist.includes(current.id)?"SAVED TO WISHLIST":"ADD TO WISHLIST"} {icon("heart",true)}</button><details><summary>PRODUCT DETAILS {icon("angle-down")}</summary><p>Product specifications will be available with the official catalogue.</p></details><details><summary>SHIPPING & RETURNS {icon("angle-down")}</summary><p>Review our customer care information.</p><button onClick={()=>go("shipping-delivery")}>Shipping &amp; Delivery</button> · <button onClick={()=>go("returns-policy")}>Returns &amp; Exchanges</button></details></div></div><div className="pls-related"><SectionTitle title="YOU MAY ALSO LIKE" description="Discover more PLTS essentials."/><div className="pls-grid4">{DATA.filter(p=>p.id!==current.id).slice(0,4).map(p=>card(p))}</div></div></section>}
   {page==="wishlist"&&<section className="pls-container pls-page"><div className="pls-breadcrumb"><button onClick={()=>go("home")}>Home</button>{icon("angle-right")}<span>Wishlist</span></div><h1><Editorial title="WISHLIST"/></h1><p className="pls-muted">{wishlist.length} saved products</p>{wishlist.length?<div className="pls-grid4">{wishlist.map(id=>card(getProduct(id),false,true))}</div>:<div className="pls-empty">{icon("heart",true)}<h3>Your wishlist is empty</h3><p>Save your favorite PLTS pieces here.</p><button className="pls-button is-primary" onClick={()=>shopCategory("All")}>DISCOVER PRODUCTS</button></div>}</section>}
   {page==="cart"&&<section className="pls-container pls-page"><div className="pls-breadcrumb"><button onClick={()=>go("home")}>Home</button>{icon("angle-right")}<span>Shopping Bag</span></div><h1><Editorial title="SHOPPING BAG"/></h1><div className="pls-cart-layout"><div>{cart.length?cart.map(l=>{const p=getProduct(l.id);return <article className="pls-cart-line" key={l.key}><button className="pls-cart-image" onClick={()=>chooseProduct(p)}><Photo productId={p.id}/></button><div className="pls-cart-info"><button className="pls-cart-name" onClick={()=>chooseProduct(p)}>{p.name}</button><p>{l.color} / {l.size}</p><button className="pls-remove" onClick={()=>setCart(a=>a.filter(x=>x.key!==l.key))}>REMOVE</button></div><div className="pls-cart-amount"><strong>{fmt(p.price*l.quantity)}</strong><div className="pls-quantity"><button disabled={l.quantity<=1} aria-label="Decrease quantity" onClick={()=>changeQty(l.key,-1)}>−</button><output>{l.quantity}</output><button aria-label="Increase quantity" onClick={()=>changeQty(l.key,1)}>+</button></div></div></article>}):<div className="pls-empty"><h3>Your bag is empty</h3><p>Choose your next PLTS essential.</p><button className="pls-button is-primary" onClick={()=>shopCategory("All")}>SHOP ALL</button></div>}</div><aside className="pls-summary"><h3>ORDER SUMMARY</h3><div><span>Subtotal ({count} items)</span><b>{fmt(subtotal)}</b></div><div><span>Shipping</span><span>At checkout</span></div><div className="pls-total"><b>TOTAL</b><strong>{fmt(subtotal)}</strong></div><button className="pls-button is-primary pls-full" disabled={!cart.length} onClick={()=>go("checkout")}>PROCEED TO CHECKOUT {icon("arrow-right")}</button><button className="pls-continue" onClick={()=>shopCategory("All")}>CONTINUE SHOPPING</button><p>This is a simulation — no real payment.</p></aside></div></section>}
   {page==="checkout"&&<section className="pls-container pls-page"><div className="pls-breadcrumb"><button onClick={()=>go("cart")}>Shopping Bag</button>{icon("angle-right")}<span>Checkout</span></div><h1><Editorial title="CHECKOUT"/></h1>{!cart.length?<div className="pls-empty"><h3>Your bag is empty</h3><button className="pls-button is-primary" onClick={()=>shopCategory("All")}>SHOP NOW</button></div>:<form className="pls-checkout-layout" onSubmit={submitOrder}><div className="pls-checkout-fields"><h3>CONTACT INFORMATION</h3><div className="pls-field-grid">{[["First Name","first","text"],["Last Name","last","text"],["Email","email","email"],["Phone","phone","tel"]].map(v=><label key={v[1]}>{v[0]}<input required type={v[2]} name={v[1]} placeholder={v[0]} minLength={v[1]==="phone"?8:undefined}/></label>)}</div><h3>SHIPPING ADDRESS</h3><button type="button" className="pls-r10-pick-link" onClick={()=>{const a=readDemoAddresses();setSavedAddresses(a);setAddressChoice(a[0]?.id??"");setAddressAdding(false);setAddressNotice("");setDialog("address-selector")}}>Select saved address {icon("angle-right")}</button><div className="pls-field-grid">{[["Address","address"],["City","city"],["Province","province"],["Postal Code","postal"]].map(v=><label key={v[1]}>{v[0]}<input required name={v[1]} placeholder={v[0]} value={destination[v[1] as keyof typeof destination]} onChange={e=>setDestination(d=>({...d,[v[1]]:e.target.value}))}/></label>)}</div><h3>SHIPPING METHOD</h3><div className="pls-pay-options">{[["standard","Regular shipping",18000],["express","Express shipping",35000]].map(v=><label key={v[0]}><input type="radio" name="shipping" checked={shipping===v[0]} onChange={()=>setShipping(String(v[0]))}/>{v[1]} <b>{fmt(Number(v[2]))}</b></label>)}</div><h3>PAYMENT METHOD</h3><div className="pls-pay-options">{[["va","Virtual Account"],["qris","QRIS"],["ewallet","E-wallet"],["transfer","Bank Transfer"]].map(v=><label key={v[0]}><input type="radio" name="payment" checked={payment===v[0]} onChange={()=>setPayment(v[0])}/>{v[1]} <small>SIMULATION</small></label>)}</div><label className="pls-demo-payment-choice">Payment simulation<select aria-label="Payment simulation" value={paymentScenario} onChange={e=>setPaymentScenario(e.target.value as typeof paymentScenario)}><option value="paid">Successful payment</option><option value="pending">Pending payment</option><option value="failed">Failed payment</option><option value="expired">Expired payment</option></select></label><button className="pls-button is-primary pls-full pls-submit" type="submit">PLACE DEMO ORDER {icon("arrow-right")}</button></div><aside className="pls-summary"><h3>YOUR ORDER</h3>{cart.map(l=><div key={l.key}><span>{getProduct(l.id).name} × {l.quantity}</span><b>{fmt(getProduct(l.id).price*l.quantity)}</b></div>)}<div className="pls-voucher"><b>VOUCHER CODE</b><button type="button" className="pls-r10-pick-link" onClick={()=>{setVoucherDraft(coupon);setVoucherSelected(true);setVoucherNotice("");setDialog("voucher-selector")}}>Choose voucher {icon("angle-right")}</button><div><input aria-label="Voucher code" placeholder="Enter code" value={coupon} onChange={e=>{setCoupon(e.target.value);setCouponValid(false)}}/><button type="button" onClick={()=>{if(coupon.trim().toUpperCase()==="PLTSDEMO"){setCouponValid(true);toast("Voucher applied, 10% demo discount")}else{setCouponValid(false);toast("Invalid code. Try PLTSDEMO")}}}>APPLY</button></div>{couponValid&&<small>PLTSDEMO · 10% applied (demo)</small>}</div><div><span>Subtotal</span><b>{fmt(subtotal)}</b></div><div><span>Shipping</span><b>{fmt(shipCost)}</b></div>{couponValid&&<div><span>Discount</span><b>−{fmt(discount)}</b></div>}<div className="pls-total"><b>TOTAL</b><strong>{fmt(total)}</strong></div><p>All transactions are simulated. No payments are collected.</p></aside></form>}</section>}
   {page==="confirmation"&&!orderId&&<section className="pls-container pls-page"><div className="pls-empty"><h3>No completed order yet</h3><p>Complete a demo checkout to view your order confirmation.</p><button className="pls-button is-primary" onClick={()=>shopCategory("All")}>SHOP NOW</button></div></section>}
   {page==="confirmation"&&orderId&&<section className="pls-container pls-confirm"><span>{icon("check")}</span><h1><Editorial title="ORDER CONFIRMED"/></h1><p>Your demo order has been completed successfully.</p><strong>{orderId||"PLTS-DEMO"}</strong><p>Simulated amount: {fmt(orderTotal)}</p><p>Pembayaran simulasi berstatus Paid. Pesanan dikirim ke Admin PLTS di browser ini; tidak ada pembayaran nyata.</p><div><button className="pls-button is-primary" onClick={()=>shopCategory("All")}>CONTINUE SHOPPING</button><button className="pls-button is-outline" onClick={()=>go("home")}>BACK TO HOME</button><a className="pls-button is-outline" href="/admin/" target="_blank" rel="noopener noreferrer">VIEW IN ADMIN {icon("arrow-up-right-from-square")}</a></div></section>}
  </main>
  {!isR08Page(page)&&!isAccountPage(page)&&!isDiscoveryPage(page)&&<section className="pls-newsletter"><div className="pls-container"><div><h2><Editorial title="Stay in the loop"/></h2><p>New arrivals, collection updates, and PLTS stories.</p></div><form onSubmit={e=>{e.preventDefault();setSubscribed(true);toast("Demo newsletter updated — no email sent")}}><input aria-label="Newsletter email" required type="email" value={newsletter} onChange={e=>setNewsletter(e.target.value)} placeholder="Your email address"/><button type="submit" className="pls-button is-primary">{subscribed?"SUBSCRIBED":"SUBSCRIBE"}</button></form></div></section>}
  <footer className="pls-footer" id="footer-about"><div className="pls-container"><div className="pls-footer-grid"><div><button className="pls-brand" onClick={()=>go("home")}><img className="pls-brand-symbol" src="/plts-logo.svg" alt="" /><span className="pls-brand-text">PLTS<small>ESSENTIAL</small></span></button><p>Premium activewear and Pilates essentials for movement, balance, and everyday confidence.</p></div><div><b>SHOP</b>{["All Products","New In","Sportswear","Props","Socks"].map(v=><button key={v} onClick={()=>v==="New In"?go("new-arrivals"):shopCategory(v==="All Products"?"All":v as Category)}>{v}</button>)}</div><div><b>COLLECTION</b>{["Sportswear","Thumb Toe","Equipment"].map(v=><button key={v} onClick={()=>v==="Thumb Toe"?go("thumb-toe"):shopCategory(v as Category)}>{v}</button>)}</div><div><b>ABOUT</b>{["Our Story","Brand Profile","Contact Us"].map(v=><button key={v} onClick={()=>v==="Contact Us"?go("contact"):go("about")}>{v}</button>)}</div><div><b>SUPPORT</b>{([["faq","FAQ"],["shipping-delivery","Shipping & Delivery"],["returns-policy","Returns & Exchanges"],["payment-info","Payment"],["privacy-policy","Privacy Policy"]] as const).map(([id,label])=><button key={id} onClick={()=>go(id)}>{label}</button>)}</div></div><div className="pls-copyright"><span>© 2026 PLTS Essential. All rights reserved.</span><span>MOVE WITH CONFIDENCE.</span></div></div></footer>
  {notification&&<div className="pls-toast" role="status">{icon("circle-check")} {notification}</div>}
  {dialog&&<div className={"pls-modal-shade"+(["quick-view","image-zoom","mini-cart","voucher-selector","address-selector"].includes(dialog)?" pls-r10-shade":"")} onMouseDown={e=>{if(e.target===e.currentTarget)closeDialog()}}><div className={"pls-modal"+(dialog==="size-guide"?" pls-size-guide":dialog==="quick-view"?" pls-r10-quick-view":dialog==="image-zoom"?" pls-r10-zoom":dialog==="mini-cart"?" pls-r10-mini":dialog==="voucher-selector"?" pls-r10-voucher":dialog==="address-selector"?" pls-r10-address":"")} role="dialog" aria-modal="true" aria-label={dialog==="size-guide"?"Size Guide":dialog==="quick-view"?"Quick View":dialog==="image-zoom"?"Image Zoom":dialog==="mini-cart"?"Shopping Bag preview":dialog==="voucher-selector"?"Apply Voucher":dialog==="address-selector"?"Select Address":"PLTS dialog"}><button className="pls-modal-close" aria-label="Close" onClick={closeDialog}>{["quick-view","image-zoom","mini-cart","voucher-selector","address-selector"].includes(dialog)?"×":icon("xmark")}</button>
    {dialog==="size-guide"?<><h3 id="size-guide-title">Size Guide</h3><div className="pls-size-guide-body"><p>{getProduct(sizeGuideId).name} · Measurements in cm</p>{sizeGuideId==="flow"?<><table><thead><tr>{["Size","Waist","Hip","Length"].map(v=><th key={v} scope="col">{v}</th>)}</tr></thead><tbody>{[["XS","60–64","84–88","88"],["S","64–68","88–92","89"],["M","68–72","92–96","90"],["L","72–76","96–100","91"],["XL","76–80","100–104","92"]].map(row=><tr key={row[0]}>{row.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table><p>Between sizes? Refer to the final product measurements before choosing your size.</p><p className="pls-size-note">Sample measurements from the approved UI, not a confirmed product specification.</p></>:<><table><thead><tr><th scope="col">Available size</th><th scope="col">Measurements</th></tr></thead><tbody>{getProduct(sizeGuideId).sizes.map(v=><tr key={v}><td>{v}</td><td>To be confirmed</td></tr>)}</tbody></table><p>Product-specific measurements are not yet confirmed. Contact Customer Care before selecting your size.</p></>}<button className="pls-button is-outline pls-full" onClick={closeDialog}>DONE</button></div></>:
    dialog==="quick-view"?<><h3 className="pls-r10-title">Quick View</h3><div className="pls-r10-qv-grid"><button className="pls-zoom-open pls-r10-qv-photo" aria-label="Zoom quick view image" onClick={()=>openZoom(quickId,0,"quick-view")}><Photo productId={quickId}/></button><div className="pls-r10-qv-body"><h3>{getProduct(quickId).name}</h3><strong>{fmt(getProduct(quickId).price)}</strong><div className="pls-option"><b>COLOR: {quickColor.toUpperCase()}</b><div className="pls-choices pls-r10-swatches">{getProduct(quickId).colors.map(c=><button className={c===quickColor?"selected":""} aria-label={c} title={c} aria-pressed={c===quickColor} key={c} style={{backgroundColor:({Black:"#1f1f1f",White:"#d9d5d1",Navy:"#36445c",Brown:"#806351",Mocha:"#ad9785",Olive:"#788264",Natural:"#d9c6a5",Blue:"#7492a7",Neutral:"#c9c1b6"} as Record<string,string>)[c]||"#ddd"}} onClick={()=>setQuickColor(c)}/>)}</div></div><div className="pls-option"><b>SIZE: {quickSize} <button onClick={()=>openSizeGuide(quickId,"quick-view")}>Size guide</button></b><div className="pls-choices">{getProduct(quickId).sizes.map(s=><button className={s===quickSize?"selected":""} aria-pressed={s===quickSize} key={s} onClick={()=>setQuickSize(s)}>{s}</button>)}</div></div><p role="status">{stockFor(quickId,quickColor,quickSize)>0?"In stock":"Out of stock"}</p><div className="pls-r10-qv-actions"><button className="pls-r10-detail-link" onClick={()=>chooseProduct(getProduct(quickId))}>View full product details</button><button className="pls-button is-primary pls-full" disabled={stock!==null&&stockFor(quickId,quickColor,quickSize)===0} onClick={()=>add(getProduct(quickId),quickSize,quickColor)}>ADD TO BAG</button></div></div></div></>:
    dialog==="image-zoom"?<><h3>{getProduct(zoomId).name}</h3><div className="pls-r10-zoom-main"><button className="pls-r10-zoom-arrow" aria-label="Previous image" onClick={()=>setZoomIndex(i=>(i+3)%4)}>‹</button><Photo productId={zoomIndex===0?zoomId:undefined} label={"PRODUCT IMAGE · ZOOM VIEW "+(zoomIndex+1)}/><button className="pls-r10-zoom-arrow" aria-label="Next image" onClick={()=>setZoomIndex(i=>(i+1)%4)}>›</button></div><div className="pls-r10-zoom-count">{zoomIndex+1} / 4</div><div className="pls-r10-zoom-thumbs">{[0,1,2,3].map(i=><button key={i} className={i===zoomIndex?"selected":""} aria-label={"Show image "+(i+1)} aria-pressed={i===zoomIndex} onClick={()=>setZoomIndex(i)}><Photo productId={i===0?zoomId:undefined} label={"Product image "+(i+1)}/></button>)}</div></>:
    dialog==="mini-cart"?<><h3 className="pls-r10-title">Shopping Bag ({count})</h3><div className="pls-r10-mini-lines">{cart.length?cart.map(l=>{const p=getProduct(l.id);return <article key={l.key} className="pls-r10-mini-line"><button className="pls-zoom-open" onClick={()=>chooseProduct(p)} aria-label={"View "+p.name}><Photo productId={p.id}/></button><div><b>{p.name}</b><small>{l.color} / {l.size}</small><strong>{fmt(p.price*l.quantity)}</strong><div className="pls-quantity"><button disabled={l.quantity<=1} aria-label="Decrease quantity" onClick={()=>changeQty(l.key,-1)}>−</button><output>{l.quantity}</output><button aria-label="Increase quantity" onClick={()=>changeQty(l.key,1)}>+</button></div></div><button className="pls-r10-remove" aria-label={"Remove "+p.name} onClick={()=>setCart(a=>a.filter(x=>x.key!==l.key))}>×</button></article>}):<p>Your shopping bag is empty.</p>}{cart.length>0&&<p className="pls-r10-mini-note">Saved for your next movement.</p>}</div><div className="pls-r10-mini-summary"><div><span>Subtotal</span><strong>{fmt(subtotal)}</strong></div><p>Shipping calculated at checkout.</p><button className="pls-button is-primary pls-full" disabled={!cart.length} onClick={()=>go("checkout")}>CHECKOUT</button><button className="pls-button is-outline pls-full" onClick={()=>go("cart")}>VIEW SHOPPING BAG</button></div></>:
    dialog==="voucher-selector"?<><h3 className="pls-r10-title">Apply Voucher</h3><div className="pls-r10-voucher-body"><div className="pls-r10-voucher-entry"><input aria-label="Enter voucher code" placeholder="Enter voucher code" value={voucherDraft} onChange={e=>{setVoucherDraft(e.target.value);setVoucherNotice("")}}/><button className="pls-button is-primary" onClick={()=>{if(voucherDraft.trim().toUpperCase()==="PLTSDEMO"){setVoucherSelected(true);setVoucherNotice("Demo voucher selected.");}else{setVoucherSelected(false);setVoucherNotice("Invalid demo code. Try PLTSDEMO.")}}}>APPLY</button></div><b className="pls-r10-voucher-kicker">AVAILABLE VOUCHERS</b><label className="pls-r10-choice-card"><input type="radio" name="voucherChoice" checked={voucherSelected} onChange={()=>{setVoucherSelected(true);setVoucherDraft("PLTSDEMO");setVoucherNotice("")}}/><span><strong>PLTSDEMO</strong><small>Example · 10% off eligible items</small></span></label><p>Eligibility, minimum spend and expiry are validated at checkout.</p>{voucherNotice&&<p role="status" className="pls-r10-voucher-status">{voucherNotice}</p>}</div><button className="pls-button is-primary pls-full pls-r10-selector-cta" disabled={!voucherSelected} onClick={()=>{setCoupon("PLTSDEMO");setCouponValid(true);setDialog(null);toast("Voucher applied, 10% demo discount")}}>USE SELECTED VOUCHER</button></>:
    dialog==="address-selector"?<><h3 className="pls-r10-title">Select Address</h3><div className="pls-r10-address-body">{addressAdding?<form className="pls-r10-address-form" onSubmit={e=>{e.preventDefault();const f=new FormData(e.currentTarget),a:Address={id:"demo-"+Date.now(),label:String(f.get("label")),recipient:String(f.get("recipient")),street:String(f.get("street")),city:String(f.get("city")),province:String(f.get("province")),postal:String(f.get("postal")),phone:String(f.get("phone"))};const next=[...savedAddresses,a];if(!saveDemoAddresses(next)){setAddressNotice("Could not save the demo address.");return}setSavedAddresses(next);setAddressChoice(a.id);setAddressAdding(false);setAddressNotice("")}}><p>Use fictional details only. Saved in this browser tab.</p>{[["Address label","label"],["Recipient name","recipient"],["Street address","street"],["City / district","city"],["Province","province"],["Postal code","postal"],["Phone number","phone"]].map(([label,name])=><label key={name}>{label}<input required name={name} placeholder={label} autoComplete="off" pattern={name==="postal"?"[0-9]{5}":undefined}/></label>)}<button type="submit" className="pls-button is-primary pls-full">SAVE DEMO ADDRESS</button><button type="button" className="pls-r10-detail-link" onClick={()=>setAddressAdding(false)}>Cancel</button></form>:<>{savedAddresses.map((a,i)=><label key={a.id} className={"pls-r10-choice-card"+(addressChoice===a.id?" selected":"")}><input type="radio" name="addressChoice" checked={addressChoice===a.id} onChange={()=>setAddressChoice(a.id)}/><span><strong>{a.label} · {a.recipient||"Demo Customer"}</strong><small>{a.city}{a.province?", "+a.province:", Indonesia"}</small>{i===0&&<small className="pls-r10-primary-address">Primary address</small>}</span></label>)}{!savedAddresses.length&&<p>No saved demo addresses yet.</p>}<button className="pls-button is-outline pls-full" onClick={()=>setAddressAdding(true)}>+ ADD NEW ADDRESS</button></>}{addressNotice&&<p role="status">{addressNotice}</p>}</div>{!addressAdding&&<button className="pls-button is-primary pls-full pls-r10-selector-cta" disabled={!savedAddresses.some(a=>a.id===addressChoice)} onClick={()=>{const a=savedAddresses.find(x=>x.id===addressChoice);if(a){setDestination({address:a.street??"",city:a.city,province:a.province??({Semarang:"Central Java",Jakarta:"DKI Jakarta"} as Record<string,string>)[a.city]??"",postal:a.postal??""});setDialog(null);toast("Address selected. Complete any missing shipping details.")}}}>USE THIS ADDRESS</button>}</>:
    dialog==="quick"?<><h3>{getProduct(quickId).name}</h3><p>Choose your variant before adding to bag.</p><div className="pls-option"><b>COLOR</b><div className="pls-choices">{getProduct(quickId).colors.map(c=><button className={c===quickColor?"selected":""} aria-pressed={c===quickColor} key={c} onClick={()=>setQuickColor(c)}>{c}</button>)}</div></div><div className="pls-option"><b>SIZE <button onClick={()=>openSizeGuide(quickId,"quick")}>Size Guide {icon("ruler")}</button></b><div className="pls-choices">{getProduct(quickId).sizes.map(s=><button className={s===quickSize?"selected":""} aria-pressed={s===quickSize} key={s} onClick={()=>setQuickSize(s)}>{s}</button>)}</div></div>{stock&&<p role="status" className="pls-muted">{stockFor(quickId,quickColor,quickSize)>0?"In stock":"Out of stock"}</p>}<button className="pls-button is-primary pls-full" disabled={stock!==null&&stockFor(quickId,quickColor,quickSize)===0} onClick={()=>add(getProduct(quickId),quickSize,quickColor)}>ADD TO BAG {icon("bag-shopping")}</button></>:
    dialog==="search"?<><h3>Search PLTS</h3><form className="pls-modal-search" onSubmit={searchGo}><input autoFocus aria-label="Search" placeholder="Search PLTS products..." value={search} onChange={e=>setSearch(e.target.value)}/><button className="pls-button is-primary">SEARCH</button></form><div className="pls-suggestions">{DATA.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())).slice(0,5).map(p=><button key={p.id} onClick={()=>chooseProduct(p)}>{p.name}{icon("arrow-right")}</button>)}</div></>:
    dialog==="social"?<><h3>Instagram PLTS</h3><p>The official Instagram account link will be connected once verified by PLTS.</p><button className="pls-button is-outline" onClick={()=>setDialog(null)}>CLOSE</button></>:
    dialog==="account"?<><h3>Customer Account</h3><p>Sign-in and order history are planned for production. This demo does not collect credentials.</p><button className="pls-button is-outline" onClick={()=>setDialog(null)}>CLOSE</button></>:
    <><h3>{description}</h3><p>Final brand-approved content will be connected before the website goes live.</p><button className="pls-button is-outline" onClick={()=>setDialog(null)}>CLOSE</button></>}
  </div></div>}
 </div>;
}
