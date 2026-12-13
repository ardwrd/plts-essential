"use client";
import {useCallback,useEffect,useMemo,useState} from "react";
import {Button} from "@/components/ui/button";
import {screens,type Screen} from "@/lib/screens";
import hotspotData from "@/lib/hotspots.json";

type Viewport="Desktop"|"Mobile";
type H={x:number;y:number;w:number;h:number;kind:string;item?:number;label?:string};
const BASE=process.env.NEXT_PUBLIC_SITE_BASE_PATH??"";
const productNames=["Flow Leggings","Sculpt Leggings","Drape Pants","Ruched Skirt Leggings","Frame Zip Jacket","Airport Flare Pants","Grip Socks","Pilates Props"];
const demoProduct="Flow Leggings";
const getHash=():Screen=>{if(typeof window==="undefined")return "home";const key=location.hash.replace(/^#\/?/,"");return screens.some(s=>s.key===key)?key as Screen:"home"};
function navHotspots(v:Viewport):H[]{
 if(v==="Mobile")return [
 {x:0,y:0,w:60,h:65,kind:"menu",label:"Menu navigasi"},
 {x:115,y:0,w:170,h:65,kind:"home",label:"Homepage"},
 {x:338,y:0,w:52,h:64,kind:"cart",label:"Keranjang"},
 ];
 return [
 {x:82,y:0,w:145,h:92,kind:"home",label:"Homepage"},
 {x:325,y:0,w:90,h:92,kind:"shop",label:"Shop"},
 {x:425,y:0,w:95,h:92,kind:"home-new",label:"New In"},
 {x:530,y:0,w:110,h:92,kind:"category",label:"Collection"},
 {x:655,y:0,w:120,h:92,kind:"home-thumb",label:"Thumb Toe"},
 {x:1178,y:0,w:39,h:92,kind:"search",label:"Cari"},
 {x:1240,y:0,w:45,h:92,kind:"wishlist",label:"Wishlist"},
 {x:1320,y:0,w:70,h:92,kind:"cart",label:"Shopping cart"},
 ];
}
function otherHotspots(key:Screen,v:Viewport):H[]{
 const mobile=v==="Mobile";
 if(key==="home")return mobile?[
 {x:236,y:1208,w:116,h:46,kind:"shop",label:"Shop Best Deals"},
 {x:100,y:1830,w:200,h:60,kind:"shop",label:"Browse New In"},
 {x:20,y:1950,w:350,h:650,kind:"category",label:"Collections"},
 {x:20,y:3350,w:350,h:160,kind:"shop",label:"Shop the Set"},
 ]:[
 {x:1186,y:1175,w:152,h:46,kind:"shop",label:"Shop Best Deals"},
 {x:590,y:1930,w:260,h:52,kind:"shop",label:"View all products"},
 {x:80,y:2370,w:1280,h:560,kind:"category",label:"Shop Collections"},
 ];
 if(key==="product")return mobile?[
 {x:20,y:1092,w:350,h:61,kind:"add",label:"Tambah Flow Leggings ke keranjang",item:0},
 {x:20,y:1154,w:350,h:58,kind:"wishlist",label:"Simpan ke wishlist",item:0},
 {x:20,y:990,w:350,h:70,kind:"size",label:"Pilih ukuran"},
 ]:[
 {x:760,y:860,w:600,h:71,kind:"add",label:"Tambah Flow Leggings ke keranjang",item:0},
 {x:760,y:941,w:600,h:56,kind:"wishlist",label:"Simpan Flow Leggings",item:0},
 {x:760,y:681,w:600,h:70,kind:"size",label:"Pilih ukuran"},
 ];
 if(key==="cart")return mobile?[
 {x:20,y:985,w:350,h:74,kind:"checkout",label:"Proceed to checkout"},
 {x:20,y:285,w:350,h:172,kind:"cart-item",label:"Edit produk keranjang pertama"},
 ]:[
 {x:930,y:704,w:395,h:55,kind:"checkout",label:"Proceed to checkout"},
 {x:93,y:398,w:765,h:190,kind:"cart-item",label:"Edit produk keranjang pertama"},
 ];
 if(key==="checkout")return mobile?[
 {x:20,y:1428,w:350,h:60,kind:"place-order",label:"Buat pesanan demo"},
 {x:20,y:265,w:350,h:500,kind:"form",label:"Isi detail pengiriman"},
 ]:[
 {x:795,y:904,w:530,h:71,kind:"place-order",label:"Buat pesanan demo"},
 {x:80,y:425,w:620,h:520,kind:"form",label:"Isi detail pengiriman"},
 ];
 if(key==="confirmation")return mobile?[
 {x:20,y:723,w:350,h:68,kind:"cart",label:"View order"},
 {x:20,y:785,w:350,h:61,kind:"shop",label:"Continue shopping"},
 ]:[
 {x:488,y:650,w:465,h:65,kind:"cart",label:"View order"},
 {x:488,y:720,w:465,h:70,kind:"shop",label:"Continue shopping"},
 ];
 if(key==="shop"||key==="category"||key==="wishlist")return mobile?[
 {x:20,y:230,w:170,h:55,kind:"filters",label:"Filter produk"},
 {x:200,y:230,w:170,h:55,kind:"sort",label:"Urutkan produk"},
 ]:[
 {x:1050,y:233,w:325,h:65,kind:"sort",label:"Urutkan produk"},
 ];
 return [];
}
type HotspotMotion="none"|"nav"|"icon"|"product"|"action";
function hotspotMotion(h:H,viewport:Viewport):HotspotMotion{
 const headerHeight=viewport==="Mobile"?74:102;
 if(h.kind==="detail"||h.kind==="cart-item")return "product";
 if(h.kind==="wishlist"||h.kind==="add"||h.kind==="menu"||h.kind==="search")return "icon";
 if(h.kind==="cart"&&h.y<headerHeight)return "icon";
 if(h.y<headerHeight&&["shop","home-new","category","home-thumb"].includes(h.kind))return "nav";
 if(h.kind==="home")return "none";
 return "action";
}
export function StorefrontDemo(){
 const [screen,setScreen]=useState<Screen>("home");
 const [forceViewport,setForceViewport]=useState<"auto"|Viewport>("auto");
 const [mobile,setMobile]=useState(false);
 const [panel,setPanel]=useState(false);
 const [toast,setToast]=useState("");
 const [cart,setCart]=useState<string[]>([]);
 const [wish,setWish]=useState<string[]>([]);
 const [modal,setModal]=useState<"checkout"|"size"|"filters"|null>(null);
 const [size,setSize]=useState("M");
 const [demoName,setDemoName]=useState("");
 const [demoEmail,setDemoEmail]=useState("");
 const meta=screens.find(s=>s.key===screen)??screens[0];
 const viewport:Viewport=forceViewport==="auto"?(mobile?"Mobile":"Desktop"):forceViewport;
 const dimensions={w:viewport==="Desktop"?1440:390,h:viewport==="Desktop"?meta.desktopHeight:meta.mobileHeight};
 const imgSrc=`${BASE}/screens/${viewport}/${meta.file}.svg`;
 const notify=(message:string)=>{setToast(message);};
 const navigate=useCallback((s:Screen)=>{window.location.hash=s;setScreen(s);setModal(null);window.scrollTo({top:0,behavior:"auto"})},[]);
 useEffect(()=>{const update=()=>setMobile(window.innerWidth<=640);const sync=()=>setScreen(getHash());update();sync();window.addEventListener("resize",update);window.addEventListener("hashchange",sync);try{setCart(JSON.parse(localStorage.getItem("plts.cart")??"[]"));setWish(JSON.parse(localStorage.getItem("plts.wish")??"[]"))}catch{};return()=>{window.removeEventListener("resize",update);window.removeEventListener("hashchange",sync)}},[]);
 useEffect(()=>{if(toast){const id=window.setTimeout(()=>setToast(""),2500);return()=>window.clearTimeout(id)}},[toast]);
 const addToCart=(name:string)=>{const next=[...cart,name];setCart(next);localStorage.setItem("plts.cart",JSON.stringify(next));notify(`${name} masuk keranjang · ${next.length} item`)};
 const toggleWishlist=(name:string)=>{const next=wish.includes(name)?wish.filter(x=>x!==name):[...wish,name];setWish(next);localStorage.setItem("plts.wish",JSON.stringify(next));notify(wish.includes(name)?"Dihapus dari wishlist":"Ditambahkan ke wishlist")};
 const onHotspot=(h:H)=>{
  const productName=(screen==="product"?demoProduct:productNames[h.item??0])||demoProduct;
  switch(h.kind){
   case "home":navigate("home");break;
   case "home-new":navigate("home");document.getElementById("demo-root")?.scrollIntoView({behavior:"smooth"});notify("NEW IN ditampilkan pada Homepage");break;
   case "home-thumb":navigate("home");notify("Section Thumb Toe pada Homepage");break;
   case "shop":navigate("shop");break;
   case "category":navigate("category");break;
   case "detail":navigate("product");break;
   case "wishlist":if(h.item!==undefined)toggleWishlist(productName);else navigate("wishlist");break;
   case "add":addToCart(productName);break;
   case "cart":navigate("cart");break;
   case "checkout":navigate("checkout");break;
   case "place-order":setModal("checkout");break;
   case "size":setModal("size");break;
   case "form":setModal("checkout");break;
   case "filters":case "sort":setModal("filters");break;
   case "search":setPanel(true);notify("Cari produk melalui halaman Shop All");break;
   case "menu":setPanel(!panel);break;
   case "cart-item":setModal("size");break;
   default:break;
  }
 };
 const hotspots=useMemo(()=>{
  const extra=((hotspotData as Record<string,Record<string,H[]>>)[viewport]?.[screen])??[];
  return [...navHotspots(viewport),...extra,...otherHotspots(screen,viewport)];
 },[viewport,screen]);
 const finishOrder=(e:React.FormEvent<HTMLFormElement>)=>{e.preventDefault();setCart([]);localStorage.removeItem("plts.cart");navigate("confirmation");notify("Simulasi selesai — tidak ada pembayaran atau order sungguhan")};
 return <>
  <main id="demo-root" className={`visual-shell ${viewport==="Mobile"?"is-mobile":""}`}>
   <div key={screen+viewport} className="visual-layer screen-fade">
    <img className="master-artwork" src={imgSrc} width={dimensions.w} height={dimensions.h} alt={`PLTS Essential ${meta.label} — master SVG ${viewport}`} draggable={false}/>
    <div className="layer-hotspots" aria-label={`Interaksi demo ${meta.label}`}>
     {hotspots.map((h,i)=><button key={i} className="hotspot" type="button"
      data-motion={hotspotMotion(h,viewport)}
      aria-label={h.label??`${h.kind} ${h.item!==undefined?h.item+1:""}`}
      aria-pressed={h.kind==="wishlist"&&h.item!==undefined?wish.includes(productNames[h.item]??demoProduct):undefined}
      style={{left:`${100*h.x/dimensions.w}%`,top:`${100*h.y/dimensions.h}%`,width:`${100*h.w/dimensions.w}%`,height:`${100*h.h/dimensions.h}%`}}
      onClick={(e)=>{const target=e.currentTarget;target.dataset.justClicked="true";window.setTimeout(()=>{delete target.dataset.justClicked},280);onHotspot(h)}}/>)}
    </div>
   </div>
  </main>
  <button className="demo-toggle" type="button" onClick={()=>setPanel(!panel)} aria-label="Buka navigator demo">DEMO {cart.length>0&&<span className="demo-counter">{cart.length}</span>}</button>
  {panel&&<aside className="demo-panel" aria-label="Navigator presentasi">
   <h3>PLTS Essential — 8 Screens</h3><p>SVG master, Desktop 1440 dan Mobile 390. Seluruh transaksi hanya simulasi.</p>
   <div className="demo-buttons">{screens.map(s=><Button size="sm" variant={screen===s.key?"default":"outline"} key={s.key} onClick={()=>{navigate(s.key);setPanel(false)}}>{s.label}</Button>)}</div>
   <div className="controls-row">
    <Button size="sm" variant={forceViewport==="auto"?"default":"outline"} onClick={()=>setForceViewport("auto")}>Auto</Button>
    <Button size="sm" variant={forceViewport==="Desktop"?"default":"outline"} onClick={()=>setForceViewport("Desktop")}>Desktop</Button>
    <Button size="sm" variant={forceViewport==="Mobile"?"default":"outline"} onClick={()=>setForceViewport("Mobile")}>Mobile</Button>
    <Button size="sm" variant="outline" onClick={()=>{setCart([]);setWish([]);localStorage.removeItem("plts.cart");localStorage.removeItem("plts.wish");notify("Data demo direset")}}>Reset</Button>
   </div>
   <div className="controls-row"><a className="text-xs underline text-neutral-500" href={imgSrc} target="_blank" rel="noopener noreferrer">Buka SVG master</a></div>
  </aside>}
  {toast&&<div className="status-toast" role="status">{toast}</div>}
  {modal&&<div className="demo-modal-shade" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setModal(null)}}>
   <div className="demo-modal" role="dialog" aria-modal="true" aria-labelledby="demo-dialog-title">
   {modal==="checkout"?<form onSubmit={finishOrder}><h3 id="demo-dialog-title">Konfirmasi pesanan demo</h3><p>Data berikut hanya untuk simulasi presentasi dan tidak disimpan atau dikirim.</p><label>Nama pelanggan<input value={demoName} required onChange={e=>setDemoName(e.target.value)} placeholder="Nama"/></label><label>Email<input type="email" value={demoEmail} required onChange={e=>setDemoEmail(e.target.value)} placeholder="nama@contoh.com"/></label><label>Metode pembayaran<select defaultValue="VA"><option value="VA">Virtual Account (simulasi)</option><option value="QRIS">QRIS (simulasi)</option><option value="EWALLET">E-wallet (simulasi)</option></select></label><div className="demo-modal-footer"><Button type="button" variant="outline" onClick={()=>setModal(null)}>Batal</Button><Button type="submit">Selesaikan demo</Button></div></form>
   :modal==="size"?<><h3 id="demo-dialog-title">Pilih ukuran</h3><p>Ukuran hanya ilustrasi. Pilih untuk melanjutkan.</p><div className="controls-row">{["XS","S","M","L","XL"].map(x=><Button key={x} size="sm" variant={size===x?"default":"outline"} onClick={()=>setSize(x)}>{x}</Button>)}</div><div className="demo-modal-footer"><Button variant="outline" onClick={()=>setModal(null)}>Tutup</Button><Button onClick={()=>{addToCart(demoProduct);setModal(null)}}>Add to Bag</Button></div></>
   :<><h3 id="demo-dialog-title">Filter & Sort</h3><p>Ini adalah demonstrasi UI. Penyaringan katalog dan stok akan terhubung ke backend pada tahap implementasi berikutnya.</p><div className="demo-modal-footer"><Button variant="outline" onClick={()=>setModal(null)}>Tutup</Button><Button onClick={()=>{setModal(null);navigate("category")}}>View Sportswear</Button></div></>}
   </div>
  </div>}
 </>;
}
