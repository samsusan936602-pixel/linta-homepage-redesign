import { NextRequest } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { json, failure } from '@/lib/payments/http';
import { reconcileAll } from '@/lib/payments/service';
export const runtime='nodejs';
export async function POST(req:NextRequest){const expected=process.env.PAYMENT_RECONCILE_SECRET;const got=req.headers.get('authorization')||'';if(!expected||got.length!==expected.length+7||!timingSafeEqual(Buffer.from(got),Buffer.from('Bearer '+expected)))return json({error:'Unauthorized'},401);try{await reconcileAll();return json({ok:true});}catch(e){return failure(e);}}
