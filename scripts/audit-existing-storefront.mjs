import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='audit-screenshots/existing'; await fs.mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
const results=[];
const routes=[['EX-01','home','.pls-hero'],['EX-02','shop','.pls-catalog-grid'],['EX-03','category?id=Sportswear','.pls-catalog-grid'],['EX-04','product?id=flow','.pls-detail-layout'],['EX-05','about','.pls-about-campaign'],['EX-06','wishlist','.pls-grid4'],['EX-07','cart','.pls-cart-layout'],['EX-08','checkout','.pls-checkout-layout'],['EX-09','confirmation','.pls-confirm']];
for(const [name,width,height] of [['desktop',1440,900],['tablet',1024,850],['mobile',390,844]]){
 const ctx=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce'});
 await ctx.addInitScript(()=>{localStorage.setItem('plts.v3.wish',JSON.stringify(['flow','sculpt']));localStorage.setItem('plts.v3.cart',JSON.stringify([{id:'flow',color:'Black',size:'S',quantity:1,key:'flow|S|Black'}]));sessionStorage.setItem('plts.demo.lastOrder',JSON.stringify({id:'PLTS-DEMO-AUDIT',total:908000}));});
 const p=await ctx.newPage();
 for(const [id,route,selector] of routes){
  await p.goto('http://127.0.0.1:4173/#'+route,{waitUntil:'domcontentloaded'});
  await p.locator(selector).first().waitFor({state:'visible'});
  await p.evaluate(()=>document.fonts.ready);
  for(const im of await p.locator("img").all()){if(await im.isVisible())await im.scrollIntoViewIfNeeded();}
  await p.waitForFunction(()=>[...document.images].every(i=>!i.getBoundingClientRect().width||getComputedStyle(i).visibility==="hidden"||i.complete),null,{timeout:12000});
  await p.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
  const data=await p.evaluate(({selector,width})=>{const rect=s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return {x:Math.round(r.x),y:Math.round(r.y+scrollY),w:Math.round(r.width),h:Math.round(r.height)}};return {width:document.documentElement.scrollWidth,viewport:innerWidth,header:rect('.pls-header'),container:rect(selector),main:rect('.pls-page'),grid:rect('.pls-grid3'),filter:rect('.pls-filters'),info:rect('.pls-detail-info'),gallery:rect('.pls-gallery'),summary:rect('.pls-summary'),line:rect('.pls-cart-line'),form:rect('.pls-checkout-fields'),font:getComputedStyle(document.body).fontFamily,fontLoaded:[...document.fonts].some(f=>f.family.includes('Plus Jakarta Sans')&&f.status==='loaded'),h1:document.querySelector('h1 img')?.alt||document.querySelector('h1')?.textContent,footer:!!document.querySelector('footer'),visibleBrokenImgs:[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.getBoundingClientRect().width>0&&getComputedStyle(i).visibility!=='hidden').length};},{selector,width});
  assert.equal(data.width,width,id+' horizontal overflow');assert(data.fontLoaded,id+' approved body font not loaded');assert(data.font.includes('Plus Jakarta Sans'),id+' incorrect body font');assert.equal(data.header.h,width===390?68:92,id+' header height');assert(data.footer,id+' missing footer');assert.equal(data.visibleBrokenImgs,0,id+' broken image');
  await p.screenshot({path:out+'/'+name+'-'+id+'.png',fullPage:true,animations:'disabled'});
  results.push({id,device:name,route,...data});console.log(name,id,JSON.stringify(data));
 }
 await ctx.close();
}
await browser.close();
await fs.writeFile(out+'/results.json',JSON.stringify(results,null,2));
