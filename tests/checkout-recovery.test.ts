import test from 'node:test';
import assert from 'node:assert/strict';
import { CheckoutRecovery } from '../lib/checkout-recovery.ts';

test('failed saved-order restoration blocks new checkout until a retry resolves it',async()=>{
 const recovery=new CheckoutRecovery();
 assert.equal(recovery.canCreate,false);
 const failed=await recovery.restore('existing-order',async()=>{throw new Error('timeout');});
 assert.equal(failed.state,'blocked');assert.equal(recovery.canCreate,false);
 const recovered=await recovery.restore('existing-order',async()=>({id:'existing-order'}));
 assert.equal(recovered.state,'ready');assert.equal(recovery.canCreate,true);
});
test('responses belonging to an abandoned checkout generation are ignored',async()=>{
 const recovery=new CheckoutRecovery();let done!:(value:{id:string})=>void;
 const restoring=recovery.restore('old-order',()=>new Promise(resolve=>{done=resolve;}));
 const previous=recovery.generation;recovery.invalidate();
 done({id:'old-order'});const result=await restoring;
 assert.equal(result.state,'stale');assert.equal(recovery.isCurrent(previous),false);
});
