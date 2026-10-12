// Invoked by the site-specific systemd timer. Never logs credentials or response bodies.
try {
 const response=await fetch('http://127.0.0.1:3232/api/payments/reconcile',{
  method:'POST',headers:{Authorization:`Bearer ${process.env.PAYMENT_RECONCILE_SECRET}`},signal:AbortSignal.timeout(170000)
 });
 if(!response.ok)process.exitCode=1;
}catch{process.exitCode=1;}
