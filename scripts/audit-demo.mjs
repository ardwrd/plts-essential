/* PLTS Essential: isolated Chromium regression test for the presentation. */
import { chromium, devices } from "playwright";
import assert from "node:assert/strict";
import fs from "node:fs/promises";

const base="http://127.0.0.1:4173";
const output="audit-screenshots";
await fs.mkdir(output,{recursive:true});
const results=[];
async function test(name, fn) {
 try { const detail=await fn();results.push({name,status:"PASS",detail:String(detail??"")});console.log("[PASS] "+name+" "+(detail??"")); }
 catch(e) {results.push({name,status:"FAIL",detail:String(e.stack??e).slice(0,600)});console.error("[FAIL] "+name+": "+String(e));}
}
const browser=await chromium.launch({headless:true,args:["--no-sandbox"]});
try {
 const ctx=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1});
 const p=await ctx.newPage();p.setDefaultTimeout(11000);
 await test("Desktop homepage loads",async()=>{
   const response=await p.goto(base+"/",{waitUntil:"domcontentloaded"});
   assert.equal(response.status(),200);
   await p.locator(".pls-store").waitFor();
   await p.locator(".pls-main[aria-busy=false]").waitFor();
 });
 await test("Storefront demo launcher removed on desktop",async()=>{
   assert.equal(await p.locator(".pls-demo-button,.pls-demo-panel").count(),0);
   assert.equal(await p.getByRole("button",{name:"DEMO",exact:true}).count(),0);
 });
 await test("Desktop Hero 1440 by 650",async()=>{
   const rect=await p.locator(".pls-hero").boundingBox();
   assert(rect,"No Hero");
   assert(Math.abs(rect.width-1440)<2,"Wrong width "+rect.width);
   assert(Math.abs(rect.height-650)<2,"Wrong height "+rect.height);
   return "1440×650";
 });
 await test("Desktop Best Deals 1280 by 350",async()=>{
   const rect=await p.locator("#best-deals .pls-promo").boundingBox();
   assert(rect,"No Best Deals");
   assert(Math.abs(rect.width-1280)<2,"Wrong width "+rect.width);
   assert(Math.abs(rect.height-350)<2,"Wrong height "+rect.height);
   assert(Math.abs(rect.x-80)<3,"Wrong x "+rect.x);
   return "1280×350, x=80";
 });
 await p.screenshot({path:output+"/desktop-home.png",fullPage:true});
 await test("Best Deals: 3 images visible on click and auto-rotate without blank",async()=>{
   const banner=p.locator("#best-deals .pls-promo");
   await banner.scrollIntoViewIfNeeded();
   const slides=p.locator("#best-deals .pls-deal-slide");
   assert.equal(await slides.count(),3,"All three banners must be mounted simultaneously");
   const expected=["01-movement.webp","02-studio-essentials.webp","03-everyday-edit.webp"];
   await p.waitForFunction(()=>{
      const images=[...document.querySelectorAll("#best-deals .pls-deal-slide img")];
      return images.length===3&&images.every(img=>img.complete&&img.naturalWidth===1280&&img.naturalHeight===350);
   },null,{timeout:12000});
   const waitForSlide=async(i)=>{
     await p.waitForFunction(i=>{
       const banner=document.querySelector("#best-deals .pls-promo");
       const slide=document.querySelectorAll("#best-deals .pls-deal-slide")[i];
       const image=slide?.querySelector("img");
       if(!banner||!slide||!image)return false;
       const b=banner.getBoundingClientRect(),r=slide.getBoundingClientRect(),im=image.getBoundingClientRect();
       const css=getComputedStyle(image);
       return slide.getAttribute("aria-hidden")==="false"&&Math.abs(b.left-r.left)<2&&Math.abs(b.width-r.width)<2&&Math.abs(b.height-r.height)<2&&Math.abs(b.left-im.left)<2&&Math.abs(b.width-im.width)<2&&Math.abs(b.height-im.height)<2&&image.complete&&image.naturalWidth>0&&css.visibility==="visible"&&Number(css.opacity)>0;
     },i,{timeout:9000});
   };
   await p.getByRole("button",{name:"Pause banners",exact:true}).click();
   for(let i=0;i<3;i++){
     await p.getByRole("button",{name:"Banner "+(i+1),exact:true}).click();
     await waitForSlide(i);
     const url=await slides.nth(i).locator("img").evaluate(img=>img.currentSrc);
     assert(url.includes(expected[i]),"Unexpected slide "+i+" source "+url);
     assert.equal(await p.getByRole("button",{name:"Banner "+(i+1),exact:true}).getAttribute("aria-current"),"true");
     await banner.screenshot({path:output+"/best-deals-slide-"+(i+1)+".png"});
   }
   await p.getByRole("button",{name:"Banner 1",exact:true}).click();
   await waitForSlide(0);
   await p.getByRole("button",{name:"Play banners",exact:true}).click();
   await waitForSlide(1);
   await waitForSlide(2);
   await waitForSlide(0);
   return "Three visible slide screenshots + autoplay; no blank state";
 });
 await test("About Us Desktop and Mobile navigation / editorial content",async()=>{
   await p.locator(".pls-nav button").filter({hasText:"About"}).click();
   await p.locator(".pls-about-page").waitFor();
   assert.equal(await p.locator(".pls-about-values article").count(),3);
   assert(await p.getByText("Pieces for an active routine.").isVisible());
   const photo=await p.locator(".pls-about-campaign img").evaluate(el=>({complete:el.complete,naturalWidth:el.naturalWidth}));
   assert(photo.complete&&photo.naturalWidth>0,"About campaign image failed");
   const box=await p.locator(".pls-about-campaign").boundingBox();
   assert(box&&Math.abs(box.width-1280)<2&&Math.abs(box.height-520)<2,"About campaign geometry mismatch");
   await p.screenshot({path:output+"/desktop-about.png",fullPage:true});
   await p.reload({waitUntil:"domcontentloaded"});
   await p.locator(".pls-about-page").waitFor();
   await p.locator(".pls-nav button").filter({hasText:"Shop"}).click();
   await p.locator(".pls-catalog-grid").waitFor();
   await p.locator(".pls-brand").first().click();
   await p.locator("#new-in").waitFor();
   return "1280x520 campaign; three value columns; navigation and hash persistence";
 });
 await test("Desktop Collections dropdown opens on hover and routes to category",async()=>{
   const trigger=p.locator(".pls-collections-trigger");
   await trigger.hover();
   const dropdown=p.locator("#pls-collections-dropdown");
   await dropdown.getByRole("button",{name:"Sportswear",exact:true}).click();
   await p.locator(".pls-catalog-grid").waitFor();
   assert(p.url().includes("#category?id=Sportswear"),"Wrong Collections category URL");
   assert.equal(await p.locator(".pls-catalog-grid .pls-product-card").count(),6,"Unexpected Sportswear catalogue");
   await p.locator(".pls-brand").first().click();
   await p.locator("#new-in").waitFor();
   await trigger.hover();
   await p.waitForFunction(()=>document.querySelector(".pls-collections-trigger")?.getAttribute("aria-expanded")==="true");
   await p.keyboard.press("Escape");
   assert.equal(await trigger.getAttribute("aria-expanded"),"false");
   return "Hover, category routing, and Escape";
 });
 await test("Wishlist adds, removes and persists removal after reload",async()=>{
   await p.locator("#new-in .pls-product-favorite").first().click();
   await p.locator(".pls-header-tools button[aria-label^='Wishlist']").click();
   assert.equal(await p.locator(".pls-product-card").count(),1,"Saved product missing");
   const remove=p.locator(".pls-wishlist-remove").first();
   assert(await remove.isVisible(),"Remove button not visible");
   await remove.click();
   await p.locator(".pls-empty").waitFor();
   assert.equal(await p.locator(".pls-product-card").count(),0,"Item still visible");
   await p.waitForFunction(()=>JSON.parse(localStorage.getItem("plts.v3.wish")||"[]").length===0);
   await p.reload({waitUntil:"domcontentloaded"});
   await p.locator(".pls-empty").waitFor();
   assert.equal(await p.locator(".pls-product-card").count(),0,"Removed item returned after reload");
 });
 await test("Catalogue sorting and product selection",async()=>{
   await p.locator(".pls-nav button").first().click();
   await p.locator(".pls-catalog-grid").waitFor();
   await p.locator(".pls-toolbar select").selectOption("low");
   assert((await p.locator(".pls-product-card").count())>0);
   await p.locator(".pls-product-open").first().click();
   await p.locator(".pls-detail-info").waitFor();
 });
 await test("Product-detail quantity respects variant stock and mobile toolbar",async()=>{
   for(const width of [1440,1024,390]){
     const qctx=await browser.newContext({viewport:{width,height:900},deviceScaleFactor:1});
     try{
       const q=await qctx.newPage();await q.goto(base+"/#product?id=flow",{waitUntil:"domcontentloaded"});
       const info=q.locator(".pls-detail-info");await info.waitFor();
       await info.getByRole("button",{name:"Black",exact:true}).click();
       await info.getByRole("button",{name:"S",exact:true}).click();
       const counter=info.getByRole("group",{name:"Product quantity"});const plus=counter.getByRole("button",{name:"Increase product quantity"});const minus=counter.getByRole("button",{name:"Decrease product quantity"});
       await q.waitForFunction(()=>!document.querySelector('[aria-label="Increase product quantity"]')?.disabled);
       assert.equal((await counter.locator("output").innerText()).trim(),"1");assert(await minus.isDisabled());
       await plus.click();assert.equal((await counter.locator("output").innerText()).trim(),"2");
       await info.getByRole("button",{name:/ADD TO BAG/}).click();
       await q.waitForFunction(()=>JSON.parse(localStorage.getItem("plts.v3.cart")||"[]").some(l=>l.id==="flow"&&l.color==="Black"&&l.size==="S"&&l.quantity===2));
       assert.equal((await counter.locator("output").innerText()).trim(),"1");
       assert(await info.getByRole("button",{name:/ADD TO BAG/}).isDisabled(),"Stock already in bag must block further addition");
       await info.getByRole("button",{name:"M",exact:true}).click();
       await q.waitForFunction(()=>!document.querySelector(".pls-detail-info>.pls-button")?.disabled);
       assert.equal((await counter.locator("output").innerText()).trim(),"1");
       if(width===390){
         await q.goto(base+"/#shop",{waitUntil:"domcontentloaded"});
         await q.locator(".pls-catalog-grid").waitFor();
         const b=await q.locator(".pls-toolbar>div").boundingBox(), label=await q.locator(".pls-toolbar>span").boundingBox(), sort=await q.locator(".pls-toolbar select").boundingBox(), filter=await q.locator(".pls-toolbar .pls-r10-filter-trigger").boundingBox();
         assert(b&&label&&sort&&filter);assert(b.y>=label.y+label.height,"Mobile controls must not squeeze product count");
         assert(Math.abs(sort.width-filter.width)<2,"Mobile toolbar controls should have equal widths");
       }
     }finally{await qctx.close();}
   }
   return "1440/1024/390; quantity limits actual demo stock; variant reset; mobile toolbar";
 });
 await test("Product detail / cart summary right / quantity controls",async()=>{
   await p.locator(".pls-detail-info .pls-choices").first().locator("button").first().click();
   await p.locator(".pls-detail-info .pls-choices").nth(1).locator("button").first().click();
   await p.getByRole("button",{name:/ADD TO BAG/}).first().click();
   await p.locator(".pls-header-tools button[aria-label^='Shopping bag']").click();
   await p.getByRole("dialog",{name:"Shopping Bag preview"}).getByRole("button",{name:"VIEW SHOPPING BAG",exact:true}).click();
   assert.equal(await p.locator(".pls-cart-line").count(),1);
   const box=await p.locator(".pls-summary").boundingBox(),item=await p.locator(".pls-cart-line").boundingBox();
   assert(box&&item);assert(box.x>=item.x+item.width-2,"Order Summary not on right");
   const qty=p.locator(".pls-quantity");
   await qty.getByRole("button",{name:"Increase quantity"}).click();
   assert.equal((await qty.locator("output").innerText()).trim(),"2");
   await qty.getByRole("button",{name:"Decrease quantity"}).click();
   assert.equal((await qty.locator("output").innerText()).trim(),"1");
 });
 let order;
 await test("Checkout writes Paid queue and matching confirmation ID",async()=>{
   await p.getByRole("button",{name:/PROCEED TO CHECKOUT/}).click();
   for(const [name,value] of Object.entries({first:"Demo",last:"Customer",email:"demo@example.test",phone:"081234567890",address:"Jl. Demo 1",city:"Semarang",province:"Jawa Tengah",postal:"50166"}))
     await p.locator("input[name='"+name+"']").fill(value);
   await p.getByRole("button",{name:/PLACE DEMO ORDER/}).click();
   await p.locator(".pls-confirm").waitFor();
   const orders=await p.evaluate(()=>JSON.parse(localStorage.getItem("plts.demo.onlineOrders.v1")||"[]"));
   assert.equal(orders.length,1);
   order=orders[0];
   assert.equal(order.payment,"Paid");
   assert.equal(order.customer,"Demo customer");
   assert.equal(order.items.length,1);
   assert.equal(order.items[0].qty,1);
   assert((await p.locator(".pls-confirm").innerText()).includes(order.id));
   return order.id;
 });
 await test("Admin order import, inventory deduction, no double import",async()=>{
   assert(order,"Checkout failed before admin test");
   const a=await ctx.newPage();
   const r=await a.goto(base+(process.env.PLTS_ADMIN_PATH||"/admin/"),{waitUntil:"domcontentloaded"});
   assert.equal(r.status(),200);
   if(process.env.PLTS_ADMIN_PATH)await a.locator("[data-react-ready=true]").waitFor();
   await a.waitForFunction(()=>localStorage.getItem("plts.admin.demo.v3")!==null);
   await a.waitForFunction(id=>JSON.parse(localStorage.getItem("plts.admin.demo.v3")||"null")?.orders?.some(o=>o.id===id),order.id);
   const state=await a.evaluate(()=>JSON.parse(localStorage.getItem("plts.admin.demo.v3")));
   assert(state.orders.some(x=>x.id===order.id),"Admin order missing");
   const item=order.items[0];
   const variant=state.variants.find(x=>x.pid===item.productId&&x.color===item.color&&x.size===item.size);
   assert(variant,"Admin variant missing");
   const pi=state.products.findIndex(x=>x.id===item.productId);
   const prod=state.products[pi];
   const ci=prod.colors.indexOf(item.color),si=prod.sizes.indexOf(item.size);
   const start=(pi*11+ci*7+si*5+2)%26;
   assert.equal(variant.stock,start-item.qty,"Stock mismatch");
   await a.reload({waitUntil:"domcontentloaded"});
   if(process.env.PLTS_ADMIN_PATH)await a.locator("[data-react-ready=true]").waitFor();
   const later=await a.evaluate(()=>JSON.parse(localStorage.getItem("plts.admin.demo.v3")));
   assert.equal(later.orders.filter(x=>x.id===order.id).length,1,"Duplicate order");
   assert.equal(later.variants.find(x=>x.id===variant.id).stock,variant.stock,"Double stock decrement");
   await a.screenshot({path:output+"/admin-after-order.png",fullPage:true});
   return "Stock "+start+" → "+variant.stock;
 });
 await test("Admin POS sale deducts shared inventory",async()=>{
   const admin=await ctx.newPage();
   await admin.goto(base+(process.env.PLTS_ADMIN_PATH||"/admin/"),{waitUntil:"domcontentloaded"});
   if(process.env.PLTS_ADMIN_PATH)await admin.locator("[data-react-ready=true]").waitFor();
   const before=await admin.evaluate(()=>JSON.parse(localStorage.getItem("plts.admin.demo.v3")));
   const v=before.variants.find(x=>x.pid==="flow"&&x.color==="Black"&&x.size==="S");
   assert(v&&v.stock>=1,"POS test variant out of stock");
   const previousIds=new Set(before.orders.map(o=>o.id));
   await admin.locator('[data-page="Point of Sale"]').click();
   await admin.locator('.pos-shift-alert [data-action="pos-open"]').click();
   await admin.locator('#dialog button[type="submit"]').click();
   await admin.locator('[data-action="pick:flow"]').click();
   await admin.locator('#dialog input[name=color][value="'+v.color+'"]').check();
   await admin.locator('#dialog input[name=size][value="'+v.size+'"]').check();
   await admin.locator('#dialog button[type="submit"]').click();
   await admin.locator('[data-action="checkout"]').click();
   await admin.locator('#dialog input[name=method][value=Cash]').check();
   await admin.locator('#dialog button[type=submit]').click();
   await admin.locator('#dialog button[type="submit"]').click();
   const after=await admin.evaluate(()=>JSON.parse(localStorage.getItem("plts.admin.demo.v3")));
   const newOffline=after.orders.find(o=>o.channel==="Offline"&&!previousIds.has(o.id));
   assert(newOffline,"POS sale not added");
   assert.equal(newOffline.payment,"Paid");
   assert.equal(after.variants.find(x=>x.id===v.id).stock,v.stock-1,"POS did not subtract stock");
   await admin.screenshot({path:output+"/admin-pos.png",fullPage:true});
   return newOffline.id+" stock "+v.stock+" → "+(v.stock-1);
 });
 await test("Admin Payments settles pending order and deducts stock",async()=>{
   const admin=await ctx.newPage();
   await admin.goto(base+(process.env.PLTS_ADMIN_PATH||"/admin/"),{waitUntil:"domcontentloaded"});
   if(process.env.PLTS_ADMIN_PATH)await admin.locator("[data-react-ready=true]").waitFor();
   const before=await admin.evaluate(()=>JSON.parse(localStorage.getItem("plts.admin.demo.v3")));
   const pending=before.orders.find(o=>o.id==="PLTS-1083");
   assert(pending&&pending.payment==="Pending","No pending seed order for payment test");
   const vid=pending.lines[0].vid;
   const stock=before.variants.find(v=>v.id===vid).stock;
   assert(stock>=pending.lines[0].qty,"Pending seed order lacks stock");
   await admin.locator('[data-page="Payments"]').click();
   await admin.locator('[data-action="payment-demo:PLTS-1083"]').click();
   await admin.locator('.workspace-operational[data-detail="99"] button[type="submit"]').click();
   const after=await admin.evaluate(()=>JSON.parse(localStorage.getItem("plts.admin.demo.v3")));
   const updated=after.orders.find(o=>o.id==="PLTS-1083");
   assert.equal(updated.payment,"Paid");
   assert.equal(updated.status,"Processing");
   assert.equal(after.variants.find(v=>v.id===vid).stock,stock-pending.lines[0].qty);
   return "Pending → Paid; stock "+stock+" → "+(stock-pending.lines[0].qty);
 });
 await p.screenshot({path:output+"/desktop-confirmation.png",fullPage:true});
 await test("Mobile Best Deals 350 by 350 and menu works",async()=>{
   const mobile=await browser.newContext({...devices["iPhone 13"],viewport:{width:390,height:844},deviceScaleFactor:1});
   try{
     const m=await mobile.newPage();m.setDefaultTimeout(12000);
     await m.goto(base+"/",{waitUntil:"domcontentloaded"});
     await m.locator(".pls-store").waitFor();
     assert.equal(await m.locator(".pls-demo-button,.pls-demo-panel").count(),0,"Mobile demo launcher must be absent");
     const rect=await m.locator("#best-deals .pls-promo").boundingBox();
     assert(rect,"Mobile Best Deals not found");
     assert(Math.abs(rect.width-350)<2&&Math.abs(rect.height-350)<2,"Mobile Best Deals "+rect.width+"×"+rect.height);
     const widths=await m.evaluate(()=>[document.documentElement.scrollWidth,innerWidth]);
     assert(widths[0]<=widths[1]+2,"Horizontal overflow "+widths);
     await m.screenshot({path:output+"/mobile-home.png",fullPage:true});
     await m.locator(".pls-menu-button").click();
     await m.locator(".pls-mobile-menu").waitFor();
     await m.locator(".pls-mobile-menu > button").filter({hasText:"Collections"}).click();
     await m.locator("#pls-mobile-collections").getByRole("button",{name:"Socks",exact:true}).click();
     await m.locator(".pls-catalog-grid").waitFor();
     assert(m.url().includes("#category?id=Socks"),"Wrong mobile Collections category URL");
     assert.equal(await m.locator(".pls-catalog-grid .pls-product-card").count(),3,"Unexpected Socks catalogue");
     await m.screenshot({path:output+"/mobile-catalog.png",fullPage:true});
     await m.locator(".pls-menu-button").click();
     await m.locator(".pls-mobile-menu button").filter({hasText:"About Us"}).click();
     await m.locator(".pls-about-page").waitFor();
     assert.equal(await m.locator(".pls-about-values article").count(),3);
     const campaign=await m.locator(".pls-about-campaign").boundingBox();
     assert(campaign&&Math.abs(campaign.width-390)<2,"Mobile About image must be 390px edge-to-edge");
     const aboutWidth=await m.evaluate(()=>document.documentElement.scrollWidth);
     assert(aboutWidth<=390,"About horizontal overflow "+aboutWidth);
     await m.screenshot({path:output+"/mobile-about.png",fullPage:true});

     return "350×350, no horizontal overflow, menu to catalogue";
   }finally{await mobile.close()}
 });
 await test("R07/R08 routes available without demo launcher",async()=>{
   const routes=["thumb-toe","new-arrivals","best-deals","search-results","login","register","forgot-password","reset-password","my-account","edit-profile","address-book","edit-address","order-history","order-detail","order-tracking","payment-pending","payment-failed","payment-expired","return-request","return-status","contact","faq","shipping-delivery","returns-policy","privacy-policy","terms-conditions","payment-info","not-found","maintenance"];
   for(const route of routes){
     await p.goto(base+"/#"+route,{waitUntil:"domcontentloaded"});
     const selector=routes.indexOf(route)<4?".pls-discovery":routes.indexOf(route)<18?".r07":".plts-r08";
     await p.locator(selector).waitFor();
     assert.equal(await p.locator(".pls-demo-button,.pls-demo-panel").count(),0);
   }
   await p.goto(base+"/#thumb-toe",{waitUntil:"domcontentloaded"});
   await p.locator(".pd-hero").waitFor();
   assert.equal(await p.locator(".pd-products .pls-product-card").count(),3);
   assert(await p.getByRole("heading",{name:"GRIP. MOVE. REPEAT."}).isVisible());
   return routes.length+" routes checked; distinct Thumb Toe landing";
 });
 await test("Shared skeleton loading is used across storefront, Admin, POS and Access",async()=>{
   const storeRoutes=["home","about","shop","category?id=Sportswear","product?id=flow","cart","checkout","wishlist","confirmation","thumb-toe","new-arrivals","best-deals","search-results?id=leggings","login","register","forgot-password","reset-password","my-account","edit-profile","address-book","edit-address","order-history","order-detail?id=PLTS-1024","order-tracking?id=PLTS-1024","payment-pending","payment-failed","payment-expired","return-request","return-status","contact","faq","shipping-delivery","returns-policy","privacy-policy","terms-conditions","payment-info","not-found","maintenance"];
   const slug=name=>name.toLowerCase().replace(/&/g,"and").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
   const stateRoute=(route)=>route+(route.includes("?")?"&":"?")+"state=loading";
   for(const width of [1440,1024,390]){
     const c=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
     try{
       const page=await c.newPage();page.setDefaultTimeout(12000);
       const routes=width===1440?storeRoutes:["home","shop","product?id=flow","register","my-account","faq","checkout"];
       await page.goto(base+"/",{waitUntil:"domcontentloaded"});
       for(const route of routes){
         await page.goto(base+"/#"+stateRoute(route),{waitUntil:"domcontentloaded"});
         const selector=route==="shop"||route.startsWith("search-results")?".pls-r10-skeleton-grid":"[data-loading-skeleton]";
         await page.waitForFunction(({route,selector})=>{const m=document.querySelector(".pls-main");return m?.getAttribute("data-content-page")===route.split("?")[0]&&m.getAttribute("aria-busy")==="true"&&!!m.querySelector(selector)},{route,selector});
         assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Skeleton overflow: "+route+" at "+width);
       }
       await page.goto(base+"/#login",{waitUntil:"domcontentloaded"});await page.locator(".r07-auth-login").waitFor();
       assert.equal(await page.locator("[data-loading-skeleton]").count(),0);
       assert.equal(await page.locator(".pls-main").getAttribute("aria-busy"),"false");
       await page.goto(base+"/admin/#overview",{waitUntil:"domcontentloaded"});await page.locator("[data-react-ready=true]").waitFor();
       const all=await page.locator("#navigation [data-page]").evaluateAll(els=>els.map(e=>e.getAttribute("data-page")));
       const adminRoutes=width===1440?all.filter(n=>n!=="Point of Sale"):["Overview","Orders","Inventory","Reports"];
       for(const name of adminRoutes){
         await page.goto(base+"/admin/#"+slug(name)+"?state=loading",{waitUntil:"domcontentloaded"});
         await page.waitForFunction(name=>{const m=document.querySelector("main[data-content-page]");return m?.getAttribute("data-content-page")===name&&m.getAttribute("aria-busy")==="true"&&!!m.querySelector("#content [data-loading-skeleton]")},name);
         assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Admin skeleton overflow at "+width+" "+name);
       }
       await page.goto(base+"/admin/#orders?detail=96&ref=PLTS-1083&state=loading",{waitUntil:"domcontentloaded"});await page.locator('[data-loading-skeleton="detail"]').waitFor();
       await page.goto(base+"/admin/#point-of-sale?state=loading",{waitUntil:"domcontentloaded"});await page.locator(".pos-skeleton-card").first().waitFor();
       await page.goto(base+"/admin/#overview",{waitUntil:"domcontentloaded"});await page.locator(".metrics").waitFor();
       assert.equal(await page.locator("[data-loading-skeleton]").count(),0);
       await page.goto(base+"/admin/access/?state=137&loading=1",{waitUntil:"domcontentloaded"});await page.locator("#auth [data-loading-skeleton]").waitFor();
       await page.goto(base+"/admin/access/?state=137",{waitUntil:"domcontentloaded"});await page.getByRole("heading",{name:"Forgot password",exact:true}).waitFor();
       assert.equal(await page.locator("[data-loading-skeleton]").count(),0);
     }finally{await c.close()}
   }
   return "All storefront routes and admin menus at desktop; representative templates mobile/tablet; POS and access included";
 });
 await test("R08 source After Regular artwork integrity and zero fallback",async()=>{
   const c=await browser.newContext();
   try{
     const page=await c.newPage();
     const manifest=await page.request.get(base+"/typography/r08/audit.json");
     assert.equal(manifest.status(),200);
     const data=await manifest.json();
     assert.equal(data.source,"User-supplied After Regular OTF");
     assert.equal(data.sourceSha256,"9add39bcd6af065bc5906c9e50958b0248b182446305ed729d2b3fb8fbdb421a");
     assert.equal(data.headings,42);
     assert.equal(data.uniqueAssets,42);
     assert.equal(data.partial.length,0);
     for(const asset of ["payment-expired-upper","payment-expired-mixed","shipping-delivery-upper","returns-exchanges-upper","add-edit-address-upper","we-ll-be-back-soon-upper-straight","we-ll-be-back-soon-upper-curly"]){
       const response=await page.request.get(base+"/typography/r08/"+asset+".svg");
       assert.equal(response.status(),200,asset);
       const svg=await response.text();
       assert(svg.includes("<path ")&&!svg.includes("<text"),asset+" has fallback text");
     }
     return "42 exact static outlines; no fallback";
   }finally{await c.close()}
 });
 await test("R08 exhaustive responsive design and typography smoke audit",async()=>{
   const routes=["thumb-toe","new-arrivals","best-deals","search-results","login","register","forgot-password","reset-password","my-account","edit-profile","address-book","edit-address","order-history","order-detail","order-tracking","payment-pending","payment-failed","payment-expired","return-request","return-status","contact","faq","shipping-delivery","returns-policy","privacy-policy","terms-conditions","payment-info","not-found","maintenance"];
   const findings=[];
   for(const [device,width,height] of [["desktop",1440,900],["tablet",1024,768],["mobile",390,844]]){
     const c=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,isMobile:device==="mobile",hasTouch:device==="mobile"});
     try{
       const page=await c.newPage();page.setDefaultTimeout(12000);
       for(const route of routes){
         await page.goto(base+"/#"+route+(route==="search-results"?"?id=leggings":""),{waitUntil:"domcontentloaded"});
         if(route==="search-results"){await page.getByText("Results for “leggings”",{exact:true}).waitFor();assert.equal(await page.locator(".pd-item").count(),3);}
         await page.locator(".pls-discovery h1,.r07 h1,.plts-r08 h1").waitFor();
         await page.evaluate(()=>document.fonts.ready);
         const imgs=page.locator(".pls-display-outline");
         await page.waitForFunction(()=>[...document.querySelectorAll(".pls-display-outline")].every(el=>el.complete&&el.naturalWidth>0));
         const check=await page.evaluate(()=>({
           width:document.documentElement.scrollWidth,viewport:innerWidth,
           headings:document.querySelectorAll("main h1 .pls-display-outline").length,
           headers:document.querySelectorAll(".pls-header").length,footers:document.querySelectorAll(".pls-footer").length,
           demo:document.querySelectorAll(".pls-demo-button,.pls-demo-panel").length,
           bodyFont:getComputedStyle(document.querySelector(".pls-store")).fontFamily,
           bodyFontLoaded:[...document.fonts].some(f=>f.family.includes('Plus Jakarta Sans')&&f.status==='loaded'),
           headingHeight:parseFloat(getComputedStyle(document.querySelector(".pls-discovery h1 img,.r07 h1 img,.plts-r08 h1 img")).height),
           headingAlt:document.querySelector(".pls-discovery h1 img,.r07 h1 img,.plts-r08 h1 img")?.getAttribute("alt")
         }));
         findings.push({device,route,...check,outlineCount:await imgs.count()});
         await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
         await page.screenshot({path:output+"/r08-"+device+"-"+route+".png",fullPage:true,animations:"disabled"});
       }
     }finally{await c.close()}
   }
   await fs.writeFile(output+"/r08-responsive-audit.json",JSON.stringify(findings,null,2));
   const failures=findings.filter(f=>f.width>f.viewport+2||f.headers!==1||f.footers!==1||f.demo!==0||f.outlineCount<1||Math.abs(f.headingHeight-(f.device==="mobile"?25:38))>1||!f.bodyFont.includes("Plus Jakarta Sans")||!f.bodyFontLoaded);
   assert.equal(failures.length,0,JSON.stringify(failures));
   return findings.length+" desktop/tablet/mobile screen screenshots; heading sizes, body typography, overflow/header/footer checked";
 });
 await test("Size Guide desktop modal and mobile bottom sheet",async()=>{
   for(const [width,height] of [[1440,900],[390,844]]){
     const c=await browser.newContext({viewport:{width,height}});
     try{
       const page=await c.newPage();
       await page.goto(base+"/#product?id=flow",{waitUntil:"domcontentloaded"});
       await page.getByRole("button",{name:/Size Guide/}).first().click();
       const dlg=page.getByRole("dialog",{name:"Size Guide"});
       await dlg.waitFor();
       assert.equal(await dlg.locator("tbody tr").count(),5);
       await dlg.evaluate(async el=>{await Promise.all(el.getAnimations().map(a=>a.finished.catch(()=>{})))});
       const box=await dlg.boundingBox();assert(box);
       const target=width===1440?660:390;
       assert(Math.abs(box.width-target)<3,"Size Guide "+width+": expected "+target+", actual "+JSON.stringify(box));
       if(width===390)assert(Math.abs(box.y+box.height-height)<3,"Mobile sheet not anchored at bottom: "+JSON.stringify(box));
       await page.screenshot({path:output+"/size-guide-"+width+".png"});
       await dlg.getByRole("button",{name:"DONE"}).click();
       await dlg.waitFor({state:"hidden"});
       await page.goto(base+"/#product?id=sculpt",{waitUntil:"domcontentloaded"});
       await page.getByRole("button",{name:/Size Guide/}).first().click();
       await dlg.waitFor();
       assert((await dlg.innerText()).includes("Sculpt Leggings"),"Incorrect product selected in Size Guide");
       assert((await dlg.locator("tbody tr").count())>0,"Sculpt sizes not shown");
       await page.screenshot({path:output+"/size-guide-sculpt-"+width+".png",animations:"disabled"});
       await dlg.getByRole("button",{name:"DONE"}).click();
       await dlg.waitFor({state:"hidden"});
     }finally{await c.close()}
   }
 });
 await test("R08 master regression: auth panel, FAQ layout, distinct headings and order totals",async()=>{
   const c=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   try{
     const p=await c.newPage();
     await p.goto(base+"/#login",{waitUntil:"domcontentloaded"});
     const auth=p.locator(".r07-auth-brand");await auth.waitFor();
     const b=await auth.boundingBox();assert(b&&Math.abs(b.width-480)<3,"Auth brand width "+JSON.stringify(b));
     await p.waitForFunction(()=>[...document.querySelectorAll(".r07-auth-brand h2 img")].every(e=>e.complete&&e.naturalWidth>0));
     const heading=await auth.locator("h2 img").first().boundingBox();assert(heading&&heading.width>150,"Auth heading collapsed");
     await p.goto(base+"/#faq",{waitUntil:"domcontentloaded"});
     const faq=p.locator(".r08-faq-layout");await faq.waitFor();
     const outer=await p.locator("section.plts-r08").evaluate(e=>getComputedStyle(e).display);assert.notEqual(outer,"grid","Page wrapper incorrectly becomes grid");
     const f=await faq.boundingBox();assert(f&&f.width>1100,"FAQ grid collapsed");
     await p.goto(base+"/#payment-expired",{waitUntil:"domcontentloaded"});
     const h1=p.locator(".r07 h1 img");const h2=p.locator(".r07-center h2 img");await h2.waitFor();
     assert.notEqual(await h1.getAttribute("src"),await h2.getAttribute("src"),"Heading assets collide");
     await p.goto(base+"/#order-detail?id=PLTS-1024",{waitUntil:"domcontentloaded"});
     await p.getByText("SHIPPING ADDRESS",{exact:true}).waitFor();
     assert(await p.getByText("Subtotal",{exact:true}).isVisible());
     assert(await p.getByText("Shipping",{exact:true}).isVisible());
     assert(await p.getByText("PAYMENT",{exact:true}).first().isVisible());
   }finally{await c.close()}
 });
 await test("R08 interactions: size filter, customer care mobile, return request persistence",async()=>{
   const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
   try{
     const page=await c.newPage();
     await page.goto(base+"/#new-arrivals",{waitUntil:"domcontentloaded"});
     await page.locator(".pd-filter").click();
     const size=page.getByRole("button",{name:"Filter size M",exact:true});
     await size.click();assert.equal(await size.getAttribute("aria-pressed"),"true");
     await size.click();assert.equal(await size.getAttribute("aria-pressed"),"false");
     await page.goto(base+"/#faq",{waitUntil:"domcontentloaded"});
     await page.getByRole("combobox",{name:"FAQ topic"}).selectOption("Shipping");
     assert(await page.getByText("How can I change my delivery address?",{exact:true}).isVisible());
     await page.goto(base+"/#privacy-policy",{waitUntil:"domcontentloaded"});
     await page.getByRole("combobox",{name:"Customer care pages"}).selectOption("terms-conditions");
     await page.waitForURL("**/#terms-conditions");
     await page.goto(base+"/#return-request",{waitUntil:"domcontentloaded"});
     await page.locator('select[name="reason"]').selectOption("Wrong size");
     await page.locator('select[name="resolution"]').selectOption("Exchange");
     await page.getByLabel("Additional details").fill("Fictional demo request");
     await page.getByRole("button",{name:"SUBMIT REQUEST",exact:true}).click();
     await page.waitForURL("**/#return-status?id=PLTS-1024");
     await page.getByText("REQUEST RECEIVED",{exact:true}).waitFor();
     const request=await page.locator(".r08-cols article h2").innerText();
     await page.reload();
     await page.getByText("REQUEST RECEIVED",{exact:true}).waitFor();
     assert.equal(await page.locator(".r08-cols article h2").innerText(),request);
   }finally{await c.close()}
 });
 await test("R08 payment scenarios preserve cart and exclude unpaid attempts from paid order queue",async()=>{
   const c=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   try{
     const page=await c.newPage();
     await page.goto(base+"/#product?id=flow",{waitUntil:"domcontentloaded"});
     await page.getByRole("button",{name:/ADD TO BAG/}).first().click();
     for(const scenario of ["pending","failed","expired"]){
       await page.goto(base+"/#checkout",{waitUntil:"domcontentloaded"});
       for(const [name,value] of Object.entries({first:"Demo",last:"Customer",email:"demo@example.test",phone:"081234567890",address:"Demo street",city:"Semarang",province:"Central Java",postal:"50166"}))
         await page.locator("input[name='"+name+"']").fill(value);
       await page.getByRole("combobox",{name:"Payment simulation"}).selectOption(scenario);
       await page.getByRole("button",{name:/PLACE DEMO ORDER/}).click();
       await page.waitForURL("**/#payment-"+scenario+"?id=*");
       const attempt=await page.evaluate(()=>JSON.parse(sessionStorage.getItem("plts.demo.paymentAttempt.v1")||"null"));
       assert.equal(attempt.payment,scenario);
       await page.getByText(attempt.id,{exact:true}).waitFor();
       assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("plts.demo.onlineOrders.v1")||"[]").length),0);
       await page.reload();
       await page.getByText(attempt.id,{exact:true}).waitFor();
       if(scenario==="pending"){
         await page.getByRole("button",{name:"CHECK PAYMENT STATUS"}).click();
         await page.getByText("Payment is still pending. No funds were collected.",{exact:true}).waitFor();
       }
       await page.screenshot({path:output+"/checkout-scenario-"+scenario+".png",animations:"disabled"});
       await page.goto(base+"/#cart",{waitUntil:"domcontentloaded"});
       await page.locator(".pls-cart-line").first().waitFor();
     }
   }finally{await c.close()}
 });
 await test("R08 account profile and address fields survive session reload",async()=>{
   const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
   try{
     const page=await c.newPage();
     await page.goto(base+"/#edit-profile",{waitUntil:"domcontentloaded"});
     await page.locator('input[name="name"]').fill("Example Customer");
     await page.locator('input[name="email"]').fill("fictional@example.test");
     await page.locator('input[name="phone"]').fill("0000000000");
     await page.getByRole("button",{name:"SAVE CHANGES",exact:true}).click();
     await page.getByText("Demo profile updated.",{exact:true}).waitFor();
     await page.reload();
     await page.waitForFunction(()=>document.querySelector('input[name="name"]')?.value==="Example Customer");
     await page.goto(base+"/#edit-address",{waitUntil:"domcontentloaded"});
     await page.getByLabel("Address label").selectOption("Other");
     await page.getByLabel("Recipient name").fill("Example Recipient");
     await page.getByLabel("Phone number").fill("0000000000");
     await page.getByLabel("Province").selectOption("Central Java");
     await page.getByLabel("City / district").selectOption("Semarang");
     await page.getByLabel("Postal code").fill("50166");
     await page.getByLabel("Street address").fill("Fictional address 1");
     await page.getByLabel("Set as default delivery address").check();
     await page.getByRole("button",{name:"SAVE ADDRESS",exact:true}).click();
     await page.waitForURL("**/#address-book");
     await page.getByText("Fictional address 1",{exact:true}).waitFor();
     await page.reload();
     await page.getByText("Fictional address 1",{exact:true}).waitFor();
     await page.locator(".r07-panel").first().getByRole("button",{name:"EDIT",exact:true}).click();
     await page.waitForFunction(()=>document.querySelector('input[name="street"]')?.value==="Fictional address 1");
     assert.equal(await page.getByLabel("City / district").inputValue(),"Semarang");
   }finally{await c.close()}
 });
 await test("Storefront header switches guest CTAs to My Account across desktop and mobile",async()=>{
   for(const width of [1440,1024,921,900,390]){
     const c=await browser.newContext({viewport:{width,height:900},reducedMotion:"reduce"});
     try{
       const page=await c.newPage();await page.goto(base+"/",{waitUntil:"domcontentloaded"});
       const desktop=width>920;
       const auth=page.locator(desktop?".pls-header-auth":".pls-mobile-auth");
       const open=async()=>{if(!desktop)await page.getByRole("button",{name:"Open menu",exact:true}).click();};
       await open();
       await auth.getByRole("button",{name:"Sign Up",exact:true}).waitFor();
       assert(await auth.getByRole("button",{name:"Sign In",exact:true}).isVisible());
       assert.equal(await auth.getByRole("button",{name:"My Account",exact:true}).count(),0);
       assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"Header overflow at "+width);
       if(width===1440)await page.locator(".pls-header").screenshot({path:output+"/account-header-guest.png"});
       if(desktop){
         const nav=await page.locator(".pls-nav").boundingBox(),tools=await page.locator(".pls-header-tools").boundingBox();
         assert(nav&&tools&&nav.x+nav.width<=tools.x+1,"Navigation overlaps actions at "+width);
       }
       await auth.getByRole("button",{name:"Sign Up",exact:true}).click();
       await page.waitForURL("**/#register");
       await page.locator(".r07-auth-register").getByRole("button",{name:/Already have an account/}).click();
       await page.waitForURL("**/#login");
       await page.getByLabel("Email address",{exact:true}).fill("header-test@example.invalid");
       await page.locator('input[name="password"]').fill("Fictional-demo-123");
       await page.locator(".r07-auth-login").getByRole("button",{name:"SIGN IN",exact:true}).click();
       await page.waitForURL("**/#my-account");await open();
       await auth.getByRole("button",{name:"My Account",exact:true}).waitFor();
       assert.equal(await auth.getByRole("button",{name:"Sign Up",exact:true}).count(),0);
       assert.equal(await auth.getByRole("button",{name:"Sign In",exact:true}).count(),0);
       if(desktop){
         const trigger=auth.getByRole("button",{name:"My Account",exact:true});
         await trigger.click();const menu=page.locator("#pls-account-dropdown");
         await menu.waitFor();
         assert.equal(await trigger.getAttribute("aria-expanded"),"true");
         for(const label of ["Account Overview","My Profile","My Orders","Address Book","Sign Out"])assert(await menu.getByRole("button",{name:label,exact:true}).isVisible());
         const r=await menu.boundingBox();assert(r&&r.x>=0&&r.x+r.width<=width+1,"Account menu overflow");
         if(width===1440)await page.screenshot({path:output+"/account-header-dropdown.png"});
         await page.keyboard.press("Escape");await menu.waitFor({state:"detached"});
         await trigger.click();await menu.getByRole("button",{name:"My Profile",exact:true}).click();
         await page.waitForURL("**/#edit-profile");
         await trigger.click();await menu.getByRole("button",{name:"My Orders",exact:true}).click();
         await page.waitForURL("**/#order-history");
         await trigger.click();await menu.getByRole("button",{name:"Address Book",exact:true}).click();
         await page.waitForURL("**/#address-book");
         await trigger.click();await menu.getByRole("button",{name:"Account Overview",exact:true}).click();
         await page.waitForURL("**/#my-account");
       }else await auth.getByRole("button",{name:"My Account",exact:true}).click();
       await page.reload({waitUntil:"domcontentloaded"});await open();
       await auth.getByRole("button",{name:"My Account",exact:true}).waitFor();
       if(desktop){await auth.getByRole("button",{name:"My Account",exact:true}).click();await page.locator("#pls-account-dropdown").getByRole("button",{name:"Sign Out",exact:true}).click();}
       else{await page.getByRole("button",{name:"Close menu",exact:true}).click();if(width<768)await page.getByLabel("My account navigation").selectOption("login");else await page.locator(".r07-nav").getByRole("button",{name:"Sign Out",exact:true}).click();}
       await page.waitForURL("**/#login");await open();
       await auth.getByRole("button",{name:"Sign Up",exact:true}).waitFor();
       assert.equal(await auth.getByRole("button",{name:"My Account",exact:true}).count(),0);
       await auth.getByRole("button",{name:"Sign In",exact:true}).click();await page.waitForURL("**/#login");
     }finally{await c.close()}
   }
 });
 await test("R08 auth session, reset flow and approved order history fixtures",async()=>{
   const c=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   try{
     const page=await c.newPage();
     await page.goto(base+"/#register",{waitUntil:"domcontentloaded"});
     await page.getByLabel("Full name",{exact:true}).fill("Example Member");
     await page.getByLabel("Email address",{exact:true}).fill("fictional@example.test");
     await page.getByLabel("Phone number",{exact:true}).fill("0000000000");
     await page.locator('input[name="password"]').fill("Fictional-demo-123");
     await page.locator('input[name="confirm"]').fill("Fictional-demo-123");
     await page.locator('.r07-auth input[type="checkbox"]').check();
     await page.getByRole("button",{name:"CREATE ACCOUNT",exact:true}).click();
     await page.waitForURL("**/#my-account");
     await page.getByText(/Example Member · Manage/).waitFor();
     await page.getByRole("button",{name:"Sign Out",exact:true}).click();
     await page.waitForURL("**/#login");
     await page.getByRole("button",{name:"Forgot password?",exact:true}).click();
     await page.getByLabel("Email address",{exact:true}).fill("fictional@example.test");
     await page.getByRole("button",{name:"SEND RESET LINK",exact:true}).click();
     await page.getByRole("button",{name:"PREVIEW RESET PASSWORD"}).click();
     await page.locator('input[name="password"]').fill("Fictional-reset-123");
     await page.locator('input[name="confirm"]').fill("Fictional-reset-123");
     await page.getByRole("button",{name:"RESET PASSWORD",exact:true}).click();
     await page.getByText("Demo password reset complete. You can sign in.",{exact:true}).waitFor();
     await page.getByLabel("Email address",{exact:true}).fill("fictional@example.test");
     await page.locator('input[name="password"]').fill("Fictional-reset-123");
     await page.getByLabel("Remember me").check();
     await page.getByRole("button",{name:"SIGN IN",exact:true}).click();
     await page.waitForURL("**/#my-account");
     assert.equal(await page.evaluate(()=>localStorage.getItem("plts.r07.rememberDemo")),"1");
     await page.goto(base+"/#order-history",{waitUntil:"domcontentloaded"});
     await page.locator(".r07-history-card").first().waitFor();
     assert.equal(await page.locator(".r07-history-card").count(),3);
     await page.getByRole("combobox",{name:"Filter order status"}).selectOption("Delivered");
     assert.equal(await page.locator(".r07-history-card").count(),1);
     await page.getByRole("button",{name:"VIEW ORDER",exact:true}).click();
     await page.waitForURL("**/#order-detail?id=PLTS-1016");
     await page.getByRole("button",{name:"TRACK ORDER",exact:true}).click();
     await page.waitForURL("**/#order-tracking?id=PLTS-1016");
     assert(await page.locator(".r07-status-badge").getByText("Delivered",{exact:true}).isVisible());
     await page.getByRole("button",{name:"Sign Out",exact:true}).click();
     assert.equal(await page.evaluate(()=>localStorage.getItem("plts.r07.rememberDemo")),null);
   }finally{await c.close()}
 });
 await test("R08 returns share order data and isolate requests by order ID",async()=>{
   const c=await browser.newContext({viewport:{width:1440,height:900},reducedMotion:"reduce"});
   try{
     const page=await c.newPage();
     const saved=[];
     for(const [id,product,price] of [["PLTS-1024","Flow Leggings","Rp 890.000"],["PLTS-1016","Sculpt Leggings","Rp 930.000"]]){
       await page.goto(base+"/#order-detail?id="+id,{waitUntil:"domcontentloaded"});
       await page.getByRole("button",{name:"REQUEST A RETURN",exact:true}).click();
       await page.waitForURL("**/#return-request?id="+id);
       const order=page.locator(".r08-cols>aside .r08-box");
       await order.getByText("ORDER #"+id,{exact:true}).waitFor();
       assert((await order.innerText()).includes(product));
       assert((await order.innerText()).includes(price));
       assert((await order.innerText()).includes("Black / M"));
       await page.locator('select[name="reason"]').selectOption("Wrong size");
       await page.locator('select[name="resolution"]').selectOption("Exchange");
       await page.getByLabel("Additional details").fill("Fictional demo request");
       await page.getByRole("button",{name:"SUBMIT REQUEST",exact:true}).click();
       await page.waitForURL("**/#return-status?id="+id);
       await page.getByText("REQUEST RECEIVED",{exact:true}).waitFor();
       saved.push(await page.locator(".r08-cols article h2").innerText());
       await page.getByRole("button",{name:"VIEW ORDER DETAILS",exact:true}).click();
       await page.waitForURL("**/#order-detail?id="+id);
     }
     assert.notEqual(saved[0],saved[1]);
     await page.goto(base+"/#return-status?id=PLTS-1024",{waitUntil:"domcontentloaded"});
     await page.getByText("REQUEST RECEIVED",{exact:true}).waitFor();
     assert.equal(await page.locator(".r08-cols article h2").innerText(),saved[0]);
   }finally{await c.close()}
 });
 await test("R08 custom not-found export and invalid catalogue routes",async()=>{
   const c=await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
   try{
     const page=await c.newPage();
     await page.goto(base+"/#product?id=invalid-demo-product",{waitUntil:"domcontentloaded"});
     await page.getByRole("heading",{name:"PAGE NOT FOUND",exact:true}).waitFor();
     await page.getByRole("button",{name:"SHOP ALL",exact:true}).last().click();
     await page.waitForURL("**/#shop");
     await page.goto(base+"/404.html",{waitUntil:"domcontentloaded"});
     await page.getByRole("heading",{name:"PAGE NOT FOUND",exact:true}).waitFor();
     await page.getByRole("button",{name:"BACK TO HOMEPAGE",exact:true}).click();
     await page.waitForURL("**/#home");
   }finally{await c.close()}
 });
 await test("R08 approved discovery typography, search and reveal motion",async()=>{
   for(const [width,height] of [[1440,900],[390,844]]){
     const c=await browser.newContext({viewport:{width,height},reducedMotion:"no-preference"});
     try{
       const page=await c.newPage();
       await page.goto(base+"/#thumb-toe",{waitUntil:"domcontentloaded"});
       const visible=page.locator(".pd-thumb-heading img:visible");
       await visible.first().waitFor();
       assert.equal(await visible.count(),width<768?1:2);
       if(width<768)assert.equal(await visible.first().getAttribute("alt"),"GRIP. MOVE. REPEAT.");
       await page.goto(base+"/#search-results?id=leggings",{waitUntil:"domcontentloaded"});
       await page.getByText("Results for “leggings”",{exact:true}).waitFor();
       assert.equal(await page.locator(".pd-item").count(),3);
       await page.locator(".pd-item").last().scrollIntoViewIfNeeded();
       await page.waitForFunction(()=>document.querySelector(".pd-item:last-child")?.classList.contains("pls-revealed"));
       await page.locator(".pd-search input").fill("sculpt");
       await page.locator(".pd-search input").press("Enter");
       await page.getByText("Results for “sculpt”",{exact:true}).waitFor();
       assert.equal(await page.locator(".pd-item").count(),1);
       await page.locator(".pd-item").first().scrollIntoViewIfNeeded();
       await page.waitForFunction(()=>document.querySelector(".pd-item")?.classList.contains("pls-revealed"));
       await page.getByRole("button",{name:"Clear search",exact:true}).click();
       await page.getByText("All products",{exact:true}).waitFor();
       assert((await page.locator(".pd-item").count())>3);
     }finally{await c.close()}
   }
 });
 await test("R08 approved authentication geometry, breadcrumbs, CTA and password visibility",async()=>{
   for(const [width,height] of [[1440,900],[390,844]]){
     const c=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"});
     try{
       const page=await c.newPage();
       for(const [route,title,panelHeight] of [["login","Sign In",460],["register","Create Account",700],["forgot-password","Forgot Password",460],["reset-password","Reset Password",460]]){
         await page.goto(base+"/#"+route,{waitUntil:"domcontentloaded"});
         const auth=page.locator(".r07-auth-"+route);await auth.waitFor();
         assert((await page.locator(".r07-crumb").innerText()).includes(title));
         assert.equal(await auth.locator(".r07-cta-arrow:visible").count(),1);
         if(width>=768){const b=await auth.locator(".r07-auth-brand").boundingBox();assert(b&&Math.abs(b.width-480)<3&&Math.abs(b.height-panelHeight)<3,"Panel geometry "+route+" "+JSON.stringify(b));}
         else assert(!(await auth.locator(".r07-auth-brand").isVisible()));
         if(route!=="reset-password")assert(await auth.locator(".r07-input-icon .fa-envelope").isVisible());
         if(route==="register"||route==="reset-password"){
           const field=auth.locator('input[name="confirm"]');
           await auth.getByRole("button",{name:"Show confirm password",exact:true}).click();
           assert.equal(await field.getAttribute("type"),"text");
           await auth.getByRole("button",{name:"Hide confirm password",exact:true}).click();
           assert.equal(await field.getAttribute("type"),"password");
         }
       }
     }finally{await c.close()}
   }
 });
 await test("R08 approved Customer Account geometry and compact order cards",async()=>{
   for(const [width,height] of [[1440,900],[390,844]]){
     const c=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"});
     try{
       const page=await c.newPage();
       await page.goto(base+"/#my-account",{waitUntil:"domcontentloaded"});
       const cards=page.locator(".r07-account-cards .r07-panel");
       await cards.first().waitFor();assert.equal(await cards.count(),3);
       const boxes=await cards.evaluateAll(es=>es.map(e=>({x:e.getBoundingClientRect().x,y:e.getBoundingClientRect().y,height:e.getBoundingClientRect().height})));
       if(width>=768)assert(boxes.every(b=>Math.abs(b.y-boxes[0].y)<2),"Expected three desktop columns");
       else assert(boxes[1].y>=boxes[0].y+boxes[0].height,"Expected one mobile column");
       await page.getByRole("button",{name:"EDIT PROFILE",exact:true}).click();
       const profile=page.locator(".r07-account-form");await profile.waitFor();
       if(width>=768)assert(Math.abs((await profile.boundingBox()).width-600)<3);
       await page.goto(base+"/#address-book",{waitUntil:"domcontentloaded"});
       const addresses=page.locator(".r07-address-card");await addresses.first().waitFor();
       assert.equal(await addresses.count(),2);
       assert(await addresses.first().getByText("Default",{exact:true}).isVisible());
       await addresses.nth(1).getByRole("button",{name:"SET AS DEFAULT",exact:true}).click();
       await addresses.first().getByText("Office",{exact:true}).waitFor();
       assert(await addresses.first().getByText("Default",{exact:true}).isVisible());
       const add=page.getByRole("button",{name:"ADD ADDRESS",exact:true});
       if(width<768){const b=await add.boundingBox();const card=await addresses.first().boundingBox();assert(b&&card&&Math.abs(b.width-card.width)<3);}
       await add.click();
       const form=page.locator(".r07-address-form");await form.waitFor();
       if(width>=768)assert(Math.abs((await form.boundingBox()).width-640)<3);
       await page.getByRole("button",{name:"Cancel",exact:true}).click();
       await page.waitForURL("**/#address-book");
       await page.goto(base+"/#order-history",{waitUntil:"domcontentloaded"});
       const orderCards=page.locator(".r07-history-card");await orderCards.first().waitFor();
       assert.equal(await orderCards.count(),3);
       assert.equal(await orderCards.locator(".r07-photo").count(),0);
       await orderCards.first().getByRole("button",{name:"VIEW ORDER",exact:true}).click();
       await page.locator(".r07-detail-items").waitFor();
       assert(await page.locator(".r07-order-total").getByText("Subtotal",{exact:true}).isVisible());
       await page.getByRole("button",{name:"TRACK ORDER",exact:true}).click();
       await page.locator(".r07-timeline li.done").waitFor();
       assert.equal(await page.locator(".r07-timeline li.previous").count(),3);
     }finally{await c.close()}
   }
 });
 await test("R08 Payment States approved summary hierarchy and responsive CTA dimensions",async()=>{
   for(const [width,height] of [[1440,900],[390,844]]){
     const c=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"});
     try{
       const page=await c.newPage();
       for(const [state,primary,secondary] of [["pending","CHECK PAYMENT STATUS","VIEW PAYMENT INSTRUCTIONS"],["failed","TRY PAYMENT AGAIN","CHANGE PAYMENT METHOD"],["expired","RETURN TO SHOPPING BAG","CONTINUE SHOPPING"]]){
         await page.goto(base+"/#payment-"+state,{waitUntil:"domcontentloaded"});
         const summary=page.locator(".r07-pay-summary");await summary.waitFor();
         assert((await page.locator(".r07-crumb").innerText()).includes("Checkout / Payment"));
         const b=await summary.boundingBox();assert(b&&Math.abs(b.width-(width===1440?560:350))<2,"Payment summary width "+JSON.stringify(b));
         const rows=await summary.locator(".r07-line>span:first-child").allTextContents();
         assert.deepEqual(rows,state==="pending"?["Order number","Payment method","Total","Pay before"]:["Order number","Payment method","Total"]);
         const total=summary.locator(".r07-pay-total span:last-child");
         assert.equal(await total.evaluate(e=>getComputedStyle(e).fontSize),"20px");
         assert.equal(await total.innerText(),"Rp908.000");
         const p=page.getByRole("button",{name:primary,exact:true});const q=page.getByRole("button",{name:secondary,exact:true});
         const pb=await p.boundingBox(),qb=await q.boundingBox();
         assert(pb&&qb&&Math.abs(pb.width-b.width)<2&&Math.abs(pb.height-(width===1440?50:48))<2);
         assert(Math.abs(qb.height-pb.height)<2);
         assert.equal(await p.locator(".r07-pay-arrow:visible").count(),1);
         const help=page.getByRole("button",{name:"Need help? Contact Customer Care",exact:true});
         assert.equal(await help.evaluate(e=>getComputedStyle(e).textAlign),"center");
         if(state==="pending"){
           const copy=page.getByRole("button",{name:"Copy demo virtual account",exact:true});
           assert.equal(await copy.innerText(),"COPY");await copy.click();
           await page.getByRole("status").waitFor();
           assert((await page.getByRole("status").innerText()).match(/Demo reference copied|Copy unavailable/));
           await p.click();await page.getByText("Payment is still pending. No funds were collected.",{exact:true}).waitFor();
           await q.click();await page.waitForURL("**/#payment-info");
         }else{
           assert.equal(await page.locator(".r07-va").count(),0);
           await p.click();await page.waitForURL(state==="failed"?"**/#checkout":"**/#cart");
         }
       }
     }finally{await c.close()}
   }
 });
 await test("R08 approved returns geometry and responsive order summary",async()=>{
   for(const [width,height] of [[1440,900],[390,844]]){
     const c=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"});
     try{
       const page=await c.newPage();
       await page.goto(base+"/#return-request?id=PLTS-1024",{waitUntil:"domcontentloaded"});
       const form=page.locator(".r08-return-request .r08-form");
       await form.waitFor();
       const measure=async(locator)=>{const box=await locator.boundingBox();assert(box);return box};
       const cols=await measure(page.locator(".r08-cols"));
       const order=await measure(page.locator(".r08-return-order"));
       const item=await measure(form.locator(".r08-return-item"));
       assert(Math.abs(item.height-90)<2);
       assert(Math.abs(order.height-176)<2);
       if(width===1440){assert(Math.abs(cols.width-1280)<2);assert(Math.abs(order.width-496)<2);assert(Math.abs(item.width-744)<2);}
       else {assert(Math.abs(order.width-350)<5);assert(order.y<item.y);}
       const textarea=await measure(form.locator("textarea"));
       assert(Math.abs(textarea.height-112)<2);
       assert(Math.abs((await measure(form.locator(".r08-upload"))).height-70)<2);
       const select=await measure(form.locator('select[name="reason"]'));
       assert(Math.abs(select.height-(width===1440?50:48))<2);
       const submit=await measure(form.getByRole("button",{name:"SUBMIT REQUEST",exact:true}));
       assert(Math.abs(submit.height-(width===1440?50:48))<2);
       assert(Math.abs(submit.width-(width===1440?240:item.width))<2);
       await page.goto(base+"/#return-status?id=PLTS-1024",{waitUntil:"domcontentloaded"});
       const status=page.locator(".r08-status");await status.waitFor();
       assert((await measure(status)).height>=104);
       const steps=page.locator(".r08-timeline li");assert.equal(await steps.count(),4);
       assert.equal(await page.locator(".r08-timeline li.done").count(),2);
       const dimensions=await steps.evaluateAll(els=>els.map(e=>e.getBoundingClientRect().height));
       assert(dimensions.every(h=>Math.abs(h-66)<2),JSON.stringify(dimensions));
       assert.equal(await page.locator(".r08-return-order").isVisible(),width===1440);
       await page.getByRole("button",{name:"VIEW ORDER DETAILS",exact:true}).click();
       await page.waitForURL("**/#order-detail?id=PLTS-1024");
     }finally{await c.close()}
   }
 });
 await test("R08 Customer Support approved contact geometry and FAQ interaction",async()=>{
   for(const [width,height] of [[1440,900],[390,844]]){
     const c=await browser.newContext({viewport:{width,height},reducedMotion:"reduce"});
     try{
       const page=await c.newPage();
       await page.goto(base+"/#contact",{waitUntil:"domcontentloaded"});
       const form=page.locator(".r08-contact .r08-form");await form.waitFor();
       const measure=async(locator)=>{const b=await locator.boundingBox();assert(b);return b};
       const card=page.locator(".r08-customer");
       const cb=await measure(card),fb=await measure(form);
       assert(Math.abs(cb.height-(width===1440?252:160))<2,JSON.stringify(cb));
       if(width===1440){assert(Math.abs(fb.width-744)<2);assert(Math.abs(cb.width-496)<2);}
       else assert(cb.y>fb.y+fb.height);
       const name=form.getByLabel("Full name",{exact:true});
       const email=form.getByLabel("Email address",{exact:true});
       const msg=form.getByLabel("Message",{exact:true});
       assert(Math.abs((await measure(name)).height-(width===1440?50:48))<2);
       assert(Math.abs((await measure(msg)).height-112)<2);
       const submit=form.getByRole("button",{name:"SEND MESSAGE",exact:true});
       assert(Math.abs((await measure(submit)).height-(width===1440?50:48))<2);
       await name.fill("Demo Customer");await email.fill("demo@example.com");
       await form.getByLabel("Topic",{exact:true}).selectOption("Orders");
       await msg.fill("Fictional order support preview.");await submit.click();
       await form.getByText("Demo message validated. No message was sent or stored.",{exact:true}).waitFor();
       assert.equal(await name.inputValue(),"");
       await card.getByRole("button",{name:width===1440?"WhatsApp":"CONTACT US",exact:true}).click();
       await card.getByText("Contact details unavailable.",{exact:true}).waitFor();
       await page.goto(base+"/#faq",{waitUntil:"domcontentloaded"});
       const faq=page.locator(".r08-faq-layout");await faq.waitFor();
       const details=faq.locator("details");assert.equal(await details.count(),6);
       assert(await details.first().evaluate(e=>e.open));
       assert(Math.abs((await measure(details.nth(1))).height-53)<2);
       await details.nth(1).locator("summary").click();
       assert(await details.nth(1).evaluate(e=>e.open));
       if(width===1440){const sidebar=faq.locator(".r08-side");const sb=await measure(sidebar);assert(Math.abs(sb.width-288)<2);assert(Math.abs(sb.height-252)<2);await sidebar.getByRole("button",{name:"Shipping",exact:true}).click();}
       else await faq.getByRole("combobox",{name:"FAQ topic"}).selectOption("Shipping");
       assert.equal(await details.count(),1);
       await faq.getByLabel("Search questions",{exact:true}).fill("no-matching-question");
       await faq.getByText("No matching questions.",{exact:true}).waitFor();
       await faq.getByRole("button",{name:"CLEAR FILTERS",exact:true}).click();
       assert.equal(await details.count(),6);
       const help=faq.locator(".r08-help");
       assert(Math.abs((await measure(help)).height-(width===1440?152:160))<2);
       await help.getByRole("button",{name:"CONTACT US",exact:true}).click();await page.waitForURL("**/#contact");
     }finally{await c.close()}
   }
 });
}finally{
 await fs.writeFile(output+"/results.json",JSON.stringify(results,null,2));
 await browser.close();
}
const failures=results.filter(r=>r.status==="FAIL");
console.log("PLTS DEMO AUDIT "+(results.length-failures.length)+"/"+results.length+" PASSED");
if(failures.length)process.exitCode=1;
