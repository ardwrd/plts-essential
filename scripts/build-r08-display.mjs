import fs from "node:fs";
import path from "node:path";
import {artwork} from "./r08-after-artwork.mjs";
const dir="public/typography/r08";
const slug=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+(s===s.toUpperCase()?"-upper":"-mixed")+(s.includes("’")?"-curly":s.includes("'")?"-straight":"");
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/"/g,"&quot;");
fs.rmSync(dir,{recursive:true,force:true});fs.mkdirSync(dir,{recursive:true});
const titles=Object.keys(artwork);
if(titles.length!==42)throw new Error("Expected 42 approved display headings");
const names=new Set();
for(const title of titles){
 const [width,paths]=artwork[title];
 const name=slug(title);
 if(names.has(name)||!Number.isFinite(width)||width<=0||!paths.startsWith("<path ")||paths.includes("<text"))throw new Error("Invalid heading "+title);
 names.add(name);
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -760 '+width+' 1000" role="img" aria-label="'+esc(title)+'"><g fill="#1f1f1f" transform="scale(1 -1)">'+paths+'</g></svg>';
 fs.writeFileSync(path.join(dir,name+".svg"),svg);
}
fs.writeFileSync(path.join(dir,"audit.json"),JSON.stringify({source:"User-supplied After Regular OTF",sourceSha256:"9add39bcd6af065bc5906c9e50958b0248b182446305ed729d2b3fb8fbdb421a",unitsPerEm:1000,headings:titles.length,uniqueAssets:names.size,kerning:"GPOS pair positioning",partial:[]},null,2));
console.log("R08 display artwork: "+titles.length+" static After Regular headings; 0 fallback characters");
