import { headers } from 'next/headers';
import Checkout from '@/components/checkout/Checkout';
export const metadata={title:'Secure checkout',robots:{index:false,follow:false}};
export default async function CheckoutPage(){const h=await headers();return <Checkout nonce={h.get('x-nonce')||''}/>;}
