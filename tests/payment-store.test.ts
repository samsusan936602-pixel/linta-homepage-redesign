import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PaymentStore } from '../lib/payments/store.ts';
const dir=mkdtempSync(join(tmpdir(),'az-payments-'));
const store=new PaymentStore(join(dir,'orders.sqlite'));
const details={email:'qa@example.com',billing:{firstName:'QA',lastName:'Buyer',address:'1 Test St',city:'Sandy',state:'UT',zip:'84070',country:'US'},shipping:{firstName:'QA',lastName:'Buyer',address:'1 Test St',city:'Sandy',state:'UT',zip:'84070',country:'US'}};
const quote={lines:[{productId:'p1',variantId:'v1',title:'Tool',unitCents:1000,quantity:1}],subtotalCents:1000,shippingCents:499,taxCents:0,totalCents:1499};
test('durable idempotency and session ownership',()=>{
 const a=store.create('session','request-key-11111',details,quote);
 const b=store.create('session','request-key-11111',details,quote);assert.equal(a.id,b.id);
 assert.equal(store.owned(a.id,'other'),null);assert.equal(store.owned(a.id,'session')?.totalCents,1499);
 assert.throws(()=>store.create('session','request-key-11111',details,{...quote,totalCents:1}));
 assert.equal(store.claim(a.id),true);assert.equal(store.claim(a.id),false);
});
test('webhook dedup persists, does not replace original event',()=>{
 const event={id:'notification-1',eventType:'net.authorize.payment.authcapture.created',transactionId:'123',reference:'',responseCode:'1',amount:14.99};
 assert.equal(store.enqueue(event),true);assert.equal(store.enqueue(event),false);assert.equal(store.pending().length,1);
});
test('partial refunds accumulate and duplicate notifications do not double count',()=>{
 const o=store.create('refund-session','request-refund-111',details,quote);store.update(o.id,'settled','777','1');
 store.recordRefund(o,'r1',700);assert.equal(store.get(o.id)?.status,'partially_refunded');
 store.recordRefund(o,'r2',799);assert.equal(store.get(o.id)?.status,'refunded');
 store.recordRefund(o,'r1',700);assert.equal(store.get(o.id)?.status,'refunded');
 assert.throws(()=>store.recordRefund(o,'r3',1));
});
test('voiding a pending refund restores authoritative charge state',()=>{
 const o=store.create('void-refund-session','request-refund-222',details,quote);store.update(o.id,'settled','888','1');
 store.recordRefund(o,'r4',1499,'refundPendingSettlement');assert.equal(store.get(o.id)?.status,'refund_pending');
 store.recordRefund(o,'r4',1499,'voided','settled');assert.equal(store.get(o.id)?.status,'settled');
});
test('expired order cannot acquire the charge lock',()=>{
 const o=store.create('expired-session','request-expired-111',details,quote);
 store.db.prepare('UPDATE orders SET expiresAt=? WHERE id=?').run(Date.now()-1,o.id);
 assert.equal(store.claim(o.id),false);assert.equal(store.get(o.id)?.status,'expired');
});
test('attempted unresolved order yields to newer pending orders',()=>{
 const o=store.create('fair-session','request-fair-11111',details,quote);store.claim(o.id);store.deferReconciliation(o.id);
 assert.equal(store.reconcileOrders().some(x=>x.id===o.id),false);
});
test('late charge response cannot downgrade an already verified webhook capture',()=>{
 const o=store.create('race-session','request-race-11111',details,quote);store.claim(o.id);
 store.update(o.id,'captured_pending_settlement','999','1');
 store.recordResponse(o.id,'verification_pending','999','1');
 assert.equal(store.get(o.id)?.status,'captured_pending_settlement');
});
test('repeatedly failing events yield to new events and retain exhausted events for review',()=>{
 for(let i=0;i<20;i++){store.enqueue({id:`old-${i}`,eventType:'payment.response.verify',transactionId:String(i),reference:'',responseCode:'',amount:0});store.finishEvent(`old-${i}`,true);}
 store.db.prepare("UPDATE events SET nextAttempt=0 WHERE id LIKE 'old-%'").run();
 store.enqueue({id:'new-event',eventType:'payment.response.verify',transactionId:'9999',reference:'',responseCode:'',amount:0});
 assert.equal(store.pending().some(e=>e.id==='new-event'),true);
 for(let i=1;i<10;i++)store.finishEvent('old-0',true);
 assert.equal((store.db.prepare('SELECT state FROM events WHERE id=?').get('old-0') as {state:string}).state,'unresolved');
});
test.after(()=>{store.close();rmSync(dir,{recursive:true,force:true});});
