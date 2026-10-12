import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, chmodSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { randomBytes, createHash } from 'node:crypto';
import { CheckoutError, type CheckoutDetails, type Quote, type PaymentStatus } from './core.ts';
export interface Order extends CheckoutDetails,Quote {id:string;sessionHash:string;createdAt:number;expiresAt:number;updatedAt:number;status:PaymentStatus;transactionId:string|null;responseCode:string|null;reason:string|null;revision:number;notifiedStatus:string|null}
export interface PaymentEvent {id:string;eventType:string;transactionId:string;reference:string;responseCode:string;amount:number}
export class PaymentStore {
 db:DatabaseSync;
 constructor(file:string){mkdirSync(dirname(file),{recursive:true,mode:0o700});this.db=new DatabaseSync(file);try{chmodSync(file,0o600);}catch{}this.db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;
 CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY,sessionHash TEXT NOT NULL,idempotency TEXT NOT NULL,fingerprint TEXT NOT NULL,data TEXT NOT NULL,status TEXT NOT NULL,transactionId TEXT UNIQUE,responseCode TEXT,createdAt INTEGER NOT NULL,expiresAt INTEGER NOT NULL,updatedAt INTEGER NOT NULL,revision INTEGER NOT NULL DEFAULT 0,notifiedStatus TEXT,UNIQUE(sessionHash,idempotency));
 CREATE TABLE IF NOT EXISTS events (id TEXT PRIMARY KEY,data TEXT NOT NULL,state TEXT NOT NULL DEFAULT 'pending',attempts INTEGER NOT NULL DEFAULT 0,nextAttempt INTEGER NOT NULL DEFAULT 0,createdAt INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS limits (key TEXT PRIMARY KEY,count INTEGER NOT NULL,resetAt INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS refunds (id TEXT PRIMARY KEY,orderId TEXT NOT NULL,amountCents INTEGER NOT NULL);`);
 const columns=this.db.prepare('PRAGMA table_info(orders)').all() as {name:string}[];
 if(!columns.some(c=>c.name==='reconcileAfter'))this.db.exec('ALTER TABLE orders ADD COLUMN reconcileAfter INTEGER NOT NULL DEFAULT 0');
 if(!columns.some(c=>c.name==='reason'))this.db.exec('ALTER TABLE orders ADD COLUMN reason TEXT');
 const refundColumns=this.db.prepare('PRAGMA table_info(refunds)').all() as {name:string}[];
 if(!refundColumns.some(c=>c.name==='status'))this.db.exec("ALTER TABLE refunds ADD COLUMN status TEXT NOT NULL DEFAULT 'refundSettledSuccessfully'");}
 close(){this.db.close();}
 parse(row:unknown):Order|null {if(!row)return null;const r=row as Record<string,unknown>;return {...JSON.parse(String(r.data)),...r,data:undefined} as Order;}
 get(id:string){return this.parse(this.db.prepare('SELECT * FROM orders WHERE id=?').get(id));}
 owned(id:string,sessionHash:string){return this.parse(this.db.prepare('SELECT * FROM orders WHERE id=? AND sessionHash=?').get(id,sessionHash));}
 create(sessionHash:string,idempotency:string,details:CheckoutDetails,quote:Quote){const data=JSON.stringify({...details,...quote});const fingerprint=createHash('sha256').update(data).digest('hex');const now=Date.now();const id='AZ'+randomBytes(9).toString('hex').toUpperCase();
 this.db.prepare('INSERT OR IGNORE INTO orders(id,sessionHash,idempotency,fingerprint,data,status,createdAt,expiresAt,updatedAt) VALUES(?,?,?,?,?,?,?,?,?)').run(id,sessionHash,idempotency,fingerprint,data,'awaiting_payment',now,now+15*60*1000,now);
 const row=this.db.prepare('SELECT * FROM orders WHERE sessionHash=? AND idempotency=?').get(sessionHash,idempotency) as Record<string,unknown>;if(row.fingerprint!==fingerprint)throw new CheckoutError('Checkout details changed. Start a new checkout.',409);return this.parse(row)!;}
 claim(id:string){this.db.prepare("UPDATE orders SET status='expired',updatedAt=?,revision=revision+1 WHERE id=? AND status='awaiting_payment' AND expiresAt<=?").run(Date.now(),id,Date.now());return this.db.prepare("UPDATE orders SET status='processing',updatedAt=?,revision=revision+1 WHERE id=? AND status='awaiting_payment' AND expiresAt>?").run(Date.now(),id,Date.now()).changes===1;}
 recordResponse(id:string,status:PaymentStatus,transactionId:string|null,responseCode:string|null,reason:string|null=null){this.db.prepare("UPDATE orders SET status=?,transactionId=COALESCE(?,transactionId),responseCode=?,reason=?,updatedAt=?,revision=revision+1 WHERE id=? AND status='processing'").run(status,transactionId,responseCode,reason,Date.now(),id);return this.get(id);}
 setReason(id:string,reason:string){this.db.prepare("UPDATE orders SET reason=? WHERE id=? AND status IN ('declined','failed','verification_pending')").run(reason,id);}
 update(id:string,status:PaymentStatus,transactionId:string|null,responseCode:string|null){const o=this.get(id);if(!o)return null;
 if(['refunded','partially_refunded','refund_pending','voided'].includes(o.status)&&!['refunded','partially_refunded','refund_pending','voided'].includes(status))return o;
 if(o.status==='settled'&&['processing','verification_pending','authorized','captured_pending_settlement','review'].includes(status))return o;
 this.db.prepare('UPDATE orders SET status=?,transactionId=COALESCE(?,transactionId),responseCode=COALESCE(?,responseCode),updatedAt=?,revision=revision+1 WHERE id=? AND revision=?').run(status,transactionId,responseCode,Date.now(),id,o.revision);return this.get(id);}
 byTransaction(id:string){return this.parse(this.db.prepare('SELECT * FROM orders WHERE transactionId=?').get(id));}
 enqueue(e:PaymentEvent){return this.db.prepare('INSERT OR IGNORE INTO events(id,data,createdAt) VALUES(?,?,?)').run(e.id,JSON.stringify(e),Date.now()).changes===1;}
 verificationState(orderId:string,transactionId:string){const row=this.db.prepare('SELECT state FROM events WHERE id=?').get(`payment-details:${orderId}:${transactionId}`) as {state:string}|undefined;return row?.state??null;}
 pendingVerification(orderId:string,transactionId:string){return ['pending','unresolved'].includes(this.verificationState(orderId,transactionId)||'');}
 completeVerification(orderId:string,transactionId:string){this.db.prepare("UPDATE events SET state='done' WHERE id=?").run(`payment-details:${orderId}:${transactionId}`);}
 pending(){return this.db.prepare("SELECT * FROM events WHERE state='pending' AND nextAttempt<=? ORDER BY attempts,nextAttempt,createdAt LIMIT 20").all(Date.now()).map(row=>{const r=row as Record<string,unknown>;return {...JSON.parse(String(r.data)),attempts:Number(r.attempts)};}) as (PaymentEvent&{attempts:number})[];}
 finishEvent(id:string,retry=false){const row=this.db.prepare('SELECT attempts FROM events WHERE id=?').get(id) as {attempts:number}|undefined;if(!row)return;const attempts=Number(row.attempts)+1;const state=retry?(attempts>=10?'unresolved':'pending'):'done';this.db.prepare('UPDATE events SET state=?,attempts=?,nextAttempt=? WHERE id=?').run(state,attempts,Date.now()+Math.min(60000*2**(attempts-1),3600000),id);return state;}
 holdAmountMismatch(id:string){this.db.prepare("UPDATE orders SET status='verification_pending',reason='amount_mismatch',updatedAt=?,revision=revision+1 WHERE id=?").run(Date.now(),id);}
 reconcileOrders(){return this.db.prepare("SELECT * FROM orders WHERE status IN ('processing','verification_pending','authorized','review','captured_pending_settlement') AND reconcileAfter<=? ORDER BY reconcileAfter,updatedAt LIMIT 40").all(Date.now()).map(r=>this.parse(r)!);}
 deferReconciliation(id:string){this.db.prepare('UPDATE orders SET reconcileAfter=? WHERE id=?').run(Date.now()+60000,id);}
 refund(id:string){return this.db.prepare('SELECT * FROM refunds WHERE id=?').get(id) as {id:string;orderId:string;amountCents:number;status:string}|undefined;}
 pendingRefunds(){return this.db.prepare("SELECT id FROM refunds WHERE status='refundPendingSettlement' LIMIT 50").all() as {id:string}[];}
 recordRefund(order:Order,id:string,amountCents:number,gatewayStatus='refundSettledSuccessfully',baseStatus:PaymentStatus='settled'){this.db.exec('BEGIN IMMEDIATE');try{this.db.prepare('INSERT INTO refunds(id,orderId,amountCents,status) VALUES(?,?,?,?) ON CONFLICT(id) DO UPDATE SET status=excluded.status').run(id,order.id,amountCents,gatewayStatus);const row=this.db.prepare("SELECT COALESCE(SUM(amountCents),0) AS total FROM refunds WHERE orderId=? AND status IN ('refundPendingSettlement','refundSettledSuccessfully')").get(order.id) as {total:number};if(row.total>order.totalCents)throw new Error('Refund total exceeds original charge');const pending=this.db.prepare("SELECT COUNT(*) AS count FROM refunds WHERE orderId=? AND status='refundPendingSettlement'").get(order.id) as {count:number};const status=row.total===0?baseStatus:pending.count>0?'refund_pending':row.total===order.totalCents?'refunded':'partially_refunded';this.db.prepare('UPDATE orders SET status=?,updatedAt=?,revision=revision+1 WHERE id=?').run(status,Date.now(),order.id);this.db.exec('COMMIT');}catch(e){this.db.exec('ROLLBACK');throw e;}}
 notifications(){return this.db.prepare("SELECT * FROM orders WHERE status IN ('captured_pending_settlement','settled','review','voided','refunded','partially_refunded','refund_pending','declined') AND (notifiedStatus IS NULL OR notifiedStatus!=status) LIMIT 20").all().map(r=>this.parse(r)!);}
 markNotified(id:string,status:string){this.db.prepare('UPDATE orders SET notifiedStatus=? WHERE id=? AND status=?').run(status,id,status);}
 limit(key:string,max:number,windowMs:number){const now=Date.now();this.db.prepare('INSERT INTO limits(key,count,resetAt) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=CASE WHEN resetAt<=? THEN 1 ELSE count+1 END,resetAt=CASE WHEN resetAt<=? THEN excluded.resetAt ELSE resetAt END').run(key,now+windowMs,now,now);const r=this.db.prepare('SELECT count FROM limits WHERE key=?').get(key) as Record<string,unknown>;if(Number(r.count)>max)throw new CheckoutError('Too many attempts. Please wait a few minutes before trying again.',429);this.db.prepare('DELETE FROM limits WHERE resetAt<?').run(now-86400000);}
}
let singleton:PaymentStore|undefined;
export function store(){const log=process.env.PAYMENT_EVENT_LOG_PATH;if(!log)throw new Error('Payment storage is not configured');return singleton??=new PaymentStore(join(dirname(log),'orders.sqlite'));}


