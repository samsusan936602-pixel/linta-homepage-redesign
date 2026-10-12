import test from 'node:test';
import assert from 'node:assert/strict';
import { verifiedStatus } from '../lib/payments/service.ts';
import { transactionRequest } from '../lib/payments/gateway.ts';
import type { Order } from '../lib/payments/store.ts';
const a={firstName:'QA',lastName:'Buyer',address:'1 Test St',city:'Sandy',state:'UT',zip:'84070',country:'US'};
const order={id:'AZ123456789012345678',totalCents:1499,shippingCents:499,email:'qa@example.com',billing:a,shipping:a,lines:[{productId:'p1',variantId:'v1',title:'Tool',unitCents:1000,quantity:1}]} as Order;
test('payment confirmation requires both exact invoice and authoritative amount',()=>{
 const t={transId:'123',transactionStatus:'capturedPendingSettlement',authAmount:14.99,settleAmount:14.99,order:{invoiceNumber:order.id}};
 assert.equal(verifiedStatus(order,t),'captured_pending_settlement');
 assert.equal(verifiedStatus(order,{...t,authAmount:0.01}),null);
 assert.equal(verifiedStatus(order,{...t,order:{invoiceNumber:'another-order'}}),null);
});
test('charge payload contains opaque data and no raw card fields',()=>{
 const request=transactionRequest(order,{dataDescriptor:'COMMON.ACCEPT.INAPP.PAYMENT',dataValue:'one-time-test-token'});
 assert.equal(request.transactionRequest.amount,'14.99');assert.equal(request.transactionRequest.tax.amount,'0.00');
 assert.equal(request.transactionRequest.transactionType,'authCaptureTransaction');
 assert.equal(request.transactionRequest.order.invoiceNumber,order.id);
 assert.equal('creditCard' in request.transactionRequest.payment,false);
 assert.throws(()=>transactionRequest(order,{cardNumber:'redacted'}));
});
test('partial settlement is not accepted as full order payment',()=>{
 const t={transId:'123',transactionStatus:'settledSuccessfully',authAmount:14.99,settleAmount:10,order:{invoiceNumber:order.id}};
 assert.equal(verifiedStatus(order,t),null);
 assert.equal(verifiedStatus(order,{...t,settleAmount:14.99}),'settled');
 assert.equal(verifiedStatus(order,{...t,settleAmount:undefined}),null);
});
