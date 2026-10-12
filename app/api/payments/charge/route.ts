import { after, NextRequest } from 'next/server';
import { CheckoutError } from '@/lib/payments/core';
import { store } from '@/lib/payments/store';
import { gateway, transactionRequest } from '@/lib/payments/gateway';
import { origin, body, session, json, failure, publicOrder, limit } from '@/lib/payments/http';
import { eventLog, reconcileAll, reconcileTransaction } from '@/lib/payments/service';
import { paymentFailureReason } from '@/lib/payments/messages';
export const runtime='nodejs';
export async function POST(req:NextRequest){try{origin(req);const owner=session(req);limit(req,'charge',15);store().limit('charge:'+owner,5,600000);if(process.env.PAYMENTS_ENABLED!=='true')throw new CheckoutError('Online payments are temporarily unavailable.',503);const input=await body(req);const db=store();const order=typeof input.orderId==='string'?db.owned(input.orderId,owner):null;if(!order)throw new CheckoutError('Checkout was not found. Start checkout again.',404);
 const payload=transactionRequest(order,input.opaqueData);
 if(!db.claim(order.id))return json(publicOrder(db.get(order.id)!));
 try{const result=await gateway('createTransactionRequest',payload);const t=result.transactionResponse;const id=t?.transId&&/^\d+$/.test(t.transId)&&t.transId!=='0'?t.transId:null;const code=t?.responseCode;
  const reason=paymentFailureReason(t?.errors?.[0]?.errorCode??t?.responseReasonCode??result.messages?.message?.[0]?.code);
  if(reason==='duplicate_check')db.recordResponse(order.id,'verification_pending',id,code??null,reason);
  else if(reason==='merchant_configuration')db.recordResponse(order.id,'failed',id,code??null,reason);
  else if(code==='2')db.recordResponse(order.id,'declined',id,code,reason??'payment_declined');
  else if(code==='3')db.recordResponse(order.id,'failed',id,code,reason);
  else if(code==='4')db.recordResponse(order.id,'review',id,code);
  else if(!t&&result.messages?.resultCode==='Error'&&reason)db.recordResponse(order.id,'failed',null,null,reason);
  else db.recordResponse(order.id,'verification_pending',id,code??null);
  // Never expose raw gateway messages, card details, opaque tokens or authentication values.
  if(id){
   // Declines can hide processor configuration failures and may have no webhook.
   // Persist a details lookup so even failed immediate lookups are retried by the worker.
   const eventId=`payment-details:${order.id}:${id}`;
   db.enqueue({id:eventId,eventType:'payment.response.verify',transactionId:id,reference:order.id,responseCode:code??'',amount:order.totalCents/100});
   try{await reconcileTransaction(id);db.finishEvent(eventId);}catch{/* The durable queue retries without another charge. */}
  }
 }catch{db.recordResponse(order.id,'verification_pending',null,null);}
 const current=db.get(order.id)!;eventLog({eventType:'payment.response',transactionId:current.transactionId,reference:order.id,responseCode:current.responseCode,amount:order.totalCents/100,status:current.status});after(()=>reconcileAll());return json(publicOrder(current));
 }catch(e){return failure(e);}}

