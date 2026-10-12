import { NextRequest } from 'next/server';
import { allProducts } from '@/lib/data/products';
import { CheckoutError, quoteCart, validateCheckout } from '@/lib/payments/core';
import { store } from '@/lib/payments/store';
import { origin, body, session, json, failure, publicOrder, limit } from '@/lib/payments/http';
export const runtime='nodejs';
export async function POST(req:NextRequest){try{origin(req);const owner=session(req);limit(req,'checkout',40);store().limit('checkout:'+owner,15,600000);const input=await body(req);if(typeof input.idempotencyKey!=='string'||! /^[a-zA-Z0-9-]{16,80}$/.test(input.idempotencyKey))throw new CheckoutError('Reload checkout and try again.');const details=validateCheckout(input);const quote=quoteCart(input.items,allProducts);return json(publicOrder(store().create(owner,input.idempotencyKey,details,quote)));}catch(e){return failure(e);}}
