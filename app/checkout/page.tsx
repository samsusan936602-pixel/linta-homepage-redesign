"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Lock, CheckCircle2 } from "lucide-react";
import { useCartStore } from "@/lib/store";
import { formatPrice } from "@/lib/utils";
import PaymentIcons from "@/components/payment/PaymentIcons";

export default function CheckoutPage() {
  const { items, clear } = useCartStore();
  const [step] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const shipping = subtotal >= 35 ? 0 : 4.99;
  const tax = Math.round(subtotal * 0.08 * 100) / 100;
  const total = subtotal + shipping + tax;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    clear();
    setSubmitted(true);
  };

  if (items.length === 0 && !submitted) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4" style={{ fontFamily: "var(--font-display)" }}>Your cart is empty</h1>
        <Link href="/shop" className="btn-brand inline-block px-8 py-3.5 rounded-full text-sm font-semibold">
          Start Shopping
        </Link>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <CheckCircle2 className="h-16 w-16 mx-auto mb-6" style={{ color: "var(--success)" }} />
        <h1 className="text-3xl font-bold mb-3" style={{ fontFamily: "var(--font-display)" }}>Order Placed</h1>
        <p className="text-[var(--text-secondary)] mb-2">
          Thank you for your order. A confirmation email will be sent shortly.
        </p>
        <Link href="/shop" className="btn-brand inline-block px-8 py-3.5 rounded-full text-sm font-semibold">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl sm:text-4xl font-bold mb-8" style={{ fontFamily: "var(--font-display)" }}>
        Checkout
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Form */}
        <div className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Step 1: Contact */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${step >= 1 ? "bg-[var(--accent)] text-[var(--bg-dark)]" : "bg-[var(--surface-elevated)]"}`}>1</span>
                <h2 className="text-lg font-semibold">Contact Information</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input className="input-brand" placeholder="First name" required />
                <input className="input-brand" placeholder="Last name" required />
                <input className="input-brand" placeholder="Email" type="email" required />
                <input className="input-brand" placeholder="Phone" type="tel" />
              </div>
            </div>

            {/* Step 2: Shipping */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold ${step >= 2 ? "bg-[var(--accent)] text-[var(--bg-dark)]" : "bg-[var(--surface-elevated)]"}`}>2</span>
                <h2 className="text-lg font-semibold">Shipping Address</h2>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input className="input-brand sm:col-span-2" placeholder="Street address" required />
                <input className="input-brand sm:col-span-2" placeholder="Apartment, suite, etc. (optional)" />
                <input className="input-brand" placeholder="City" required />
                <input className="input-brand" placeholder="State" required />
                <input className="input-brand" placeholder="ZIP code" required />
              </div>
            </div>

            {/* Step 3: Review */}
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <span className="h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold bg-[var(--accent)] text-[var(--bg-dark)]">3</span>
                <h2 className="text-lg font-semibold">Review & Place Order</h2>
              </div>
              <div className="space-y-2 mb-4">
                {items.map((item) => (
                  <div key={`${item.productId}-${item.variantId}`} className="flex items-center gap-3 text-sm">
                    <Image src={item.image} alt={item.title} width={48} height={48} sizes="48px" className="h-12 w-12 rounded-lg object-cover" />
                    <span className="flex-1 line-clamp-1">{item.title} ({item.variantTitle})</span>
                    <span className="font-medium">x{item.quantity}</span>
                    <span className="font-semibold">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <button type="submit" className="btn-brand w-full py-3.5 rounded-full text-sm font-semibold flex items-center justify-center gap-2">
                <Lock className="h-4 w-4" /> Place Order — {formatPrice(total)}
              </button>
            </div>
          </form>
        </div>

        {/* Summary */}
        <div className="lg:col-span-1">
          <div className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-6 sticky top-24">
            <h2 className="text-lg font-bold mb-4" style={{ fontFamily: "var(--font-display)" }}>Order Summary</h2>
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)]">Subtotal ({items.length} items)</span>
                <span className="font-semibold">{formatPrice(subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)]">Shipping</span>
                <span className="font-semibold">{shipping === 0 ? "Free" : formatPrice(shipping)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)]">Tax (est.)</span>
                <span className="font-semibold">{formatPrice(tax)}</span>
              </div>
            </div>
            <div className="border-t border-[var(--border)] pt-4 mb-4">
              <div className="flex justify-between">
                <span className="font-bold">Total</span>
                <span className="text-xl font-bold">{formatPrice(total)}</span>
              </div>
            </div>
            <div className="border-t border-[var(--border)] pt-4">
              <p className="text-xs text-[var(--text-secondary)] mb-2">We accept</p>
              <PaymentIcons />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
