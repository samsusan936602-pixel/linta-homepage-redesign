import { NextRequest, NextResponse } from 'next/server';
export function middleware(request:NextRequest){
 const nonce=btoa(crypto.randomUUID());
 const csp=`default-src 'self'; script-src 'self' 'nonce-${nonce}' 'strict-dynamic' https://js.authorize.net; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self' https://api.authorize.net https://api2.authorize.net https://js.authorize.net; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests`;
 const h=new Headers(request.headers);h.set('x-nonce',nonce);h.set('Content-Security-Policy',csp);
 const response=NextResponse.next({request:{headers:h}});response.headers.set('Content-Security-Policy',csp);response.headers.set('Cache-Control','private, no-store');return response;
}
export const config={matcher:['/checkout']};
