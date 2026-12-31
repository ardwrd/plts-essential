"use client";
import {samples,statusOf} from "./plts-r07";
import DisplayHeading from "./plts-display-heading";
import {useEffect,useState,type ReactNode} from "react";
export const R08_ROUTES = [["return-request","Request a Return"],["return-status","Return Status"],["contact","Contact Us"],["faq","FAQ"],["shipping-delivery","Shipping & Delivery"],["returns-policy","Returns & Exchanges"],["privacy-policy","Privacy Policy"],["terms-conditions","Terms & Conditions"],["payment-info","Payment Information"],["not-found","Page Not Found"],["maintenance","We'll Be Back Soon"]] as const;
export type R08Page=typeof R08_ROUTES[number][0];
export function isR08Page(p:string):p is R08Page{return R08_ROUTES.some(([id])=>id===p)}
type Policy={intro:string; sections:[string,string][]};
const policies:Partial<Record<R08Page,Policy>>={
 "shipping-delivery":{intro:"Everything you need to know about receiving your order.",sections:[["Delivery options","Available delivery services and estimated arrival dates are shown at checkout after you enter your address."],["Shipping costs","Review your delivery fee in the order summary before confirming payment."],["Order tracking","When your parcel is dispatched, tracking details will appear in My Account under Orders."],["Delivery assistance","If your shipment is delayed or the delivery information looks incorrect, contact our customer care team with your order number."]]},
 "returns-policy":{intro:"Find out how to request help with a recent purchase.",sections:[["Before requesting a return","Check the return eligibility shown in your order details. Product condition, purchase type and applicable policy will be reviewed."],["How to submit a request","Open My Account, select the relevant order and choose Request a Return. Select the items and provide a reason."],["Review and next steps","Our team will review the request and provide instructions before you send anything back."],["Refunds and exchanges","Available resolutions depend on the outcome of the review. You can follow the progress from your account."]]},
 "privacy-policy":{intro:"Learn about the information involved in your shopping experience.",sections:[["Information you provide","Your account, contact details, shipping address and order information are used to support your shopping experience."],["How information is used","Information helps process orders, arrange deliveries, provide customer support and manage your account."],["Service providers","Payment and shipping services require relevant information to complete transactions and deliveries."],["Your preferences and enquiries","Manage available account preferences in My Account. Contact customer care for questions about your information."]]},
 "terms-conditions":{intro:"Information to review before placing an order.",sections:[["Product information","Check product descriptions, sizes, colors and prices before placing your order. Availability is shown on the product page."],["Orders and payment","Review your order summary and chosen payment method. Order and payment status are available in My Account."],["Promotions","Review the eligibility and conditions displayed for each offer before applying a voucher."],["Delivery and after-sales support","Review the shipping and returns information for your order. Contact customer care if you need assistance."]]},
 "payment-info":{intro:"Review the payment options available at checkout.",sections:[["Available payment methods","The checkout displays eligible payment options, such as QRIS, virtual account or other supported methods."],["Completing your payment","Follow the instructions for your selected method. Keep your order number for reference."],["Payment pending or failed","Check the current status in My Account. If a payment is unsuccessful, follow the available retry instructions."],["Payment assistance","Contact customer care with the order number if you need help checking a payment. Never share your password or payment PIN."]]}
};
const questions=[["Orders","How do I track my order?","Go to My Account, choose Orders and open your order details to view the available tracking information."],["Shipping","How can I change my delivery address?","Contact customer care with your order number before dispatch."],["Payments","Which payment methods are available?","Review the eligible payment methods shown at checkout."],["Returns","How do I request a return?","Select the relevant order and choose Request a Return."],["Orders","Where can I find my size?","Review the size information on the product detail page."],["My account","How do I reset my password?","Use the password reset option on the login page."]];
const topics=["All questions","Orders","Shipping","Returns","Payments","My account"];
const css=`
.r08-btn,.r08-text,.r08-field input,.r08-field select,.r08-field textarea{font-family:inherit}.r08-btn:focus-visible,.r08-text:focus-visible,.r08-side button:focus-visible{outline:2px solid #a58d78;outline-offset:3px}.r08-btn{transition:background-color 180ms ease,color 180ms ease,border-color 180ms ease}.r08-upload:focus-within{outline:2px solid #a58d78;outline-offset:2px}

.plts-r08{color:#202020;font-size:14px;line-height:1.55}.plts-r08 *{box-sizing:border-box}.plts-r08 h1,.plts-r08 h2,.plts-r08 h3,.plts-r08 p{margin:0}.plts-r08 h1{font-family:After,"After Regular","Plus Jakarta Sans",Arial,sans-serif;font-size:38px;line-height:1.24;font-weight:400;letter-spacing:0}.plts-r08 h2{font-size:22px;font-weight:700;line-height:1.35}.plts-r08 h3{font-size:20px;line-height:1.4;font-weight:700}.plts-r08 p{color:#595959;margin-top:6px}.r08-banner{background:#F7F7F7;min-height:120px;padding:18px 0 30px}.r08-crumb{font-size:12px;color:#555;margin-bottom:13px}.r08-crumb button,.r08-text{background:none;border:0;text-align:left;padding:0;color:inherit;cursor:pointer}.r08-text:hover{text-decoration:underline}.r08-body{padding-top:48px;padding-bottom:104px}.r08-cols{display:grid;grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:40px;align-items:start}.r08-policy{display:grid;grid-template-columns:280px minmax(0,1fr);gap:72px;align-items:start;padding-right:8.75%}.r08-mobile-topics{display:none}.r08-mobile-topics select{width:100%;min-height:44px;border:1px solid #d8d5d1;background:#fff;padding:10px;font:inherit}.r08-faq-layout{display:grid;grid-template-columns:288px minmax(0,1fr);gap:32px;align-items:start}.r08-box,.r08-side{border:1px solid #d8d5d1;border-radius:2px;padding:20px}.r08-side{display:grid;gap:4px;padding:20px 8px 40px}.r08-side>strong{font-size:11px;padding:0 12px 6px}.r08-side button{padding:10px 12px;background:none;border:0;border-left:3px solid transparent;text-align:left;cursor:pointer;font-size:13px}.r08-side button[aria-current],.r08-side button:hover{background:#f5f5f5;border-left-color:#a58d78;font-weight:700}.r08-help{background:#f5f5f5;padding:18px 20px;min-height:152px;margin-top:24px;display:flex;flex-direction:column;align-items:flex-start}.r08-help h3{font-size:16px}.r08-help button{margin-top:auto;font-weight:700;font-size:11px;padding-top:24px}.r08-policy article>p:first-child{font-size:16px;margin:0 0 30px}.r08-policy article section{padding:0 0 32px;margin-bottom:10px;border-bottom:1px solid #ddd}.r08-policy article section:last-of-type{border:0;margin-bottom:0}.r08-form{display:grid;gap:20px;margin-top:30px}.r08-form label,.r08-field{display:grid;gap:5px;min-width:0;font-size:12px;font-weight:700}.r08-field input,.r08-field select,.r08-field textarea,.r08-form input:not([type=checkbox]),.r08-form select,.r08-form textarea{font:inherit;font-weight:400;font-size:13px;background:#fff;color:#202020;min-width:0;width:100%;border:1px solid #d8d5d1;border-radius:2px;padding:12px 14px;min-height:51px}.r08-form textarea{min-height:113px;resize:vertical}.r08-pair{display:grid;grid-template-columns:1fr 1fr;gap:24px}.r08-btn{display:flex;align-items:center;justify-content:center;min-height:51px;min-width:0;width:min(240px,100%);padding:12px 18px;background:#202020;color:white;border:1px solid #202020;border-radius:2px;font-weight:700;font-size:12px;cursor:pointer;transition:background .18s,color .18s}.r08-btn:hover{background:#414141}.r08-btn.outline{background:white;color:#202020}.r08-btn.outline:hover{background:#f5f5f5}.r08-form .r08-box{display:flex;flex-direction:row;align-items:flex-start;gap:16px}.r08-faq-layout details{border-bottom:1px solid #ddd;padding:16px 2px}.r08-faq-layout summary{cursor:pointer;font-weight:700;list-style:none;display:flex;justify-content:space-between;gap:12px}.r08-faq-layout summary::-webkit-details-marker{display:none}.r08-faq-layout summary:after{content:"+"}.r08-faq-layout details[open] summary:after{content:"−"}.r08-faq-layout .r08-field{margin:28px 0 12px}.r08-status{background:#f5f5f5;padding:20px;margin:30px 0 16px}.r08-accent{color:#a58d78;font-weight:600}.r08-timeline{list-style:none;padding:12px 0 12px 0;margin:0}.r08-timeline li{position:relative;border-left:1px solid #ddd;margin-left:8px;padding:12px 0 14px 21px}.r08-timeline li:last-child{border-color:transparent}.r08-timeline li:before{content:"";position:absolute;left:-8px;top:16px;width:15px;height:15px;border:1px solid #d8d5d1;background:white;border-radius:50%}.r08-timeline li.done:before{background:#202020;border-color:#202020}.r08-orderline{display:flex;gap:12px;margin-top:16px}.r08-photo{width:64px;height:76px;border:1px solid #ddd;background:#f5f5f5;display:grid;place-items:center;font-size:10px;color:#666;flex-shrink:0}.r08-center{max-width:648px;margin:auto;padding:64px 24px 92px;text-align:center}.r08-center .r08-btn{width:100%;margin-top:10px}.r08-center p{margin-bottom:36px}.r08-center h1{margin-top:10px}.r08-center .r08-accent.big{font-size:50px;line-height:1}.r08-note{font-size:12px;color:#595959}.r08-result{background:#f5f5f5;padding:16px;line-height:1.5}.r08-customer{background:#f5f5f5;padding:24px;min-height:252px}.r08-customer h3{font-size:22px;margin-top:12px}.r08-customer button{display:block;margin-top:18px;font-weight:700}.r08-customer .r08-mobile-contact{display:none}.r08-upload{position:relative;min-height:70px;background:#F5F5F5;border:1px solid #d8d5d1;display:flex;align-items:center;padding:14px;cursor:pointer}.r08-upload input[type=file]{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}.r08-upload:focus-within{outline:2px solid #202020}
@media(max-width:767px){.plts-r08 h1{font-size:25px;line-height:1.3}.r08-banner{padding:20px 0 30px}.r08-body{padding-top:34px;padding-bottom:62px}.r08-cols,.r08-policy,.r08-faq-layout,.r08-pair{grid-template-columns:minmax(0,1fr);gap:24px}.r08-policy{padding-right:0}.r08-side{display:none}.r08-mobile-topics{display:grid!important;gap:6px;margin:20px 0}.r08-return-request .r08-cols>aside{grid-row:1}.r08-return-request .r08-cols>aside .r08-help,.r08-return-status .r08-cols>aside{display:none}.r08-customer .r08-desktop-contact{display:none}.r08-customer .r08-mobile-contact{display:block}.r08-btn{width:100%}.r08-form{gap:20px}.r08-form input:not([type=checkbox]),.r08-form select,.r08-form textarea,.r08-field input{font-size:16px;min-height:50px}.r08-center{padding:54px 24px 70px}.r08-help{min-height:145px}.r08-customer{min-height:160px}}

/* R08 approved Return Request and Return Status, SVG IDs 29–30. */
:is(.r08-return-request,.r08-return-status) .r08-cols{grid-template-columns:minmax(0,3fr) minmax(0,2fr);gap:40px}
:is(.r08-return-request,.r08-return-status) .r08-cols>article{min-width:0}
:is(.r08-return-request,.r08-return-status) .r08-cols>article>h2{font-size:22px;font-weight:600;line-height:28px}
:is(.r08-return-request,.r08-return-status) .r08-cols>article>p{font-size:14px;line-height:22px;margin-top:8px}
.r08-return-order{min-height:176px;padding:20px;border-radius:2px}
.r08-return-order>strong{font-size:13px;font-weight:650}
.r08-return-order>p{font-size:12px;line-height:19px;margin-top:3px}
.r08-return-order .r08-orderline{gap:12px;margin-top:16px;align-items:flex-start}
.r08-return-order .r08-photo{width:64px;height:76px;font-size:8px}
.r08-return-order .r08-orderline strong{font-size:14px;font-weight:650;line-height:20px}
.r08-return-order .r08-orderline p{font-size:12px;line-height:19px;margin:3px 0 4px}
.r08-return-order .r08-orderline span{font-size:13px;font-weight:500}
:is(.r08-return-request,.r08-return-status) .r08-help{background:#f7f7f7;min-height:152px;padding:20px}
:is(.r08-return-request,.r08-return-status) .r08-help h3{font-size:16px;font-weight:650}
:is(.r08-return-request,.r08-return-status) .r08-help p{font-size:12px;line-height:19px}
:is(.r08-return-request,.r08-return-status) .r08-help button{font-weight:650}
.r08-return-request .r08-form{gap:0;margin-top:28px}
.r08-return-request .r08-form .r08-return-item{min-height:90px;align-items:center;padding:20px 16px;gap:16px;margin-bottom:24px}
.r08-return-item input{align-self:flex-start;margin-top:2px}
.r08-return-item strong{font-size:14px;font-weight:650}
.r08-return-item p{font-size:12px;line-height:19px;margin-top:5px;font-weight:400}
.r08-return-request .r08-form>.r08-field{gap:8px;margin-bottom:24px;font-size:12px;font-weight:650}
.r08-return-request .r08-form .r08-field select{min-height:50px;height:50px;font-size:12px;font-weight:400;padding:0 14px}
.r08-return-request .r08-form .r08-field textarea{min-height:112px;height:112px;font-size:12px;line-height:19px;padding:12px 14px;resize:vertical}
.r08-return-request .r08-form .r08-field:has(.r08-upload){margin-bottom:0}
.r08-return-request .r08-upload{background:#f7f7f7;min-height:70px;font-size:12px;font-weight:650;transition:background-color var(--pls-hover) var(--pls-ease),border-color var(--pls-hover) var(--pls-ease)}
.r08-return-request .r08-upload:hover{background:#f0eeeb;border-color:#a58d78}
.r08-return-request .r08-return-note{font-size:12px;line-height:19px;margin:8px 0 28px}
:is(.r08-return-request,.r08-return-status) .r08-btn{min-height:50px;font-size:12px;font-weight:650;line-height:18px}
.r08-return-request .r08-return-back{margin-top:20px;font-size:12px;font-weight:500;min-height:32px}
.r08-return-status .r08-status{background:#f7f7f7;min-height:104px;padding:20px;margin:28px 0 28px}
.r08-return-status .r08-status small{display:block;font-size:11px;font-weight:650;line-height:17px}
.r08-return-status .r08-status p{font-size:12px;line-height:19px;margin-top:4px}
.r08-return-status .r08-status p strong{font-size:14px;font-weight:650;line-height:20px}
.r08-return-status .r08-cols>article>h3{font-size:18px;font-weight:650;line-height:25px}
.r08-return-status .r08-timeline{padding:28px 0 0;margin-bottom:24px}
.r08-return-status .r08-timeline li{min-height:66px;padding:0 0 16px 22px}
.r08-return-status .r08-timeline li:before{top:3px;width:15px;height:15px}
.r08-return-status .r08-timeline li strong{font-size:14px;font-weight:500;line-height:20px}
.r08-return-status .r08-timeline li.done strong{font-weight:650}
.r08-return-status .r08-timeline li p{font-size:12px;line-height:19px;margin-top:4px}
:is(.r08-return-request,.r08-return-status) .r08-body{padding-bottom:66px}
@media(max-width:767px){
:is(.r08-return-request,.r08-return-status) .r08-banner{min-height:112px;padding:18px 0 26px}
:is(.r08-return-request,.r08-return-status) .r08-body{padding-top:32px;padding-bottom:40px}
:is(.r08-return-request,.r08-return-status) .r08-cols{grid-template-columns:minmax(0,1fr);gap:44px}
:is(.r08-return-request,.r08-return-status) .r08-cols>article>h2{font-size:18px;line-height:25px}
:is(.r08-return-request,.r08-return-status) .r08-cols>article>p{font-size:13px;line-height:21px;margin-top:8px}
.r08-return-request .r08-form .r08-field select{height:48px;min-height:48px;font-size:16px}
.r08-return-request .r08-form .r08-field textarea{min-height:112px;height:112px;font-size:16px}
.r08-return-request .r08-form .r08-field textarea::placeholder{font-size:12px}
.r08-return-request .r08-form{margin-top:28px}
.r08-return-request .r08-form .r08-return-item{margin-bottom:24px}
:is(.r08-return-request,.r08-return-status) .r08-btn{min-height:48px;font-size:11px}
.r08-return-status .r08-timeline{margin-bottom:24px}
}
@media(prefers-reduced-motion:reduce){.r08-return-request .r08-upload{transition:none}}

/* R08 Customer Support, approved SVG IDs 31–32. Preserve shared header/footer. */
:is(.r08-contact,.r08-faq) .r08-body{padding-bottom:64px}
:is(.r08-contact,.r08-faq) article>h2{font-size:22px;font-weight:650;line-height:28px}
:is(.r08-contact,.r08-faq) article>p{font-size:14px;line-height:22px;margin-top:7px}
.r08-contact .r08-form{gap:18px;margin-top:28px}
.r08-contact .r08-form .r08-field,.r08-faq .r08-faq-layout .r08-field{font-size:12px;font-weight:650;line-height:18px;gap:8px}
.r08-contact .r08-form .r08-field input,.r08-contact .r08-form .r08-field select,.r08-faq .r08-faq-layout .r08-field input{min-height:50px;height:50px;padding:0 14px;font-size:12px;font-weight:400;border-radius:2px}
.r08-contact .r08-form .r08-field textarea{height:112px;min-height:112px;padding:12px 14px;font-size:12px;line-height:19px;font-weight:400}
.r08-contact .r08-form .r08-btn{min-height:50px;height:50px;font-size:12px;font-weight:650;letter-spacing:.025em;margin-top:4px}
.r08-contact .r08-contact-demo-note{font-size:11px;line-height:17px;margin:-8px 0 0;color:#595959}
.r08-contact .r08-customer{background:#f7f7f7;min-height:252px;padding:24px;display:flex;flex-direction:column;align-items:stretch}
.r08-contact .r08-customer .r08-desktop-contact>strong{font-size:11px;letter-spacing:.05em;font-weight:650}
.r08-contact .r08-customer h3{font-size:22px;line-height:30px;font-weight:650;margin-top:18px}
.r08-contact .r08-customer p{font-size:14px;line-height:22px;margin-top:8px;max-width:400px}
.r08-contact .r08-customer button{font-size:14px;line-height:20px;font-weight:650;min-height:32px;margin-top:0}
.r08-contact .r08-customer .r08-desktop-contact+.r08-desktop-contact{margin-top:22px}
.r08-contact .r08-customer .r08-mobile-contact{display:none}
.r08-faq .r08-side{min-height:252px;padding:20px 8px;gap:0}
.r08-faq .r08-side>strong{line-height:18px;padding:0 12px 8px}
.r08-faq .r08-side button{min-height:29px;line-height:19px;font-size:13px;padding:5px 9px;transition:background-color var(--pls-hover) var(--pls-ease),border-color var(--pls-hover) var(--pls-ease)}
.r08-faq .r08-faq-layout .r08-field{margin:28px 0 24px}
.r08-faq .r08-faq-layout details{min-height:53px;padding:16px 2px 15px}
.r08-faq .r08-faq-layout details[open]{min-height:99px}
.r08-faq .r08-faq-layout summary{font-size:16px;line-height:21px;font-weight:650;align-items:center}
.r08-faq .r08-faq-layout summary:after{flex-shrink:0;font-weight:400;font-size:18px;line-height:21px}
.r08-faq .r08-faq-layout summary:focus-visible{outline:2px solid #a58d78;outline-offset:4px}
.r08-faq .r08-faq-layout details>p{font-size:13px;line-height:21px;margin-top:6px}
.r08-faq .r08-help{min-height:152px;margin-top:32px;padding:20px;background:#f7f7f7}
.r08-faq .r08-help h3{font-size:16px;font-weight:650;line-height:23px}
.r08-faq .r08-help p{font-size:12px;line-height:19px}
.r08-faq .r08-help button{font-weight:650;font-size:11px;min-height:32px;padding-top:0}
.r08-faq-empty{padding:16px 0}
.r08-faq-empty button{margin-top:10px;font-size:11px;font-weight:650}
@media(max-width:767px){
:is(.r08-contact,.r08-faq) .r08-banner{min-height:112px;padding:18px 0 26px}
:is(.r08-contact,.r08-faq) .r08-body{padding-top:32px;padding-bottom:40px}
:is(.r08-contact,.r08-faq) article>h2{font-size:18px;line-height:25px}
:is(.r08-contact,.r08-faq) article>p{font-size:13px;line-height:21px}
.r08-contact .r08-form{gap:18px;margin-top:28px}
.r08-contact .r08-pair{gap:18px}
.r08-contact .r08-form .r08-field input,.r08-contact .r08-form .r08-field select,.r08-faq .r08-faq-layout .r08-field input{height:48px;min-height:48px;font-size:16px}
.r08-contact .r08-form .r08-field input::placeholder,.r08-contact .r08-form .r08-field textarea::placeholder,.r08-faq .r08-faq-layout .r08-field input::placeholder{font-size:12px;color:#595959;opacity:1}
.r08-contact .r08-form .r08-field textarea{height:112px;min-height:112px;font-size:16px}
.r08-contact .r08-form .r08-btn{height:48px;min-height:48px;font-size:11px}
.r08-contact .r08-cols{gap:28px}
.r08-contact .r08-customer{padding:20px;min-height:160px}
.r08-contact .r08-customer .r08-desktop-contact{display:none}
.r08-contact .r08-customer .r08-mobile-contact{display:block}
.r08-contact .r08-customer h3{font-size:16px;line-height:23px;margin:0}
.r08-contact .r08-customer p{font-size:12px;line-height:19px;margin-top:6px}
.r08-contact .r08-customer>button.r08-mobile-contact{font-size:11px;line-height:18px;min-height:32px;margin-top:auto;align-self:flex-start}
.r08-faq .r08-mobile-topics{margin:16px 0 0;font-size:12px;line-height:18px;font-weight:650}
.r08-faq .r08-mobile-topics select{height:48px;font-size:16px;font-weight:400}
.r08-faq .r08-faq-layout .r08-field{margin:18px 0 24px}
.r08-faq .r08-faq-layout summary{font-size:13px;line-height:21px}
.r08-faq .r08-faq-layout details[open]{min-height:128px}
.r08-faq .r08-help{min-height:160px;margin-top:32px}
}
@media(prefers-reduced-motion:reduce){.r08-faq .r08-side button{transition:none}}
`;
function Field({label,children}:{label:string;children:ReactNode}){return <label className="r08-field">{label}{children}</label>}
function Select({placeholder,options,name,accessibleLabel}:{placeholder:string;options:string[];name?:string;accessibleLabel?:string}){return <select name={name} aria-label={accessibleLabel} required defaultValue=""><option value="" disabled>{placeholder}</option>{options.map(v=><option key={v}>{v}</option>)}</select>}
export default function PLTSR08({page,go,detail,productName}:{page:R08Page;go:(p:R08Page|"home"|"shop"|"confirmation"|"order-detail",detail?:string)=>void;detail?:string;productName:(id:string)=>string}){
 type Request={id:string;orderId:string;reason:string;resolution:string;photos:number;created:string};
 const [requests,setRequests]=useState<Request[]>([]);const [submitError,setSubmitError]=useState("");
 useEffect(()=>{try{const value=JSON.parse(sessionStorage.getItem("plts.demo.returns.v2")??"[]");if(Array.isArray(value))setRequests(value.filter((v:Request)=>typeof v.id==="string"&&typeof v.orderId==="string"&&typeof v.created==="string"))}catch{}},[]);
 const chosenOrderId=detail??(page==="return-status"?requests.at(-1)?.orderId:undefined)??samples[0].id;
 const selectedOrder=samples.find(o=>o.id===chosenOrderId);const currentOrder=selectedOrder??samples[0];const returnItem=currentOrder.items[0];
 const request=requests.slice().reverse().find(v=>v.orderId===currentOrder.id)??null;
 const amount=(currentOrder.sampleTotal??0)-currentOrder.shipping+currentOrder.discount;
 const money=(n:number)=>"Rp "+n.toLocaleString("id-ID");
 const [topic,setTopic]=useState(topics[0]);const [search,setSearch]=useState("");const [sent,setSent]=useState(false);const [photos,setPhotos]=useState(0);const [contactNotice,setContactNotice]=useState(false);
 const title=R08_ROUTES.find(([id])=>id===page)?.[1]??"";
 const help=(heading="Need help?",copy="Contact customer care for assistance with your order.")=><aside className="r08-help"><h3>{heading}</h3><p>{copy}</p><button className="r08-text" onClick={()=>go("contact")}>CONTACT US</button></aside>;
 const order=<div className="r08-box r08-return-order"><strong>ORDER #{currentOrder.id}</strong><p>{statusOf(currentOrder)} · {new Date(currentOrder.date+"T12:00:00Z").toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"})} · Demo order</p><div className="r08-orderline"><div className="r08-photo">PHOTO</div><div><strong>{productName(returnItem.productId)}</strong><p>{returnItem.color} / {returnItem.size} · Qty {returnItem.qty}</p><span>{money(amount)}</span></div></div></div>;
 const policy=policies[page];
 return <section className={"plts-r08 r08-"+page}><style>{css}</style>{page==="not-found"||page==="maintenance"?<div className="r08-center"><div className={"r08-accent"+(page==="not-found"?" big":"")}>{page==="not-found"?"404":"PLTS ESSENTIAL"}</div><h1><DisplayHeading title={title.toUpperCase()}/></h1><p>{page==="not-found"?"The page you’re looking for may have moved. Explore the store or return to the homepage.":"Our online store is temporarily unavailable while we make improvements. Please check back later."}</p><button className="r08-btn" onClick={()=>go("home")}>{page==="not-found"?"BACK TO HOMEPAGE":"TRY AGAIN"}</button><button className="r08-btn outline" onClick={()=>go(page==="not-found"?"shop":"contact")}>{page==="not-found"?"SHOP ALL":"CONTACT CUSTOMER CARE"}</button></div>:<><div className="r08-banner"><div className="pls-container"><div className="r08-crumb"><button onClick={()=>go("home")}>Home</button> / {page.startsWith("return-")&&!policy?"My Account / Returns":"Customer Care"}</div><h1><DisplayHeading title={title.toUpperCase()}/></h1></div></div><div className="pls-container r08-body">
 {policy&&<div className="r08-policy"><nav className="r08-side" aria-label="Customer care"><strong>CUSTOMER CARE</strong>{R08_ROUTES.filter(([id])=>policies[id]).map(([id,label])=><button key={id} aria-current={id===page?"page":undefined} onClick={()=>go(id)}>{label}</button>)}</nav><article><label className="r08-mobile-topics">Customer care<select aria-label="Customer care pages" value={page} onChange={e=>go(e.target.value as R08Page)}>{R08_ROUTES.filter(([id])=>policies[id]).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label><p>{policy.intro}</p>{policy.sections.map(([heading,copy])=><section key={heading}><h3>{heading}</h3><p>{copy}</p></section>)}<small className="r08-note">Policy preview — final terms subject to PLTS approval.</small>{help()}</article></div>}
 {page==="faq"&&<div className="r08-faq-layout"><nav className="r08-side" aria-label="FAQ topics"><strong>TOPICS</strong>{topics.map(t=><button key={t} aria-current={t===topic?"true":undefined} onClick={()=>setTopic(t)}>{t}</button>)}</nav><article><h2>How can we help?</h2><p>Find answers to common shopping questions.</p><label className="r08-mobile-topics">Topic<select aria-label="FAQ topic" value={topic} onChange={e=>setTopic(e.target.value)}>{topics.map(t=><option key={t}>{t}</option>)}</select></label><Field label="Search questions"><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search for a topic"/></Field>{questions.filter(([t,q,a])=>(topic===topics[0]||t===topic)&&(q+" "+a).toLowerCase().includes(search.toLowerCase())).map(([,q,a],i)=><details key={topic+":"+search+":"+q} open={i===0?true:undefined}><summary>{q}</summary><p>{a}</p></details>)}{!questions.some(([t,q,a])=>(topic===topics[0]||t===topic)&&(q+" "+a).toLowerCase().includes(search.toLowerCase()))&&<div className="r08-faq-empty" role="status"><p>No matching questions.</p><button className="r08-text" onClick={()=>{setSearch("");setTopic(topics[0])}}>CLEAR FILTERS</button></div>}{help("Still need help?","Our customer care team can help with questions about your order.")}</article></div>}
 {page==="contact"&&<div className="r08-cols"><article><h2>Send us a message</h2><p>Tell us how we can help and include your order number if relevant.</p><form className="r08-form" onSubmit={e=>{e.preventDefault();setSent(true);e.currentTarget.reset()}}><div className="r08-pair"><Field label="Full name"><input required placeholder="Your full name" autoComplete="off"/></Field><Field label="Email address"><input type="email" required placeholder="name@email.com" autoComplete="off"/></Field></div><Field label="Order number (optional)"><input placeholder="e.g. PLTS-1024"/></Field><Field label="Topic"><Select accessibleLabel="Topic" placeholder="Select a topic" options={["Orders","Products","Delivery","Returns","Other"]}/></Field><Field label="Message"><textarea required placeholder="How can we help?"/></Field><button className="r08-btn" type="submit">SEND MESSAGE</button><p className="r08-contact-demo-note">Demo only. Use fictional details; no message will be sent.</p>{sent&&<div className="r08-result" role="status">Demo message validated. No message was sent or stored.</div>}</form></article><aside className="r08-customer"><div className="r08-desktop-contact"><strong>CUSTOMER CARE</strong><h3>We’re here to help.</h3><p>For order, product or delivery enquiries, send us a message.</p></div><div className="r08-mobile-contact"><h3>Customer care</h3><p>WhatsApp and email contact options.</p></div><div className="r08-desktop-contact"><button className="r08-text" onClick={()=>setContactNotice(true)}>WhatsApp</button><button className="r08-text" onClick={()=>setContactNotice(true)}>Email customer care</button></div><button className="r08-text r08-mobile-contact" onClick={()=>setContactNotice(v=>!v)}>CONTACT US</button>{contactNotice&&<p role="status">Official WhatsApp and email details have not been configured for this demo. Please use the message form preview.</p>}</aside></div>}
 {page==="return-request"&&<div className="r08-cols"><article><h2>Select items</h2><p>Choose the item you would like our team to review.</p><form className="r08-form" onSubmit={e=>{e.preventDefault();const fd=new FormData(e.currentTarget);const value={id:"RET-"+Date.now().toString(),orderId:currentOrder.id,reason:String(fd.get("reason")),resolution:String(fd.get("resolution")),photos,created:new Date().toISOString()};if(!selectedOrder||statusOf(currentOrder)==="Processing"){setSubmitError("This sample order is not available for a return preview.");return}try{const next=[...requests,value];sessionStorage.setItem("plts.demo.returns.v2",JSON.stringify(next));setRequests(next);go("return-status",currentOrder.id)}catch{setSubmitError("Unable to save the demo request. Please try again.")}}}><label className="r08-box r08-return-item"><input type="checkbox" required defaultChecked/><span><strong>{productName(returnItem.productId)}</strong><p>{returnItem.color} / {returnItem.size} · Quantity {returnItem.qty}</p></span></label><Field label="Reason for return"><Select name="reason" placeholder="Select a reason" options={["Wrong size","Item received damaged","Incorrect item","Other"]}/></Field><Field label="Preferred resolution"><Select name="resolution" placeholder="Select refund or exchange" options={["Refund","Exchange"]}/></Field><Field label="Additional details"><textarea required placeholder="Tell us what happened with your item."/></Field><Field label="Supporting photos (optional)"><span className="r08-upload">+ ADD PHOTOS<input type="file" multiple accept="image/*" onChange={e=>setPhotos(e.target.files?.length??0)} aria-label="Add supporting photos"/></span></Field>{photos>0&&<p>{photos} selected (not uploaded)</p>}<p className="r08-return-note">Your request will be reviewed before return instructions are provided. Demo only.</p>{submitError&&<p role="alert">{submitError}</p>}<button className="r08-btn" type="submit">SUBMIT REQUEST</button><button type="button" className="r08-text r08-return-back" onClick={()=>go("order-detail",currentOrder.id)}>Back to order details</button></form></article><aside>{order}{help("Before you submit","Review the return policy and wait for instructions before sending any items.")}</aside></div>}
 {page==="return-status"&&<div className="r08-cols"><article><h2>Request #{request?.id??"RET-0048"}</h2><p>Order #{currentOrder.id} · Demo status</p><div className="r08-status" role="status"><small className="r08-accent">{request?"REQUEST RECEIVED":"UNDER REVIEW"}</small><p><strong>{request?"Your demo request has been recorded.":"Your request is with our team."}</strong></p>{request&&<p>{request.reason} · {request.resolution} · {request.photos} photo(s) selected, not uploaded.</p>}<p>We will provide the next steps here.</p></div><h3>Request progress</h3><ol className="r08-timeline">{[["Request received",request?new Date(request.created).toLocaleString("en-GB",{timeZone:"Asia/Jakarta"})+" WIB":"13 Dec 2026 · 10:30"],["Under review",request?"Waiting for review":"Our team is checking your request."],["Return instructions","Waiting for review"],["Resolution","Not yet completed"]].map(([t,d],i)=><li className={i<(request?1:2)?"done":""} key={t}><strong>{t}</strong><p>{d}</p></li>)}</ol><button className="r08-btn outline" onClick={()=>go("order-detail",currentOrder.id)}>VIEW ORDER DETAILS</button></article><aside>{order}{help()}</aside></div>}
 </div></>}</section>
}
