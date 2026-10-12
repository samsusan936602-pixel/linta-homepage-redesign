import test from 'node:test';
import assert from 'node:assert/strict';
import { allowedCheckoutOrigin } from '../lib/payments/origin.ts';

test('canonical and real scan storefronts can start their own checkout', () => {
  assert.equal(allowedCheckoutOrigin('https://anhzorvena.com','anhzorvena.com'),true);
  assert.equal(allowedCheckoutOrigin('https://scan.anhzorvena.com','scan.anhzorvena.com'),true);
});
test('cross-host, absent and untrusted checkout origins remain blocked', () => {
  for (const [origin, host] of [
    ['https://scan.anhzorvena.com','anhzorvena.com'],
    ['https://anhzorvena.com','scan.anhzorvena.com'],
    ['https://attacker.example','scan.anhzorvena.com'],
    ['https://scan.anhzorvena.com.attacker.example','scan.anhzorvena.com'],
    ['http://scan.anhzorvena.com','scan.anhzorvena.com'],
    [null,'scan.anhzorvena.com'],
    ['https://scan.anhzorvena.com',null],
  ]) assert.equal(allowedCheckoutOrigin(origin,host),false);
});
