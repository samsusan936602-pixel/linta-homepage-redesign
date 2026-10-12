import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { store } from '../lib/payments/store.ts';
import { queueEvent, reconcileAll, reconcileTransaction } from '../lib/payments/service.ts';
import { failureDescription } from '../lib/payments/messages.ts';
const dir=mkdtempSync(join(tmpdir(),'az-webhook-test-'));
process.env.PAYMENT_EVENT_LOG_PATH=join(dir,'events.ndjson');
process.env.AUTHORIZENET_API_LOGIN_ID='test-fixture';
process.env.AUTHORIZENET_TRANSACTION_KEY='test-fixture';
delete process.env.BREVO_API_KEY;
const originalFetch=globalThis.fetch;
test('webhook -> verified gateway state -> persistent customer failure reason',async()=>{
 const db=store();const a={firstName:'QA',lastName:'Test',address:'1 Test St',city:'Sandy',state:'UT',zip:'84070',country:'US'};
 const o=db.create('session','integration-test-111',{email:'qa@example.invalid',billing:a,shipping:a},{lines:[],subtotalCents:1000,shippingCents:499,taxCents:0,totalCents:1499});db.claim(o.id);
 globalThis.fetch=async()=>new Response(JSON.stringify({messages:{resultCode:'Ok'},transaction:{transId:'12345',transactionStatus:'declined',responseCode:2,responseReasonCode:27,authAmount:14.99,order:{invoiceNumber:o.id}}}),{status:200});
 const e={notificationId:'test-webhook-1',eventType:'net.authorize.payment.fraud.declined',payload:{id:'12345',merchantReferenceId:o.id,authAmount:14.99,responseCode:2,cardNumber:'DO-NOT-STORE',cardCode:'DO-NOT-STORE'}};
 queueEvent(e);queueEvent(e);await reconcileAll();const updated=db.get(o.id)!;
 assert.equal(updated.status,'declined');assert.equal(updated.reason,'billing_mismatch');assert.match(failureDescription(updated.reason)!,/billing address or ZIP/);
 assert.equal(db.pending().length,0);assert.doesNotMatch(readFileSync(process.env.PAYMENT_EVENT_LOG_PATH!,'utf8'),/DO-NOT-STORE|cardNumber|cardCode/);
});
test('transaction details correct a generic decline to the processor setup failure',async()=>{
 const db=store();const a={firstName:'QA',lastName:'Test',address:'1 Test St',city:'Sandy',state:'UT',zip:'84070',country:'US'};
 const o=db.create('session-setup','integration-setup-111',{email:'qa@example.invalid',billing:a,shipping:a},{lines:[],subtotalCents:7949,shippingCents:0,taxCents:0,totalCents:7949});db.claim(o.id);
 db.recordResponse(o.id,'declined','45678','2','bank_declined');
 globalThis.fetch=async()=>new Response(JSON.stringify({messages:{resultCode:'Ok'},transaction:{transId:'45678',transactionStatus:'generalError',responseCode:2,responseReasonCode:30,authAmount:79.49,order:{invoiceNumber:o.id}}}),{status:200});
 await reconcileTransaction('45678');
 const updated=db.get(o.id)!;assert.equal(updated.status,'failed');assert.equal(updated.reason,'merchant_configuration');
 assert.match(failureDescription(updated.reason)!,/merchant payment setup issue/i);
});
test('failed immediate lookup remains pending until worker corrects the decline reason',async()=>{
 const db=store();const a={firstName:'QA',lastName:'Test',address:'1 Test St',city:'Sandy',state:'UT',zip:'84070',country:'US'};
 const o=db.create('session-retry','integration-retry-111',{email:'qa@example.invalid',billing:a,shipping:a},{lines:[],subtotalCents:7800,shippingCents:0,taxCents:0,totalCents:7800});db.claim(o.id);db.recordResponse(o.id,'declined','56789','2','payment_declined');
 db.enqueue({id:`payment-details:${o.id}:56789`,eventType:'payment.response.verify',transactionId:'56789',reference:o.id,responseCode:'2',amount:78});
 globalThis.fetch=async()=>{throw new Error('Temporary timeout');};await reconcileAll();
 assert.equal(db.pendingVerification(o.id,'56789'),true);
 db.db.prepare('UPDATE events SET nextAttempt=0 WHERE id=?').run(`payment-details:${o.id}:56789`);
 globalThis.fetch=async()=>new Response(JSON.stringify({messages:{resultCode:'Ok'},transaction:{transId:'56789',transactionStatus:'generalError',responseCode:2,responseReasonCode:30,authAmount:78,order:{invoiceNumber:o.id}}}),{status:200});await reconcileAll();
 assert.equal(db.pendingVerification(o.id,'56789'),false);assert.equal(db.get(o.id)!.reason,'merchant_configuration');
});
test('refund arriving before original charge association is recovered instead of discarded',async()=>{
 const db=store();const a={firstName:'QA',lastName:'Test',address:'1 Test St',city:'Sandy',state:'UT',zip:'84070',country:'US'};
 const o=db.create('session-refund-first','integration-refund-first',{email:'qa@example.invalid',billing:a,shipping:a},{lines:[],subtotalCents:1000,shippingCents:0,taxCents:0,totalCents:1000});db.claim(o.id);
 let originalAvailable=false;
 globalThis.fetch=async(_input,init)=>{
  const req=JSON.parse(String(init?.body)).getTransactionDetailsRequest;
  if(req.transId==='70001')return new Response(JSON.stringify({messages:{resultCode:'Ok'},transaction:{transId:'70001',refTransId:'70000',transactionStatus:'refundSettledSuccessfully',authAmount:10,settleAmount:10}}));
  if(!originalAvailable)throw new Error('Original details temporarily unavailable');
  return new Response(JSON.stringify({messages:{resultCode:'Ok'},transaction:{transId:'70000',transactionStatus:'settledSuccessfully',responseCode:1,authAmount:10,settleAmount:10,order:{invoiceNumber:o.id}}}));
 };
 queueEvent({notificationId:'refund-first-1',eventType:'net.authorize.payment.refund.created',payload:{id:'70001',authAmount:10}});
 await reconcileAll();assert.equal((db.db.prepare('SELECT state FROM events WHERE id=?').get('refund-first-1') as {state:string}).state,'pending');
 originalAvailable=true;db.db.prepare('UPDATE events SET nextAttempt=0 WHERE id=?').run('refund-first-1');await reconcileAll();
 assert.equal(db.get(o.id)!.status,'refunded');assert.equal(db.get(o.id)!.transactionId,'70000');
 assert.equal((db.db.prepare('SELECT state FROM events WHERE id=?').get('refund-first-1') as {state:string}).state,'done');
});
test('later verification clears an exhausted internal verification event',async()=>{
 const db=store();const a={firstName:'QA',lastName:'Test',address:'1 Test St',city:'Sandy',state:'UT',zip:'84070',country:'US'};
 const o=db.create('session-exhausted','integration-exhausted',{email:'qa@example.invalid',billing:a,shipping:a},{lines:[],subtotalCents:1000,shippingCents:0,taxCents:0,totalCents:1000});db.claim(o.id);db.recordResponse(o.id,'verification_pending','80000','1');
 const eventId=`payment-details:${o.id}:80000`;db.enqueue({id:eventId,eventType:'payment.response.verify',transactionId:'80000',reference:o.id,responseCode:'1',amount:10});for(let i=0;i<10;i++)db.finishEvent(eventId,true);
 assert.equal(db.verificationState(o.id,'80000'),'unresolved');
 globalThis.fetch=async()=>new Response(JSON.stringify({messages:{resultCode:'Ok'},transaction:{transId:'80000',transactionStatus:'settledSuccessfully',responseCode:1,authAmount:10,settleAmount:10,order:{invoiceNumber:o.id}}}));
 await reconcileTransaction('80000');assert.equal(db.get(o.id)!.status,'settled');assert.equal(db.pendingVerification(o.id,'80000'),false);
});
test.after(()=>{globalThis.fetch=originalFetch;store().close();rmSync(dir,{recursive:true,force:true});});
