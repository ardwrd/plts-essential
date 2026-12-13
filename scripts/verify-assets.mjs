import { existsSync, readFileSync } from "node:fs";
const names=["01_home","02_shop_all","03_category","06_product_detail","09_wishlist","10_cart","11_checkout","12_payment_status"];
for(const v of ["Desktop","Mobile"]){for(const n of names){const path=`public/screens/${v}/${n}.svg`;if(!existsSync(path))throw new Error(`Missing SVG: ${path}`);const s=readFileSync(path,"utf8");if(!s.includes("<svg")||!s.includes("viewBox"))throw new Error(`Invalid SVG: ${path}`)}}
console.log("Verified 16 SVG masters for PLTS Next.js storefront.");
