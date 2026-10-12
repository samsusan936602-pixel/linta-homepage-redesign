import { NextRequest } from 'next/server';
import { json, newSession, session, limit, failure } from '@/lib/payments/http';
export const runtime='nodejs';
export async function GET(req:NextRequest){try{limit(req,'config',80);const response=json({enabled:process.env.PAYMENTS_ENABLED==='true',apiLoginId:process.env.AUTHORIZENET_API_LOGIN_ID,clientKey:process.env.AUTHORIZENET_PUBLIC_CLIENT_KEY,cardTypes:['Visa','Mastercard','American Express','Discover']});try{session(req);}catch{newSession(response);}return response;}catch(e){return failure(e);}}
