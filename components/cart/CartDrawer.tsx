"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, Plus, Minus, Trash2, ShoppingBag } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity } = useCartStore();
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[90] flex items-center justify-center p-4"
        >
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={closeCart} />
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-lg max-h-[85vh] bg-[var(--bg)] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
              <h2 className="text-lg font-bold" style={{ fontFamily: "var(--font-display)" }}>
                Your Cart ({items.reduce((s, i) => s + i.quantity, 0)})
              </h2>
              <button onClick={closeCart} className="p-2 rounded-full hover:bg-[var(--surface)] transition-colors" aria-label="Close cart">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Items */}
            {items.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                <ShoppingBag className="h-12 w-12 mb-4 text-[var(--text-secondary)]" />
                <p className="text-lg font-medium mb-1">Your cart is empty</p>
                <p className="text-sm text-[var(--text-secondary)] mb-6">Find the right tools for your laundry routine.</p>
                <Link href="/shop" onClick={closeCart} className="btn-brand px-6 py-3 rounded-full text-sm font-semibold">
                  Start Shopping
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto p-5 space-y-4">
                  {items.map((item) => (
                    <div key={`${item.productId}-${item.variantId}`} className="flex gap-4">
                      <Link href={`/product/${item.slug}`} onClick={closeCart} className="shrink-0">
                        <Image
                          src={item.image}
                          alt={item.title}
                          width={80}
                          height={80}
                          sizes="80px"
                          className="h-20 w-20 rounded-lg border border-[var(--border)] object-cover"
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/product/${item.slug}`} onClick={closeCart} className="text-sm font-medium hover:text-[var(--accent)] transition-colors line-clamp-1">
                          {item.title}
                        </Link>
                        <p className="text-xs text-[var(--text-secondary)] mb-2">{item.variantTitle}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => updateQuantity(item.productId, item.variantId, item.quantity - 1)}
                              className="p-1 rounded-full hover:bg-[var(--surface)] transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="text-sm font-medium w-6 text-center">{item.quantity}</span>
                            <button
                              onClick={() => updateQuantity(item.productId, item.variantId, item.quantity + 1)}
                              className="p-1 rounded-full hover:bg-[var(--surface)] transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="text-sm font-semibold">{formatPrice(item.price * item.quantity)}</span>
                            <button
                              onClick={() => removeItem(item.productId, item.variantId)}
                              className="p-1 rounded-full hover:bg-red-50 transition-colors group"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4 text-[var(--text-secondary)] group-hover:text-[var(--danger)]" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Footer */}
                <div className="border-t border-[var(--border)] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold">Subtotal</span>
                    <span className="text-xl font-bold">{formatPrice(subtotal)}</span>
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">Shipping and taxes calculated at checkout.</p>
                  <Link
                    href="/checkout"
                    onClick={closeCart}
                    className="btn-brand block text-center py-3.5 rounded-full text-sm font-semibold"
                  >
                    Checkout
                  </Link>
                  <button
                    onClick={closeCart}
                    className="w-full text-center text-sm text-[var(--text-secondary)] hover:text-[var(--text)] transition-colors py-1"
                  >
                    Continue Shopping
                  </button>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
