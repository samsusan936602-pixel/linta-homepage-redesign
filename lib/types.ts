export interface ProductVariant {
  id: string;
  title: string;
  price: number;
  available: boolean;
  sku?: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  date: string;
  verified: boolean;
}

export interface Product {
  id: string;
  title: string;
  slug: string;
  handle: string;
  price: number;
  compareAtPrice?: number;
  images: string[];
  categorySlug: string;
  description: string;
  sku: string;
  variants: ProductVariant[];
  materials: string[];
  specs: Record<string, string>;
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  tags: string[];
  source?: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  title: string;
  slug: string;
  price: number;
  image: string;
  variantTitle: string;
  quantity: number;
}