import test from 'node:test';
import assert from 'node:assert/strict';
import { paymentFailureReason, failureDescription, cardValidation, shouldPollPayment } from '../lib/payments/messages.ts';
test('decline, AVS, CVV and expiry reasons are distinct and safe',()=>{
 assert.match(failureDescription(paymentFailureReason('27'))!,/billing address or ZIP/);
 assert.match(failureDescription(paymentFailureReason('44'))!,/security code did not match/);
 assert.match(failureDescription(paymentFailureReason('8'))!,/expired/);
 assert.match(failureDescription(paymentFailureReason('2'))!,/did not provide a more specific reason/);
 assert.equal(paymentFailureReason('some raw secret error'),null);
 assert.doesNotMatch(failureDescription(paymentFailureReason('E00007'))!,/key|gateway|authorize|zen/i);
});
test('incomplete card form is rejected locally before tokenization',()=>{
 assert.match(cardValidation('','','','')!,/card number/);
 assert.match(cardValidation('not a card','12','2030','123')!,/card number/);
});
test('processor setup error 30 is not presented as a cardholder bank decline',()=>{
 assert.equal(paymentFailureReason(30),'merchant_configuration');
 const message=failureDescription(paymentFailureReason(30))!;
 assert.match(message,/merchant payment setup issue/i);
 assert.doesNotMatch(message,/your bank|card number|security code|authorize|TSYS|ZEN|\b30\b/i);
});
test('terminal responses continue polling until queued transaction verification completes',()=>{
 assert.equal(shouldPollPayment('declined',true),true);
 assert.equal(shouldPollPayment('failed',true),true);
 assert.equal(shouldPollPayment('declined',false),false);
 assert.equal(shouldPollPayment('verification_pending',false),true);
});
