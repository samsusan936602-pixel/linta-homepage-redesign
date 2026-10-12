import { after, NextRequest } from 'next/server';
import { verifySignature } from '@/lib/payments/core';
import { rawBody, json, failure } from '@/lib/payments/http';
import { queueEvent, reconcileAll } from '@/lib/payments/service';
export const runtime='nodejs';
export async function POST(req:NextRequest){try{const raw=await rawBody(req);if(!verifySignature(raw,req.headers.get('x-anet-signature'),process.env.AUTHORIZENET_WEBHOOK_SIGNATURE_KEY||''))return json({error:'Invalid signature'},401);let event;try{event=JSON.parse(raw.toString('utf8'));}catch{return json({error:'Invalid event'},400);}queueEvent(event);after(()=>reconcileAll());return json({received:true});}catch(e){return failure(e);}}
