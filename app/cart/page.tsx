"use client";

import Link from "next/link";
import Image from "next/image";
import { Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { items, removeItem, updateQuantity } = useCartStore();
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <ShoppingBag className="h-16 w-16 mx-auto mb-6 text-[var(--text-secondary)]" />
        <h1 className="text-2xl font-bold mb-2" style={{ fontFamily: "var(--font-display)" }}>Your cart is empty</h1>
        <p className="text-[var(--text-secondary)] mb-8">Find the right tools for your laundry routine.</p>
        <Link href="/shop" className="btn-brand inline-block px-8 py-3.5 rounded-full text-sm font-semibold">
          Start Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl sm:text-4xl font-bold mb-8" style={{ fontFamily: "var(--font-display)" }}>
        Your Cart
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="flex gap-4 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4">
              <Link href={`/product/${item.slug}`} className="shrink-0">
                <Image src={item.image} alt={item.title} width={96} height={96} sizes="96px" className="h-24 w-24 rounded-lg object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link href={`/product/${item.slug}`}>
                  <h3 className="text-sm font-semibold hover:text-[var(--accent)] transition-colors line-clamp-2">{item.title}</h3>
                </Link>
                <p className="text-xs text-[var(--text-secondary)] mb-3">{item.variantTitle}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)} className="p-1.5 rounded-full hover:bg-[var(--surface-elevated)]" aria-label="Decrease quantity">
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)} className="p-1.5 rounded-full hover:bg-[var(--surface-elevated)]" aria-label="Increase quantity">
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold">{formatPrice(item.price * item.quantity)}</span>
                    <button onClick={() => removeItem(item.productId, item.variantId)} className="p-1.5 rounded-full hover:bg-red-50 group" aria-label="Remove item">
                      <Trash2 className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-[var(--danger)]" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 sticky top-24">
            <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "var(--font-display)" }}>Order Summary</h2>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)]">Subtotal</span>
                <span className="font-semibold">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)]">Shipping</span>
                <span className="font-semibold">{subtotal >= 35 ? "Free" : formatPrice(4.99)}</span>
              </div>
            </div>
            <div className="border-t border-[var(--border)] pt-4 mb-4">
              <div className="flex justify-between">
                <span className="font-bold">Total</span>
                <span className="text-xl font-bold">{formatPrice(subtotal >= 35 ? subtotal : subtotal + 4.99)}</span>
              </div>
            </div>
            <Link href="/checkout" className="btn-brand block text-center py-3.5 rounded-full text-sm font-semibold">
              Checkout
            </Link>
            <Link href="/shop" className="block text-center text-sm text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors py-2 mt-2">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
