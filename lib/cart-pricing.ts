import type { CartItem } from './types.ts';

type CatalogPrice = { id: string; variants: { id: string; price: number }[] };

export function refreshCartPrices(items: CartItem[], catalog: CatalogPrice[]): CartItem[] {
  return items.map((item) => {
    const variant = catalog.find((product) => product.id === item.productId)
      ?.variants.find((variant) => variant.id === item.variantId);
    return variant ? { ...item, price: variant.price } : item;
  });
}
