import { NextRequest } from 'next/server';
import { CheckoutError } from '@/lib/payments/core';
import { store } from '@/lib/payments/store';
import { session, json, failure, publicOrder } from '@/lib/payments/http';
export const runtime='nodejs';
export async function GET(req:NextRequest){try{const owner=session(req);store().limit('status:'+owner,120,60000);const id=req.nextUrl.searchParams.get('order')||'';const o=store().owned(id,owner);if(!o)throw new CheckoutError('Order not found in this checkout session.',404);if(o.status==='awaiting_payment'&&o.expiresAt<=Date.now())store().update(o.id,'expired',null,null);return json(publicOrder(store().get(id)!));}catch(e){return failure(e);}}
