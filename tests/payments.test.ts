import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { quoteCart, validateCheckout, verifySignature, mapTransactionStatus, paymentMessage } from '../lib/payments/core.ts';

const catalog = [{id:'p1', title:'Tool', variants:[{id:'v1',price:17.99,available:true}]}];
const address = {firstName:'QA',lastName:'Buyer',address:'1 Test Street',city:'Sandy',state:'UT',zip:'84070',country:'US'};
test('server owns prices, shipping and zero tax',()=>{
 const q=quoteCart([{productId:'p1',variantId:'v1',quantity:2,price:0.01}],catalog);
 assert.equal(q.totalCents,3598);assert.equal(q.taxCents,0);assert.equal(q.shippingCents,0);
 assert.equal(quoteCart([{productId:'p1',variantId:'v1',quantity:1}],catalog).totalCents,2298);
});
test('reject unknown variants, duplicate lines, fractional/negative/large quantities',()=>{
 for(const quantity of [-1,0,1.5,101])assert.throws(()=>quoteCart([{productId:'p1',variantId:'v1',quantity}],catalog));
 assert.throws(()=>quoteCart([{productId:'p1',variantId:'other',quantity:1}],catalog));
 assert.throws(()=>quoteCart(Array(2).fill({productId:'p1',variantId:'v1',quantity:1}),catalog));
});
test('addresses return precise errors, not cart errors',()=>{
 const b={email:'qa@example.com',billing:address,shippingSame:true};
 assert.equal(validateCheckout(b).shipping.country,'US');
 assert.throws(()=>validateCheckout({...b,billing:{...address,state:'Utah'}}),/two-letter/);
 assert.throws(()=>validateCheckout({...b,billing:{...address,zip:'00000'}}),/ZIP/);
 assert.throws(()=>validateCheckout({...b,billing:{...address,country:'CA',zip:'M5V 2T6'}}),/separate U.S. shipping/);
 assert.equal(validateCheckout({...b,billing:{...address,country:'CA',state:'ON',zip:'M5V 2T6'},shippingSame:false,shipping:address}).shipping.country,'US');
});
test('signature authenticates exact bytes; reject altered body and malformed header',()=>{
 const key='AB'.repeat(64),raw=Buffer.from('{"id":1}');
 const sig='sha512='+createHmac('sha512',Buffer.from(key,'utf8')).update(raw).digest('hex');
 assert.equal(verifySignature(raw,sig,key),true);
 assert.equal(verifySignature(Buffer.from('{"id":2}'),sig,key),false);
 assert.equal(verifySignature(raw,'sha512=abc',key),false);
 assert.equal(verifySignature(raw,null,key),false);
});
test('separate pending capture, settlement, fraud review and unknown states',()=>{
 assert.equal(mapTransactionStatus('capturedPendingSettlement'),'captured_pending_settlement');
 assert.equal(mapTransactionStatus('settledSuccessfully'),'settled');
 assert.equal(mapTransactionStatus('fraudHeld'),'review');assert.equal(mapTransactionStatus('underReview'),'review');assert.equal(mapTransactionStatus('failedReview'),'declined');
 assert.equal(mapTransactionStatus('authorizedPendingCapture'),'authorized');
 assert.equal(mapTransactionStatus('unknown'),'verification_pending');
 assert.match(paymentMessage('declined'),/bank did not approve/);
 assert.match(paymentMessage('review'),/do not submit another payment/);
});

