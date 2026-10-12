type RecoveryResult<T> = {state:'ready';order:T|null}|{state:'blocked';order:null}|{state:'stale';order:null};
// Guards asynchronous responses as the customer restores or replaces a checkout.
export class CheckoutRecovery {
 generation=0;
 canCreate=false;
 invalidate(){this.generation++;this.canCreate=false;}
 isCurrent(generation:number){return this.generation===generation;}
 async restore<T>(id:string|null,load:(id:string)=>Promise<T>):Promise<RecoveryResult<T>>{
  const generation=++this.generation;this.canCreate=false;
  try{const order=id?await load(id):null;if(!this.isCurrent(generation))return {state:'stale',order:null};this.canCreate=true;return {state:'ready',order};}
  catch{if(!this.isCurrent(generation))return {state:'stale',order:null};return {state:'blocked',order:null};}
 }
 startNew(){this.invalidate();this.canCreate=true;}
}
