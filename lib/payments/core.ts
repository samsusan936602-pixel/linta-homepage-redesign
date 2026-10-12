import { createHmac, timingSafeEqual } from 'node:crypto';
export type PaymentStatus = 'awaiting_payment'|'processing'|'verification_pending'|'authorized'|'captured_pending_settlement'|'settled'|'review'|'declined'|'failed'|'voided'|'refunded'|'partially_refunded'|'refund_pending'|'expired';
export class CheckoutError extends Error { status:number; constructor(message:string,status=400){super(message);this.status=status;} }
export interface Address {firstName:string;lastName:string;address:string;city:string;state:string;zip:string;country:string}
export interface CheckoutDetails {email:string;billing:Address;shipping:Address}
export interface QuoteLine {productId:string;variantId:string;title:string;quantity:number;unitCents:number}
export interface Quote {lines:QuoteLine[];subtotalCents:number;shippingCents:number;taxCents:number;totalCents:number}
type CatalogItem={id:string;title:string;variants:{id:string;price:number;available:boolean}[]};
export const US_STATES='AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY AS GU MP PR VI AA AE AP'.split(' ');
export function object(value:unknown):Record<string,unknown>{if(!value||typeof value!=='object'||Array.isArray(value))throw new CheckoutError('Please check the submitted information.');return value as Record<string,unknown>;}
function field(value:unknown,label:string,max:number){if(typeof value!=='string'||!value.trim()||value.trim().length>max||/[\x00-\x1f<>]/.test(value))throw new CheckoutError(`Please enter a valid ${label}.`);return value.trim();}
export function quoteCart(value:unknown,catalog:CatalogItem[]):Quote {
 if(!Array.isArray(value)||!value.length||value.length>50)throw new CheckoutError('Your cart must contain between 1 and 50 items.');
 const seen=new Set<string>();const lines=value.map(input=>{const i=object(input);const p=catalog.find(p=>p.id===i.productId);const v=p?.variants.find(v=>v.id===i.variantId);
 if(!p||!v||!v.available)throw new CheckoutError('A selected product is unavailable. Please update your cart.');
 if(!Number.isInteger(i.quantity)||Number(i.quantity)<1||Number(i.quantity)>100)throw new CheckoutError('Quantity must be a whole number between 1 and 100.');
 const k=`${p.id}:${v.id}`;if(seen.has(k))throw new CheckoutError('Please combine duplicate cart items.');seen.add(k);
 return {productId:p.id,variantId:v.id,title:p.title,quantity:Number(i.quantity),unitCents:Math.round(v.price*100)};});
 const subtotalCents=lines.reduce((sum,l)=>sum+l.unitCents*l.quantity,0);if(!Number.isSafeInteger(subtotalCents)||subtotalCents<=0||subtotalCents>1000000)throw new CheckoutError('Please contact support for orders over $10,000.');
 const shippingCents=subtotalCents>=3500?0:499;return {lines,subtotalCents,shippingCents,taxCents:0,totalCents:subtotalCents+shippingCents};
}
function address(value:unknown,label:string,shipping=false):Address {
 const v=object(value);const a={firstName:field(v.firstName,`${label} first name`,50),lastName:field(v.lastName,`${label} last name`,50),address:field(v.address,`${label} street address`,60),city:field(v.city,`${label} city`,40),state:field(v.state,`${label} state or province`,40),zip:field(v.zip,`${label} ZIP or postal code`,20),country:field(v.country,`${label} country`,2).toUpperCase()};
 if(!/^[A-Z]{2}$/.test(a.country))throw new CheckoutError('Select a valid country.');
 if(shipping&&a.country!=='US')throw new CheckoutError('Please enter a U.S. shipping address.');
 if(a.country==='US'){a.state=a.state.toUpperCase();if(!US_STATES.includes(a.state))throw new CheckoutError(`Use a valid two-letter U.S. state abbreviation for your ${label} address.`);if(!/^\d{5}(-\d{4})?$/.test(a.zip)||a.zip.startsWith('000'))throw new CheckoutError(`Enter a valid U.S. ZIP code for your ${label} address.`);}
 return a;
}
export function validateCheckout(value:unknown):CheckoutDetails {const v=object(value);const email=field(v.email,'email address',254).toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new CheckoutError('Enter a valid email address.');const billing=address(v.billing,'billing');if(v.shippingSame===true&&billing.country!=='US')throw new CheckoutError('A non-U.S. billing address requires a separate U.S. shipping address.');return {email,billing,shipping:v.shippingSame===true?{...billing}:address(v.shipping,'shipping',true)};}
export function verifySignature(body:Buffer,header:string|null,key:string){if(!/^[\da-f]{128}$/i.test(key)||!header||!/^sha512=[\da-f]{128}$/i.test(header))return false;const actual=Buffer.from(header.slice(7),'hex');const expected=createHmac('sha512',Buffer.from(key,'utf8')).update(body).digest();return timingSafeEqual(actual,expected);}
export function mapTransactionStatus(status:string):PaymentStatus {const map:Record<string,PaymentStatus>={capturedPendingSettlement:'captured_pending_settlement',settledSuccessfully:'settled',authorizedPendingCapture:'authorized',FDSPendingReview:'review',FDSAuthorizedPendingReview:'review',fraudHeld:'review',underReview:'review',failedReview:'declined',declined:'declined',voided:'voided',refundPendingSettlement:'refunded',refundSettledSuccessfully:'refunded',couldNotVoid:'verification_pending',expired:'expired',settlementError:'failed',generalError:'failed'};return map[status]??'verification_pending';}
export function paymentMessage(status:PaymentStatus){const messages:Record<PaymentStatus,string>={awaiting_payment:'Ready for secure payment.',processing:'Your payment is being processed. Please do not submit another payment.',verification_pending:'Your payment status is being verified. Please do not submit another payment.',authorized:'Your payment is authorized. Final processing is pending.',captured_pending_settlement:'Payment confirmed. Your order has been received.',settled:'Payment confirmed. Your order has been received.',review:'Your payment is being reviewed. Please do not submit another payment.',declined:'Your bank did not approve the payment. Try another card or contact your bank.',failed:'We could not process the payment. Check your card details and try again.',voided:'This payment has been voided.',refunded:'A refund has been recorded for this order.',refund_pending:'Your refund is being processed. Bank posting may take additional time.',partially_refunded:'A partial refund has been recorded for this order.',expired:'This payment session has expired. Start checkout again.'};return messages[status];}



