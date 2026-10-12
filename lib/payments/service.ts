import { appendFileSync } from 'node:fs';
import { mapTransactionStatus, type PaymentStatus } from './core.ts';
import { store, type Order, type PaymentEvent } from './store.ts';
import { gateway, transactionDetails, type GatewayTransaction } from './gateway.ts';
import { paymentFailureReason } from './messages.ts';
export function eventLog(e:{eventType:string;transactionId?:string|null;reference?:string;responseCode?:string|null;reasonCode?:number;amount?:number;status:string}){const path=process.env.PAYMENT_EVENT_LOG_PATH;if(!path)return;appendFileSync(path,JSON.stringify({receivedAt:new Date().toISOString(),...e})+'\n',{mode:0o600});}
export function verifiedStatus(order:Order,t:GatewayTransaction):PaymentStatus|null {
 if(t.order?.invoiceNumber!==order.id||Math.round(Number(t.authAmount)*100)!==order.totalCents)return null;
 if(['capturedPendingSettlement','settledSuccessfully'].includes(t.transactionStatus)&&Math.round(Number(t.settleAmount)*100)!==order.totalCents)return null;
 return mapTransactionStatus(t.transactionStatus);
}
export async function reconcileTransaction(id:string){const t=await transactionDetails(id);const db=store();
 const knownRefund=db.refund(id);
 if(t.transactionStatus==='refundPendingSettlement'||t.transactionStatus==='refundSettledSuccessfully'||knownRefund){
  let original=t.refTransId?db.byTransaction(String(t.refTransId)):knownRefund?db.get(knownRefund.orderId):null;
  if(!original&&t.refTransId){await reconcileTransaction(String(t.refTransId));original=db.byTransaction(String(t.refTransId));}
  if(!original||!original.transactionId)throw new Error('Original payment association is not yet available');
  // A refund event must never overwrite the original charge transaction ID.
  const originalDetail=await transactionDetails(original.transactionId);if(originalDetail.order?.invoiceNumber!==original.id||Math.round(Number(originalDetail.authAmount)*100)!==original.totalCents)return;
  const refundedCents=knownRefund?.amountCents??Math.round(Number(t.settleAmount??t.authAmount)*100);if(refundedCents<=0||refundedCents>original.totalCents)return;
  db.recordRefund(original,id,refundedCents,t.transactionStatus,mapTransactionStatus(originalDetail.transactionStatus));eventLog({eventType:'transaction.verified',transactionId:id,reference:original.id,amount:refundedCents/100,status:db.get(original.id)!.status});return;
 }
 const order=t.order?.invoiceNumber?db.get(t.order.invoiceNumber):null;if(!order)return;
 if(order.transactionId&&order.transactionId!==id)return;
 const status=verifiedStatus(order,t);if(!status){db.holdAmountMismatch(order.id);eventLog({eventType:'transaction.mismatch',transactionId:id,reference:order.id,status:'verification_pending'});return;}
 db.update(order.id,status,id,String(t.responseCode??''));db.completeVerification(order.id,id);const reason=t.transactionStatus==='failedReview'?'review_declined':paymentFailureReason(t.responseReasonCode);if(reason)db.setReason(order.id,reason);eventLog({eventType:'transaction.verified',transactionId:id,reference:order.id,responseCode:String(t.responseCode??''),reasonCode:Number.isInteger(t.responseReasonCode)?t.responseReasonCode:undefined,amount:order.totalCents/100,status});
}
export function queueEvent(value:unknown){if(!value||typeof value!=='object')return null;const v=value as Record<string,unknown>;const p=v.payload as Record<string,unknown>|undefined;
 const types=['net.authorize.payment.authcapture.created','net.authorize.payment.void.created','net.authorize.payment.refund.created','net.authorize.payment.fraud.held','net.authorize.payment.fraud.approved','net.authorize.payment.fraud.declined'];
 if(typeof v.notificationId!=='string'||v.notificationId.length>100||typeof v.eventType!=='string'||!types.includes(v.eventType)||!p||!/^\d{1,30}$/.test(String(p.id)))return null;
 const event:PaymentEvent={id:v.notificationId,eventType:v.eventType,transactionId:String(p.id),reference:typeof p.merchantReferenceId==='string'&&/^AZ[A-F0-9]{18}$/.test(p.merchantReferenceId)?p.merchantReferenceId:'',responseCode:/^[0-4]$/.test(String(p.responseCode))?String(p.responseCode):'',amount:Number.isFinite(Number(p.authAmount))?Number(p.authAmount):0};
 const added=store().enqueue(event);if(added)eventLog({eventType:event.eventType,transactionId:event.transactionId,reference:event.reference,responseCode:event.responseCode,amount:event.amount,status:'received'});return event;
}
async function notify(){const key=process.env.BREVO_API_KEY;const recipient=process.env.ORDER_NOTIFICATION_EMAIL;if(!key||!recipient)return;const db=store();for(const o of db.notifications()){
 const text=`Order ${o.id}\nStatus: ${o.status}\nTransaction: ${o.transactionId||'Pending'}\nTotal: USD ${(o.totalCents/100).toFixed(2)}\nCustomer: ${o.email}\nShip to: ${Object.values(o.shipping).join(', ')}\nItems:\n${o.lines.map(l=>`${l.title} x ${l.quantity}`).join('\n')}\n\nCaptured pending settlement is not a bank payout confirmation.`;
 try{const r=await fetch('https://api.brevo.com/v3/smtp/email',{method:'POST',headers:{'api-key':key,'Content-Type':'application/json'},body:JSON.stringify({sender:{name:'ANH ZORVENA Orders',email:'support@anhzorvena.com'},to:[{email:recipient}],subject:`Order ${o.id}: ${o.status}`,textContent:text}),signal:AbortSignal.timeout(10000)});if(r.ok)db.markNotified(o.id,o.status);}catch{/* Durable outbox retries on the next timer run. */}
 }}
let running:Promise<void>|null=null;
export function reconcileAll(){if(running)return running;running=(async()=>{const db=store();for(const e of db.pending()){try{await reconcileTransaction(e.transactionId);db.finishEvent(e.id);}catch{if(db.finishEvent(e.id,true)==='unresolved')eventLog({eventType:'verification.unresolved',transactionId:e.transactionId,reference:e.reference,status:'manual_review_required'});}}
 for(const o of db.reconcileOrders()){
  try{if(o.transactionId){await reconcileTransaction(o.transactionId);continue;}
   if(Date.now()-o.createdAt<30000)continue;
   const found=await findTransaction(o);if(found)await reconcileTransaction(found);
  }catch{/* Keep the pending state; never retry a charge after an ambiguous result. */}finally{db.deferReconciliation(o.id);}
 }
 for(const r of db.pendingRefunds()){try{await reconcileTransaction(r.id);}catch{/* Retry next scheduled run. */}}
 await notify();})().finally(()=>{running=null;});return running;}

async function findTransaction(order:Order){
 async function search(operation:string,extra:Record<string,unknown>={}){for(let page=1;page<=20;page++){const r=await gateway(operation,{...extra,sorting:{orderBy:'submitTimeUTC',orderDescending:true},paging:{limit:1000,offset:page}});if(r.messages?.resultCode!=='Ok')throw new Error('History unavailable');const list=r.transactions??[];const match=list.filter(t=>t.invoiceNumber===order.id);if(match.length===1)return String(match[0].transId);if(match.length>1)throw new Error('Multiple transactions require review');if(list.length<1000)break;}return null;}
 const unsettled=await search('getUnsettledTransactionListRequest');if(unsettled)return unsettled;
 const first=Math.max(order.createdAt-86400000,Date.now()-30*86400000);
 const batches=await gateway('getSettledBatchListRequest',{includeStatistics:false,firstSettlementDate:new Date(first).toISOString(),lastSettlementDate:new Date().toISOString()});
 for(const batch of batches.batchList??[]){const id=await search('getTransactionListRequest',{batchId:batch.batchId});if(id)return id;}
 return null;
}
